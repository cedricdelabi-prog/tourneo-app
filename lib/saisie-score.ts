/** Valeur de score avant validation explicite : vide distinct de zéro. */
export function normaliserSaisieScore(saisie:string):string|null {
  if(saisie==='')return '';
  if(!/^\d+$/.test(saisie)||saisie.length>9)return null;
  return saisie.replace(/^0+(?=\d)/,'');
}
