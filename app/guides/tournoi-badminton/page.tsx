import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "Organiser un tournoi de badminton gratuit | Tourneo",
  description: "Préparez vos poules de badminton, calculez le nombre de matchs et le planning des terrains, puis gérez les résultats gratuitement avec Tourneo.",
  alternates: {"canonical":"https://www.tourneo.org/guides/tournoi-badminton","languages":{"fr":"https://www.tourneo.org/guides/tournoi-badminton","en":"https://www.tourneo.org/guides/tournoi-badminton/en","de":"https://www.tourneo.org/guides/tournoi-badminton/de","nl":"https://www.tourneo.org/guides/tournoi-badminton/nl","x-default":"https://www.tourneo.org/guides/tournoi-badminton"}},
};

export default function Page() {
  return <main style={{ maxWidth: 840, margin: 'auto', padding: '48px 20px', color: 'white', lineHeight: 1.7 }}>
    <Link href="/guides">← Tous les guides</Link>
    <nav aria-label="Languages"><Link href="/guides/tournoi-badminton" lang="fr">Français</Link> · <Link href="/guides/tournoi-badminton/en" lang="en">English</Link> · <Link href="/guides/tournoi-badminton/de" lang="de">Deutsch</Link> · <Link href="/guides/tournoi-badminton/nl" lang="nl">Nederlands</Link></nav>
    <h1>Comment organiser un tournoi de badminton ?</h1>
    <p>Pour un tournoi amical en club, choisissez le simple ou le double, le nombre de terrains et les règles de chaque rencontre avant les inscriptions.</p>
    <h2>Exemple : 16 joueurs en simple</h2>
    <p>Quatre poules de quatre joueurs produisent six matchs par poule, soit 24 rencontres. Si les deux premiers de chaque poule se qualifient, les quarts, demi-finales et finale ajoutent sept matchs, soit 31 rencontres au total.</p>
    <h2>Préparer le planning</h2>
    <p>Avec quatre terrains et des créneaux de 20 minutes, les 24 matchs de poule occupent au minimum six créneaux, soit deux heures. Prévoyez les pauses, les retards et trois créneaux supplémentaires pour les trois tours de la phase finale.</p>
    <h2>Gérer les inscriptions et le classement</h2>
    <p>Annoncez vos règles de score et de départage avant le premier match. Avec Tourneo, ajoutez les joueurs, préparez les rencontres et saisissez les résultats au fil du tournoi.</p>
    <h2>Combien de matchs pour 8, 12 ou 16 joueurs ?</h2><ul><li>8 joueurs : deux poules de quatre, 12 matchs de poules puis 3 matchs de phase finale si quatre joueurs se qualifient.</li><li>12 joueurs : trois poules de quatre, 18 matchs de poules puis 7 matchs si huit joueurs se qualifient.</li><li>16 joueurs : quatre poules de quatre, 24 matchs de poules puis 7 matchs si huit joueurs se qualifient.</li></ul><p><Link href="/guides/generateur-tournoi">Calculer gratuitement mes matchs et ma durée</Link> · <Link href="/guides/organiser/8-equipes">Planning pour 8 participants</Link> · <Link href="/guides/organiser/16-equipes">Planning pour 16 participants</Link></p><p><Link href="/login?mode=inscription">Créer gratuitement mon tournoi de badminton</Link> · <Link href="/formats-tournoi">Comparer les formats</Link></p>
  </main>;
}
