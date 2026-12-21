# STATE — USCA Connect

> État actuel du projet. Pas un historique — voir `CHANGELOG.md` / `CLAUDE_ARCHIVE.md` pour ça.
> Dernière vérification : 2026-12-21 (v4.58, PR #12 ; BDD live interrogée via le MCP Supabase).

## Version courante

**v4.59** (2026-12-21, SW `usca-v4.59`) — formulaires officiels Épinettes et La Concorde remplis automatiquement (volets patient et médecin, 100 % navigateur). Autres cliniques : à ajouter quand JC fournit leurs PDF.

**v4.58** (2026-12-21, PR #12, SW `usca-v4.58`) — correctifs des anciennes PR #5/#6 repris (Toolbox par rôle,
dates locales, SW durci, XSS post-cure, CORS des Functions), mode tuteur externe réservé médecins/IDE/admin,
migrations v49 (données patients refusées à l'étudiant IDE ; patient_app limité à id/nom/email/role de `profiles`)
et v50 (fonctions SECURITY DEFINER fermées à anon), ancien `module_post-cure/` retiré.
Avant : v4.54 comptes côté serveur, v4.55 connexion patient signée + push verrouillé, v4.56 rôle `patient_app`
+ RLS par patient (v46-v48), v4.57 nettoyage Toolbox. Détail : `CHANGELOG.md`.

Le plan `docs/superpowers/plans/2026-06-18-tailwind-precompile.md` est **clos** malgré ses cases non cochées : se fier à `CHANGELOG.md` et `git log`. Ignorer `.claude/worktrees/*` (worktrees obsolètes, hors périmètre).

## Fonctionnalités terminées (aperçu — détail dans `MODULES.md`)

- Login unifié (`index.html`) : onglets Patient/Soignant, mode dev, splash, bannière WebView iOS.
- Module Patient (`patient/`) : 9 cartes + post-cure, bouton craving.
- Module Soignant (`admin/`) : Dashboard + Toolbox (iframe) + Planning.
- Module Externe (`extern/`) : dashboard lecture seule + QCM EDN + mode tuteur.
- Module Livret IFSI (`etudiant/`) : SPA 14 chapitres, vue tuteur, export HTML.
- Module Post-cure (P8) : 100% local non-HDS, aucune donnée patient serveur.
- Dashboard PdS (`pds/`) : livré v4.39, sous-app + Cushman + transmissions.
- Toolbox V1 : 4 grandes + 5 petites cartes, dark mode sync, **migrée Vite** (v4.44, fin Babel in-browser).
- **Chantier modernisation incrémentale** : étape 1 (Toolbox→Vite, v4.44) ✅, étape 2 (dark
  mode sans reload, v4.45) ✅, étape 3 (Tailwind pré-compilé, v4.49) ✅. Reste étape 4 (Workbox) — voir À FAIRE.

## En cours

- **v4.58 / PR #12** : à fusionner, puis exécuter v49 et v50 (testées le 2026-12-21 dans une transaction annulée :
  étudiant IDE → 0 patient, externe/IDE → tous, patient → sa ligne seulement).
- **À faire par JC (Supabase)** : décocher « Allow new users to sign up » ; changer le mot de passe PdS s'il ne l'a pas été ;
  « Leaked password protection » si le plan le permet. Tests réels : création de compte, push de bout en bout,
  connexion patient (`docs/TESTS_PATIENT_JWT.md`).
- **Post-cure — remplir le PDF propre à chaque clinique** (souhait JC 2026-12-21) : PDF vierge déposé dans l'app,
  rempli dans le navigateur (pdf-lib) à partir des volets patient/médecin, rien côté serveur. En attente de 2-3 PDF exemples.
- **Plan `2026-09-28-toolbox-qcm-fixes.md`** : lot C (contenu QCM EDN) à faire — **validation clinique JC
  requise avant commit** (diff lisible avant/après).
- Plan d'ensemble des chantiers (2026-12-21) : doc « USCA Connect — chantiers restants et pistes d'amélioration »
  (Claude Docs, lien dans la mémoire projet).

## Git — état local

- `main` = prod (Cloudflare Pages). Branches de travail Claude : `claude/project-thread-*` (une par fil).
- PR #1 (Cloudflare Workers autoconfig, avril), #5 et #6 (reprises dans #12) : fermées le 2026-12-21.
- Non commités volontairement : `.claude/settings.local.json`, `.claude/launch.json` (dans `.gitignore`).

## À FAIRE (backlog actif)

### Sécurité & exploitation — audit 2026-09-22 (vérifié sur la BDD live + code)

- [x] ✅ v4.50 — 🔴 `functions/api/delete-user.js:38-44` : vérifie seulement la *présence* du header Authorization,
  ni validité JWT ni `is_admin` → n'importe qui peut supprimer un compte soignant (UUIDs visibles via
  `contenus_partages.cree_par`, lisible en anon). Fix : `GET /auth/v1/user` + contrôle `profiles.is_admin`.
