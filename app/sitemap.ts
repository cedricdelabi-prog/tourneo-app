import type { MetadataRoute } from 'next';
import {languesRessources} from '@/lib/ressources-tournoi';
import {guidesCroissance,lienGuideCroissance} from '@/lib/guides-croissance';

const origine = 'https://www.tourneo.org';
const pagesPubliques = ['/', '/guides', '/faq', '/guides/generateur-tournoi', '/decouvrir', '/clubs', '/ambassadeurs', '/formats-tournoi', '/aide', '/contact', '/guides/organiser-tournoi', '/guides/nombre-matchs', '/guides/duree-tournoi', '/guides/egalites-classement', '/guides/tournoi-foot', '/guides/tournoi-foot/en', '/guides/tournoi-foot/de', '/guides/tournoi-foot/nl', '/guides/tournoi-petanque', '/guides/tournoi-flechettes', '/guides/tournoi-tennis-table', '/guides/tournoi-gaming', '/guides/outils-et-olympiades', '/guides/tournoi-badminton', '/guides/tournoi-badminton/en', '/guides/tournoi-badminton/de', '/guides/tournoi-badminton/nl'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.VERCEL_ENV !== 'production') {
    return [];
  }

  return [...pagesPubliques,...languesRessources.map(l=>'/ressources-tournoi/'+l),...languesRessources.map(l=>'/communication/'+l),...guidesCroissance.map(g=>lienGuideCroissance(g.slug))].map((page, index) => ({
    url: new URL(page, origine).toString(),
    changeFrequency: 'weekly' as const,
    priority: index === 0 ? 1 : 0.6,
  }));
}