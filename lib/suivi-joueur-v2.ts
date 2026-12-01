export type RencontreJoueur={id:number;journee:number;terrain?:number;participant1:string;participant2:string;score1?:string|null;score2?:string|null;valide:boolean};
export type ParticipationJoueur={id:string;nom:string;matchs:RencontreJoueur[]};
function ordreRencontres(a:RencontreJoueur,b:RencontreJoueur){return a.journee-b.journee||a.id-b.id;}
/** Un score 0 est une valeur saisie : ne pas confondre avec un champ vide. */
export function resumeMatchsJoueur(t:ParticipationJoueur){
 const matchs=[...t.matchs].sort(ordreRencontres);
 const vide=(valeur:string|null|undefined)=>valeur==null||valeur.trim()==='';
 const sansScore=(m:RencontreJoueur)=>vide(m.score1)&&vide(m.score2);
 const scoreComplet=(m:RencontreJoueur)=>!vide(m.score1)&&!vide(m.score2);
 const confirme=(m:RencontreJoueur)=>m.valide===true&&scoreComplet(m);
 const prochain=matchs.find(m=>!confirme(m)&&sansScore(m))||null;
 const enAttente=matchs.filter(m=>!confirme(m)&&scoreComplet(m)).length;
 const saisiesPartielles=matchs.filter(m=>!confirme(m)&&!sansScore(m)&&!scoreComplet(m)).length;
 return {matchs,prochain,enAttente,saisiesPartielles,valides:matchs.filter(confirme).length};
}

/** Accept only safely displayable tournament rows from the authenticated RPC. */
export function normaliserParticipationsJoueur(donnees:unknown):ParticipationJoueur[]{
 if(!Array.isArray(donnees))return [];
 const texte=(valeur:unknown)=>typeof valeur==='string'?valeur.slice(0,240):'';
 const score=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?String(v):typeof v==='string'?v.trim().slice(0,240):null;
 return donnees.filter((tournoi):tournoi is Record<string,unknown>=>Boolean(tournoi)&&typeof tournoi==='object'&&typeof (tournoi as Record<string,unknown>).id==='string')
 .map(tournoi=>({
  id:texte(tournoi.id),nom:texte(tournoi.nom)||'Tournoi',
  matchs:(Array.isArray(tournoi.matchs)?tournoi.matchs:[])
   .filter((match):match is Record<string,unknown>=>Boolean(match)&&typeof match==='object'&&Number.isSafeInteger((match as Record<string,unknown>).id)&&Number.isSafeInteger((match as Record<string,unknown>).journee))
   .map(match=>({
    id:match.id as number,journee:match.journee as number,
    terrain:typeof match.terrain==='number'&&Number.isInteger(match.terrain)&&match.terrain>=1&&match.terrain<=32?match.terrain:undefined,
    participant1:texte(match.participant1),participant2:texte(match.participant2),
    score1:score(match.score1),
    score2:score(match.score2),
    valide:match.valide===true&&[match.score1,match.score2].every(v=>typeof v==='string'?v.trim()!=='':typeof v==='number'&&Number.isFinite(v))
   }))
 }));
}

export type FiltreParticipations='tous'|'enCours'|'historique';
export function classerParticipationsJoueur(tournois:ParticipationJoueur[],filtre:FiltreParticipations='tous'){
 const lignes=tournois.map(t=>{const resume=resumeMatchsJoueur(t);return {t,resume,termine:resume.matchs.length>0&&resume.valides===resume.matchs.length};});
 const priorite=(l:typeof lignes[number])=>l.resume.prochain?0:l.resume.enAttente||l.resume.saisiesPartielles?1:l.termine?3:2;
 return lignes.filter(l=>filtre==='tous'||(filtre==='historique'?l.termine:!l.termine)).sort((a,b)=>priorite(a)-priorite(b));
}

export function rechercherParticipationsJoueur<T extends {t:ParticipationJoueur}>(lignes:readonly T[],recherche:string):T[]{
 const normaliser=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const mots=normaliser(recherche).split(/\s+/).filter(Boolean);
 if(!mots.length)return [...lignes];
 return lignes.filter(({t})=>{
  const index=normaliser([t.nom,...t.matchs.flatMap(m=>[m.participant1,m.participant2])].join(' '));
  return mots.every(mot=>index.includes(mot));
 });
}

export type FiltreRencontresJoueur='tous'|'ajouer'|'attente'|'valides';
export function statutRencontreJoueur(m:RencontreJoueur):Exclude<FiltreRencontresJoueur,'tous'>{
 const complet=[m.score1,m.score2].every(v=>v!=null&&v.trim()!=='');
 if(m.valide&&complet)return 'valides';
 if([m.score1,m.score2].some(v=>v!=null&&v.trim()!==''))return 'attente';
 return 'ajouer';
}
export function filtrerRencontresJoueur(matchs:readonly RencontreJoueur[],filtre:FiltreRencontresJoueur){
 return matchs.filter(m=>filtre==='tous'||statutRencontreJoueur(m)===filtre);
}
