import type { Metadata } from 'next';
import Contenu from '@/components/DecouvrirTourneo';

const origineOfficielle = 'https://www.tourneo.org';
const title = 'Tourneo – Logiciel gratuit de gestion de tournois sportifs';
const description = 'Créez gratuitement vos tournois sportifs : poules, planning, inscriptions QR code, classements, scores en direct et affichage TV. Disponible sur web et Android.';
const estProduction = process.env.VERCEL_ENV === 'production';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: origineOfficielle },
  robots: { index: estProduction, follow: estProduction },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: origineOfficielle,
    siteName: 'Tourneo',
    title,
    description,
    images: [{ url: origineOfficielle + '/tourneo-officiel.png', alt: 'Logo officiel de Tourneo' }],
  },
  twitter: {
    card: 'summary',
    title,
    description,
    images: [origineOfficielle + '/tourneo-officiel.png'],
  },
};

export default function Page() { return <Contenu />; }
