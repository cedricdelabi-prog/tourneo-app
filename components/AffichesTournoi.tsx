"use client";
import Link from 'next/link';
import IconeActionCompacte from '@/components/IconeActionCompacte';
import {useExperienceTourneo} from '@/components/ExperienceTourneo';
import {optionActive} from '@/lib/experience-tourneo';
import {useOrdinateur} from '@/lib/appareil';
import type {CSSProperties,ReactNode} from 'react';
import {tr,useLangue} from '@/lib/langue';
export default function AffichesTournoi({id,occupe=false,surOuvrir}:{id:string;occupe?:boolean;surOuvrir?:(href:string)=>void}){
 useLangue();const {experience}=useExperienceTourneo();const personnalise=optionActive(experience,'affiches');const ordinateur=useOrdinateur();const base=`/tournoi/${encodeURIComponent(id)}`,affiche=base+'/affiche';
 function carte(href:string,style:CSSProperties,contenu:ReactNode){return surOuvrir?<button key={href} type="button" disabled={occupe} style={style} onClick={()=>surOuvrir(href)}>{contenu}</button>:<Link key={href} href={href} style={style}>{contenu}</Link>;}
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
 ].map(g=>({...g,cartes:g.cartes.filter(([href])=>{if(href===base+'/tv')return ordinateur===true&&optionActive(experience,'tv');if(href===base+'/pronostics/affiche')return optionActive(experience,'pronostics');if(href.includes('animation=diplome'))return personnalise&&optionActive(experience,'diplomes');if(href.includes('format=flyersA6'))return ordinateur===true&&personnalise;return personnalise||href===affiche+'?modele=inscriptions&format=social'||href===affiche+'?modele=resultats&format=A4'||href===base+'/inscriptions';})}));
 return <section className="v2-card tourneo-communication-compact"><span className="v2-eyebrow">Tourneo</span><h2>{tr('Communication du tournoi')}</h2><p className="tourneo-desktop-only">{tr('Retrouvez ici tous les supports pour vos joueurs, vos spectateurs et votre club.')}</p>
 <div className="tourneo-affiches-hub">
  {carte(affiche+'?retour=affiches',{borderTop:'3px solid #39D5D6',background:'#17394b'},<><IconeActionCompacte nom="image"/><h3>{tr('Créer une affiche')}</h3><p>{tr('Prête en quelques secondes, personnalisable si vous le souhaitez.')}</p><strong>{tr('Ouvrir mon affiche')}</strong></>)}
  {carte(base+'/inscriptions',{borderTop:'3px solid #39D5D6'},<><IconeActionCompacte nom="qr"/><h3>{tr('QR code d’inscription')}</h3><p>{tr('Ouvrir les inscriptions et gérer les demandes')}</p><strong>{tr('Partager le lien')}</strong></>)}
  {personnalise&&ordinateur===true&&carte(affiche+'?retour=affiches#pack-communication',{borderTop:'3px solid #39D5D6'},<><h3>{tr('Pack Communication Tourneo')}</h3><p>{tr('Un ZIP avec vos affiches et textes de publication')}</p><strong>{tr('Ouvrir')}</strong></>)}
 </div>{occupe&&surOuvrir&&<p role="status">{tr('Enregistrement ou synchronisation nécessaire avant d’ouvrir un support.')}</p>}
 {groupes.filter(g=>g.cartes.length).map(g=><details key={g.titre} style={{border:'1px solid #36576d',borderRadius:12,marginTop:10,padding:12}}><summary style={{cursor:'pointer',minHeight:44,fontWeight:700}}>{tr(g.titre)} <small> · {g.cartes.length}</small></summary><p className="tourneo-desktop-only">{tr(g.description)}</p><div className="tourneo-affiches-hub">{g.cartes.map(([href,titre,description])=>carte(href.startsWith(affiche+'?')?href+'&retour=affiches':href,{borderTop:`3px solid ${href.includes('resultats')?'#F6CB68':'#39D5D6'}`},<><span aria-hidden="true">↗</span><h3>{tr(titre)}</h3><p>{tr(description)}</p><strong>{tr('Ouvrir')}</strong></>))}</div></details>)}</section>;
}
