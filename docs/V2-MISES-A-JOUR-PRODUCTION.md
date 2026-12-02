# Tourneo V2 — mises à jour incrémentales après publication
Constat Vercel du 2 décembre 2026 : www.tourneo.org sert un déploiement READY de la branche tourneo-v2-dev, commit e52cfefa2e2c1b6458c2d42d268f25c21a8e5620 (dpl_DLL5Ty6r5pfp6nRUNRFQMe9RnQSg). La V2 est donc en production ; les anciennes procédures de bascule globale ne sont plus un chantier de développement.
 
## Évolutions à livrer
- La base de production existante dispose des tables d'inscriptions et des colonnes attendues par l'annuaire et le pointage. Lecture seule effectuée le 02/12 : les RPC d'annuaire et de pointage n'y existent pas encore.
- `docs/sql/annuaire_v2_proposition.sql` : déjà installé sur la base de test, publication volontaire uniquement. À valider puis installer en production par une migration additive séparée.
- `docs/sql/pointage_qr_v2_additif.sql` : variante de production réservée au propriétaire. Ne remplace pas la RPC plus étendue déjà présente en test. Test PGlite dédié ajouté, résultat CI à constater. Aucun bénévole n'est habilité automatiquement.
- Avant installation, vérifier cible et sauvegarde actuelle, absence de conflit de nom, permissions, absence de publication ou pointage automatique. Après installation, vérifier les droits et un scénario fictif autorisé, puis publier le build V2 avec ses variables de production.
- Ne pas réimporter les comptes et tournois existants. Ne pas supprimer la protection de connexion à la base. Le projet de test est indépendant.
- Les builds de prévisualisation du projet officiel échouent actuellement parce que la protection de connexion refuse leur environnement. Ce n'est pas une erreur TypeScript : le projet V2 Test compile correctement. Ne pas contourner en autorisant la base réelle dans les previews. Une livraison officielle doit être construite avec l'environnement Production, idéalement sans assigner le domaine avant contrôle et promotion.
- Les essais sur téléphones physiques, les notifications réellement reçues, le pointage par caméra et la synchronisation entre appareils restent à confirmer.

Aucune modification de base de production ni promotion réalisée dans cette étape.

## Contrôle en lecture seule du 2 décembre après déploiement 170a51f
Les fonctions public.tourneo_accueil_pointage, tourneo_mon_annuaire, tourneo_publier_annuaire et tourneo_rechercher_annuaire sont désormais présentes sur les deux bases. En production, seules les recherches annuaire sont exécutables anonymement ; les trois autres fonctions nécessitent le rôle authenticated. Les droits internes par propriétaire et les parcours réels restent à tester, et les notes historiques ci-dessus ne constituent plus un état actuel des installations. Aucun changement de base de production n'a été exécuté pendant ce contrôle.

## Lot préparé sans mise à jour des références Git
- Statistiques : distinguer tournois actifs, scores à confirmer, scores incomplets et matchs à jouer ; accéder aux tournois concernés et exporter les mêmes indicateurs. Les résultats anciens sans tableau de validation conservent leur traitement historique.
- Simulation de retard : même moteur que la replanification explicite, sans déplacer les matchs avec un score saisi. Cas historiques de scores manquants et scores partiels à zéro ajoutés aux tests.
- Aucune estimation de durée réelle ni d'absentéisme n'est introduite sans données fiables.
- Ne rattacher le commit à la branche de livraison qu'au moment du lot final ; l'exécution CI complète reste nécessaire.

## Lot joueur et appels (préparé sans déploiement)
- L’espace joueur utilise une classification stricte des scores entiers positifs ou nuls. Les données incohérentes ne sont plus affichées comme validées.
- Accès direct aux notifications et au match sur le planning partagé, sous réserve de sa disponibilité publique.
- Les appels non lus dont les canaux téléphone sont tous en échec/annulés, ou dont le seul canal externe est l’e-mail, figurent dans les appels à effectuer sur place. Les états Android, Web Push et e-mail sont présentés séparément. Aucun envoi automatique supplémentaire.
- Tests de régression ajoutés. Pas de modification SQL, de configuration Firebase ou de déploiement.

## Lot spectateur et synchronisation (sans déploiement)
- Classement public calculé sur les seuls scores valides et confirmés ; état des résultats visible sur les rencontres.
- Un score partiel ou invalide ne déclenche plus d'annonce du prochain match ; les identifiants d'équipe et de joueur sont pris en compte.
- Horodatage du dernier chargement réussi, indication de données non actualisées et reprise à la reconnexion/au retour au premier plan ; pause des interrogations périodiques hors ligne ou page masquée.
- Recherche des favoris et programme extensible au-delà de douze rencontres.
- Une confirmation cloud sans révision nouvelle et valide n'est plus considérée comme une sauvegarde réussie. Tests complémentaires ajoutés ; validation multiappareils réelle encore nécessaire.

## Lot communication et organisation (sans déploiement)
- Raccourcis du cockpit vers le bon modèle de résultats et sauvegarde avant ouverture des supports de communication depuis l'éditeur de tournoi. Verrou immédiat contre les doubles clics.
- QR d'inscription accessible depuis le hub, téléchargement SVG vectoriel 1024 px avec zone calme existante. Les affiches complètes restent signées Tourneo, avec le site et le lien Android.
- Annulation de la génération du ZIP sans publier un fichier incomplet, et abandon du rendu si la configuration a changé.
- Tests de routes internes, garde-fous de partage et export QR ajoutés. Compilation et tests navigateur nécessaires avant livraison.

## Finitions et régressions croisées
- Un indicateur de validation ancien sans score valide ne compte plus comme une victoire, un match terminé ou une nouvelle rencontre à annoncer. Il reste à corriger ; aucun résultat historique n'est réécrit.
- Les statistiques utilisent les mêmes validations historiques que le tournoi ; une liste explicite vide ou nulle ne valide aucun score automatiquement.
- Les manches partielles ne déclenchent pas de nouvelle affiche de rencontre ; les identifiants d'équipe servent de repli quand les listes de joueurs sont vides.
- Cartes statistiques et actions de communication compactées aux petits écrans ; tests joueur et statistiques enrichis en 320/390 px.
- Tests de suivi ajoutés au workflow de validation. Compilation complète encore requise.

## Prévol final
- La branche `stabilisation-v2-*` exécute les contrôles GitHub sans déploiement Vercel automatique. `tourneo-v2-dev` conserve son comportement actuel.
- Attendre la réussite des contrôles du SHA candidat avant toute mise à jour de la branche publique. Ne pas contourner les protections ni le quota de builds.

- Premier prévol du 02/12 : deux erreurs TypeScript corrigées (libellé du statut `saisie` dans le suivi organisateur, découpage de l’URL compatible avec la cible TypeScript existante). Aucun déploiement public avant réussite des contrôles.

- Second prévol : typage réussi. Le test historique du cockpit utilisait une validation sans score, désormais traitée comme anomalie. Le scénario valide contient maintenant un résultat 0–0 confirmé ; un second scénario vérifie explicitement la priorité de correction d'une confirmation incohérente. Les garde-fous applicatifs restent inchangés.
