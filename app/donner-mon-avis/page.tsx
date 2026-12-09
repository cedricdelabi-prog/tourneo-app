"use client";
import {LIEN_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
import TourneoNav from '@/components/TourneoNav';
import {tr,useLangue} from '@/lib/langue';
export default function DonnerMonAvis(){
 useLangue();
 return <main className="v2-page"><div className="v2-shell"><TourneoNav/><section className="v2-card"><h1>{tr('Noter Tourneo sur Google Play')}</h1><p>{tr('Les notes et avis publics sont déposés sur la fiche officielle Google Play par les utilisateurs éligibles. Tourneo ne recueille pas de note interne.')}</p><a href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer">{tr('Ouvrir Google Play')}</a><p className="tourneo-tool-note">{tr('Sur iPhone, la version Web ne peut pas recevoir d’avis Apple App Store.')}</p></section></div></main>;
}
