import type {Metadata} from "next";
import Calculateur from "./calculateur";
import Link from "next/link";
import TourneoBrand from "@/components/TourneoBrand";
export const metadata:Metadata={
 title:"Générateur de tournoi gratuit | Tourneo",
 description:"Calculez gratuitement le nombre de matchs et la durée de votre tournoi de 2 à 64 équipes, en championnat, en poules ou en élimination directe.",
 alternates:{canonical:"https://www.tourneo.org/guides/generateur-tournoi"},
 robots:{index:process.env.VERCEL_ENV==="production",follow:process.env.VERCEL_ENV==="production"}
};
export default function Page(){return <main className="v2-page"><div className="v2-shell"><Link href="/"><TourneoBrand compact/></Link><p><Link href="/guides">Tous les guides</Link></p><section className="v2-card"><span className="v2-eyebrow">Outil gratuit · sans compte</span><h1>Générateur de tournoi : préparez vos matchs</h1><p>Estimez le nombre de rencontres, choisissez votre format et calculez le temps de jeu nécessaire pour vos terrains.</p><Calculateur/></section><section className="v2-card"><h2>Comment choisir son format ?</h2><p>Le championnat fait jouer chaque équipe contre toutes les autres. L’élimination directe est plus rapide mais ne garantit pas plusieurs matchs. Les poules répartissent les rencontres avant une éventuelle phase finale.</p><p><Link href="/guides/duree-tournoi">Prévoir les pauses et rotations</Link></p><h2>Exemples selon le nombre d’équipes</h2><ul>{[4,6,8,10,12,16,32].map(n=><li key={n}><Link href={`/guides/organiser/${n}-equipes`}>Planning de tournoi à {n} équipes</Link></li>)}</ul><p><Link href="/guides/organiser/poules">Créer des poules</Link> · <Link href="/guides/organiser/elimination-directe">Tableau à élimination directe</Link> · <Link href="/ressources-tournoi/fr">Modèles gratuits à imprimer</Link></p><Link href="/login?mode=inscription&amp;retour=%2Ftournoi%2Fnouveau&amp;utm_source=tourneo&amp;utm_medium=seo&amp;utm_campaign=generateur" className="tourneo-explicit-action">Créer mon tournoi sur Tourneo</Link></section></div></main>}
