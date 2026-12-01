import type {SupportAnimationAffiche,TypeAnimationAffiche} from '@/lib/affiche-animation';
export type RetourAffiche='matchs'|'classement'|'affiches';
export function normaliserRetourAffiche(v:unknown):RetourAffiche{return v==='classement'||v==='affiches'?v:'matchs';}
export function normaliserAnimationAffiche(v:unknown):TypeAnimationAffiche{return v==='score'||v==='rencontre'||v==='diplome'?v:'equipe';}
export function selectionSupportAffiche(supports:readonly SupportAnimationAffiche[],type:TypeAnimationAffiche,id:string){
 const options=supports.filter(s=>s.type===type);
 // An explicit choice that disappeared must never select another team or match.
 return id?options.find(s=>s.id===id):options[0];
}
export function parametresSupportAffiche(support:SupportAnimationAffiche,retour:RetourAffiche){
 return new URLSearchParams({modele:'animation',animation:support.type,support:support.id,format:support.type==='score'?'carre':support.type==='rencontre'?'story':support.type==='diplome'?'A4':'social',retour});
}
export function parametresResultatsAffiche(celebration:'standard'|'champion'|'podium'|'merci'='standard'){
 return new URLSearchParams({modele:'resultats',format:celebration==='champion'?'story':'social',celebration,retour:'classement'});
}
