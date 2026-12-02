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

export type DestinationCommunication='affiche'|'inscriptions'|'pronostics/affiche'|'tv'|'affiches/resultats';
/** Only this tournament's known communication routes may trigger a save-and-open action. */
export function destinationCommunication(href:string,id:string):{destination:DestinationCommunication;parametres:URLSearchParams;pack:boolean}|null{
 const base='/tournoi/'+encodeURIComponent(id)+'/';
 if(!href.startsWith(base))return null;
 const [chemin,hash,...autres]=href.slice(base.length).split('#');
 if(autres.length||(hash!==undefined&&hash!=='pack-communication'))return null;
 const separateur=chemin.indexOf('?');
 const destination=separateur<0?chemin:chemin.slice(0,separateur);
 const recherche=separateur<0?'':chemin.slice(separateur+1);
 if(!['affiche','inscriptions','pronostics/affiche','tv','affiches/resultats'].includes(destination))return null;
 if(destination!=='affiche'&&(recherche||hash))return null;
 const parametres=new URLSearchParams(recherche);
 if(destination==='affiche')parametres.set('retour','affiches');
 return {destination:destination as DestinationCommunication,parametres,pack:hash==='pack-communication'};
}
