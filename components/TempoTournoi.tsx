"use client";
import {useEffect,useMemo,useState} from 'react';
import {actionChrono,adapter,horloge,projection,temps} from '@/lib/tempo';
import type {OptionsV2} from '@/lib/options-v2';
import type {Match} from '@/types';
import './tempo.css';

function restants(p:ReturnType<typeof projection>){
 const n=p.nombre-(p.finalePossible?1:0);
 return n+(n===1?' match restant':' matchs restants')+(p.finalePossible?' + 1 finale éventuelle':'');
}
type Props={options:OptionsV2;matchs:Match[];valides:number[];effectif:number;format:string;termine:boolean;bloque:boolean;
 poules:number;maximum:number;qualifies:number;appliquer:(o:OptionsV2,q:number,direct:boolean)=>void};
export default function TempoTournoi({options:o,matchs,valides,effectif,format,termine,bloque,poules,maximum,qualifies,appliquer}:Props){
 const c=o.chrono;
 const [now,tick]=useState(()=>Date.now());
 const [draft,setDraft]=useState<Partial<OptionsV2>>({}),[q,setQ]=useState(qualifies),[direct,setDirect]=useState(false);
 const [erreur,message]=useState('');
 useEffect(()=>{
  if(!c||c.fin||termine)return;
  const timer=setInterval(()=>tick(Date.now()),1000);
  return ()=>clearInterval(timer);
 },[c,termine]);
 const tour=Math.max(1,...matchs.map(m=>m.journee));
 const possible=format==='doubleElimination'&&tour===1&&effectif>=2&&(effectif&(effectif-1))===0&&matchs.length*2===effectif;
 const choix=format==='poulesFinale'&&poules>0&&!matchs.some(m=>m.id>=100000);
 const nb=choix?q:qualifies;
 const actuel=useMemo(()=>{
  try{return projection(matchs,valides,o,format,effectif,poules*qualifies)}catch{return null}
 },[matchs,valides,o,format,effectif,poules,qualifies]);
 const scenario=useMemo(()=>{
  const n={...o,...draft};
  try{
   if(![n.duree,n.terrains,n.rondes,n.setsGagnants].every(v=>Number.isInteger(v)&&v>0)||n.terrains>32||n.duree>240||n.rondes>32||n.setsGagnants>5||!Number.isInteger(n.repos)||n.repos<0||n.repos>120)return null;
   if(!actuel)return null;
   const avant=actuel;
   const change=n.duree!==o.duree||n.terrains!==o.terrains||n.repos!==o.repos||n.setsGagnants!==o.setsGagnants;
   const options=change?adapter(matchs,valides,o,n):n;
   const apres=!Object.keys(draft).length&&!direct&&nb===qualifies?avant:projection(matchs,valides,options,direct&&possible?'elimination':format,effectif,poules*nb);
   return {options,avant,apres};
  }catch{return null}
 },[matchs,valides,o,format,effectif,poules,qualifies,draft,direct,possible,nb,actuel]);
 const actif=temps(c,now),total=c?Math.max(0,(c.fin||now)-c.debut):0;
 const budget=draft.budgetMinutes??o.budgetMinutes??0;
 const dispo=budget-Math.ceil(total/60000);
 const delta=dispo-(scenario?.apres.minutes??0);
 const finPrevue=new Date(now+(scenario?.apres.minutes??0)*60000).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
 function commande(a:'jouer'|'pause'|'fin'){
  if(a==="fin"&&!window.confirm("Arrêter le chronomètre ? Les matchs restent ouverts et le chrono pourra reprendre."))return;
  const date=Date.now();
  tick(date);
  appliquer({...o,chrono:actionChrono(c,a,date)},qualifies,false);
 }
 function champ(k:'duree'|'terrains'|'repos'|'setsGagnants'|'rondes'|'budgetMinutes',label:string,min:number,max:number){
  return <label>{label}<input type="number" inputMode="numeric" min={min} max={max} required={k!=='budgetMinutes'} value={Number.isNaN(draft[k])?'':draft[k]??o[k]??''}
    onChange={e=>setDraft({...draft,[k]:e.target.value===''?NaN:Number(e.target.value)})}/></label>
 }
 if(termine&&!c)return null;
 return <section className="tn-tempo" aria-label="Chronomètre du tournoi">
 <fieldset disabled={bloque}>
 <header><span>{termine||c?.fin?'Durée active':c&&!c.reprise?'En pause':'Chrono'}</span><time>{horloge(actif)}</time>
 {!termine&&<><button type="button" onClick={()=>commande(c?.reprise?'pause':'jouer')}>{c?.reprise?'Pause':c?'Reprendre':'Démarrer'}</button>
 {c&&!c.fin&&<button type="button" onClick={()=>commande('fin')}>Arrêter</button>}</>}
 </header>
 {!termine&&actuel&&actuel.nombre>0&&<div className="tn-eta">
  <span>{restants(actuel)}</span>
  <strong>{actuel.finalePossible?"Avec seconde finale · ":""}{c?.reprise?"Fin estimée à "+new Date(now+actuel.minutes*60000).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}):actuel.minutes+" min estimées"}</strong>
 </div>}
 {c&&(termine||c.fin||!c.reprise||total-actif>1000)?<p>Pauses comprises · {horloge(total)}{termine?' · '+effectif+' participants · '+valides.length+' matchs validés':''}</p>:null}
 {!termine&&<>
 {!!o.budgetMinutes&&<p>{total>o.budgetMinutes*60000?'Dépassement':'Temps restant'} · {horloge(Math.abs(o.budgetMinutes*60000-total))}</p>}
 <details><summary>Adapter le tournoi au temps disponible</summary>
 <form onChange={()=>message('')} onSubmit={e=>{
  e.preventDefault();
  if(!scenario||bloque)return;
  if(!window.confirm('Appliquer ces réglages aux prochaines rencontres ?'+(direct&&possible?' Le repêchage sera supprimé.':'')+(nb!==qualifies?' Le nombre de qualifiés changera.':'')))return;
  appliquer({...scenario.options,budgetMinutes:budget||undefined},nb,direct&&possible);
  setDraft({});setDirect(false);message('Réglages appliqués.');
 }}>
 <div>{champ('budgetMinutes','Durée totale (min)',5,1440)}{champ('duree','Minutes par match',1,240)}{champ('repos','Repos (min)',0,120)}{champ('terrains','Terrains',1,32)}
 {o.score==='sets'&&champ('setsGagnants','Manches gagnantes',1,5)}
 {format==='suisse'&&champ('rondes','Rondes au total',tour,32)}
 {choix&&<label>Qualifiés par poule<select value={q} onChange={e=>setQ(Number(e.target.value))}>{Array.from({length:maximum},(_,i)=>i+1).filter(v=>v*poules>=2&&((v*poules)&(v*poules-1))===0).map(v=><option key={v}>{v}</option>)}</select></label>}
 {possible&&<label>Suite du premier tour<select value={direct?'direct':'double'} onChange={e=>setDirect(e.target.value==='direct')}><option value="double">Double KO</option><option value="direct">Élimination directe</option></select></label>}
 </div>
 {scenario?<><p>{restants(scenario.apres)} · {scenario.avant.minutes} → <b>{scenario.apres.minutes} min estimées</b>{c?.reprise?<> · Fin vers {finPrevue}</>:null}{budget>0&&<strong style={{color:delta<0?'#ffb0ac':'#82eed0'}}> · {delta<0?'Retard':'Marge'} de {Math.abs(delta)} min</strong>}</p>
 <p>Les matchs commencés comptent pour un créneau entier. Les tours futurs sont estimés{scenario.apres.finalePossible?' avec une seconde finale possible':''}. Ajustez les minutes par match selon les manches.</p></>:<p role="alert">Vérifiez les durées et gardez un terrain ouvert.</p>}
 <footer><button disabled={!scenario} type="submit">Appliquer</button><button type="button" onClick={()=>{setDraft({});setQ(qualifies);setDirect(false);message('')}}>Annuler</button><span role="status">{erreur}</span></footer>
 </form></details></>}
 </fieldset></section>
}
