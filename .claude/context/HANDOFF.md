# HANDOFF — USCA Connect

> Point d'entrée pour reprendre le travail. Lire ce fichier en premier, avant `STATE.md` /
> `DECISIONS.md`. Mis à jour au 2026-12-21 (v4.58).

## Current objective

Fin du chantier sécurité (audit Gemini) : fusionner la PR #12 (v4.58) puis exécuter les migrations v49 et v50.
Ensuite : tests réels par JC, puis remplissage des PDF d'admission des post-cures (attente de PDF exemples).

## Current state

- **En prod** : v4.57 (comptes soignants côté serveur, connexion patient signée, push verrouillé, rôle `patient_app`,
  RLS par patient — migrations v43 à v48 exécutées).
- **PR #12 (v4.58)** : reprise des PR #5/#6, mode tuteur médecins/IDE, CORS, v49/v50, retrait de `module_post-cure/`.
- **Actions JC en attente** : « Allow new users to sign up » à décocher, mot de passe PdS, tests réels.
- Backlog et plan d'ensemble : `STATE.md`.

## Important changes (2026-09-28, sur main)

`extern/index.html`, `shared/qcm-engine.js`, `admin/index.html`, `shared/supabase.js`,
`staff/toolbox-app/src/App.jsx` + `dist/`, `migrations/supabase-migration-v42.sql`, `sw.js`,
`CHANGELOG.md`, `CLAUDE.md`, `MODULES.md`, `DB_SCHEMA.md`, `.claude/settings.json`, `.claude/context/*`,
`docs/superpowers/plans/2026-09-28-toolbox-qcm-fixes.md`.

## Decisions needed to continue

- **Lot C QCM** : valider chaque correction clinique proposée dans le plan avant application.
- **Post-cure PDF** : JC doit fournir 2-3 PDF d'admission de cliniques pour cadrer le remplissage automatique.
- Tranchées le 2026-12-21 : externes gardent l'accès aux patients ; mode tuteur = médecins + IDE + admin ;
  étudiant IDE sans accès patients (reco appliquée, réversible) ; `module_post-cure/` retiré.

## Verification

- v4.53 : `node --check` OK ; Playwright avec Supabase simulé (stubs de `shared/supabase.js`/`auth.js`
  servis par `page.route`) → 4 scénarios OK sur le nouveau code, les 4 bugs reproduits sur l'ancien.
  **Non testé avec une vraie session externe** : lancer une session, répondre à la dernière question,
  fermer par ✕, reprendre → le score doit s'afficher directement.
- v4.52 : Playwright statique, 0 réponse ≥ 400 ; **reste à valider par JC** : onglet Toolbox dans admin/ et extern/.
- v4.51 : testé sur Postgres local (15 scénarios) ; policies/trigger/RPC présents en BDD live.
- `origin/main` = `main` local (dépôt principal avancé en fast-forward) ; worktrees propres.

## Open issues

- `push_subscriptions` publics ; advisors Supabase (SECURITY DEFINER exécutables par anon, search_path,
  leaked-password protection off).
- Bundles `staff/toolbox-app/dist/assets/*` hors pré-cache SW.
- Warning `failed to delete .git/worktrees/unruffled-euclid-4c2c65` à chaque fetch/push (bénin) →
  `git worktree prune` une fois les sessions fermées.
- Branches distantes obsolètes supprimables : `claude/compassionate-keller-ucoalh` (= PR #3), `cf-bisect`,
  `cloudflare/workers-autoconfig`. **Ne pas supprimer** `claude/wonderful-colden-130189`.

## Important failed attempts

- Test Playwright de `extern/` : un Service Worker enregistré au 1er chargement sert les vrais scripts
  et contourne `page.route` → désinscrire le SW + vider `caches` avant, et `route('**/sw.js', abort)`.
- Résolution de conflit de rebase refusée une fois par le classifieur de permissions (« ressources
  partagées ») tant que JC n'avait pas autorisé explicitement le rebase sur `main`.

## Next action

Fusionner la PR #12, exécuter v49 puis v50 (déjà validées dans une transaction annulée), vérifier les advisors
Supabase, puis préparer la fiche de tests réels pour JC.

## Read if needed

- `STATE.md` — backlog complet et état des branches.
- `DECISIONS.md` §« Sessions parallèles & versions (2026-09-28) ».
- `docs/superpowers/plans/2026-09-28-toolbox-qcm-fixes.md` — lot C.
- `CHANGELOG.md` §v4.51 à v4.53 ; `git show 0f35156` pour la branche comptes.
