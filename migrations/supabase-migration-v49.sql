-- v49 (v4.58) — Données patients réservées aux rôles qui en ont l'usage.
-- Décision JC 2026-12-21 : les externes gardent l'accès aux patients ; l'étudiant IDE
-- (livret IFSI) n'a pas d'usage des données patients → plus d'accès.
-- Méthode : une policy RESTRICTIVE par table, pour le rôle authenticated uniquement.
-- Elle s'ajoute (ET logique) aux policies existantes sans les réécrire ; le rôle
-- patient_app (v46-v48) n'est pas concerné.
-- Retour arrière : drop des policies *_roles_soignants + drop function usca_acces_patients().

create or replace function public.usca_acces_patients() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (p.is_admin = true
           or p.role in ('medecin','ide','psychologue','pharmacien','secretaire','pds','externe'))
  );
$$;
revoke all on function public.usca_acces_patients() from public, anon;
grant execute on function public.usca_acces_patients() to authenticated, service_role;

do $$
declare t text;
begin
  foreach t in array array[
    'patients','substances_patient','prescriptions','permissions','alertes','strategies',
    'demandes_seances','participations','contenus_partages','evenements','cushman_scores',
    'transmissions','dossiers_postcure','liste_attente'
  ] loop
    execute format('drop policy if exists %I on public.%I', t || '_roles_soignants', t);
    execute format(
      'create policy %I on public.%I as restrictive for all to authenticated '
      'using ((select public.usca_acces_patients())) with check ((select public.usca_acces_patients()))',
      t || '_roles_soignants', t);
  end loop;
end $$;

-- PROFILES vus par un patient connecté : seulement l'identité affichable des soignants
-- (auteur d'un message : contenus_partages → profiles!cree_par(email)).
-- Plus d'accès aux préférences push, checklist, modules, droits admin.
revoke all on public.profiles from patient_app;
grant select (id, nom, email, role) on public.profiles to patient_app;
