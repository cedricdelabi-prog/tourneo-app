import type {Match} from '@/types';
import type {OptionsV2} from '@/lib/options-v2';
import {planifierMatchs} from '@/lib/planning';

import type {Chrono} from '@/lib/options-v2';
export function temps(c:Chrono|undefined,maintenant:number){
 return c?c.cumul+(c.reprise?Math.max(0,maintenant-c.reprise):0):0;
}
export function actionChrono(c:Chrono|undefined,action:'jouer'|'pause'|'fin',date:number):Chrono|undefined{
 if(action==='jouer'){
  if(c?.reprise)return c;
  return {debut:c?.debut||date,reprise:date,cumul:c?.cumul||0,fin:0};
 }
 if(!c||c.fin)return c;
 return {...c,cumul:temps(c,date),reprise:0,fin:action==='fin'?date:0};
}
export function horloge(ms:number){
 const s=Math.floor(Math.max(0,ms)/1000);
 return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export function entame(m:Match){
 return m.score1!==''||m.score2!==''||!!m.manches?.some(s=>s.score1!==''||s.score2!=='');
}
export function objectif(m:Match,o:OptionsV2){return o.manchesFixes?.[m.id]??o.setsGagnants}
export function adapter(ms:Match[],ids:number[],o:OptionsV2,n:OptionsV2){
 const bloques=new Set(ids);
 for(const m of ms)if(entame(m))bloques.add(m.id);
 const fermes=(o.adaptationPlanning?.terrainsFermes??[]).filter(t=>t<=n.terrains);
 if(fermes.length>=n.terrains)throw Error('Gardez au moins un terrain ouvert.');
 const fixes=planifierMatchs(ms,o).filter(c=>bloques.has(c.matchId));
 if(fixes.length>20000||fixes.some(c=>c.fin>525600))throw Error('Planning trop long pour figer les rencontres jouées.');
 return {...n,manchesFixes:n.score==='sets'?Object.fromEntries(ms.filter(m=>bloques.has(m.id)).map(m=>[m.id,objectif(m,o)])):undefined,
 adaptationPlanning:{fixes,terrainsFermes:fermes,debutMinimum:o.adaptationPlanning?.debutMinimum||0}};
}
export function projection(ms:Match[],ids:number[],o:OptionsV2,format:string,effectif:number,qualifies:number){
 const valides=new Set(ids),reste=ms.filter(m=>!valides.has(m.id));
 const terrains=o.terrains-(o.adaptationPlanning?.terrainsFermes.filter(t=>t<=o.terrains).length||0);
 const planning=planifierMatchs(reste,{...o,adaptationPlanning:{fixes:[],debutMinimum:0,terrainsFermes:o.adaptationPlanning?.terrainsFermes||[]}});
 let minutes=planning.reduce((v,c)=>Math.max(v,c.fin),0),nombre=reste.length;
 function tour(n:number){
  if(n<=0)return;
  minutes+=(minutes?o.repos:0)+Math.ceil(n/Math.max(1,terrains))*o.duree;
  nombre+=n;
 }
 const dernier=Math.max(0,...ms.map(m=>m.journee));
 if(format==='suisse')for(let i=dernier;i<o.rondes;i++)tour(Math.floor(effectif/2));
 if(format==='elimination'||format==='poulesFinale'){
  const phase=ms.filter(m=>format==='elimination'||m.id>=100000);
  let n=phase.length?phase.filter(m=>m.journee===dernier).length:qualifies;
  while(n>1){n=Math.floor(n/2);tour(n)}
 }
 if(format==='doubleElimination'){
  // Count both paths after the scheduled round. Budget a reset if an unbeaten finalist remains.
  let invaincus=effectif,rep=0;
  for(const m of [...ms].sort((a,b)=>a.journee-b.journee)){
   if(m.branche==='repechage')rep--;
   else if(m.branche==='finale'){
    if(invaincus){invaincus--;rep++}else rep--;
   }else{invaincus--;rep++}
  }
  for(let i=0;i<effectif*2&&invaincus+rep>1;i++){
   if(invaincus+rep===2){tour(1);if(invaincus===1)tour(1);break}
   const hauts=Math.floor(invaincus/2),bas=Math.floor(rep/2);
   if(hauts+bas<1)break;
   tour(hauts+bas);invaincus-=hauts;rep+=hauts-bas;
  }
 }
 if(format==='consolante'){
  let n=ms.filter(m=>m.journee===dernier).length;
  if(dernier===1&&n>1)tour(n);
  while(n>2){n=Math.floor(n/2);tour(n)}
 }
 // The first 2(n−1) losses are mandatory. Only a defeat of the unbeaten
 // finalist creates the last match, which then becomes mandatory too.
 if(format==='doubleElimination'&&effectif>=2&&ms.length<=2*effectif-2&&nombre>1){
  return {minutes,nombre,finalePossible:true};
 }
 return {minutes,nombre};
}
