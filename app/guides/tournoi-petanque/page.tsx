import type { Metadata } from 'next';
import Contenu from './page-content';

export const metadata: Metadata = {
  title: "Organiser un concours de pétanque | Tourneo",
  description: "Préparez gratuitement un concours de pétanque : doublettes ou triplettes, poules, nombre de parties, terrains et classement.",
  alternates: { canonical: 'https://www.tourneo.org/guides/tournoi-petanque' },
};

export default function Page() { return <Contenu />; }
