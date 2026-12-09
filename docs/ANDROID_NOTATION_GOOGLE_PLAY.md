# Android — notation officielle Google Play

Branche dédiée à la coque publique existante (com.cedricdelabi.tourneo), sans modification du package V2 de test ni de la base de données. Le Web est servi par l’adresse historique tourneo-app.vercel.app, qui pointe vers la même production que www.tourneo.org ; conserver cette origine évite de changer le stockage des sessions des utilisateurs existants.

- Bibliothèque officielle Google Play Review 2.0.2, bridge Capacitor TourneoReview.
- Le résultat attempted indique seulement une tentative, jamais une note envoyée.
- Avant publication : vérifier le dernier versionCode dans Play Console et l'incrémenter, utiliser la clé d'envoi existante, synchroniser Capacitor, compiler et signer le bundle, puis tester via la piste interne Google Play. Ne jamais publier un bundle non testé.
- Ne pas réutiliser le package de test .v2 ni sa configuration Firebase pour la fiche publique.
- La fiche Google Play reste l'alternative pour les anciennes versions Android.

## Compilation de contrôle
La branche déclenche une compilation sans clé de production sur GitHub Actions (APK de debug et AAB non signé). Le versionCode 3 est provisoire : confirmer le plus grand code déjà utilisé dans Play Console, puis fournir -PTOURNEO_VERSION_CODE et -PTOURNEO_VERSION_NAME à Gradle avant signature. Le fichier issu du test ne doit pas être publié directement. Aucun secret n'est utilisé par ce workflow.
