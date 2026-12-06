import type { Metadata } from "next";
import Link from "next/link";
import TourneoBrand from "@/components/TourneoBrand";
import { LIEN_ANDROID_TOURNEO } from "@/lib/marque-tourneo";

const questions = [
  ["Tourneo est-il gratuit ?", "Oui. Tourneo est actuellement gratuit et ne propose pas d’abonnement payant pour créer et gérer vos tournois sportifs."],
  ["Comment organiser un tournoi en ligne ?", "Créez un compte, choisissez votre sport et votre format, ajoutez les équipes, préparez les rencontres puis saisissez les scores pour suivre le classement."],
  ["Puis-je inscrire des équipes par QR code ?", "Oui. Ouvrez les inscriptions de votre tournoi puis partagez le lien ou le QR code d’inscription. Vous pouvez également générer une affiche de votre événement."],
  ["Comment calculer le nombre de matchs ?", "En championnat aller simple, n équipes jouent n × (n − 1) / 2 matchs. En élimination directe, comptez n − 1 matchs hors petite finale. Le calculateur de Tourneo permet d’estimer les rencontres et la durée."],
  ["Puis-je afficher les résultats sur une télévision ?", "Oui. Ouvrez l’affichage public sur un ordinateur relié à la télévision et saisissez les scores depuis votre appareil d’organisation."],
  ["Faut-il télécharger une application ?", "Non. Tourneo fonctionne dans un navigateur sur ordinateur ou téléphone. Une application Android est également disponible."],
  ["Tourneo et Torneo by Sofascore sont-ils la même application ?", "Non. Tourneo est accessible sur www.tourneo.org et dispose de sa propre application Android. Torneo by Sofascore est une autre plateforme."],
  ["Quels sports puis-je organiser ?", "Tourneo est conçu pour les tournois multisports, notamment le football, le basket, la pétanque, le badminton et le tennis de table."]
];

export const metadata: Metadata = {
  title: "FAQ Tourneo – Application gratuite de gestion de tournois",
  description: "Tourneo est-il gratuit ? Découvrez comment créer un tournoi, inscrire les équipes par QR code, calculer les matchs et afficher les scores.",
  alternates: { canonical: "https://www.tourneo.org/faq" },
  robots: { index: process.env.VERCEL_ENV === "production", follow: process.env.VERCEL_ENV === "production" }
};

export default function Page() {
  return <main className="v2-page"><div className="v2-shell" style={{ maxWidth: 880 }}>
    <header style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><Link href="/" aria-label="Accueil Tourneo"><TourneoBrand compact /></Link><Link href="/guides">Tous les guides</Link></header>
    <section className="v2-card"><span className="v2-eyebrow">Aide · Tourneo.org</span><h1>Questions fréquentes sur Tourneo</h1><p>Tout savoir pour organiser gratuitement votre prochain tournoi sportif.</p></section>
    {questions.map(([question, answer]) => <section className="v2-card" key={question}><h2>{question}</h2><p>{answer}</p></section>)}
    <section className="v2-card"><h2>À vous de jouer</h2><div style={{display:"flex",gap:12,flexWrap:"wrap"}}><Link className="tourneo-explicit-action" href="/login?mode=inscription">Créer mon tournoi gratuitement</Link><Link href="/guides/generateur-tournoi">Calculer mes matchs</Link><a href={LIEN_ANDROID_TOURNEO} rel="noopener noreferrer" target="_blank">Disponible sur Android</a></div></section>
  </div></main>;
}
