export type FormatCalculateur="championnat"|"elimination"|"poules";
export type ParametresCalculateur={equipes:number;format:FormatCalculateur;poules:number;terrains:number;minutes:number;rotation:number};
export function bornerEntier(v:number,min:number,max:number){return Number.isFinite(v)?Math.max(min,Math.min(max,Math.trunc(v))):min;}
const combinaisons=(n:number)=>n*(n-1)/2;
const rondesChampionnat=(n:number)=>n<2?0:n%2?n:n-1;
export function calculerTournoi(p:ParametresCalculateur){
 const n=bornerEntier(p.equipes,2,64),terrains=bornerEntier(p.terrains,1,32),minutes=bornerEntier(p.minutes,1,180),rotation=bornerEntier(p.rotation,0,60);
 const groupes=bornerEntier(p.poules,1,Math.floor(n/2));let matchs=0,creneaux=0;
 if(p.format==="elimination"){
  matchs=n-1;const puissance=2**Math.floor(Math.log2(n)),prelim=n-puissance;
  creneaux=Math.ceil(prelim/terrains);
  for(let tour=puissance/2;tour>=1;tour/=2)creneaux+=Math.ceil(tour/terrains);
 }else{
  const g=p.format==="poules"?groupes:1,base=Math.floor(n/g),reste=n%g;
  const tailles=Array.from({length:g},(_,i)=>base+(i<reste?1:0));
  matchs=tailles.reduce((s,v)=>s+combinaisons(v),0);
  const simultanes=Math.min(terrains,tailles.reduce((s,v)=>s+Math.floor(v/2),0));
  creneaux=Math.max(Math.ceil(matchs/simultanes),...tailles.map(rondesChampionnat));
 }
 return {equipes:n,poules:groupes,terrains,matchs,creneaux,minutes:creneaux*minutes+Math.max(0,creneaux-1)*rotation};
}
