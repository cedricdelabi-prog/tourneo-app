"use client";
import type {Match,Equipe} from '@/types';

type Noeud={m?:Match; noms:string[]; x:number; y:number; sources:(Noeud|undefined)[]};
const branches={principale:'Tableau principal',repechage:'Repêchage',consolante:'Consolante',finale:'Grande finale'};
export default function ArbreTournoi({matchs,equipes,valides,format,ouvrir,qualifies}:{
 matchs:Match[];equipes:Equipe[];valides:number[];format:string;ouvrir:(id:number)=>void;qualifies:number;
}){
 const classique=format==='poulesFinale'||format==='elimination';
 const liste=matchs.filter(m=>format!=='poulesFinale'||m.id>=100000);
 const noms=new Map(equipes.map(e=>[e.id,e.nom])),ok=new Set(valides);
 const tours=[...new Set(liste.map(m=>m.journee))].sort((a,b)=>a-b);
 const colonnes=tours.map(t=>liste.filter(m=>m.journee===t));
 const hauteur=Math.max(1,...colonnes.map(c=>c.length),!liste.length?Math.floor(qualifies/2):0)*110;
 const derniers=new Map<string,Noeud>(),noeuds:Noeud[]=[],titres:string[]=[];
 let precedent:Noeud[]=[];
 function gagnant(n:Noeud){
  const m=n.m;
  return m&&ok.has(m.id)&&m.score1!==m.score2?n.noms[Number(m.score1)>Number(m.score2)?0:1]:'À déterminer';
 }
 for(let i=0;i<colonnes.length||(classique&&(precedent.length>1||i===0));i++){
  const tour=colonnes[i],taille=tour?.length??Math.floor((i?precedent.length:qualifies)/2);
  if(!taille)break;
  titres.push(classique?({1:'Finale',2:'Demi-finales',4:'Quarts de finale',8:'Huitièmes'} as Record<number,string>)[taille]||'Tour '+(i+1):'Tour '+tours[i]);
  const courant:Noeud[]=[];
  for(let j=0;j<taille;j++){
   const m=tour?.[j],ids=m?[m.equipe1Id,m.equipe2Id]:[];
   const sources=m?ids.map(id=>derniers.get(id)):precedent.slice(2*j,2*j+2);
   const node:Noeud={m,sources,x:i*222,y:(j+.5)*hauteur/taille+34,
    noms:m?ids.map(id=>noms.get(id)||'Participant'):sources.length?sources.map(n=>n?gagnant(n):'À déterminer'):['Qualifié','Qualifié']};
   courant.push(node);noeuds.push(node);
  }
  for(const n of courant)if(n.m){derniers.set(n.m.equipe1Id,n);derniers.set(n.m.equipe2Id,n)}
  precedent=courant;
 }
 return <section className="tn-tree" aria-label="Arbre du tournoi">
 <p>{!liste.length?'Les qualifiés apparaîtront à la fin des poules. ':''}{!classique?'Les tours apparaissent après validation des résultats. ':''}Sélectionnez un match pour accéder à sa fiche.</p>
 <div tabIndex={0} role="region" aria-label="Tableau à faire défiler" style={{overflow:'auto',maxHeight:'70vh'}}>
 <div style={{position:'relative',width:titres.length*222,height:hauteur+36}}>
 <svg aria-hidden="true" width={titres.length*222} height={hauteur+36} style={{position:'absolute',inset:0,maxWidth:'none'}}>
 {noeuds.map((n,i)=>n.sources.map((s,k)=>s&&<path key={i+'-'+k} d={`M${s.x+184} ${s.y} h15 V${n.y+(k?12:-12)} H${n.x}`} fill="none" stroke={n.m?.branche==='repechage'?'#d9b1ff':'#649fda'} strokeWidth={1.6}/>))}
 </svg>
 <div style={{display:'flex',position:'sticky',top:0,zIndex:1,background:'#11192c'}}>{titres.map((t,i)=><strong key={i} style={{width:222,padding:'6px 8px',boxSizing:'border-box'}}>{t}</strong>)}</div>
 {noeuds.map(({m,x,y,noms},i)=><button type="button" className="tn-node" data-match={m?.id} key={i} disabled={!m} style={{left:x,top:y-44}} onClick={()=>m&&ouvrir(m.id)}>
 <small>{m?.branche?branches[m.branche]+' · ':''}{m?ok.has(m.id)?'Validé':'Match '+m.id:'À venir'}</small>
 {noms.map((nom,k)=>{const a=m?(k?m.score2:m.score1):'',b=m?(k?m.score1:m.score2):'';
 return <span key={k} style={{color:m&&ok.has(m.id)&&Number(a)>Number(b)?'#6af1cb':'#edf4ff'}}><span title={nom}>{nom}</span><b>{a||'–'}</b></span>})}
 </button>)}
 </div></div></section>
}
