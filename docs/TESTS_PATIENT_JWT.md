# Tests à faire plus tard — session patient sécurisée (étape 1)

Rien n'est cassé tant que ces étapes ne sont pas faites : le client patient continue d'utiliser la clé publique.

## Pour activer (≈5 min, une seule fois)
1. Supabase → Project Settings → JWT Keys (ou « API » → JWT Settings) → copier le **Legacy JWT secret**.
2. Supabase → Edge Functions → Secrets → modifier `PATIENT_JWT_SECRET` et coller cette valeur. Enregistrer.
3. Dans `shared/supabase.js`, la ligne `window.USCA_PATIENT_PGRST === true` doit être activée : demander à Claude de le faire (après étape 2).

## Test de contrôle (après activation)
1. Sur téléphone, ouvrir l'app patient, se connecter (chambre + date de naissance d'un patient test créé depuis l'admin).
2. Vérifier que l'accueil, le programme et l'envoi d'un message/alerte fonctionnent comme avant.
3. Si une page patient affiche une erreur : noter laquelle et le dire à Claude, rien d'autre.
