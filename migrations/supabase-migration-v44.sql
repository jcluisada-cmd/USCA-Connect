-- ════════════════════════════════════════════════════════════════════
-- Migration v44 — Fermeture des policies d'écriture ouvertes sur les tables push (2026-12-19)
-- ════════════════════════════════════════════════════════════════════
-- Contexte (audit Gemini, lot 0 — constat vérifié sur la BDD live le 2026-12-19) :
--   Les migrations v26 et v29 ont créé des policies `FOR ALL USING (true)
--   WITH CHECK (true)` pour le rôle `public` (donc aussi `anon`) sur :
--     - push_last_message           → "push_last_message_write_auth"
--     - push_last_message_staff     → "push_last_staff_write_service"
--     - push_reminders_sent         → "push_reminders_all_auth"
--     - push_reminders_sent_groupe  → "push_reminders_groupe_all_auth"
--   Conséquence : n'importe qui muni de la clé anon (publique, dans le code
--   client) peut INSÉRER / MODIFIER / SUPPRIMER ces lignes → contenu de
--   notification falsifié (phishing via une notif « USCA »), ou suppression
--   des anti-doublons (rappels envoyés en boucle).
--
-- Pourquoi c'est sans risque fonctionnel :
--   - Les seuls rédacteurs sont les Edge Functions `send-push` et
--     `cron-reminders`, qui utilisent SUPABASE_SERVICE_ROLE_KEY → le rôle
--     service_role contourne la RLS, aucune policy n'est nécessaire.
--   - Le Service Worker (sw.js) ne fait que LIRE push_last_message(_staff)
--     en anon : les policies SELECT "push_last_message_read_public" et
--     "push_last_staff_read_public" sont CONSERVÉES.
--   - Aucun code client n'écrit dans ces 4 tables (grep 2026-12-19).
--
-- Hors périmètre (suivi dans STATE.md) : policies `push_subscriptions`.
--
-- À exécuter dans Supabase → SQL Editor (un seul bloc, idempotent).
-- ════════════════════════════════════════════════════════════════════

begin;

drop policy if exists "push_last_message_write_auth"   on public.push_last_message;
drop policy if exists "push_last_staff_write_service"  on public.push_last_message_staff;
drop policy if exists "push_reminders_all_auth"        on public.push_reminders_sent;
drop policy if exists "push_reminders_groupe_all_auth" on public.push_reminders_sent_groupe;

-- La RLS reste activée : sans policy, anon/authenticated n'ont plus aucun
-- accès en écriture (ni en lecture pour les deux tables push_reminders_*).
alter table public.push_last_message          enable row level security;
alter table public.push_last_message_staff    enable row level security;
alter table public.push_reminders_sent        enable row level security;
alter table public.push_reminders_sent_groupe enable row level security;

commit;

-- ──────────────────────────────────────────────────────────
-- Vérifications (après le RUN)
-- ──────────────────────────────────────────────────────────
-- 1) Il ne doit rester que les 2 policies SELECT :
--    select tablename, policyname, cmd from pg_policies
--    where schemaname = 'public'
--      and tablename in ('push_last_message','push_last_message_staff',
--                        'push_reminders_sent','push_reminders_sent_groupe');
--
-- 2) Test fonctionnel : envoyer un message à un patient test depuis le
--    dashboard → la notification doit toujours s'afficher (send-push écrit
--    en service_role, le SW lit en anon). Le lendemain, vérifier qu'un
--    rappel d'événement / de groupe arrive une seule fois (cron-reminders).
--
-- Retour arrière (déconseillé) : recréer les policies depuis v26 / v29.
