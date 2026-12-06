import type { Metadata } from 'next';
import Contenu from './page-content';

export const metadata: Metadata = {
  title: "Tournoi de ping-pong : poules et planning | Tourneo",
  description: "Organisez gratuitement un tournoi de tennis de table à 8, 12 ou 16 joueurs : poules, planning des tables, matchs et classement.",
  alternates: { canonical: 'https://www.tourneo.org/guides/tournoi-tennis-table' },
};

export default function Page() { return <Contenu />; }
