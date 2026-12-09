"use client";
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {useOptionExpert} from '@/components/ExperienceTourneo';
import {QRCodeSVG} from 'qrcode.react';
import {urlPubliqueTournoi} from '@/lib/url-publique';
import type {Equipe,Match} from '@/types';
import type {OptionsV2} from '@/lib/options-v2';
import {tr,trModele,useLangue} from '@/lib/langue';
import {bilanPresences,prochainPassageJoueur,projectionRetard,simulationTerrainSupplementaire,exporterPointageCSV,type PresenceLocale} from '@/lib/operations-tournoi';
import {rencontresValidees} from '@/lib/resultats';
import {heureCreneau} from '@/lib/planning';
import {nomParticipant} from '@/lib/rotation';
type Props={id:string;equipes:Equipe[];matchs:Match[];valides:number[];options:OptionsV2;termine:boolean;surPartager:()=>void;surImprevu:()=>void};
const retardValeurs=[0,10,20,30] as const;
function matchssansValidation(matchs:Match[],valides:readonly number[],options:OptionsV2){
 const creneaux=projectionRetard(matchs,valides,options,0);
 if(!creneaux.reste)return null;
 return {restants:creneaux.reste,fin:creneaux.finPrevue};
}

export default function CentreOperationsTournoi({id,equipes,matchs,valides,options,termine,surPartager,surImprevu}:Props){
 const planningExpert=useOptionExpert('planning'),notificationsExpert=useOptionExpert('notifications'),arbitrageExpert=useOptionExpert('arbitrage'),statsExpert=useOptionExpert('statistiques');
 useLangue();
 const [retard,setRetard]=useState<number>(0),[presences,setPresences]=useState<PresenceLocale>({});
 const [joueur,setJoueur]=useState(''),[confirmation,setConfirmation]=useState('');
 const [recherchePresence,setRecherchePresence]=useState('');
 const [connexion,setConnexion]=useState(true),[copie,setCopie]=useState(''),[copieMatch,setCopieMatch]=useState('');
 useEffect(()=>{setConnexion(navigator.onLine);const a=()=>setConnexion(true),b=()=>setConnexion(false);window.addEventListener('online',a);window.addEventListener('offline',b);return()=>{window.removeEventListener('online',a);window.removeEventListener('offline',b);};},[]);
 const cle='tourneo-pointage-local-v2:'+id;
 const identifiantsEquipes=equipes.map(e=>e.id).join('|');
 const clefsEquipes=new Set(equipes.map(e=>e.id));
 useEffect(()=>{
  setRetard(0);setJoueur('');setConfirmation('');setCopie('');setCopieMatch('');setRecherchePresence('');
  const lireLocal=()=>{
   try{
    const value=JSON.parse(localStorage.getItem(cle)||'{}') as unknown;
    if(!value||typeof value!=='object'||Array.isArray(value)){setPresences({});return;}
    const map:PresenceLocale={};
    for(const [key,flag] of Object.entries(value as Record<string,unknown>))if(flag===true&&clefsEquipes.has(key))map[key]=true;
    setPresences(map);
   }catch{setPresences({});}
  };
  lireLocal();
  // Same-browser tabs can refresh this local status. No remote sync or identity assertion.
  const changer=(event:StorageEvent)=>{if(event.storageArea===localStorage&&(event.key===cle||event.key===null))lireLocal();};
  window.addEventListener('storage',changer);
  return()=>window.removeEventListener('storage',changer);
 },[cle,identifiantsEquipes]);
 const compte=useMemo(()=>bilanPresences(equipes,presences),[equipes,presences]);
 const presentsVisibles=useMemo(()=>equipes.filter(e=>e.nom.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').includes(recherchePresence.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim())),[equipes,recherchePresence]);
 const projection=useMemo(()=>{try{return projectionRetard(matchs,valides,options,retard);}catch{return null;}},[matchs,valides,options,retard]);
 const terrainPossible=useMemo(()=>{try{return simulationTerrainSupplementaire(matchs,options);}catch{return null;}},[matchs,options]);
 const prochain=useMemo(()=>{try{return joueur?prochainPassageJoueur(joueur,matchs,valides,options):null;}catch{return null;}},[joueur,matchs,valides,options]);
 const rapport=useMemo(()=>({matches:matchs.length,valides:rencontresValidees(matchs,valides).length}),[matchs,valides]);
 const inscriptionPublique=urlPubliqueTournoi(id,'inscriptions');
 const prochainAnnonce=useMemo(()=>{try{return matchssansValidation(matchs,valides,options);}catch{return null;}},[matchs,valides,options]);
 async function copierProchainMatch(){
  if(!prochain)return;
  const match=prochain.match,creneau=prochain.creneau;
  const message=trModele('Prochain match {0} : {1} contre {2}. Terrain {3}. Horaire indicatif : {4}.',match.id,nomParticipant(match.equipe1Id,equipes),nomParticipant(match.equipe2Id,equipes),creneau?.terrain??'—',creneau?heureCreneau(creneau.debut,options.depart):'—');
  try{await navigator.clipboard.writeText(message);setCopieMatch('Annonce copiée. Vérifiez le planning avant de la diffuser.');}
  catch{setCopieMatch('Copie impossible sur ce navigateur.');}
 }
 async function copierResume(){
  const texte=termine?trModele('Tournoi terminé : {0} rencontres, {1} résultats validés.',rapport.matches,rapport.valides):trModele('Tournoi en cours : {0} résultats validés sur {1} rencontres.',rapport.valides,rapport.matches);
  try{await navigator.clipboard.writeText(texte+' '+urlPubliqueTournoi(id));setCopie('Résumé copié. Vous pouvez le partager.');}
  catch{setCopie('Copie impossible sur ce navigateur.');}
 }
 function exporterPresences(){
  const csv=exporterPointageCSV(equipes,presences);
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='tourneo-presences-'+id+'.csv';a.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),1200);
 }
 function pointer(equipeId:string){
  const copie={...presences};
  if(copie[equipeId])delete copie[equipeId];else copie[equipeId]=true;
  // Never send a locally recorded presence to the server or claim a QR check-in.
  try{localStorage.setItem(cle,JSON.stringify(copie));setPresences(copie);setConfirmation('Pointage enregistré uniquement sur cet appareil.');}
  catch{setConfirmation('Enregistrement local indisponible : vérifiez le stockage du navigateur.');}
 }
 return <details className="tourneo-operations" aria-label={tr('Outils pour organiser la journée')}>
  <summary><strong>{tr('Outils pour organiser la journée')}</strong><span className="tourneo-desktop-only">{tr('Planning, présences, joueurs, arbitres, notifications et bilan')}</span></summary>
  <div className="tourneo-operations-grid">
   {planningExpert&&<section><h3>{tr('1 · Anticiper un retard')}</h3>
    <p>{tr('Simulation indicative : aucun match ni horaire enregistré n’est modifié.')}</p>
    <div className="tourneo-operations-choices" role="group" aria-label={tr('Retard à simuler')}>
     {retardValeurs.map(n=><button type="button" key={n} aria-pressed={retard===n} onClick={()=>setRetard(n)}>{n===0?tr('À l’heure'):trModele('+{0} min',n)}</button>)}
    </div>
    {projection&&<p role="status">{trModele('{0} match(s) restant(s). Fin estimée : {1} (contre {2} initialement).',projection.reste,heureCreneau(projection.finEstimee,options.depart),heureCreneau(projection.finPrevue,options.depart))}</p>}
    {!termine&&matchs.length>0&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={surImprevu}>{tr('Gérer un imprévu')}</button>}
    {terrainPossible&&terrainPossible.gainMinutes>0&&<p>{trModele('Avec un terrain disponible de plus : jusqu’à {0} minute(s) gagnée(s), selon le planning simulé.',terrainPossible.gainMinutes)} {tr('Vérifiez les ressources avant de modifier le planning.')}</p>}
   </section>}
   {notificationsExpert&&<section className="tourneo-desktop-only"><h3>{tr('2 · Préparer les notifications')}</h3><p>{tr('Les rappels dépendent des préférences des joueurs, de leur abonnement et de la disponibilité du service.')}</p>
    {prochainAnnonce&&<p>{trModele('{0} match(s) encore à organiser. Fin prévisionnelle : {1}.',prochainAnnonce.restants,heureCreneau(prochainAnnonce.fin,options.depart))}</p>}
    <p>{trModele('Rappel configuré : {0}',options.rappelAvant===30?tr('30 minutes avant'):options.rappelAvant===15?tr('15 minutes avant'):tr('Aucun rappel programmé'))}</p>
    <p>{tr('Les rappels ne sont pas envoyés par cette simulation. Vérifiez le planning et les abonnements des joueurs.')}</p>
    <Link href="/profil">{tr('Vérifier mes préférences de notification')}</Link>
   </section>}
   <section className="tourneo-operations-presences"><h3>{tr('3 · Pointer les participants')}</h3>
    <p>{trModele('{0} présent(s) sur {1} participant(s)',compte.presents,compte.total)}</p>
    <p><strong>{tr('Sur cet appareil uniquement.')}</strong> {tr('Ce pointage manuel ne vaut pas inscription, ne scanne pas de QR code et ne se synchronise pas entre appareils.')}</p><Link className="tourneo-explicit-action tourneo-action-secondary" href={`/tournoi/${id}/inscriptions`}>{tr('Pointage synchronisé des inscriptions par QR')}</Link>
    <label className="tourneo-operations-presence-search">{tr('Rechercher un participant')}<input type="search" value={recherchePresence} onChange={e=>setRecherchePresence(e.target.value)} placeholder={tr('Nom du joueur ou de l’équipe')}/></label>
    <div className="tourneo-operations-roster">{presentsVisibles.map(e=><label key={e.id}><input type="checkbox" checked={!!presences[e.id]} onChange={()=>pointer(e.id)}/><span>{e.nom}</span></label>)}</div>
    {presentsVisibles.length===0&&<p role="status">{tr('Aucun participant ne correspond à la recherche.')}</p>}
    <button className="tourneo-desktop-only" type="button" disabled={!equipes.length} onClick={exporterPresences}>{tr('Exporter le pointage CSV')}</button>
    {confirmation&&<p role="status">{tr(confirmation)}</p>}
    <div className="tourneo-operations-registration-qr tourneo-desktop-only"><QRCodeSVG value={inscriptionPublique} size={116} bgColor="#ffffff" fgColor="#102438"/><div><strong>{tr('QR code d’inscription')}</strong><p>{tr('Ce QR ouvre les inscriptions ; il ne valide pas une présence.')}</p><a href={inscriptionPublique} target="_blank" rel="noopener noreferrer">{tr('Ouvrir les inscriptions publiques')}</a></div></div>
    <Link className="tourneo-desktop-only" href={`/tournoi/${encodeURIComponent(id)}/inscriptions`}>{tr('Gérer les inscriptions et les QR codes')}</Link>
   </section>
   <section><h3>{tr('4 · Prochain match d’un joueur')}</h3><label>{tr('Joueur ou équipe')}
    <select value={joueur} onChange={event=>setJoueur(event.target.value)}><option value="">{tr('Choisir un participant')}</option>{equipes.map(e=><option key={e.id} value={e.id}>{e.nom}</option>)}</select></label>
    {joueur&&(prochain?<div><p>{trModele('Match {0} · Terrain {1} · {2}',prochain.match.id,prochain.creneau?.terrain??'—',prochain.creneau?heureCreneau(prochain.creneau.debut,options.depart):'—')}<span className="tourneo-operations-opponent">{nomParticipant(prochain.match.equipe1Id,equipes)} / {nomParticipant(prochain.match.equipe2Id,equipes)}</span></p><p>{presences[joueur]?tr('Présence pointée sur cet appareil.'):tr('Présence non pointée sur cet appareil (ne signifie pas absent).')}</p><button type="button" onClick={()=>void copierProchainMatch()}>{tr('Copier l’annonce du match')}</button>{copieMatch&&<p role="status">{tr(copieMatch)}</p>}</div>:<p>{tr('Aucun autre match programmé pour ce participant.')}</p>)}
   </section>
   {arbitrageExpert&&<section><h3>{tr('5 · Coordonner les arbitres')}</h3><p>{tr('Attribuez les droits dans l’espace arbitres. Les propositions de scores restent soumises à validation.')}</p><Link href={`/tournoi/${encodeURIComponent(id)}/arbitres`}>{tr('Ouvrir les arbitres')}</Link></section>}
   <section><h3>{tr('6 · Sécuriser la synchronisation')}</h3><p role="status" className="tourneo-operations-network">{connexion?tr('Connexion réseau disponible'):tr('Connexion perdue : ne quittez pas la page.')}</p><p>{tr('En cas de coupure, conservez la page ouverte et vérifiez les données après reconnexion avant de changer d’appareil.')}</p><span className="tourneo-operations-note">{tr('Aucune synchronisation forcée depuis ce panneau. Connexion disponible ne signifie pas que les données sont synchronisées.')}</span></section>
   <section><h3>{tr('7 · Terminer et partager')}</h3><p>{tr(termine?'Votre tournoi est terminé. Préparez le bilan et l’affiche des résultats.':'L’affiche finale sera disponible lorsque les résultats auront été validés.')}</p><button type="button" disabled={!termine} onClick={surPartager}>{tr('Préparer le bilan et les résultats')}</button> <button type="button" onClick={()=>void copierResume()}>{tr('Copier un résumé à partager')}</button>{copie&&<p role="status">{tr(copie)}</p>}</section>
   {statsExpert&&<section className="tourneo-desktop-only"><h3>{tr('8 · Suivre les statistiques')}</h3><p>{trModele('{0} résultats validés sur {1} rencontres.',rapport.valides,rapport.matches)} {trModele('{0} participant(s) inscrits.',equipes.length)}</p><p>{tr('Retrouvez les statistiques de toutes vos éditions dans votre tableau de bord.')}</p><Link href="/statistiques">{tr('Voir mes statistiques')}</Link></section>}
  </div>
 </details>;
}
