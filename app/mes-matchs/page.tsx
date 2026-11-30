"use client";
import { useEffect, useState } from 'react';
import TourneoNav from '@/components/TourneoNav';
import { supabase } from '@/lib/supabase';
import { tr,trModele,useLangue } from '@/lib/langue';
type Rencontre={id:number;journee:number;terrain?:number;participant1:string;participant2:string;score1?:string;score2?:string;valide:boolean};
type Participation={id:string;nom:string;matchs:Rencontre[]};
function ordreRencontres(a:Rencontre,b:Rencontre){return a.journee-b.journee||a.id-b.id;}
function resumeeParticipation(t:Participation){
 const matchs=[...t.matchs].sort(ordreRencontres);
 const sansScore=(m:Rencontre)=>(m.score1==null||m.score1==='')&&(m.score2==null||m.score2==='');
 const scoreComplet=(m:Rencontre)=>m.score1!=null&&m.score1!==''&&m.score2!=null&&m.score2!=='';
 const prochain=matchs.find(m=>!m.valide&&sansScore(m))||null;
 const enAttente=matchs.filter(m=>!m.valide&&scoreComplet(m)).length;
 const saisiesPartielles=matchs.filter(m=>!m.valide&&!sansScore(m)&&!scoreComplet(m)).length;
 return {matchs,prochain,enAttente,saisiesPartielles,valides:matchs.filter(m=>m.valide).length};
}
export default function MesMatchs(){
 useLangue();const [tournois,setTournois]=useState<Participation[]>([]),[message,setMessage]=useState(''),[pret,setPret]=useState(false),[revision,setRevision]=useState(0);
 useEffect(()=>{let actif=true;setPret(false);setMessage('');void(async()=>{const a=await supabase.auth.getUser();if(!a.data.user){window.location.assign('/login');return;}const r=await supabase.rpc('tourneo_mes_participations');if(!actif)return;if(r.error)setMessage('Impossible de charger vos matchs. Réessayez.');else{setTournois(r.data||[]);setMessage('');}setPret(true);})().catch(()=>{if(actif){setMessage('Impossible de charger vos matchs. Réessayez.');setPret(true);}});return()=>{actif=false;};},[revision]);
 return <main className="v2-page"><div className="v2-shell"><TourneoNav/><section className="v2-card"><span className="v2-eyebrow">{tr('Espace joueur')}</span><h1>{tr('Mes matchs')}</h1><p>{tr('Vos rencontres et vos résultats validés, sans les réglages du tournoi.')}</p><button type="button" disabled={!pret} onClick={()=>setRevision(v=>v+1)}>{tr('Actualiser')}</button>{message&&<p role="status">{tr(message)}</p>}{!pret&&<p>{tr('Chargement…')}</p>}{pret&&!tournois.length&&!message&&<p>{tr('Aucun match lié à votre profil. Donnez votre code joueur à l’organisateur.')}</p>}</section>{pret&&tournois.map(t=>{const resume=resumeeParticipation(t);return <section className="v2-card tourneo-player-tournament" key={t.id}>
  <header className="tourneo-player-tournament-header"><h2>{t.nom}</h2><span>{trModele('{0} / {1} résultats validés',resume.valides,resume.matchs.length)}</span></header>
  {resume.prochain?<div className="tourneo-player-next" aria-label={tr('Mon prochain match')}><strong>{tr('Mon prochain match')}</strong><p>{resume.prochain.participant1} — {resume.prochain.participant2}</p><small>{tr('Tour')} {resume.prochain.journee}{resume.prochain.terrain?` · ${tr('Terrain')} ${resume.prochain.terrain}`:''}</small></div>
  :<p className="tourneo-player-next-done">{tr('Aucun match sans score restant à jouer dans cette liste.')}</p>}
  {resume.enAttente>0&&<p role="status" className="tourneo-player-awaiting">{trModele('{0} résultat(s) saisi(s) en attente de validation de l’organisateur.',resume.enAttente)}</p>}
  {resume.saisiesPartielles>0&&<p className="tourneo-player-awaiting">{trModele('{0} score(s) encore en cours de saisie.',resume.saisiesPartielles)}</p>}
  <details className="tourneo-player-results"><summary>{tr('Voir toutes mes rencontres')} · {resume.matchs.length}</summary>
    <div className="tourneo-player-matches">{resume.matchs.map(m=><article className="v2-entry" key={m.id}><small>{tr('Tour')} {m.journee}{m.terrain?` · ${tr('Terrain')} ${m.terrain}`:''}</small><h3>{m.participant1} — {m.participant2}</h3><p>{m.valide?`${m.score1} – ${m.score2} · ${tr('Validé par l’organisateur')}`:tr('À jouer · résultat non validé')}</p></article>)}</div>
  </details>
 </section>})}</div></main>;
}
