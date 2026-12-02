# Livraison Tourneo Growth — checklist
Branche : tourneo-growth-2026-12-02. Ne pas fusionner ni publier avant validation.
## Base de test
- SQL Growth admin : installé et vérifié (administrateur autorisé, compte ordinaire refusé).
- SQL clubs : installé et vérifié par transaction annulée (brouillon privé, publication, droits propriétaire, identifiant propriétaire non accessible aux anonymes).
- SQL modération : installé et vérifié par transaction annulée (superadmin uniquement, suspension invisible, rétablissement, deux actions journalisées).
- SQL Explore compte : installé et vérifié par transaction annulée (isolation, lien club, dépublication, alerte unique, file e-mail).
- SQL Explore worker : installé et vérifié (payload correct et annulation avant envoi après retrait du suivi, sans envoi réseau).
- SQL parrainage : installé et vérifié (attribution, auto-parrainage refusé, déduplication et retrait).
## Préparation production
1. Comparer la branche Growth à la branche de production courante et résoudre les éventuels conflits.
2. Exécuter npm ci, npx tsc --noEmit, node tests/growth.cjs, npm run test:alertes et npm run build ; lancer les tests existants de régression et de confidentialité.
3. Vérifier les écrans sur mobile et desktop : lien de création, inscription e-mail et Google, QR, exports carré/vertical, prévisualisation, annuaire privé/public et suspension, lien club-tournoi, restauration des favoris, parrainage e-mail et Google, alertes Explore avec réception réelle web/Android/e-mail sur appareils de test, contact ambassadeurs.
4. Vérifier les paramètres Supabase de la base de production, sauvegarde et droits avant de migrer dans cet ordre : production_v2_growth_admin.sql, production_v2_growth_clubs.sql, production_v2_growth_clubs_moderation.sql, production_v2_growth_explore_compte.sql, production_v2_growth_parrainage.sql, production_v2_growth_explore_worker.sql. Ne pas appliquer avant décision de mise en production.
5. Tester une préversion isolée, sans toucher au domaine de production. Vérifier robots et sitemap en environnement cible.
6. Seulement après validation, regrouper la livraison Vercel. Vérifier le domaine officiel, les liens Android et les comptes existants.
## Limites
- Les favoris peuvent être sauvegardés et restaurés entre appareils sur demande ; pas de synchronisation automatique continue.
- Les alertes Explore du compte se déclenchent sur une nouvelle insertion dans l’annuaire. L’acheminement réel reste à vérifier. Les suivis locaux restent distincts.
- La branche Growth désactive ses préversions automatiques Vercel ; ne réactiver que pour une validation isolée.
- Le parrainage est volontaire, sans récompense financière, lié à un compte confirmé de moins de sept jours. Le parrain voit uniquement des totaux.
- Les tests SQL ont été exécutés sur tourneo-v2-test. Les tests applicatifs complets et le rendu des PNG restent à confirmer ; les workflows et builds Vercel n'ont pas fourni de validation.
- Les sources d'acquisition sont déclaratives, pas des clics ou des conversions automatiquement attribués. Pas de cookies publicitaires.
- L'annuaire est déclaratif, modération par fiche, pas de certification de club ni de sanction automatique du compte.
- Les candidatures ambassadeurs utilisent le formulaire de contact existant, pas de recrutement ni de publication automatique.
- Les 20 nouveaux guides de référencement sont en français ; l'indexation et le trafic ne sont pas garantis.
- Ne pas annoncer une campagne publiée : le compte Metricool connecté ne correspond pas à Tourneo.

## Revue finale en cours
- Les liens d’événements des exports et boutons Growth utilisent l’origine publique autorisée du déploiement ; ne pas partager une préversion comme une URL de production.
- Les traductions Growth complètent le catalogue sans écraser les traductions existantes. Les tests i18n incluent ce catalogue et les champs textuels des cartes.
- Les résultats Explore précèdent les réglages de favoris et alertes.
- Pas de fusion de la PR #4 ni de build Vercel supplémentaire avant validation. La production sera livrée en un seul lot après contrôle complet.

## Acquisition commerciale
- Après les six migrations Growth, appliquer `production_v2_growth_acquisition.sql` uniquement après validation et autorisation de production.
- Migration testée sur la base de test : accès superadmin, refus utilisateur standard et anonyme, contrainte de relance en cas d'opposition. Transaction de vérification annulée.
- Interface Acquisition codée, contrôle navigateur et compilation complète à effectuer. Aucun envoi automatique, aucune campagne en production.
- Plan de lancement et sources institutionnelles : `docs/growth-lancement-100-tournois.md`.
