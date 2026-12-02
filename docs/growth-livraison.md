# Livraison Tourneo Growth — checklist
Branche : tourneo-growth-2026-12-02. Ne pas fusionner ni publier avant validation.
## Base de test
- SQL Growth admin : installé et vérifié (administrateur autorisé, compte ordinaire refusé).
- SQL clubs : installé et vérifié par transaction annulée (brouillon privé, publication, droits propriétaire, identifiant propriétaire non accessible aux anonymes).
- SQL modération : installé et vérifié par transaction annulée (superadmin uniquement, suspension invisible, rétablissement, deux actions journalisées).
## Préparation production
1. Comparer la branche Growth à la branche de production courante et résoudre les éventuels conflits.
2. Exécuter npm ci, npx tsc --noEmit, node tests/growth.cjs et npm run build ; lancer les tests existants de régression et de confidentialité.
3. Vérifier les écrans sur mobile et desktop : lien de création, inscription e-mail et Google, QR, exports carré/vertical, prévisualisation, annuaire privé/public et suspension, contact ambassadeurs.
4. Vérifier les paramètres Supabase de la base de production, sauvegarde et droits avant de migrer dans cet ordre : production_v2_growth_admin.sql, production_v2_growth_clubs.sql, production_v2_growth_clubs_moderation.sql. Ne pas appliquer avant décision de mise en production.
5. Tester une préversion isolée, sans toucher au domaine de production. Vérifier robots et sitemap en environnement cible.
6. Seulement après validation, regrouper la livraison Vercel. Vérifier le domaine officiel, les liens Android et les comptes existants.
## Limites
- Les tests SQL ont été exécutés sur tourneo-v2-test. Les tests applicatifs complets et le rendu des PNG restent à confirmer ; les workflows et builds Vercel n'ont pas fourni de validation.
- Les sources d'acquisition sont déclaratives, pas des clics ou des conversions automatiquement attribués. Pas de cookies publicitaires.
- L'annuaire est déclaratif, modération par fiche, pas de certification de club ni de sanction automatique du compte.
- Les candidatures ambassadeurs utilisent le formulaire de contact existant, pas de recrutement ni de publication automatique.
- Les 20 nouveaux guides de référencement sont en français ; l'indexation et le trafic ne sont pas garantis.
- Ne pas annoncer une campagne publiée : le compte Metricool connecté ne correspond pas à Tourneo.