- [x] ✅ v4.56 (v46-v48, rôle patient_app) — 🔴 (**reporté par JC 2026-09-22** — implications sur la connexion patient à mesurer avant d'agir) RLS `patients_select_all` (USING true, rôle public) : table patients lisible avec la clé anon,
  y compris le couple chambre + DDN = identifiants de connexion patient. Fix : RPC `verify_patient`
  SECURITY DEFINER, SELECT table réservé à `authenticated`. Idem `substances_patient_select_all`.
- [ ] ~~🔴 `affiche-equipe.html:164` publique avec le mot de passe staff commun~~ — **choix JC 2026-09-22 : conservé volontairement en ligne**, ne pas re-proposer.
- [x] ✅ v4.51 + v42 exécutée — 🔴 `profiles` : tout compte connecté pouvait modifier `role`/`is_admin` de n'importe quel profil.
- [x] ✅ v4.54 + v43 — 🔴 Fermer l'INSERT client sur `profiles` + inscription publique : branche `wonderful-colden` (v4.54) + v43 — voir « En cours ».
- [x] ✅ v4.58 (décision JC 2026-12-21 : médecins + IDE + admin) — 🟡 Mode tuteur `extern/?preview=tuteur` (`extern/index.html` ~l.789) accepte ide/pharmacien/psychologue/secrétaire,
  la doc dit « médecin/admin » → **décision JC** : restreindre le code ou corriger la doc.
- ✅ **2026-12-21 — v4.54/v4.55 déployées, v43 + v45 exécutées** (PR #7, #8) : comptes soignants créés côté serveur, `patient-login` / `patient-push` / `send-push` authentifié (testés avec un faux patient supprimé : clé publique seule → 401, jeton patient limité aux médecins). **Non testé en conditions réelles** : création d'un compte depuis admin → Comptes, push de bout en bout. **À faire par JC** : décocher « Allow new users to sign up » (Supabase Auth). Si la création de compte échoue : vérifier `SUPABASE_SERVICE_ROLE_KEY` dans Cloudflare Pages.
- [x] ✅ 2026-12-21 — 🟠 `push_subscriptions` + `send-push` ouvert à la clé publique : **v4.55 / v45 (PR en cours, 2026-12-19)** — `patient-login`, `patient-push`, `send-push` authentifié. Reste (point 3b) : policies `public` des autres tables du patient à migrer vers un rôle `patient_app` signé (JWT), puis fermer `patients_select_all`.
- [~] 🔴 **Lot 0 audit Gemini (2026-12-19, branche `claude/project-thread-oh61bq`)** : migration v44 (policies `FOR ALL true` sur push_last_message*/push_reminders_sent*) **exécutée le 2026-12-19** ; clé privée VAPID publiée dans `SETUP_PUSH.md` → **rotation faite le 2026-12-19** (secrets Supabase + clé publique dans les pages, `push_subscriptions` vidée ; SW `usca-v4.53.1`) ; mot de passe PdS publié → **à changer** ; `_headers` + `_redirects` (fichiers internes bloqués).
- [ ] 🟠 `contenus_partages` SELECT/INSERT `true` — risque déjà accepté (DECISIONS v4.42), à réévaluer.
- [x] ✅ 2026-09-22 — v41 exécutée (bloc 1 et 2 par JC, VACUUM par Claude) : **BDD 288 Mo → 20 Mo**, job `usca-purge-cron-history` (03:15 UTC) actif. Était : BDD 288 Mo dont 101 Mo `cron.job_run_details` (218 k lignes depuis avril, cron à la minute,
  jamais purgé) + 168 Mo de bloat `net._http_response`. Fix : purge >7 j + job de purge planifié +
  `VACUUM FULL net._http_response`.
- [x] ✅ v4.50 (→ `@2.117.0`) — 🟠 CDN flottant `@supabase/supabase-js@2` sur les 6 pages racine → épingler une version exacte.
- [x] ✅ v4.50 (react/react-dom de l'ancienne toolbox.html épinglés 18.3.1 ; fichier conservé pour les liens `lien_toolbox` du livret IFSI) — 🟠 `extern/index.html:739` et `etudiant/index.html:188` chargent encore l'ancienne `staff/toolbox.html`
  (Babel in-browser + `react@18` flottant unpkg) — la migration Vite v4.44 n'a couvert que `admin/`.
- [~] 🟡 SW : shared/module-visibility.js + modules-config.js ajoutés v4.50 ; reste bundles `toolbox-app/dist/assets/*` hors pré-cache.
- [~] 🟡 (v50 : fonctions fermées à anon ; reste leaked-password + initplan) Advisors Supabase : `save_volet_patient`/`rls_auto_enable` SECURITY DEFINER exécutables par anon,
  search_path mutable, leaked-password protection désactivée, 63 `auth_rls_initplan`.

### MetaboScope (prioritaire — voir `METABOSCOPE_APP.md` pour la roadmap complète)

- **Décision 2026-05-08** : `metaboscope/` dans USCA-Connect = source unique (repo d'origine figé).
- [x] Chantier A — Import docs/audits (livré 2026-05-08).
- [x] **Phase B — Intégration iframe Toolbox** : en réalité déjà livrée (constaté par l'audit du 2026-09-22) —
  iframe `../metaboscope/dist/index.html` dans `staff/toolbox-app/src/App.jsx:1467-1479`, pré-cache `sw.js:74-76`,
  bundles servis en prod (200). L'item « P0 bloquant » était périmé.
- [x] Chantier C — UX & cohérence USCA (livré v4.29→v4.33). C.3/C.4 abandonnés 2026-05-09.
- [ ] **Chantier B — Couverture v1.1** (P2) : ingestion ~30 molécules 1ère vague (anticoagulants
  oraux directs, statines, antifongiques azolés, immunosuppresseurs, macrolides). Arbitrer 30
  conflits puissance avant ingestion.
- [ ] **Chantier D — Workflow décisionnel** (P2) : Mode Ordonnance, suggestions alternatives,
  calculateurs combinés, bookmarks localStorage.
- [ ] **Chantier E — Couverture addicto avancée** (P3) : scénarios précâblés, PGx actionnable, veille NPS.
- [ ] **Chantier F — Hygiène technique** (P5) : décision build dist/, SW pré-cache bundles hashés, tests, a11y, perf.
- [ ] **6 décisions à trancher avec JC** avant exécution — voir `METABOSCOPE_APP.md` §8.

### Notifications push

- [ ] **V2 médecins — étape suivante** : étendre aux séances de thérapie complémentaire (V1 shippée v3.99).

### Chantier modernisation incrémentale

- [ ] **Étape 4 — Workbox** (dernière étape, pas encore planifiée en détail).

### Tech debt (priorité basse)

- [ ] Planning A/B stocké en BDD (aujourd'hui dupliqué client + cron).
- [ ] Silence soignant configurable par profil (`profiles.push_quiet_hours JSONB`).
- [ ] Toolbox — latence résiduelle (partiellement résolue par Vite v4.44 + CSS vars v4.45).

### Features applicatives (non planifiées dans l'immédiat)

- [ ] Formulaire pré-admission QR code salle d'attente.
- [ ] Annuaire patients post-sortie.
- [ ] UI "Mes appareils de confiance".
- [ ] Livret IFSI — export PDF (P4).
- [ ] Ressources Toolbox — GitHub Action régénération `index.json`.
- [ ] Toolbox — Fiches Expert hors antipsychotiques (BZD, TSO, thymorégulateurs, stimulants, antidépresseurs).
