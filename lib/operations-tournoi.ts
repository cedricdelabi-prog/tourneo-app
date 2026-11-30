import type {Equipe,Match} from '@/types';
import type {OptionsV2} from '@/lib/options-v2';
import {planifierMatchs,joueursDuMatch} from '@/lib/planning';

export type PresenceLocale=Record<string,boolean>;
/** A local check-in is NOT a server-side registration or a proof of identity. */
export function bilanPresences(equipes:readonly Equipe[],presences:PresenceLocale){
 const ids=new Set(equipes.map(e=>e.id));
 return {total:ids.size,presents:equipes.filter(e=>presences[e.id]===true).length,absents:equipes.filter(e=>presences[e.id]!==true).length};
}
export function prochainPassageJoueur(equipeId:string,matchs:readonly Match[],valides:readonly number[],options:OptionsV2){
 const confirms=new Set(valides);
 const creneaux=planifierMatchs([...matchs],options);
 const calendrier=new Map(creneaux.map(c=>[c.matchId,c]));
 return matchs.filter(m=>!confirms.has(m.id)&&joueursDuMatch(m).includes(equipeId))
  .map(match=>({match,creneau:calendrier.get(match.id)||null}))
  .sort((a,b)=>(a.creneau?.debut??Infinity)-(b.creneau?.debut??Infinity)||a.match.id-b.match.id)[0]||null;
}
/** Indicative effect of a late start; never rewrites validated results or server planning. */
export function projectionRetard(matchs:readonly Match[],valides:readonly number[],options:OptionsV2,retard:number){
 if(!Number.isInteger(retard)||retard<0||retard>240)throw new Error('Retard invalide.');
 const planning=planifierMatchs([...matchs],options);
 const conf=new Set(valides);
 const reste=planning.filter(c=>!conf.has(c.matchId));
 const fin=Math.max(0,...planning.map(c=>c.fin));
 const finRestante=Math.max(0,...reste.map(c=>c.fin));
 return {reste:reste.length,finPrevue:fin,finEstimee:reste.length?Math.max(fin,finRestante+retard):fin,retard};
}
