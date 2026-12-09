"use client";
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {useOptionExpert} from '@/components/ExperienceTourneo';
import type {Equipe,Match} from '@/types';
import type {OptionsV2} from '@/lib/options-v2';
import {tr,trModele,useLangue} from '@/lib/langue';
import {bilanCockpitTournoi,prochainMatchAJouer} from '@/lib/cockpit-tournoi';
import {heureCreneau} from '@/lib/planning';
import {nomParticipant} from '@/lib/rotation';
import {supabase} from '@/lib/supabase';
import CentreOperationsTournoi from '@/components/CentreOperationsTournoi';

type Props={
 id:string;matchs:Match[];equipes:Equipe[];valides:number[];options:OptionsV2;termine:boolean;
 surOnglet:(onglet:'matchs'|'arbitrage')=>void;surPartage:()=>void;surImprevu:()=>void;
};
export default function ProchaineActionTournoi({id,matchs,equipes,valides,options,termine,surOnglet,surPartage,surImprevu}:Props){
 useLangue();
 const arbitrageExpert=useOptionExpert('arbitrage'),tvExpert=useOptionExpert('tv'),planningExpert=useOptionExpert('planning');
 const [propositions,setPropositions]=useState<number|null>(null),[propositionsErreur,setPropositionsErreur]=useState(false);
 const [fileComplete,setFileComplete]=useState(false);
 const [typeUrgence,setTypeUrgence]=useState<'tous'|'aValider'|'saisieIncomplet'>('tous');
 useEffect(()=>{setFileComplete(false);setTypeUrgence('tous');},[id]);
 useEffect(()=>{
  let present=true;
  setPropositions(null);setPropositionsErreur(false);
  if(!arbitrageExpert)return;
  async function lire(){
   try{
    const r=await supabase.from('tourneo_scores_proposes').select('match_id',{head:true,count:'exact'}).eq('tournoi_id',id).eq('statut','propose');
    if(!present)return;
    if(r.error)throw r.error;
    setPropositions(r.count??0);setPropositionsErreur(false);
   }catch{if(present)setPropositionsErreur(true);}
  }
  void lire();const timer=setInterval(()=>void lire(),30000);
  return()=>{present=false;clearInterval(timer);};
 },[id,arbitrageExpert]);
 const bilan=useMemo(()=>bilanCockpitTournoi(matchs,valides,options),[matchs,valides,options]);
 // When another device validates the last score in a selected category, never strand
 // the organizer in an empty filter. This only changes local display state.
 useEffect(()=>{
  if(typeUrgence==='aValider'&&bilan.aValider===0||typeUrgence==='saisieIncomplet'&&bilan.saisiesIncompletes===0){
   setTypeUrgence('tous');setFileComplete(false);
  }
 },[typeUrgence,bilan.aValider,bilan.saisiesIncompletes]);
 if(!bilan.total&&!termine)return <CentreOperationsTournoi id={id} equipes={equipes} matchs={matchs} valides={valides} options={options} termine={termine} surPartager={surPartage} surImprevu={surImprevu}/>;
 const prioritaire=bilan.prioritaire;
 const prochain=prochainMatchAJouer(bilan.liste);
 const premierAValider=bilan.liste.find(item=>item.statut==='aValider');
 const premierIncomplet=bilan.liste.find(item=>item.statut==='saisieIncomplet');
 const toutesUrgences=bilan.liste.filter(ligne=>ligne.statut==='aValider'||ligne.statut==='saisieIncomplet');
 // Filtering this list never edits scores or validation; changing type returns to a compact view.
 const urgencesFiltrees=typeUrgence==='tous'?toutesUrgences:toutesUrgences.filter(ligne=>ligne.statut===typeUrgence);
 const urgences=fileComplete?urgencesFiltrees:urgencesFiltrees.slice(0,5);
 const nombreUrgences=toutesUrgences.length;
 function choisirTypeUrgence(type:'tous'|'aValider'|'saisieIncomplet'){
  setTypeUrgence(type);setFileComplete(false);
 }
 function ouvrirMatch(id:number){
  surOnglet('matchs');
  window.dispatchEvent(new CustomEvent('tourneo:voir-match',{detail:{id}}));
 }
 const arbitres=arbitrageExpert&&typeof propositions==='number'&&propositions>0;
 const statut=arbitres?'arbitrage':prioritaire?.statut==='aValider'?'validation':prioritaire?.statut==='saisieIncomplet'?'saisie':prioritaire?'prochain':termine?'bilan':'attente';
 const phrase=arbitres?trModele('{0} proposition(s) d’arbitre à examiner',propositions):
  statut==='validation'?trModele('{0} résultat(s) à vérifier et valider',bilan.aValider):
  statut==='saisie'?trModele('{0} score(s) à compléter',bilan.saisiesIncompletes):
  statut==='bilan'?tr('Le tournoi est terminé. Préparez votre affiche de résultats.'):
  statut==='prochain'?tr('Les prochaines rencontres sont prêtes à être suivies.'):
  tr('Aucune rencontre en attente. Consultez le classement ou le bilan.');
 const action=arbitres?tr('Vérifier les propositions'):statut==='validation'?tr('Vérifier ce résultat'):
  statut==='saisie'?tr('Compléter ce score'):statut==='bilan'?tr('Partager le bilan'):
  statut==='prochain'?tr('Voir le prochain match'):tr('Voir les matchs');
 function ouvrirPriorite(){
  if(arbitres){surOnglet('arbitrage');return;}
  if(statut==='bilan'){surPartage();return;}
  if(prioritaire)ouvrirMatch(prioritaire.match.id);
  else surOnglet('matchs');
 }
 return <section className="tourneo-cockpit" aria-label={tr('Pilotage des matchs')}>
  <div className="tourneo-cockpit-heading">
   <div><span className="v2-eyebrow tourneo-desktop-only">{tr('Poste de pilotage')}</span><h2>{tr('Suivi du tournoi en direct')}</h2>
    <p className="tourneo-desktop-only">{tr('Retrouvez les résultats à valider, les scores incomplets et le prochain match sans chercher dans tout le planning.')}</p></div>
   <div className="tourneo-cockpit-percent"><strong>{bilan.progression} %</strong><span>{tr('matchs validés')}</span></div>
  </div>
  <div className="tourneo-cockpit-track" role="progressbar" aria-label={tr('Avancement des rencontres validées')}
   aria-valuemin={0} aria-valuemax={100} aria-valuenow={bilan.progression}>
   <span style={{width:`${bilan.progression}%`}}/>
  </div>
  <div className="tourneo-cockpit-next" role="status">
   <div>
    <strong>{tr('Prochaine action')}</strong><p>{phrase}</p>
    {prioritaire&&!arbitres&&!termine&&<p className="tourneo-cockpit-match">
      {nomParticipant(prioritaire.match.equipe1Id,equipes)} / {nomParticipant(prioritaire.match.equipe2Id,equipes)}
      {prioritaire.creneau&&<> · {trModele('Terrain {0}',prioritaire.creneau.terrain)}
       {' · '}{heureCreneau(prioritaire.creneau.debut,options.depart)}</>}
    </p>}
    {propositions!==null&&propositions>0&&<small>{trModele('{0} proposition(s) d’arbitre en attente',propositions)}</small>}
    {propositionsErreur&&<small>{tr('Propositions d’arbitre temporairement indisponibles. Les scores locaux restent affichés.')}</small>}
   </div>
   <button type="button" onClick={ouvrirPriorite}>{action}</button>
  </div>
  <div className="tourneo-cockpit-metrics">
   <div><strong>{bilan.valides}</strong><span>{tr('Validés')}</span></div>
   <button type="button" className="tourneo-cockpit-metric-action" data-urgent={bilan.aValider>0} disabled={!premierAValider} onClick={()=>{if(premierAValider)ouvrirMatch(premierAValider.match.id);}} aria-label={trModele('{0} résultat(s) à valider. Ouvrir le premier.',bilan.aValider)}><strong>{bilan.aValider}</strong><span>{tr('À valider')}</span></button>
   <button type="button" className="tourneo-cockpit-metric-action" data-urgent={bilan.saisiesIncompletes>0} disabled={!premierIncomplet} onClick={()=>{if(premierIncomplet)ouvrirMatch(premierIncomplet.match.id);}} aria-label={trModele('{0} score(s) incomplet(s). Ouvrir le premier.',bilan.saisiesIncompletes)}><strong>{bilan.saisiesIncompletes}</strong><span>{tr('Scores incomplets')}</span></button>
   <button type="button" className="tourneo-cockpit-metric-action" disabled={!prochain} onClick={()=>{if(prochain)ouvrirMatch(prochain.match.id);}} aria-label={trModele('{0} match(s) à jouer. Ouvrir le prochain.',bilan.aJouer)}><strong>{bilan.aJouer}</strong><span>{tr('À jouer')}</span></button>
  </div>
  {prochain && (arbitres || prioritaire?.match.id!==prochain.match.id) && !termine && <div className="tourneo-cockpit-upcoming">
   <div>
    <h3>{tr('Prochain match à jouer')}</h3>
    <p>{nomParticipant(prochain.match.equipe1Id,equipes)} / {nomParticipant(prochain.match.equipe2Id,equipes)}</p>
    {prochain.creneau&&<small>{trModele('Terrain {0}',prochain.creneau.terrain)} · {heureCreneau(prochain.creneau.debut,options.depart)}</small>}
   </div>
   <button type="button" onClick={()=>ouvrirMatch(prochain.match.id)}>{tr('Voir ce match')}</button>
  </div>}
  {nombreUrgences>0&&<details className="tourneo-cockpit-queue">
    <summary>{tr('Résultats à traiter')} · {nombreUrgences}</summary>
    <div className="tourneo-cockpit-queue-filters" role="group" aria-label={tr('Filtrer les résultats à traiter')}>
      <button type="button" aria-pressed={typeUrgence==='tous'} onClick={()=>choisirTypeUrgence('tous')}>{tr('Tous')} · {nombreUrgences}</button>
      <button type="button" aria-pressed={typeUrgence==='aValider'} disabled={bilan.aValider===0} onClick={()=>choisirTypeUrgence('aValider')}>{tr('À valider')} · {bilan.aValider}</button>
      <button type="button" aria-pressed={typeUrgence==='saisieIncomplet'} disabled={bilan.saisiesIncompletes===0} onClick={()=>choisirTypeUrgence('saisieIncomplet')}>{tr('À compléter')} · {bilan.saisiesIncompletes}</button>
    </div>
    <p className="tourneo-cockpit-queue-count" role="status">{trModele('{0} résultat(s) affiché(s)',urgencesFiltrees.length)}</p>
    <ol>{urgences.map(item=><li key={item.match.id}>
      <div><strong>{nomParticipant(item.match.equipe1Id,equipes)} / {nomParticipant(item.match.equipe2Id,equipes)}</strong>
       <small>{item.statut==='aValider'?tr('Résultat à valider'):tr('Score incomplet')}
        {item.creneau&&<> · {trModele('Terrain {0}',item.creneau.terrain)} · {heureCreneau(item.creneau.debut,options.depart)}</>}
       </small></div>
      <button type="button" aria-label={trModele('Ouvrir le match {0}',item.match.id)} onClick={()=>ouvrirMatch(item.match.id)}>{tr('Voir le match')}</button>
    </li>)}</ol>
    {urgencesFiltrees.length>5&&<button type="button" className="tourneo-cockpit-queue-toggle" aria-expanded={fileComplete}
       onClick={()=>setFileComplete(v=>!v)}>{fileComplete?tr('Afficher moins de résultats'):trModele('Afficher tous les {0} résultats à traiter',urgencesFiltrees.length)}</button>}
  </details>}
  <CentreOperationsTournoi id={id} equipes={equipes} matchs={matchs} valides={valides} options={options} termine={termine} surPartager={surPartage} surImprevu={surImprevu}/>
  <div className="tourneo-cockpit-tools">
   {planningExpert&&<button type="button" onClick={surImprevu}>{tr('Gérer un imprévu')}</button>}
   {tvExpert&&<Link className="tourneo-desktop-only" href={`/tournoi/${encodeURIComponent(id)}/tv`}>{tr('Piloter l’écran TV')}</Link>}
  </div>
 </section>;
}
