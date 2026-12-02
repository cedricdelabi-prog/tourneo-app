"use client";
import {useState} from "react";
type Format="championnat"|"elimination"|"poules";
function borner(v:number,min:number,max:number){return Math.max(min,Math.min(max,Math.trunc(v)||min));}
export default function Calculateur(){
 const [n,setN]=useState(16),[format,setFormat]=useState<Format>("poules"),[g,setG]=useState(4),[terrains,setTerrains]=useState(2),[minutes,setMinutes]=useState(12),[rotation,setRotation]=useState(3);
 const groupes=Math.min(n,g),base=Math.floor(n/groupes),reste=n%groupes;
 const matchs=format==="championnat"?n*(n-1)/2:format==="elimination"?n-1:reste*(base+1)*base/2+(groupes-reste)*base*(base-1)/2;
 const duree=Math.ceil(matchs/terrains)*(minutes+rotation);
 return <><form className="v2-form" onSubmit={e=>e.preventDefault()}>
 <label>Équipes ou joueurs<input type="number" min={2} max={64} value={n} onChange={e=>setN(borner(Number(e.target.value),2,64))}/></label>
 <label>Format<select value={format} onChange={e=>setFormat(e.target.value as Format)}><option value="championnat">Championnat (tous contre tous)</option><option value="elimination">Élimination directe</option><option value="poules">Poules (sans phase finale)</option></select></label>
 {format==="poules"&&<label>Nombre de poules<input type="number" min={1} max={n} value={groupes} onChange={e=>setG(borner(Number(e.target.value),1,n))}/></label>}
 <label>Terrains disponibles<input type="number" min={1} max={32} value={terrains} onChange={e=>setTerrains(borner(Number(e.target.value),1,32))}/></label>
 <label>Durée d’un match (min)<input type="number" min={1} max={180} value={minutes} onChange={e=>setMinutes(borner(Number(e.target.value),1,180))}/></label>
 <label>Rotation entre les matchs (min)<input type="number" min={0} max={60} value={rotation} onChange={e=>setRotation(borner(Number(e.target.value),0,60))}/></label>
 </form><div className="v2-card" aria-live="polite"><h2>{matchs} matchs</h2><p>Estimation minimale d’occupation : <strong>{Math.floor(duree/60)} h {String(duree%60).padStart(2,"0")}</strong></p><p>Cette estimation suppose une utilisation maximale des terrains ; ajoutez les pauses, les contraintes de repos et les phases finales. En élimination directe, les tours successifs peuvent prolonger la durée.</p></div></>;
}
