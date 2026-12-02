"use client";
import Link from 'next/link';
import {tr,useLangue} from '@/lib/langue';
export default function AffichesTournoi({id}:{id:string}){
 useLangue();const base=`/tournoi/${id}`,affiche=base+'/affiche';
 const groupes=[
 {titre:'Avant le tournoi',description:'Préparer les inscriptions et la campagne.',cartes:[
 [affiche+'?modele=inscriptions&format=social','Annoncer le tournoi','Date, lieu et inscriptions'],
 [affiche+'?modele=inscriptions&format=story&campagne=compte','Compte à rebours / jour J','Campagne de communication'],
 [affiche+'?modele=inscriptions&format=social&campagne=places','Dernières places','Campagne de communication'],
 [affiche+'?modele=inscriptions&format=flyersA6','4 flyers A6 à découper','Une feuille A4 pour distribuer les inscriptions.'],
 [base+'/inscriptions','Inscriptions en ligne','Ouvrir les inscriptions et gérer les demandes'],
 [base+'/pronostics/affiche','Affiche spectateurs','Un QR code pour participer aux pronostics.']]},
 {titre:'Pendant le tournoi',description:'Présenter les équipes, les rencontres et les scores.',cartes:[
 [affiche+'?modele=animation&format=social&animation=equipe','Présentation participant','Présenter les participants et les rencontres'],
 [affiche+'?modele=animation&format=story&animation=rencontre','Prochaine rencontre','Présenter les participants et les rencontres'],
 [affiche+'?modele=animation&format=carre&animation=score','Affiche score validé','Présenter les participants et les rencontres'],
 [base+'/tv','Écran TV','Résultats, appels et pauses sur un deuxième écran.']]},
 {titre:'Après le tournoi',description:'Récompenser les participants et partager le bilan.',cartes:[
 [affiche+'?modele=resultats&format=A4','Présenter les résultats','Classement et remerciements'],
 [affiche+'?modele=resultats&format=carre&celebration=bilan','Bilan en chiffres','Rencontres et scores validés'],
 [affiche+'?modele=resultats&format=story&celebration=champion','Affiche champion','Affiche de célébration'],
 [affiche+'?modele=resultats&format=social&celebration=podium','Affiche podium','Affiche de célébration'],
 [affiche+'?modele=resultats&format=social&celebration=merci','Remerciements','Affiche de célébration'],
 [affiche+'?modele=animation&format=A4&animation=diplome','Diplômes de participation','Participants ayant joué une rencontre validée'],
 [base+'/affiches/resultats','Résultats par journée ou phase','Journées, quarts, demies et finale, sur plusieurs pages lisibles.']]}
 ];
 return <section className="v2-card"><span className="v2-eyebrow">Tourneo</span><h2>{tr('Communication du tournoi')}</h2><p>{tr('Retrouvez ici tous les supports pour vos joueurs, vos spectateurs et votre club.')}</p><div className="tourneo-affiches-hub"><Link href={affiche} style={{borderTop:'3px solid #39D5D6',background:'#17394b'}}><h3>{tr('Créer une affiche')}</h3><p>{tr('Prête en quelques secondes, personnalisable si vous le souhaitez.')}</p><strong>{tr('Ouvrir mon affiche')}</strong></Link><Link href={affiche+'#pack-communication'} style={{borderTop:'3px solid #39D5D6'}}><span aria-hidden="true">↗</span><h3>{tr('Pack Communication Tourneo')}</h3><p>{tr('Un ZIP avec vos affiches et textes de publication')}</p><strong>{tr('Ouvrir')}</strong></Link></div>{groupes.map(g=><details key={g.titre} style={{border:'1px solid #36576d',borderRadius:12,marginTop:10,padding:12}}><summary style={{cursor:'pointer',minHeight:44,fontWeight:700}}>{tr(g.titre)} <small> · {g.cartes.length}</small></summary><p>{tr(g.description)}</p><div className="tourneo-affiches-hub">{g.cartes.map(([href,titre,description])=><Link key={href} href={href} style={{borderTop:`3px solid ${href.includes('resultats')?'#F6CB68':'#39D5D6'}`}}><span aria-hidden="true">↗</span><h3>{tr(titre)}</h3><p>{tr(description)}</p><strong>{tr('Ouvrir')}</strong></Link>)}</div></details>)}</section>;
}
