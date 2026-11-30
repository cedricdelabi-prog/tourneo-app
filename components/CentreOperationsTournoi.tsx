"use client";
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import type {Equipe,Match} from '@/types';
import type {OptionsV2} from '@/lib/options-v2';
import {tr,trModele,useLangue} from '@/lib/langue';
import {bilanPresences,prochainPassageJoueur,projectionRetard,type PresenceLocale} from '@/lib/operations-tournoi';
import {heureCreneau} from '@/lib/planning';
import {nomParticipant} from '@/lib/rotation';
type Props={id:string;equipes:Equipe[];matchs:Match[];valides:number[];options:OptionsV2;termine:boolean;surPartager:()=>void};
const retardValeurs=[0,10,20,30] as const;
export default function CentreOperationsTournoi({id,equipes,matchs,valides,options,termine,surPartager}:Props){
 useLangue();
 const [retard,setRetard]=useState<number>(0),[presences,setPresences]=useState<PresenceLocale>({});
 const [joueur,setJoueur]=useState(''),[confirmation,setConfirmation]=useState('');
 const cle='tourneo-pointage-local-v2:'+id;
 useEffect(()=>{
  setRetard(0);setJoueur('');setConfirmation('');
  try{
   const value=JSON.parse(localStorage.getItem(cle)||'{}') as unknown;
   if(value&&typeof value==='object'&&!Array.isArray(value)){
    const map:PresenceLocale={};
    for(const [key,flag] of Object.entries(value as Record<string,unknown>))if(flag===true)map[key]=true;
    setPresences(map);
   }else setPresences({});
  }catch{setPresences({});}
 },[cle]);
 const compte=useMemo(()=>bilanPresences(equipes,presences),[equipes,presences]);
 const projection=useMemo(()=>{try{return projectionRetard(matchs,valides,options,retard);}catch{return null;}},[matchs,valides,options,retard]);
 const prochain=useMemo(()=>{try{return joueur?prochainPassageJoueur(joueur,matchs,valides,options):null;}catch{return null;}},[joueur,matchs,valides,options]);
 function pointer(equipeId:string){
  const copie={...presences};
  if(copie[equipeId])delete copie[equipeId];else copie[equipeId]=true;
  // Never send a locally recorded presence to the server or claim a QR check-in.
  try{localStorage.setItem(cle,JSON.stringify(copie));setPresences(copie);setConfirmation('Pointage enregistré uniquement sur cet appareil.');}
  catch{setConfirmation('Enregistrement local indisponible : vérifiez le stockage du navigateur.');}
 }
 return <details className="tourneo-operations" aria-label={tr('Outils pour organiser la journée')}>
  <summary><strong>{tr('Outils pour organiser la journée')}</strong><span>{tr('Planning, présences, joueurs, arbitres, notifications et bilan')}</span></summary>
  <div className="tourneo-operations-grid">
   <section><h3>{tr('1 · Anticiper un retard')}</h3>
    <p>{tr('Simulation indicative : aucun match ni horaire enregistré n’est modifié.')}</p>
    <div className="tourneo-operations-choices" role="group" aria-label={tr('Retard à simuler')}>
     {retardValeurs.map(n=><button type="button" key={n} aria-pressed={retard===n} onClick={()=>setRetard(n)}>{n===0?tr('À l’heure'):trModele('+{0} min',n)}</button>)}
    </div>
    {projection&&<p role="status">{trModele('{0} match(s) restant(s). Fin estimée : {1} (contre {2} initialement).',projection.reste,heureCreneau(projection.finEstimee,options.depart),heureCreneau(projection.finPrevue,options.depart))}</p>}
   </section>
   <section><h3>{tr('2 · Préparer les notifications')}</h3><p>{tr('Les rappels dépendent des préférences des joueurs, de leur abonnement et de la disponibilité du service.')}</p>
    <Link href="/profil">{tr('Vérifier mes préférences de notification')}</Link>
   </section>
   <section className="tourneo-operations-presences"><h3>{tr('3 · Pointer les participants')}</h3>
    <p>{trModele('{0} présent(s) sur {1} participant(s)',compte.presents,compte.total)}</p>
    <p><strong>{tr('Sur cet appareil uniquement.')}</strong> {tr('Ce pointage manuel ne vaut pas inscription, ne scanne pas de QR code et ne se synchronise pas entre appareils.')}</p>
    <div className="tourneo-operations-roster">{equipes.map(e=><label key={e.id}><input type="checkbox" checked={!!presences[e.id]} onChange={()=>pointer(e.id)}/><span>{e.nom}</span></label>)}</div>
    {confirmation&&<p role="status">{tr(confirmation)}</p>}
    <Link href={`/tournoi/${encodeURIComponent(id)}/inscriptions`}>{tr('Gérer les inscriptions et les QR codes')}</Link>
   </section>
   <section><h3>{tr('4 · Prochain match d’un joueur')}</h3><label>{tr('Joueur ou équipe')}
    <select value={joueur} onChange={event=>setJoueur(event.target.value)}><option value="">{tr('Choisir un participant')}</option>{equipes.map(e=><option key={e.id} value={e.id}>{e.nom}</option>)}</select></label>
    {joueur&&(prochain?<p>{trModele('Match {0} · Terrain {1} · {2}',prochain.match.id,prochain.creneau?.terrain??'—',prochain.creneau?heureCreneau(prochain.creneau.debut,options.depart):'—')}<span className="tourneo-operations-opponent">{nomParticipant(prochain.match.equipe1Id,equipes)} / {nomParticipant(prochain.match.equipe2Id,equipes)}</span></p>:<p>{tr('Aucun autre match programmé pour ce participant.')}</p>)}
   </section>
   <section><h3>{tr('5 · Coordonner les arbitres')}</h3><p>{tr('Attribuez les droits dans l’espace arbitres. Les propositions de scores restent soumises à validation.')}</p><Link href={`/tournoi/${encodeURIComponent(id)}/arbitres`}>{tr('Ouvrir les arbitres')}</Link></section>
   <section><h3>{tr('6 · Sécuriser la synchronisation')}</h3><p>{tr('En cas de coupure, conservez la page ouverte et vérifiez les données après reconnexion avant de changer d’appareil.')}</p><span className="tourneo-operations-note">{tr('Aucune synchronisation forcée depuis ce panneau.')}</span></section>
   <section><h3>{tr('7 · Terminer et partager')}</h3><p>{tr(termine?'Votre tournoi est terminé. Préparez le bilan et l’affiche des résultats.':'L’affiche finale sera disponible lorsque les résultats auront été validés.')}</p><button type="button" disabled={!termine} onClick={surPartager}>{tr('Préparer le bilan et les résultats')}</button></section>
   <section><h3>{tr('8 · Suivre les statistiques')}</h3><p>{tr('Retrouvez les tournois, les participations et les matchs validés.')}</p><Link href="/statistiques">{tr('Voir mes statistiques')}</Link></section>
  </div>
 </details>;
}
