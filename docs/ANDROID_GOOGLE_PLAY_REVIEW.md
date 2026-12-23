# Tourneo Android : avis Google Play

Branche dédiée à la coque Android de production, **sans déploiement Vercel**.
Le site déjà chargé par l'application (`https://tourneo-app.vercel.app`) possède
le composant DemandeAvisTourneo et invoque `TourneoReview.requestReview()` sur Android.
L'identifiant de l'application reste `com.cedricdelabi.tourneo`, différent de celui de
l'application V2 de test. Aucune note n'est enregistrée par Tourneo.

## Préparer la mise à jour
1. Dans Play Console, vérifier le plus grand code de version utilisé (tous canaux).
   Choisir un code strictement supérieur. Le 23/12/2026, Play Console affichait le code 7 (1.6) en production et aucun code supérieur dans les derniers bundles. Le prochain code préparé est 8 (1.7) ; vérifier de nouveau au moment de publier.
2. Compiler avec JDK 21, Node 24, SDK Android 36 :
   `npm ci`, `npx cap sync android`, puis dans android
   `./gradlew bundleRelease -PtourneoVersionCode=8` (remplacer 8 si nécessaire).
   Sur Windows utiliser gradlew.bat. L'artefact de CI n'est PAS signé.
3. Dans Android Studio, Build > Generate Signed Bundle / APK > Android App Bundle,
   choisir la clé d'importation déjà associée à Tourneo (ne jamais la déposer dans Git).
   Vérifier le code de version avant génération du bundle signé.
4. Mettre le bundle signé dans un test interne Google Play ; installer depuis Play Store
   avec un compte testeur n'ayant pas déjà évalué l'app.
5. Avec un compte Tourneo de test qui a terminé un tournoi, retourner au tableau de bord et patienter 8 secondes. L'autre parcours reste permis après 3 jours de visite, 2 jours d'utilisation d'un tournoi et au moins 7 jours depuis la première utilisation suivie. Un report de 90 jours et un refus définitif restent respectés. Pour un test accéléré, utiliser
   des données locales de test ou une version de développement uniquement, jamais modifier
   les données d'un vrai utilisateur. Vérifier la carte officielle et le retour normal
   même après fermeture. Vérifier aussi le lien manuel vers Google Play.
6. Si le test est bon, publier la nouvelle version en production via Play Console.
   La carte est contrôlée par Google (quota et éligibilité). Son affichage, le dépôt
   et la visibilité publique d'un avis ne sont pas garantis.

Documentation : https://developer.android.com/guide/playcore/in-app-review/test
