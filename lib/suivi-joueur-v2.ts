export type RencontreJoueur={id:number;journee:number;terrain?:number;participant1:string;participant2:string;score1?:string|null;score2?:string|null;valide:boolean};
export type ParticipationJoueur={id:string;nom:string;matchs:RencontreJoueur[]};
function ordreRencontres(a:RencontreJoueur,b:RencontreJoueur){return a.journee-b.journee||a.id-b.id;}
/** Un score 0 est une valeur saisie : ne pas confondre avec un champ vide. */
export function resumeMatchsJoueur(t:ParticipationJoueur){
 const matchs=[...t.matchs].sort(ordreRencontres);
 const vide=(valeur:string|null|undefined)=>valeur==null||valeur==='';
 const sansScore=(m:RencontreJoueur)=>vide(m.score1)&&vide(m.score2);
 const scoreComplet=(m:RencontreJoueur)=>!vide(m.score1)&&!vide(m.score2);
 const prochain=matchs.find(m=>!m.valide&&sansScore(m))||null;
 const enAttente=matchs.filter(m=>!m.valide&&scoreComplet(m)).length;
 const saisiesPartielles=matchs.filter(m=>!m.valide&&!sansScore(m)&&!scoreComplet(m)).length;
 return {matchs,prochain,enAttente,saisiesPartielles,valides:matchs.filter(m=>m.valide).length};
}
