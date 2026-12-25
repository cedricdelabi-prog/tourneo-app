"use client";
import {useEffect,useMemo,useState} from "react";
import type {Equipe,Match} from "@/types";
import {entame} from "@/lib/tempo";

import {planifierMatchs,heureCreneau} from "@/lib/planning";
import type {OptionsV2} from "@/lib/options-v2";
type Props={
 simple?:boolean; options:OptionsV2;
 nom:string; format:string; equipes:Equipe[]; matchs:Match[]; valides:number[];
 poules:{nom:string;equipes:Equipe[]}[]; ouvrir:(id:number)=>void;
};

export default function ArbreJournees({simple=false,options,nom,format,equipes,matchs,valides,poules,ouvrir}:Props){
 const [joueur,filtrer]=useState("");
 const [page,changerPage]=useState(0);
 const [mobile,setMobile]=useState(false);
 useEffect(()=>{
  const media=window.matchMedia("(max-width:899px)");
  const sync=()=>setMobile(media.matches);
  sync();media.addEventListener("change",sync);
  return ()=>media.removeEventListener("change",sync);
 },[]);
 const pas=simple&&mobile?1:8;
 const noms=new Map(equipes.map(e=>[e.id,e.nom]));
 const groupes=new Map(poules.flatMap(p=>p.equipes.map(e=>[e.id,p.nom] as const)));
 const ok=new Set(valides);
 const planning=useMemo(()=>new Map(planifierMatchs(matchs,options).map(c=>[c.matchId,c])),[matchs,options]);
 const tours=new Map<number,Match[]>();
 for(const m of matchs){
  if(joueur&&m.equipe1Id!==joueur&&m.equipe2Id!==joueur&&!m.joueurs1Ids?.includes(joueur)&&!m.joueurs2Ids?.includes(joueur))continue;
  const tour=tours.get(m.journee);
  if(tour)tour.push(m);else tours.set(m.journee,[m]);
 }
 for(const tour of tours.values())tour.sort((a,b)=>(a.ordre??a.id)-(b.ordre??b.id));
 const jours=[...tours.keys()].sort((a,b)=>a-b);
 const numero=Math.max(0,Math.min(Math.floor(page/pas),Math.ceil(jours.length/pas)-1));
 const aller=equipes.length-(equipes.length%2===0?1:0);
 const ronde=format==="rotation"||format==="suisse";
 function nomEquipe(id:string,ids?:string[]){
  return ids?.length?ids.map(i=>noms.get(i)||"Joueur").join(" / "):noms.get(id)||"Participant";
 }
 return <section className="tn-visual tn-calendar-tree" aria-label="Arbre des rencontres">
  <label>Parcours de <select value={joueur} onChange={e=>{filtrer(e.target.value);changerPage(0)}}>
   <option value="">Tous les participants</option>
   {equipes.map(e=><option key={e.id} value={e.id}>{e.nom}</option>)}
  </select></label>
  {pas===1&&jours.length>1&&<div className="tn-one-day">
   <button type="button" aria-label="Précédent" disabled={!numero} onClick={()=>changerPage(numero-1)}>‹</button>
   <select aria-label={ronde?"Ronde":"Journée"} value={numero} onChange={e=>changerPage(Number(e.target.value))}>
    {jours.map((j,i)=><option key={j} value={i}>{format==="allerRetour"?(j<=aller?"Aller":"Retour"):ronde?"Ronde":"Journée"} {format==="allerRetour"&&j>aller?j-aller:j}</option>)}
   </select>
   <button type="button" aria-label="Suivant" disabled={numero>=jours.length-1} onClick={()=>changerPage(numero+1)}>›</button>
  </div>}
  {pas===8&&jours.length>8&&<label>{ronde?"Rondes":"Journées"} <select value={numero} onChange={e=>changerPage(Number(e.target.value)*8)}>
   {jours.filter((_,i)=>i%8===0).map((j,i)=><option key={j} value={i}>{j} – {jours[Math.min(jours.length-1,8*i+7)]}</option>)}
  </select></label>}
  <div className={pas===1&&jours.length>1?"tn-day-tree tn-compact":"tn-day-tree"}>
  <strong className="tn-root">{joueur?noms.get(joueur):nom}
   <small>{Array.from(tours.values()).flat().filter(m=>ok.has(m.id)).length} / {Array.from(tours.values()).flat().length} matchs validés</small>
  </strong>
  <div className="tn-days">
  {!jours.length&&<p>Aucune rencontre programmée.</p>}
  {jours.slice(pas*numero,pas*numero+pas).map(j=><div key={j} className="tn-day">
   <h3>{format==="allerRetour"?(j<=aller?"Aller":"Retour"):(ronde?"Ronde":"Journée")} <b>{j>aller&&format==="allerRetour"?j-aller:j}</b><small>{tours.get(j)!.filter(m=>ok.has(m.id)).length} / {tours.get(j)!.length} validés</small></h3>
   <div className="tn-leaves">{tours.get(j)!.map(m=>{
    const c=planning.get(m.id),valide=ok.has(m.id),saisi=entame(m);
    return <div key={m.id} className="tn-leaf"><button type="button" data-match={m.id} data-etat={valide?"ok":saisi?"saisi":"libre"} onClick={()=>ouvrir(m.id)}>
     <small>{format==="poules"&&groupes.has(m.equipe1Id)?groupes.get(m.equipe1Id)+" · ":""}{valide?"Validé":saisi?"À confirmer":"À jouer"}</small>
     <span><span>{nomEquipe(m.equipe1Id,m.joueurs1Ids)}</span><b>{m.score1||"–"}</b></span>
     <span><span>{nomEquipe(m.equipe2Id,m.joueurs2Ids)}</span><b>{m.score2||"–"}</b></span>
     {c&&<small>Terrain {c.terrain} · {heureCreneau(c.debut,options.depart)} estimé</small>}
    </button></div>;
   })}</div>
  </div>)}
  </div></div>
 </section>;
}
