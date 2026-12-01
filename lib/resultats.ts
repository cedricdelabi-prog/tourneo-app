import type { Equipe,Match,Classement } from '@/types';
import { calculerClassement } from '@/lib/tournoi';
import { classementParcours,parcoursTermine } from '@/lib/parcours';
import { matchTermine } from '@/lib/formats-avances';
import { normaliserOptionsV2,type OptionsV2 } from '@/lib/options-v2';
export function classementTournoi(format:string,equipes:Equipe[],matchs:Match[],regles?:OptionsV2):Classement[]{
  const options=normaliserOptionsV2(regles);const lignes=calculerClassement(equipes,matchs,options);
  if(format==='doubleElimination'||format==='consolante')return classementParcours(format,equipes,matchs).map(e=>lignes.find(l=>l.equipe.id===e.id)!);
  if(format==='elimination'||format==='poulesFinale'){
    const phase=matchs.filter(m=>format==='elimination'||m.id>=100000).filter(matchTermine);
    const score=(id:string)=>{const dernier=phase.filter(m=>m.equipe1Id===id||m.equipe2Id===id).sort((a,b)=>b.journee-a.journee)[0];if(!dernier)return 0;const victoire=(Number(dernier.score1)>Number(dernier.score2)?dernier.equipe1Id:dernier.equipe2Id)===id;return dernier.journee*2+(victoire?1:0);};
    return lignes.sort((a,b)=>score(b.equipe.id)-score(a.equipe.id)||b.pts-a.pts||b.diff-a.diff||a.equipe.nom.localeCompare(b.equipe.nom));
  }
  return lignes;
}
export function tournoiEstTermine(format:string,equipes:Equipe[],matchs:Match[],regles?:OptionsV2,valides?:readonly number[]):boolean{
  if(!matchs.length||!matchs.every(matchTermine)||valides&&!matchs.every(m=>valides.includes(m.id)))return false;
  if(format==='doubleElimination'||format==='consolante')return parcoursTermine(format,equipes,matchs);
  if(format==='suisse')return Math.max(...matchs.map(m=>m.journee))>=normaliserOptionsV2(regles).rondes;
  if(format==='elimination'||format==='poulesFinale'){
    const phase=matchs.filter(m=>format==='elimination'||m.id>=100000);
    if(!phase.length||new Set(phase.map(m=>m.id)).size!==phase.length)return false;
    const tours=[...new Set(phase.map(m=>m.journee))].sort((a,b)=>a-b);
    const inscrits=new Set(equipes.map(e=>e.id));
    let attendus:Set<string>|null=format==='elimination'?inscrits:null;
    for(let i=0;i<tours.length;i++){
      const tour=phase.filter(m=>m.journee===tours[i]);
      const ids=tour.flatMap(m=>[m.equipe1Id,m.equipe2Id]);
      if(i>0&&tours[i]!==tours[i-1]+1)return false;
      if(new Set(ids).size!==ids.length||ids.some(id=>!inscrits.has(id)))return false;
      if(attendus&&(ids.length!==attendus.size||ids.some(id=>!attendus!.has(id))))return false;
      if(tour.some(m=>Number(m.score1)===Number(m.score2)))return false;
      if(tour.length===1&&i<tours.length-1)return false;
      attendus=new Set(tour.map(m=>Number(m.score1)>Number(m.score2)?m.equipe1Id:m.equipe2Id));
    }
    return attendus?.size===1;
  }
  return true;
}
export function pointsPalmares(rang:number){return rang===1?100:rang===2?70:rang<=4?50:rang<=8?30:10;}

/** A confirmed result must have two valid scores, including zero. */
export function rencontresValidees(matchs:readonly Match[],valides:readonly number[]){
 const ids=new Set(valides);
 return matchs.filter(m=>ids.has(m.id)&&matchTermine(m));
}
/** Dynamic brackets can need another round even when every existing fixture is confirmed. */
export function progressionValidation(valides:number,totalPrevu:number,termine:boolean){
 if(termine)return 100;
 if(!Number.isFinite(totalPrevu)||totalPrevu<=0)return 0;
 return Math.min(99,Math.max(0,Math.round(100*valides/totalPrevu)));
}
