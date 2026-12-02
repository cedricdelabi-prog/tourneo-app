"use client";
import {useState} from "react";
import {tr,trModele,useLangue} from "@/lib/langue";
import {bornerEntier,calculerTournoi,type FormatCalculateur} from "@/lib/calculateur-growth";

function Nombre({label,valeur,min,max,changer,confirmer}:{label:string;valeur:string;min:number;max:number;changer:(v:string)=>void;confirmer?:(v:number)=>void}){
 return <label>{tr(label)}<input type="number" inputMode="numeric" min={min} max={max} step={1} value={valeur} onChange={e=>changer(e.target.value)} onBlur={()=>{const v=bornerEntier(Number(valeur),min,max);changer(String(v));confirmer?.(v);}}/></label>;
}
export default function Calculateur(){
 useLangue();
 const [n,setN]=useState("16"),[format,setFormat]=useState<FormatCalculateur>("poules"),[g,setG]=useState("4"),[terrains,setTerrains]=useState("2"),[minutes,setMinutes]=useState("12"),[rotation,setRotation]=useState("3");
 const r=calculerTournoi({equipes:Number(n),format,poules:Number(g),terrains:Number(terrains),minutes:Number(minutes),rotation:Number(rotation)});
 const maxPoules=Math.floor(r.equipes/2);
 const valide=(v:string,min:number,max:number)=>v.trim()!==""&&Number.isInteger(Number(v))&&Number(v)>=min&&Number(v)<=max;
 const complet=valide(n,2,64)&&valide(terrains,1,32)&&valide(minutes,1,180)&&valide(rotation,0,60)&&(format!=="poules"||valide(g,1,maxPoules));
 return <><form className="v2-form" onSubmit={e=>e.preventDefault()}>
 <Nombre label="Équipes ou joueurs" valeur={n} min={2} max={64} changer={setN} confirmer={v=>{const max=Math.floor(v/2);if(Number(g)>max)setG(String(max));}}/>
 <label>{tr("Format")}<select value={format} onChange={e=>setFormat(e.target.value as FormatCalculateur)}><option value="championnat">{tr("Championnat (tous contre tous)")}</option><option value="elimination">{tr("Élimination directe")}</option><option value="poules">{tr("Poules (sans phase finale)")}</option></select></label>
 {format==="poules"&&<Nombre label="Nombre de poules" valeur={g} min={1} max={maxPoules} changer={setG}/>}
 <Nombre label="Terrains disponibles" valeur={terrains} min={1} max={32} changer={setTerrains}/>
 <Nombre label="Durée d’un match (min)" valeur={minutes} min={1} max={180} changer={setMinutes}/>
 <Nombre label="Rotation entre les matchs (min)" valeur={rotation} min={0} max={60} changer={setRotation}/>
 </form><div className="v2-card" aria-live="polite">{complet?<><h2>{trModele("{0} matchs",r.matchs)}</h2><p>{trModele("{0} créneaux estimés",r.creneaux)}</p><p>{tr("Estimation du temps de jeu :")} <strong>{Math.floor(r.minutes/60)} h {String(r.minutes%60).padStart(2,"0")}</strong></p><p>{tr("Estimation indicative : les temps de repos, les contraintes réelles, les pauses et les phases finales des poules peuvent prolonger la durée. Pour l’élimination directe, les tours sont comptés successivement.")}</p></>:<p>{tr("Vérifiez les valeurs du calculateur.")}</p>}</div></>;
}
