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
