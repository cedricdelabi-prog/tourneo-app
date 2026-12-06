import type { Metadata } from 'next';
import { LIEN_ANDROID_TOURNEO, LOGO_OFFICIEL_TOURNEO, NOM_TOURNEO } from '@/lib/marque-tourneo';
import Contenu from '@/components/DecouvrirTourneo';

const origineOfficielle = 'https://www.tourneo.org';
const title = 'Créer un tournoi en ligne gratuitement | Tourneo';
const description = 'Organisez gratuitement vos tournois sportifs : matchs, inscriptions par QR code, scores et classement en direct. Sur ordinateur, mobile et Android.';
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

const identite = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': origineOfficielle + '/#website',
      url: origineOfficielle + '/',
      name: NOM_TOURNEO,
      alternateName: 'Tourneo.org',
      inLanguage: 'fr',
      about: { '@id': origineOfficielle + '/#application' },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': origineOfficielle + '/#application',
      name: NOM_TOURNEO,
      url: origineOfficielle + '/',
      description,
      image: origineOfficielle + LOGO_OFFICIEL_TOURNEO,
      operatingSystem: 'Web, Android',
      applicationCategory: 'SportsApplication',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
      sameAs: LIEN_ANDROID_TOURNEO,
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(identite).replace(/</g, '\\u003c') }} />
      <Contenu />
    </>
  );
}
