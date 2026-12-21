-- v47 (v4.56) — Étape 2a : plus de lecture libre de `patients` et `substances_patient`.
-- Soignants (authenticated) : tout. Patient (jeton patient_app) : sa propre ligne. Anonyme : rien.
drop policy if exists patients_select_all on public.patients;
create policy patients_select_staff on public.patients for select to authenticated using (true);
create policy patients_select_self on public.patients for select to patient_app using (id = public.usca_patient_id());

drop policy if exists substances_patient_select_all on public.substances_patient;
create policy substances_patient_select_staff on public.substances_patient for select to authenticated using (true);
create policy substances_patient_select_self on public.substances_patient for select to patient_app using (patient_id = public.usca_patient_id());
