import type { Metadata } from 'next';
import Contenu from './page-content';
export const metadata: Metadata = {
 title: 'Guides et outils gratuits pour organiser un tournoi | Tourneo',
 description: 'Préparez vos tournois sportifs : guides par sport, calculateur de matchs, modèles de poules, tableaux à imprimer et conseils de planning.',
 alternates: { canonical: 'https://www.tourneo.org/guides' },
};
export default function Page(){return <Contenu/>;}
