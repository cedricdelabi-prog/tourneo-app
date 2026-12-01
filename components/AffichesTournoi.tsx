"use client";
import Link from 'next/link';
import {tr,useLangue} from '@/lib/langue';
export default function AffichesTournoi({id}:{id:string}){
 useLangue();const base=`/tournoi/${id}`;
 const cartes=[
  [`${base}/affiche#pack-communication`,'Pack Communication Tourneo','Un ZIP avec vos affiches et textes de publication'],
  [`${base}/tv`,'Écran TV','Résultats, appels et pauses sur un deuxième écran.'],
  [`${base}/inscriptions`,'Inscriptions en ligne','Ouvrir les inscriptions et gérer les demandes'],
  [`${base}/affiche?modele=inscriptions&format=A4`,'Annoncer le tournoi','Date, lieu et inscriptions'],
  [`${base}/affiche?modele=inscriptions&format=social`,'Réseaux sociaux (1080 × 1350)','Date, lieu et inscriptions'],
  [`${base}/affiche?modele=inscriptions&format=carre`,'Carré (1080 × 1080)','Date, lieu et inscriptions'],
  [`${base}/affiche?modele=inscriptions&format=story`,'Story (1080 × 1920)','Date, lieu et inscriptions'],
  [`${base}/affiche?modele=inscriptions&format=story&campagne=compte`,'Compte à rebours / jour J','Campagne de communication'],
  [`${base}/affiche?modele=inscriptions&format=social&campagne=places`,'Dernières places','Campagne de communication'],
  [`${base}/affiche?modele=inscriptions&format=flyersA6`,'4 flyers A6 à découper','Une feuille A4 pour distribuer les inscriptions.'],
  [`${base}/pronostics/affiche`,'Affiche spectateurs','Un QR code pour participer aux pronostics.'],
  [`${base}/affiche?modele=animation&format=social&animation=equipe`,'Présentation participant','Présenter les participants et les rencontres'],
  [`${base}/affiche?modele=animation&format=story&animation=rencontre`,'Prochaine rencontre','Présenter les participants et les rencontres'],
  [`${base}/affiche?modele=animation&format=carre&animation=score`,'Affiche score validé','Présenter les participants et les rencontres'],
  [`${base}/affiche?modele=resultats&format=A4`,'Présenter les résultats','Classement et remerciements'],
  [`${base}/affiche?modele=resultats&format=story&celebration=champion`,'Affiche champion','Affiche de célébration'],
  [`${base}/affiche?modele=resultats&format=social&celebration=podium`,'Affiche podium','Affiche de célébration'],
  [`${base}/affiche?modele=resultats&format=social&celebration=merci`,'Remerciements','Affiche de célébration'],
  [`${base}/affiches/resultats`,'Résultats par journée ou phase','Journées, quarts, demies et finale, sur plusieurs pages lisibles.'],
 ];
 return <section className="v2-card"><span className="v2-eyebrow">Tourneo</span><h2>{tr('Communication du tournoi')}</h2><p>{tr('Retrouvez ici tous les supports pour vos joueurs, vos spectateurs et votre club.')}</p><div className="tourneo-affiches-hub">{cartes.map(([href,titre,description])=><Link key={href} href={href} style={{borderTop:`3px solid ${href.includes('resultats')?'#F6CB68':href.includes('pronostics')?'#C5B3FF':'#19D3D7'}`}}><span aria-hidden="true">↗</span><h3>{tr(titre)}</h3><p>{tr(description)}</p><strong>{tr('Ouvrir')}</strong></Link>)}</div></section>;
}
