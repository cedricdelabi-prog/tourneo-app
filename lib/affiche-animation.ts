import type {Equipe,Match} from '@/types';
export type TypeAnimationAffiche='equipe'|'rencontre';
export type SupportAnimationAffiche={id:string;type:TypeAnimationAffiche;noms:string[];journee?:number;terrain?:number;branche?:Match['branche']};
export function supportsAnimation(equipes:Equipe[],matchs:Match[],valides:readonly number[]):SupportAnimationAffiche[]{
 const noms=new Map(equipes.filter(e=>e.id!=='exempt'&&typeof e.nom==='string'&&e.nom.trim()).map(e=>[e.id,e.nom.trim()]));
 const nom=(id:string)=>noms.get(id),confirmes=new Set(valides),vus=new Set<number>();
 const supports:SupportAnimationAffiche[]=[...noms].map(([id,n])=>({id:'equipe:'+id,type:'equipe',noms:[n]}));
 for(const m of [...matchs].sort((a,b)=>a.journee-b.journee||(a.ordre??a.id)-(b.ordre??b.id)||a.id-b.id)){
  if(vus.has(m.id)||confirmes.has(m.id)||m.score1!==''||m.score2!=='')continue;
  const ids1=m.joueurs1Ids??[m.equipe1Id],ids2=m.joueurs2Ids??[m.equipe2Id],ids=[...ids1,...ids2];
  if(!ids1.length||!ids2.length||new Set(ids).size!==ids.length||ids.some(id=>!nom(id)))continue;
  vus.add(m.id);supports.push({id:'match:'+m.id,type:'rencontre',noms:[ids1.map(nom).join(' / '),ids2.map(nom).join(' / ')],journee:m.journee,terrain:m.terrain,branche:m.branche});
 }
 return supports;
}
