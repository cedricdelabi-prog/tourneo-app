# Android — notation officielle Google Play

Branche dédiée à la coque publique existante (com.cedricdelabi.tourneo), sans modification du package V2 de test ni de la base de données. Le Web est servi par www.tourneo.org.

- Bibliothèque officielle Google Play Review 2.0.2, bridge Capacitor TourneoReview.
- Le résultat attempted indique seulement une tentative, jamais une note envoyée.
- Avant publication : vérifier le dernier versionCode dans Play Console et l'incrémenter, utiliser la clé d'envoi existante, synchroniser Capacitor, compiler et signer le bundle, puis tester via la piste interne Google Play. Ne jamais publier un bundle non testé.
- Ne pas réutiliser le package de test .v2 ni sa configuration Firebase pour la fiche publique.
- La fiche Google Play reste l'alternative pour les anciennes versions Android.
