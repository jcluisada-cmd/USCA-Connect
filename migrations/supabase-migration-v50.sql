-- v50 (v4.58) — Alertes de sécurité Supabase (advisors) sur les fonctions SECURITY DEFINER.

-- save_volet_patient : écrivait dans dossiers_postcure pour n'importe quel patient avec la
-- seule clé publique. Plus appelée par l'app (post-cure 100 % local depuis P8) → réservée
-- au service_role. search_path figé.
alter function public.save_volet_patient(uuid, text, jsonb) set search_path = public;
revoke execute on function public.save_volet_patient(uuid, text, jsonb) from public, anon, authenticated, patient_app;

-- rls_auto_enable : fonction d'event trigger, n'a pas à être exposée en RPC.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated, patient_app;

-- usca_profiles_protect : fonction de trigger (le droit EXECUTE n'est vérifié qu'à la
-- création du trigger, qui continue de fonctionner).
revoke execute on function public.usca_profiles_protect() from public, anon, authenticated, patient_app;
