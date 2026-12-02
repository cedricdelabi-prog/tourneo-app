import type {Equipe,Match} from '@/types';
import {statutMatchCockpit} from '@/lib/cockpit-tournoi';
export type TypeAnimationAffiche='equipe'|'rencontre'|'score'|'diplome';
export type SupportAnimationAffiche={id:string;type:TypeAnimationAffiche;noms:string[];journee?:number;terrain?:number;branche?:Match['branche'];score?:[string,string]};
export function supportsAnimation(equipes:Equipe[],matchs:Match[],valides:readonly number[]):SupportAnimationAffiche[]{
 const noms=new Map(equipes.filter(e=>e.id!=='exempt'&&typeof e.nom==='string'&&e.nom.trim()).map(e=>[e.id,e.nom.trim()]));
 const nom=(id:string)=>noms.get(id),confirmes=new Set(valides),vus=new Set<number>(),joues=new Set<string>();
 const supports:SupportAnimationAffiche[]=[...noms].map(([id,n])=>({id:'equipe:'+id,type:'equipe',noms:[n]}));
 for(const m of [...matchs].sort((a,b)=>a.journee-b.journee||(a.ordre??a.id)-(b.ordre??b.id)||a.id-b.id)){
  const statut=statutMatchCockpit(m,confirmes),valide=statut==='valide',avenir=statut==='aJouer';
  if(vus.has(m.id)||(!valide&&!avenir))continue;
  const ids1=m.joueurs1Ids?.length?m.joueurs1Ids:[m.equipe1Id],ids2=m.joueurs2Ids?.length?m.joueurs2Ids:[m.equipe2Id],ids=[...ids1,...ids2];
  if(!ids1.length||!ids2.length||new Set(ids).size!==ids.length||ids.some(id=>!nom(id)))continue;
  if(valide)ids.forEach(id=>joues.add(id));
  vus.add(m.id);supports.push({id:'match:'+m.id,type:valide?'score':'rencontre',score:valide?[String(m.score1),String(m.score2)]:undefined,noms:[ids1.map(nom).join(' / '),ids2.map(nom).join(' / ')],journee:m.journee,terrain:m.terrain,branche:m.branche});
 }
 for(const [id,n] of noms)if(joues.has(id))supports.push({id:'diplome:'+id,type:'diplome',noms:[n]});
 return supports;
}
export const TAILLE_LOT_EQUIPE=12;
export function lotEquipesAffiche(supports:SupportAnimationAffiche[],lot:number){
 if(!Number.isSafeInteger(lot)||lot<1)return [];
 const equipes=supports.filter(s=>s.type==='equipe');return equipes.slice((lot-1)*TAILLE_LOT_EQUIPE,lot*TAILLE_LOT_EQUIPE);
}
