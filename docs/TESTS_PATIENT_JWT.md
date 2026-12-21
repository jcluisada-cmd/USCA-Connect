# Tests à faire plus tard — session patient sécurisée (v4.56)

Fait le 2026-12-21 (par Claude, avec patient temporaire supprimé) : le jeton patient est accepté par la base (rôle `patient_app`), la clé publique ne lit plus `patients` ni `substances_patient`, un patient ne voit que sa propre ligne.

## Test à faire une fois la PR mergée et déployée (≈3 min)
1. Admin → créer un patient test (chambre `TEST1`, une date de naissance).
2. Sur téléphone, ouvrir l'app patient, se connecter avec cette chambre + date de naissance.
3. Vérifier que l'accueil, le programme et les fiches s'affichent comme avant.
4. Envoyer une alerte craving : elle doit apparaître côté soignant.
5. Si une page affiche une erreur : noter laquelle et le dire à Claude.
6. Supprimer le patient test depuis l'admin.
