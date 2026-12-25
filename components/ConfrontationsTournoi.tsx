"use client";
import {useState} from "react";
import type {Equipe,Match} from "@/types";
import {nomParticipant} from "@/lib/rotation";

type Props={equipes:Equipe[];matchs:Match[];valides:number[];format:string;poules:{id:string;nom:string;equipes:Equipe[]}[];ouvrir:(id:number)=>void};
type GrilleProps={equipes:Equipe[];matchs:Match[];titre:string;ok:Set<number>;ouvrir:Props["ouvrir"]};

function Grille({equipes,matchs,titre,ok,ouvrir}:GrilleProps){
 const [page,choisir]=useState(0);
 const taille=12;
 const debut=Math.min(page,Math.max(0,Math.ceil(equipes.length/taille)-1))*taille;
 const index=new Map(equipes.map((e,i)=>[e.id,i]));
 const lignes=new Map<number,Map<number,Match>>();
 for(const m of matchs){
  const a=index.get(m.equipe1Id),b=index.get(m.equipe2Id);
  if(a===undefined||b===undefined)continue;
  for(const [i,j] of [[a,b],[b,a]]){
   if(!lignes.has(i))lignes.set(i,new Map());
   lignes.get(i)!.set(j,m);
  }
 }
 return <section className="tn-grid-group">
 <h3>{titre}</h3>
 {equipes.length>taille&&<label>Participants affichés <select value={debut/taille} onChange={e=>choisir(Number(e.target.value))}>
 {Array.from({length:Math.ceil(equipes.length/taille)},(_,i)=><option value={i} key={i}>{i*taille+1} – {Math.min(equipes.length,(i+1)*taille)}</option>)}
 </select></label>}
 <div className="tn-matrix" tabIndex={0} role="region" aria-label={titre}>
 <table><thead><tr><th scope="col">Joueur</th>{equipes.map((e,i)=><th key={e.id} scope="col" title={e.nom} aria-label={e.nom}>{equipes.length<=6?i+1:e.nom}</th>)}</tr></thead>
 <tbody>{equipes.slice(debut,debut+taille).map((e,r)=><tr key={e.id}>
 <th scope="row"><i>{debut+r+1}</i>{e.nom}</th>
 {equipes.map((autre,j)=>{
  const m=lignes.get(debut+r)?.get(j);
  if(!m)return <td key={autre.id} className="tn-empty">{j===debut+r?'·':'—'}</td>;
  const [a,b]=m.equipe1Id===e.id?[m.score1,m.score2]:[m.score2,m.score1];
  const valide=ok.has(m.id),saisi=a!==''||b!==''||m.manches?.some(s=>s.score1!==''||s.score2!=='');
  const statut=valide?'Validé':saisi?'À confirmer':'À jouer';
  const score=saisi?(a||'–')+' – '+(b||'–'):'+';
  const nom=e.nom+' / '+autre.nom+' · '+statut+(saisi?' '+score:'');
  return <td key={autre.id}><button type="button" title={nom} aria-label={nom} data-etat={valide?'ok':saisi?'saisi':'libre'} onClick={()=>ouvrir(m.id)}>{score}</button></td>;
 })}
 </tr>)}</tbody></table>
 </div></section>
}

export default function ConfrontationsTournoi({equipes,matchs,valides,format,poules,ouvrir}:Props){
 const ok=new Set(valides);
 const [retour,setRetour]=useState(false);
 const [joueur,setJoueur]=useState('');
 if(format==='rotation'||format==='suisse'){
  const tours=new Map<number,Match[]>();
  for(const m of matchs){
   if(!tours.has(m.journee))tours.set(m.journee,[]);
   if(!joueur||[m.equipe1Id,m.equipe2Id,...m.joueurs1Ids||[],...m.joueurs2Ids||[]].includes(joueur))tours.get(m.journee)!.push(m);
  }
  return <section className="tn-visual"><label>Parcours <select value={joueur} onChange={e=>setJoueur(e.target.value)}><option value="">Tous les participants</option>{equipes.map(e=><option key={e.id} value={e.id}>{e.nom}</option>)}</select></label>
  <div className="tn-rounds" tabIndex={0} role="region" aria-label="Parcours par ronde">
  {[...tours].sort(([a],[b])=>a-b).map(([n,ms])=><section key={n}><h3>Ronde {n}</h3>
  {!ms.length&&<p>Au repos</p>}
  {ms.map(m=><button type="button" key={m.id} onClick={()=>ouvrir(m.id)}>
   <small>{ok.has(m.id)?'Validé':m.score1||m.score2?'À confirmer':'À jouer'}</small>
   <span>{nomParticipant(m.equipe1Id,equipes)}<b>{m.score1||'–'}</b></span>
   <span>{nomParticipant(m.equipe2Id,equipes)}<b>{m.score2||'–'}</b></span>
  </button>)}</section>)}
  </div></section>
 }
 const double=format==='allerRetour';
 const finAller=equipes.length-(equipes.length%2===0?1:0);
 const groupes=format==='poules'||format==='poulesFinale';
 return <section className="tn-visual" aria-label="Tableau des confrontations">
 <p>Le score de la ligne est affiché en premier. Touchez une case pour ouvrir le match.</p>
 <div className="tn-key"><span>+ À jouer</span><span>À confirmer</span><span>Validé</span></div>
 {double&&<div className="tn-legs">{['Aller','Retour'].map((l,i)=><button type="button" key={l} aria-pressed={retour===!!i} onClick={()=>setRetour(!!i)}>{l}</button>)}</div>}
 {groupes?poules.map(p=><Grille key={p.id} titre={p.nom} equipes={p.equipes} matchs={matchs.filter(m=>m.id<100000)} ok={ok} ouvrir={ouvrir}/>)
 :<Grille titre={double?retour?'Matchs retour':'Matchs aller':'Confrontations'} equipes={equipes} matchs={double?matchs.filter(m=>(m.journee>finAller)===retour):matchs} ok={ok} ouvrir={ouvrir}/>}
 </section>
}
