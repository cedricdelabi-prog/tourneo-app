"use client";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {supabase} from '@/lib/supabase';
import SelecteurLangue from '@/components/SelecteurLangue';
import {tr,useLangue} from '@/lib/langue';
import {libelleSport} from '@/lib/libelles-sports';
import {normaliserOptionsV2} from '@/lib/options-v2';
import {tournoiEstTermine} from '@/lib/resultats';
import type {Equipe,Match} from '@/types';
type Public={nom:string;sport:string;donnees:{equipes:Equipe[];matchs:Match[];matchsValides:number[];formatTournoi:string;optionsV2?:Parameters<typeof normaliserOptionsV2>[0]}};
type EtatAccueil={tournoi:Public|null;inscriptions:{nom?:string;sport?:string;ouvert?:boolean}|null;pronostics:{nom?:string;actif?:boolean;ferme?:boolean;publie?:boolean}|null;erreur:boolean};
export default function AccueilTournoiPublic({id}:{id:string}){
 useLangue();const[etat,setEtat]=useState<EtatAccueil|null>(null),[revision,setRevision]=useState(0);
 useEffect(()=>{
  let present=true,enCours=false;
  async function lireTournoi(){
   if(process.env.NEXT_PUBLIC_TOURNEO_V2_PRODUCTION_APPROVED==='true'){
    const r=await fetch('/api/partage?id='+encodeURIComponent(id),{cache:'no-store'});
    if([400,403,404,410].includes(r.status))return null;
    if(!r.ok)throw Error('Actualisation indisponible');
    return await r.json() as Public|null;
   }
   const r=await supabase.rpc('tourneo_public_v2',{p_id:id});
   if(r.error)throw r.error;
   return (Array.isArray(r.data)?r.data[0]:r.data)||null;
  }
  async function lire(){
   if(!present||enCours)return;
   enCours=true;
   try{
    const r=await Promise.allSettled([lireTournoi(),supabase.rpc('tourneo_infos_inscriptions',{p_tournoi:id}),supabase.rpc('tourneo_pronostics_lecture',{p_id:id})]);
    if(!present)return;
    const [tournoi,inscriptions,pronostics]=r;
    const ins=inscriptions.status==='fulfilled'&&!inscriptions.value.error?inscriptions.value.data:null;
    const pro=pronostics.status==='fulfilled'&&!pronostics.value.error?pronostics.value.data:null;
    const insOk=inscriptions.status==='fulfilled'&&!inscriptions.value.error;
    const proOk=pronostics.status==='fulfilled'&&!pronostics.value.error;
    setEtat({tournoi:tournoi.status==='fulfilled'?tournoi.value:null,inscriptions:Array.isArray(ins)?ins[0]||null:ins||null,pronostics:Array.isArray(pro)?pro[0]||null:pro||null,erreur:tournoi.status==='rejected'||!insOk||!proOk});
   }finally{enCours=false;}
  }
  setEtat(null);
  void lire();
  const reprise=()=>{if(document.visibilityState!=='hidden')void lire();};
  const timer=setInterval(reprise,15000);
  document.addEventListener('visibilitychange',reprise);
  window.addEventListener('online',reprise);
  return()=>{present=false;clearInterval(timer);document.removeEventListener('visibilitychange',reprise);window.removeEventListener('online',reprise);};
 },[id,revision]);
 const t=etat?.tournoi,d=t?.donnees,termine=!!d&&tournoiEstTermine(d.formatTournoi||'complet',d.equipes||[],d.matchs||[],normaliserOptionsV2(d.optionsV2),d.matchsValides||[]),demarre=!!d?.matchs?.length,nom=t?.nom||etat?.inscriptions?.nom||etat?.pronostics?.nom;
 return <main className="v2-page"><div className="tourneo-public-hub"><header><Link href="/">Tourneo</Link><SelecteurLangue/></header><section className="v2-card"><span className="v2-eyebrow">{tr('Bienvenue au tournoi')}</span><h1>{nom||tr(etat?'Tournoi indisponible':'Chargement…')}</h1>{t?.sport&&<p>{tr(libelleSport(t.sport))}</p>}{etat&&<>{nom&&<p>{tr(termine?'La journée est terminée : retrouvez les résultats et les souvenirs.':demarre?'Le tournoi a commencé. Retrouvez les matchs et suivez vos favoris.':'Préparez votre participation et retrouvez ici les informations du tournoi.')}</p>}<div className="tourneo-hub-actions">{etat.inscriptions&&<Link className={!demarre&&etat.inscriptions.ouvert?'is-primary':''} href={`/inscriptions/${id}`}>{tr(etat.inscriptions.ouvert?'M’inscrire au tournoi':'Retrouver mon inscription')}</Link>}{t&&<Link className={demarre?'is-primary':''} href={`/partage/${id}`}>{tr(termine?'Voir les résultats et le podium':demarre?'Suivre les matchs et mes favoris':'Voir les participants et le tournoi')}</Link>}{etat.pronostics?.actif&&<Link href={`/partage/${id}/pronostics`}>{tr(etat.pronostics.publie?'Classement des pronostiqueurs':etat.pronostics.ferme?'Voir mon pronostic':'Faire mon pronostic gratuit')}</Link>}{termine&&<Link href={`/partage/${id}/photos`}>{tr('Voir les souvenirs partagés')}</Link>}</div>{etat.erreur&&<p role="status">{tr('Certaines informations n’ont pas pu être actualisées. Réessayez.')}</p>}<button type="button" onClick={()=>setRevision(v=>v+1)}>{tr('Actualiser')}</button></>}</section><p>{tr('Gardez ce lien : il vous accompagne avant, pendant et après le tournoi.')}</p><Link href="/tournoi/nouveau">{tr('Créer mon tournoi avec Tourneo')}</Link></div></main>;
}
