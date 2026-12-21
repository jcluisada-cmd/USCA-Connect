-- v46 (v4.56) — Étape 1 sécurité patient : rôle PostgREST `patient_app`.
-- Non destructif : crée le rôle, ses droits (miroir d'anon) et un helper.
-- Aucune policy existante n'est modifiée ici.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'patient_app') then
    create role patient_app nologin noinherit;
  end if;
end $$;

grant patient_app to authenticator;
grant usage on schema public to patient_app;
grant select, insert, update on all tables in schema public to patient_app;
grant usage, select on all sequences in schema public to patient_app;
-- Pas d'accès aux tables internes d'authentification des patients
revoke all on public.patient_login_attempts from patient_app;

-- Identifiant du patient porté par le jeton signé (null sinon)
create or replace function public.usca_patient_id() returns uuid
language sql stable set search_path = public as $$
  select nullif(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'patient_id', '')::uuid
$$;
grant execute on function public.usca_patient_id() to patient_app, authenticated, anon;

-- Test : rôle courant vu par PostgREST
create or replace function public.usca_whoami() returns json
language sql stable set search_path = public as $$
  select json_build_object('role', current_user, 'patient_id', public.usca_patient_id())
$$;
grant execute on function public.usca_whoami() to patient_app, authenticated, anon;
