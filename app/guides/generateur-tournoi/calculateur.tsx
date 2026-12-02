"use client";
import {useState} from "react";
import {tr,trModele,useLangue} from "@/lib/langue";
import {bornerEntier,calculerTournoi,type FormatCalculateur} from "@/lib/calculateur-growth";
export default function Calculateur(){
 useLangue();
 const [n,setN]=useState(16),[format,setFormat]=useState<FormatCalculateur>("poules"),[g,setG]=useState(4),[terrains,setTerrains]=useState(2),[minutes,setMinutes]=useState(12),[rotation,setRotation]=useState(3);
 const r=calculerTournoi({equipes:n,format,poules:g,terrains,minutes,rotation});
 return <><form className="v2-form" onSubmit={e=>e.preventDefault()}>
 <label>{tr("Équipes ou joueurs")}<input type="number" min={2} max={64} value={n} onChange={e=>setN(bornerEntier(Number(e.target.value),2,64))}/></label>
 <label>{tr("Format")}<select value={format} onChange={e=>setFormat(e.target.value as FormatCalculateur)}><option value="championnat">{tr("Championnat (tous contre tous)")}</option><option value="elimination">{tr("Élimination directe")}</option><option value="poules">{tr("Poules (sans phase finale)")}</option></select></label>
 {format==="poules"&&<label>{tr("Nombre de poules")}<input type="number" min={1} max={Math.floor(n/2)} value={r.poules} onChange={e=>setG(bornerEntier(Number(e.target.value),1,Math.floor(n/2)))}/></label>}
 <label>{tr("Terrains disponibles")}<input type="number" min={1} max={32} value={terrains} onChange={e=>setTerrains(bornerEntier(Number(e.target.value),1,32))}/></label>
 <label>{tr("Durée d’un match (min)")}<input type="number" min={1} max={180} value={minutes} onChange={e=>setMinutes(bornerEntier(Number(e.target.value),1,180))}/></label>
 <label>{tr("Rotation entre les matchs (min)")}<input type="number" min={0} max={60} value={rotation} onChange={e=>setRotation(bornerEntier(Number(e.target.value),0,60))}/></label>
 </form><div className="v2-card" aria-live="polite"><h2>{trModele("{0} matchs",r.matchs)}</h2><p>{trModele("{0} créneaux estimés",r.creneaux)}</p><p>{tr("Estimation du temps de jeu :")} <strong>{Math.floor(r.minutes/60)} h {String(r.minutes%60).padStart(2,"0")}</strong></p><p>{tr("Estimation indicative : les temps de repos, les contraintes réelles, les pauses et les phases finales des poules peuvent prolonger la durée. Pour l’élimination directe, les tours sont comptés successivement.")}</p></div></>;
}
