# Tourneo V2 — Lot groupé des huit évolutions
Date : 30 novembre 2026

## Objectif
Une seule livraison Vercel après contrôles. Cette note distingue expressément une évolution locale/partielle d'une fonctionnalité serveur aboutie.

| Chantier | Réalisé dans le lot | Limites restantes avant une version complète |
| --- | --- | --- |
| 1 Planning intelligent | Prévisualisation du retard et comparaison indicative avec un terrain supplémentaire ; aucun match ni score modifié | Replanification collaborative réellement appliquée, gestion d'alertes de retard et contraintes terrain à confirmer |
| 2 Notifications | Vue des matchs restants et du rappel configuré ; accès aux préférences existantes | Les envois ciblés par changement de terrain ou départ de match ne sont **pas** ajoutés ici |
| 3 Pointage QR | Pointage manuel local par participant, sauvegarde navigateur, QR **d'inscription** réutilisant la route publique | Le QR d'inscription ne confirme **pas** une présence ; pointage QR sécurisé et synchronisation multiappareils restent à réaliser |
| 4 Espace joueur | Page Mes matchs améliorée : prochain match, terrain, progression et historique repliable ; vue par joueur dans le cockpit | Horaires exacts non présents dans la réponse existante du RPC, notifications joueur à compléter |
| 5 Bénévoles et arbitres | Gestion des arbitres existante clarifiée et sécurisée (confirmation retrait/rejet, panneaux plus lisibles) | Rôles bénévole/accueil dédiés et affectation par terrain exigeraient de nouvelles autorisations |
| 6 Connexion instable | Statut en ligne/hors ligne et instructions de reprise, sans confusion avec une synchronisation réussie | File de synchronisation et résolution des conflits déjà existantes à soumettre aux tests multiappareils |
| 7 Fin automatique | Raccourci protégé vers le bilan existant et copie manuelle d'un résumé partageable | Publication sociale automatique non ajoutée ; bilan cloud selon les règles de validation existantes |
| 8 Statistiques | Compteurs immédiats dans le centre opérationnel et accès à la page de statistiques multi-tournois | KPI de temps réel/opérationnels supplémentaires demandent des événements enregistrés de manière fiable |

## Précautions
- Pas de migration Supabase ni de mutation des scores dans le nouveau centre.
- Les présences locales ne constituent pas une preuve d'identité ; navigateur ou cache supprimé = données locales potentiellement perdues.
- L'écran joueur utilise l'API authentifiée déjà existante.
- Le planning supplémentaire est une simulation en lecture seule.
- La fonctionnalité de rappel reste subordonnée aux réglages de notification et au backend existant.
- Le code doit être validé avant toute publication : `npm run verify:release`.
- Tests manuels indispensables : iPhone Safari, Android Chrome, deux appareils concurrents, tournoi sans matchs, tournoi à 128 participants, score 0–0 en attente, tournoi terminé et connexion coupée.
- Ne pas déclencher de push sur `tourneo-v2-dev` avant la fin des tests ; cette branche active des builds Vercel. Éviter les déploiements multiples.

## Stabilisation du lot (sans déploiement)
- Pointage manuel local : recherche sans distinction d'accents, export CSV explicite, échappement anti-formule Excel. Le CSV indique **Non pointé**, jamais **Absent** sans constat.
- Rafraîchissement du pointage : ne recharge les présences locales qu'en cas de changement de tournoi ou de liste des identifiants ; les mises à jour de scores seules n'effacent pas l'affichage.
- Appels : texte du prochain match copiable avec heure indicative et terrain. Aucune notification n'est envoyée automatiquement.
- Espace joueur : distinction entre **match sans score**, **résultat complet en attente de validation**, et **saisie partielle** ; état de chargement lors de l'actualisation.
- Traductions ajoutées FR/EN/NL/DE pour les nouvelles actions de l'organisateur et les états de l'espace joueur.
- Tests source et unitaires complétés, toujours **à exécuter** avant de mettre à jour la branche suivie par Vercel.

## Contrôles de livraison étendus
La commande `npm run verify:release` couvre maintenant également les tests existants du mode hors ligne, de la synchronisation, de l'écran TV, des notifications externes et du bilan par e-mail. Les résultats restent à constater sur une copie exécutable de la branche préparée avant un push de production.
Le nouveau calcul pur `lib/suivi-joueur-v2.ts` est testé sur des scores à zéro, des saisies partielles, des matchs non validés et l'ordre des rencontres.

- Le suivi manuel des présences écoute maintenant les événements `storage` entre onglets du **même navigateur**. Ce n'est pas une synchronisation entre téléphones ni une preuve de présence.

## 2 décembre : pointage QR synchronisé (V2 test)
Le QR individuel d’une inscription acceptée contient uniquement l’identifiant du tournoi et de l’inscription, jamais le jeton de gestion privée. L’organisateur peut scanner ou saisir le code, vérifier le nom et confirmer manuellement via la RPC existante `tourneo_accueil_pointage` (contrôle d’accès serveur et écriture idempotente constatés sur la base de test). Le QR ne constitue pas une preuve d’identité ; présence physique à vérifier. Le pointage local des participants ajoutés manuellement reste distinct. La caméra physique, les tests navigateur et la compatibilité avec la base de production restent à valider. Aucun nouveau droit de production accordé.
