"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import TourneoNav from '@/components/TourneoNav';
import { supabase } from '@/lib/supabase';
import { tr,trModele,useLangue,localeFormat } from '@/lib/langue';
import {classerParticipationsJoueur,normaliserParticipationsJoueur,rechercherParticipationsJoueur,filtrerRencontresJoueur,statutRencontreJoueur,etatScoreJoueur,type FiltreRencontresJoueur,type RencontreJoueur,type FiltreParticipations,type ParticipationJoueur} from '@/lib/suivi-joueur-v2';
type Participation=ParticipationJoueur;
function RencontresTournoi({matchs}:{matchs:RencontreJoueur[]}){
 const [ouvert,setOuvert]=useState(false),[filtre,setFiltre]=useState<FiltreRencontresJoueur>("tous"),[limite,setLimite]=useState(20);
 const liste=useMemo(()=>filtrerRencontresJoueur(matchs,filtre),[matchs,filtre]);
 const totaux=useMemo(()=>{const n={tous:matchs.length,ajouer:0,attente:0,valides:0};for(const m of matchs)n[statutRencontreJoueur(m)]++;return n;},[matchs]);
 return <details className="tourneo-player-results" onToggle={e=>setOuvert(e.currentTarget.open)}><summary>{tr("Voir toutes mes rencontres")} · {matchs.length}</summary>
 {ouvert&&<><div className="tourneo-player-match-filters" role="group" aria-label={tr("Filtrer mes rencontres")}>{([["tous","Tous"],["ajouer","À jouer"],["attente","À confirmer"],["valides","Validés"]] as const).map(([f,label])=><button type="button" key={f} aria-pressed={filtre===f} onClick={()=>{setFiltre(f);setLimite(20);}}>{tr(label)} · {totaux[f]}</button>)}</div>
 <div className="tourneo-player-matches">{liste.slice(0,limite).map(m=>{const etat=etatScoreJoueur(m);return <article className="v2-entry" key={m.id}><small>{tr("Tour")} {m.journee}{m.terrain?` · ${tr("Terrain")} ${m.terrain}`:""}</small><h3>{m.participant1} — {m.participant2}</h3><p>{etat==='valide'?`${m.score1} – ${m.score2} · ${tr("Validé par l’organisateur")}`:etat==='attente'?tr("En attente de l’organisateur"):etat==='incomplet'?tr("Score incomplet ou à corriger"):tr("À jouer · résultat non validé")}</p></article>;})}</div>
 {!liste.length&&<p role="status">{tr("Aucune rencontre pour ce filtre.")}</p>}
 {liste.length>limite&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>setLimite(v=>v+20)}>{tr("Afficher plus de rencontres")}</button>}</>}
 </details>;
}
export default function MesMatchs(){
 useLangue();const [tournois,setTournois]=useState<Participation[]>([]),[message,setMessage]=useState(''),[pret,setPret]=useState(false),[revision,setRevision]=useState(0);
 const [filtre,setFiltre]=useState<FiltreParticipations>('tous');
 const [recherche,setRecherche]=useState('');
 const [limite,setLimite]=useState(12);
 const [actualiseA,setActualiseA]=useState<number|null>(null);
 const verrou=useRef(false);
 const classees=useMemo(()=>classerParticipationsJoueur(tournois,filtre),[tournois,filtre]);
 const resultats=useMemo(()=>rechercherParticipationsJoueur(classees,recherche),[classees,recherche]);
 const lignes=useMemo(()=>resultats.slice(0,limite),[resultats,limite]);
 useEffect(()=>setLimite(12),[recherche,filtre]);
 const totaux=useMemo(()=>{const tous=classerParticipationsJoueur(tournois);return {enCours:tous.filter(l=>!l.termine).length,historique:tous.filter(l=>l.termine).length};},[tournois]);
 useEffect(()=>{
  let actif=true;
  verrou.current=true;
  setPret(false);setMessage('');setTournois([]);setActualiseA(null);
  void(async()=>{
   const a=await supabase.auth.getUser();
   if(!actif)return;
   if(a.error&&a.error.name!=='AuthSessionMissingError'&&a.error.status!==401)throw a.error;
   if(!a.data.user){window.location.assign('/login');return;}
   const r=await supabase.rpc('tourneo_mes_participations');
   if(!actif)return;
   if(r.error)throw r.error;
   if(!Array.isArray(r.data))throw new Error('participations');
   setTournois(normaliserParticipationsJoueur(r.data));
   setActualiseA(Date.now());setPret(true);
  })().catch(()=>{
   if(actif){setTournois([]);setMessage('Impossible de charger vos matchs. Réessayez.');setPret(true);}
  }).finally(()=>{if(actif)verrou.current=false;});
  return()=>{actif=false;};
 },[revision]);
 return <main className="v2-page"><div className="v2-shell"><TourneoNav/><section className="v2-card"><span className="v2-eyebrow">{tr('Espace joueur')}</span><h1>{tr('Mes matchs')}</h1><p>{tr('Vos rencontres et vos résultats validés, sans les réglages du tournoi.')}</p><div className="tourneo-player-quick-links"><Link className="tourneo-explicit-action tourneo-action-secondary" href="/decouvrir">{tr("Découvrir les tournois")}</Link><Link className="tourneo-explicit-action" href="/profil#carte-joueur">{tr('Mon QR code joueur')}</Link><Link className="tourneo-explicit-action tourneo-action-secondary" href="/activite">{tr('Mes notifications')}</Link><button className="tourneo-explicit-action tourneo-action-secondary" type="button" disabled={!pret} onClick={()=>{if(verrou.current)return;verrou.current=true;setPret(false);setRevision(v=>v+1);}}>{tr(message?'Réessayer':'Actualiser')}</button></div>{message&&<p role="alert" className="tourneo-player-load-error">{tr(message)}</p>}{!pret&&<p role="status">{tr('Chargement…')}</p>}{actualiseA!==null&&<p className="tourneo-player-updated">{trModele('Dernière actualisation : {0}',new Date(actualiseA).toLocaleTimeString(localeFormat(),{hour:'2-digit',minute:'2-digit'}))}</p>}{pret&&!tournois.length&&!message&&<p>{tr('Aucun match lié à votre profil. Donnez votre code joueur à l’organisateur.')}</p>}{pret&&!message&&tournois.length>0&&<div className="tourneo-player-filters" role="group" aria-label={tr('Filtrer mes tournois')}>{(['tous','enCours','historique'] as const).map(f=><button type="button" key={f} aria-pressed={filtre===f} onClick={()=>setFiltre(f)}>{tr(f==='tous'?'Tous':f==='enCours'?'À suivre':'Matchs validés')} · {f==='tous'?tournois.length:totaux[f]}</button>)}</div>}{pret&&!message&&tournois.length>0&&<div className="tourneo-player-search"><label>{tr('Rechercher un tournoi ou un joueur')}<input type="search" value={recherche} onChange={e=>setRecherche(e.target.value)}/></label>{recherche&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>setRecherche('')}>{tr('Effacer la recherche')}</button>}</div>}</section>{pret&&!message&&!lignes.length&&tournois.length>0&&<section className="v2-card"><p>{tr('Aucun tournoi dans cette sélection.')}</p><button className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>{setFiltre('tous');setRecherche('');}}>{tr('Voir tous mes tournois')}</button></section>}{pret&&lignes.map(({t,resume})=>{return <section className="v2-card tourneo-player-tournament" key={t.id}>
  <header className="tourneo-player-tournament-header"><h2>{t.nom}</h2><span>{trModele('{0} / {1} résultats validés',resume.valides,resume.matchs.length)}</span></header>
  {resume.matchs.length>0&&<progress className="tourneo-player-progress" max={resume.matchs.length} value={resume.valides} aria-label={tr('Matchs validés')}/>}
  {resume.prochain?<div className="tourneo-player-next" aria-label={tr('Mon prochain match')}><strong>{tr('Mon prochain match')}</strong><p>{resume.prochain.participant1} — {resume.prochain.participant2}</p><small>{tr('Tour')} {resume.prochain.journee}{resume.prochain.terrain?` · ${tr('Terrain')} ${resume.prochain.terrain}`:''}</small><div><Link className="tourneo-explicit-action tourneo-action-secondary" href={`/partage/${encodeURIComponent(t.id)}#match-${resume.prochain.id}`}>{tr('Voir le match dans le planning partagé')}</Link></div></div>
  :<p className="tourneo-player-next-done">{tr(!resume.matchs.length?'Les rencontres ne sont pas encore disponibles.':resume.valides===resume.matchs.length?'Toutes vos rencontres actuellement programmées sont validées. De nouvelles rencontres peuvent encore être ajoutées.':'Aucun match sans score restant à jouer dans cette liste.')}</p>}
  {resume.enAttente>0&&<p role="status" className="tourneo-player-awaiting">{trModele('{0} résultat(s) saisi(s) en attente de validation de l’organisateur.',resume.enAttente)}</p>}
  {resume.saisiesPartielles>0&&<p className="tourneo-player-awaiting">{trModele('{0} score(s) incomplet(s) ou à corriger.',resume.saisiesPartielles)}</p>}
  {resume.matchs.length>0&&<RencontresTournoi matchs={resume.matchs}/>}
 </section>})}{pret&&!message&&resultats.length>limite&&<section className="v2-card"><p role="status">{trModele('{0} sur {1} tournois affichés',lignes.length,resultats.length)}</p><button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>setLimite(v=>v+12)}>{tr('Afficher plus de tournois')}</button></section>}</div></main>;
}
