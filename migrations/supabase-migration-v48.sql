-- v48 (v4.57) — Étape 2b : plus d'accès libre (clé publique anon) aux données patients.
-- Soignants = authenticated ; patient = rôle patient_app limité à ses propres lignes.
-- Reste ouvert en anon : push_last_message / push_last_message_staff (lus par sw.js).

-- ALERTES
drop policy if exists alertes_insert_all on public.alertes;
create policy alertes_insert_staff on public.alertes for insert to authenticated with check (true);
create policy alertes_insert_self on public.alertes for insert to patient_app with check (patient_id = public.usca_patient_id());
create policy alertes_select_self on public.alertes for select to patient_app using (patient_id = public.usca_patient_id());

-- STRATEGIES
drop policy if exists strategies_select_all on public.strategies;
drop policy if exists strategies_insert_all on public.strategies;
drop policy if exists strategies_update_auth on public.strategies;
drop policy if exists strategies_delete_all on public.strategies;
create policy strategies_staff_all on public.strategies for all to authenticated using (true) with check (true);
create policy strategies_self_select on public.strategies for select to patient_app using (patient_id = public.usca_patient_id());
create policy strategies_self_insert on public.strategies for insert to patient_app with check (patient_id = public.usca_patient_id());
create policy strategies_self_update on public.strategies for update to patient_app using (patient_id = public.usca_patient_id()) with check (patient_id = public.usca_patient_id());
create policy strategies_self_delete on public.strategies for delete to patient_app using (patient_id = public.usca_patient_id());

-- PERMISSIONS
drop policy if exists permissions_insert_all on public.permissions;
drop policy if exists permissions_select_all on public.permissions;
create policy permissions_insert_staff on public.permissions for insert to authenticated with check (true);
create policy permissions_select_staff on public.permissions for select to authenticated using (true);
create policy permissions_insert_self on public.permissions for insert to patient_app with check (patient_id = public.usca_patient_id());
create policy permissions_select_self on public.permissions for select to patient_app using (patient_id = public.usca_patient_id());

-- CONTENUS PARTAGÉS (messages ; cree_par null = écrit par le patient)
drop policy if exists contenus_select_all on public.contenus_partages;
drop policy if exists contenus_insert_all on public.contenus_partages;
drop policy if exists contenus_update_own on public.contenus_partages;
drop policy if exists contenus_delete_own on public.contenus_partages;
create policy contenus_select_staff on public.contenus_partages for select to authenticated using (true);
create policy contenus_insert_staff on public.contenus_partages for insert to authenticated with check (true);
create policy contenus_update_staff on public.contenus_partages for update to authenticated using (auth.uid() = cree_par) with check (auth.uid() = cree_par);
create policy contenus_delete_staff on public.contenus_partages for delete to authenticated using (auth.uid() = cree_par);
create policy contenus_select_self on public.contenus_partages for select to patient_app using (patient_id = public.usca_patient_id());
create policy contenus_insert_self on public.contenus_partages for insert to patient_app with check (patient_id = public.usca_patient_id() and cree_par is null);
create policy contenus_update_self on public.contenus_partages for update to patient_app using (patient_id = public.usca_patient_id() and cree_par is null) with check (patient_id = public.usca_patient_id() and cree_par is null);
create policy contenus_delete_self on public.contenus_partages for delete to patient_app using (patient_id = public.usca_patient_id() and cree_par is null);
grant delete on public.strategies, public.contenus_partages to patient_app;

-- DEMANDES DE SÉANCES
drop policy if exists demandes_seances_insert_anon on public.demandes_seances;
drop policy if exists demandes_seances_select_all on public.demandes_seances;
drop policy if exists demandes_seances_update_auth on public.demandes_seances;
create policy demandes_staff_insert on public.demandes_seances for insert to authenticated with check (true);
create policy demandes_staff_select on public.demandes_seances for select to authenticated using (true);
create policy demandes_staff_update on public.demandes_seances for update to authenticated using (true) with check (true);
create policy demandes_self_insert on public.demandes_seances for insert to patient_app with check (patient_id = public.usca_patient_id());
create policy demandes_self_select on public.demandes_seances for select to patient_app using (patient_id = public.usca_patient_id());
create policy demandes_self_update on public.demandes_seances for update to patient_app using (patient_id = public.usca_patient_id()) with check (patient_id = public.usca_patient_id());

-- PARTICIPATIONS
drop policy if exists participations_insert_anon on public.participations;
drop policy if exists participations_select_all on public.participations;
drop policy if exists participations_update_anon on public.participations;
create policy participations_staff_insert on public.participations for insert to authenticated with check (true);
create policy participations_staff_select on public.participations for select to authenticated using (true);
create policy participations_staff_update on public.participations for update to authenticated using (true) with check (true);
create policy participations_self_insert on public.participations for insert to patient_app with check (patient_id = public.usca_patient_id());
create policy participations_self_select on public.participations for select to patient_app using (patient_id = public.usca_patient_id());
create policy participations_self_update on public.participations for update to patient_app using (patient_id = public.usca_patient_id()) with check (patient_id = public.usca_patient_id());

-- ÉVÉNEMENTS (le patient ne voit que ses rendez-vous non personnels)
alter policy evenements_select_visible on public.evenements to authenticated;
create policy evenements_select_self on public.evenements for select to patient_app using (patient_id = public.usca_patient_id() and type <> 'personnel');

-- PRESCRIPTIONS
drop policy if exists prescriptions_select_all on public.prescriptions;
create policy prescriptions_select_staff on public.prescriptions for select to authenticated using (true);
create policy prescriptions_select_self on public.prescriptions for select to patient_app using (patient_id = public.usca_patient_id());

-- Données de référence lisibles par les patients : plus d'accès anon
alter policy groupes_select_all on public.groupes to authenticated, patient_app;
alter policy programmes_select_all on public.programmes to authenticated, patient_app;
alter policy groupe_animateurs_select_all on public.groupe_animateurs to authenticated, patient_app;
alter policy groupe_modifications_select_all on public.groupe_modifications to authenticated, patient_app;
alter policy groupe_rappels_select_all on public.groupe_rappels to authenticated, patient_app;
alter policy profiles_select_all on public.profiles to authenticated, patient_app;
-- Réservé aux soignants
alter policy presences_reunions_select_all on public.presences_reunions to authenticated;
