-- ════════════════════════════════════════════════════════════════════
-- Migration v45 — push_subscriptions fermée + limitation des essais de connexion patient (2026-12-19)
-- ════════════════════════════════════════════════════════════════════
-- Contexte (audit Gemini, lot 1, point 2) :
--   `push_subscriptions` avait 4 policies `USING (true)` pour `public` (v26/v29) :
--   toute personne avec la clé anon pouvait lire, modifier ou supprimer les
--   abonnements push (endpoint + clés) de tous les patients et soignants.
--
-- Nouveau fonctionnement :
--   - Patients : abonnement via l'Edge Function `patient-push` (jeton signé délivré
--     par `patient-login`), qui écrit en service_role → aucune policy anon nécessaire.
--   - Soignants connectés (role `authenticated`) : uniquement LEURS propres lignes
--     (profile_id = auth.uid()).
--   - Edge Functions `send-push` / `cron-reminders` : service_role (contourne la RLS).
--   - Les médecins destinataires d'un message patient sont résolus CÔTÉ SERVEUR
--     (send-push, audience = 'medecins') : plus de lecture de la table par le client.
--
-- + table `patient_login_attempts` : essais échoués de connexion patient (IP hachée),
--   lue/écrite uniquement par l'Edge Function `patient-login` (service_role).
--
-- ORDRE : à exécuter APRÈS le déploiement des Edge Functions patient-login,
-- patient-push, send-push (nouvelle version) ET de la version client (v4.55).
-- À exécuter dans Supabase → SQL Editor (idempotent).
-- ════════════════════════════════════════════════════════════════════

begin;

-- 1. push_subscriptions : fermer les policies ouvertes
drop policy if exists "push_subs_delete_public" on public.push_subscriptions;
drop policy if exists "push_subs_insert_public" on public.push_subscriptions;
drop policy if exists "push_subs_read_public"   on public.push_subscriptions;
drop policy if exists "push_subs_update_public" on public.push_subscriptions;
drop policy if exists "push_subs_read_staff"    on public.push_subscriptions;

alter table public.push_subscriptions enable row level security;

-- 2. Soignant connecté : ses propres abonnements uniquement
drop policy if exists "push_subs_own_select" on public.push_subscriptions;
create policy "push_subs_own_select" on public.push_subscriptions
  for select to authenticated using (profile_id = auth.uid());

drop policy if exists "push_subs_own_insert" on public.push_subscriptions;
create policy "push_subs_own_insert" on public.push_subscriptions
  for insert to authenticated with check (profile_id = auth.uid() and patient_id is null);

drop policy if exists "push_subs_own_update" on public.push_subscriptions;
create policy "push_subs_own_update" on public.push_subscriptions
  for update to authenticated using (profile_id = auth.uid())
  with check (profile_id = auth.uid() and patient_id is null);

drop policy if exists "push_subs_own_delete" on public.push_subscriptions;
create policy "push_subs_own_delete" on public.push_subscriptions
  for delete to authenticated using (profile_id = auth.uid());

-- 3. Essais échoués de connexion patient (service_role uniquement : RLS sans policy)
create table if not exists public.patient_login_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  at timestamptz not null default now()
);
create index if not exists idx_patient_login_attempts_ip_at
  on public.patient_login_attempts (ip_hash, at desc);
alter table public.patient_login_attempts enable row level security;

commit;

-- ──────────────────────────────────────────────────────────
-- Vérifications (après le RUN)
-- ──────────────────────────────────────────────────────────
-- select policyname, cmd, roles from pg_policies
--   where schemaname = 'public' and tablename = 'push_subscriptions';
--   → 4 policies `push_subs_own_*` pour authenticated, aucune pour public.
-- Test : connexion patient, activer les notifications, envoyer un message de test.
