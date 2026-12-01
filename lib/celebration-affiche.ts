import type {Equipe,Match,Classement} from '@/types';
import {classementTournoi,tournoiEstTermine,rencontresValidees} from '@/lib/resultats';
import {normaliserOptionsV2,type OptionsV2} from '@/lib/options-v2';
import {defaitesParcours} from '@/lib/parcours';
export type CelebrationAffiche='standard'|'champion'|'podium'|'merci'|'bilan';
export function normaliserCelebration(v:unknown):CelebrationAffiche{return v==='champion'||v==='podium'||v==='merci'||v==='bilan'?v:'standard';}
type Groupe={equipes:Pick<Equipe,'id'>[]};
function pairesCompletes(ids:string[],matchs:Match[],repetitions:number){
 const counts=new Map<string,number>(),inscrits=new Set(ids);
 if(inscrits.size!==ids.length||matchs.length!==ids.length*(ids.length-1)/2*repetitions)return false;
 for(const m of matchs){if(m.equipe1Id===m.equipe2Id||!inscrits.has(m.equipe1Id)||!inscrits.has(m.equipe2Id))return false;const cle=JSON.stringify([m.equipe1Id,m.equipe2Id].sort());counts.set(cle,(counts.get(cle)||0)+1);}
 return counts.size===ids.length*(ids.length-1)/2&&[...counts.values()].every(n=>n===repetitions);
}
function rondesCompletes(equipes:Equipe[],matchs:Match[],rondes:number,rotation:boolean){
 const ids=new Set(equipes.map(e=>e.id)),n=Math.floor(equipes.length/(rotation?4:2));
 if(n<1||matchs.length!==n*rondes)return false;
 for(let r=1;r<=rondes;r++){const tour=matchs.filter(m=>m.journee===r),joueurs=tour.flatMap(m=>rotation?[...(m.joueurs1Ids||[]),...(m.joueurs2Ids||[])]:[m.equipe1Id,m.equipe2Id]);if(tour.length!==n||joueurs.length!==n*(rotation?4:2)||new Set(joueurs).size!==joueurs.length||joueurs.some(id=>!ids.has(id)))return false;}
 return true;
}
export function recompensesAffiche(format:string,equipes:Equipe[],matchs:Match[],valides:readonly number[],regles?:OptionsV2,poules:Groupe[]=[],qualifiesParPoule?:number){
 const vide={termine:false,champion:null as Classement|null,podium:[] as Classement[],finalistes:[] as Classement[]};
 const options=normaliserOptionsV2(regles);
 if(equipes.length<2||new Set(equipes.map(e=>e.id)).size!==equipes.length||new Set(matchs.map(m=>m.id)).size!==matchs.length||!tournoiEstTermine(format,equipes,matchs,options,valides))return vide;
 const confirmes=rencontresValidees(matchs,valides),classement=classementTournoi(format,equipes,confirmes,options),ids=equipes.map(e=>e.id);
 const trouver=(id:string)=>classement.find(l=>l.equipe.id===id);
 const memeRang=(a:Classement,b:Classement)=>a.pts===b.pts&&a.diff===b.diff&&a.pour===b.pour;
 const fin={...vide,termine:true};
 if(format==='complet'||format==='allerRetour'||format==='suisse'||format==='rotation'){
  const complet=format==='complet'||format==='allerRetour'?pairesCompletes(ids,confirmes,format==='allerRetour'?2:1):rondesCompletes(equipes,confirmes,options.rondes,format==='rotation');
  if(!complet)return vide;
  const champion=classement[0]&&classement[1]&&!memeRang(classement[0],classement[1])?classement[0]:null;
  const podium=champion&&classement.length>=3&&!memeRang(classement[1],classement[2])&&(!classement[3]||!memeRang(classement[2],classement[3]))?classement.slice(0,3):[];
  return {...fin,champion,podium};
 }
 if(format==='poules'||format==='poulesFinale'){
  const groupes=poules.map(p=>p.equipes.map(e=>e.id)),tous=groupes.flat(),phasePoules=confirmes.filter(m=>format==='poules'||m.id<100000);
  if(!groupes.length||tous.length!==ids.length||new Set(tous).size!==ids.length||tous.some(id=>!ids.includes(id))||groupes.some(g=>!pairesCompletes(g,phasePoules.filter(m=>g.includes(m.equipe1Id)&&g.includes(m.equipe2Id)),1))||phasePoules.length!==groupes.reduce((n,g)=>n+g.length*(g.length-1)/2,0))return vide;
  if(format==='poules')return fin;
  const phase=confirmes.filter(m=>m.id>=100000),premier=Math.min(...phase.map(m=>m.journee));
  if(!Number.isInteger(qualifiesParPoule)||!qualifiesParPoule||phase.filter(m=>m.journee===premier).length*2!==groupes.length*qualifiesParPoule)return vide;
 }
 if(format==='elimination'||format==='poulesFinale'||format==='doubleElimination'){
  const phase=confirmes.filter(m=>format==='poulesFinale'?m.id>=100000:true),dernier=Math.max(...phase.map(m=>m.journee)),finale=phase.filter(m=>m.journee===dernier);
  if(finale.length!==1)return vide;
  const m=finale[0];if(Number(m.score1)===Number(m.score2))return vide;
  const champion=trouver(Number(m.score1)>Number(m.score2)?m.equipe1Id:m.equipe2Id),second=trouver(Number(m.score1)>Number(m.score2)?m.equipe2Id:m.equipe1Id);
  if(!champion||!second||champion.equipe.id===second.equipe.id)return vide;
  if(format==='doubleElimination'){const pertes=defaitesParcours(equipes,phase);if(ids.filter(id=>(pertes.get(id)||0)<2).length!==1||(pertes.get(champion.equipe.id)||0)>=2)return vide;}
  // No invented third place when the competition does not include a placement match.
  return {...fin,champion,finalistes:[champion,second]};
 }
 // A verified reward is not inferred for formats with ambiguous placement rules.
 return vide;
}
