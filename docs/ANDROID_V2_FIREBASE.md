# Android V2 — Firebase distinct de la V1

Le fichier `google-services.json` transmis le 27 novembre 2026 correspondait au package Android de la **V1** (`com.cedricdelabi.tourneo`). Il ne convient **pas** au binaire V2 (`com.cedricdelabi.tourneo.v2`).

La V2 est branchée sur **Supabase V2 `kmjfmjhdnokkaiolxiin`** et sur le projet Firebase **`tourneo-ff779`**. Ni l’APK V1 ni la branche `main` ne doivent être modifiés.

## Configurer le binaire Android V2

1. Dans la console Firebase, ouvrir **`tourneo-ff779` → Paramètres du projet → Vos applications**.
2. **Ajouter une application Android** supplémentaire, avec l’identifiant exact `com.cedricdelabi.tourneo.v2`. Conserver l’application V1 existante sans changement.
3. Télécharger le nouveau **`google-services.json`** de cette application V2.
4. Placer **localement** le fichier dans `android/app/google-services.json`. Il est ignoré par Git et ne doit pas être envoyé dans un commit, car l’APK est compilé avec les paramètres locaux.
5. À la racine du projet, exécuter `node scripts/verifier-firebase-v2.cjs` : le contrôle refuse les fichiers V1, un projet Firebase erroné ou un fichier incomplet.
6. Compiler et installer l’APK de test V2 (identifiant `com.cedricdelabi.tourneo.v2`) sur un téléphone Android réel. Garder l’APK V1 intact.
7. Sur l’APK V2 : **Profil → Alertes sur mes appareils → Notifications Android → Activer**. Autoriser les notifications.
8. Vérifier dans **Supabase V2 uniquement** que l’appareil Android V2 est inscrit, puis envoyer **une alerte de test avec l’application fermée**. Le statut « transmis » du worker ne constitue pas une preuve de réception.

## Ce qui est déjà en place

- `android/app/build.gradle` refuse la configuration d’une application Android qui ne correspond pas à `com.cedricdelabi.tourneo.v2`.
- `lib/android-push.ts` vérifie également que le projet Firebase de l’APK correspond à celui annoncé par le serveur.
- Le service `notifications-tourneo` et les secrets d’envoi restent sur Supabase V2.
- `android/.gitignore` empêche l’ajout accidentel de `google-services.json` au dépôt.

**Limite :** tant que le nouveau fichier n’a pas été créé et qu’un APK V2 n’a pas été installé, les notifications Android natives ne peuvent pas être déclarées testées.
