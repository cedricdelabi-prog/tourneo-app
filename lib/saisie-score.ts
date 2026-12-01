/** Valeur de score avant validation explicite : vide distinct de zéro. */
export function normaliserSaisieScore(saisie:string):string|null {
  if(saisie==='')return '';
  if(!/^\d+$/.test(saisie)||saisie.length>9)return null;
  return saisie.replace(/^0+(?=\d)/,'');
}

/** A single entered score, a started set or a validation protects the fixture. */
export function structureModifiable(matchs:readonly {score1?:unknown;score2?:unknown;manches?:readonly {score1?:unknown;score2?:unknown}[]}[],valides:readonly number[]){
 const saisi=(v:unknown)=>v!=null&&String(v).trim()!=='';
 return valides.length===0&&!matchs.some(m=>saisi(m.score1)||saisi(m.score2)||(m.manches??[]).some(set=>saisi(set.score1)||saisi(set.score2)));
}
