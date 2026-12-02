/**
 * Un tableau de bord doit d'abord proposer de reprendre le travail.
 * Les brouillons sont distingués des tournois en cours et jamais classés comme terminés.
 */
export type StatutTournoiDashboard = 'brouillon'|'en_cours'|'termine';
export function statutTournoiDashboard(data:{cree?:boolean;matchs:number;termine:boolean}):StatutTournoiDashboard{
 if(data.termine)return 'termine';
 if(data.cree===false||data.matchs===0)return 'brouillon';
 return 'en_cours';
}
export function actionTournoiDashboard(statut:StatutTournoiDashboard, scoresSaisis:number, total:number):string{
 if(statut==='brouillon')return 'Continuer la préparation';
 if(statut==='termine')return 'Voir les résultats';
 return total>0&&scoresSaisis>=total?'Vérifier les résultats':'Reprendre les matchs';
}
export function choisirTournoiAReprendre<T extends {created_at:string}>(
 liste:readonly T[],statut:(tournoi:T)=>StatutTournoiDashboard
):T|null{
 const rang=(s:StatutTournoiDashboard)=>s==='en_cours'?0:s==='brouillon'?1:2;
 return [...liste].filter(t=>statut(t)!=='termine').sort((a,b)=>
  rang(statut(a))-rang(statut(b)) ||
  (Number.isFinite(Date.parse(b.created_at))?Date.parse(b.created_at):0)-
  (Number.isFinite(Date.parse(a.created_at))?Date.parse(a.created_at):0)
 )[0]??null;
}

export type FiltreDashboard='tous'|'brouillons'|'encours'|'termines';
export function correspondFiltreDashboard(statut:StatutTournoiDashboard,filtre:FiltreDashboard){
 return filtre==='tous'||statut===(filtre==='brouillons'?'brouillon':filtre==='encours'?'en_cours':'termine');
}
export type TriDashboard='recent'|'ancien'|'nom';
export function trierTournoisDashboard<T extends {created_at:string;nom:string;id:string}>(liste:readonly T[],tri:TriDashboard,locale='fr'){
 const date=(v:string)=>Number.isFinite(Date.parse(v))?Date.parse(v):0;
 return [...liste].sort((a,b)=>(tri==='nom'?a.nom.localeCompare(b.nom,locale,{sensitivity:'base',numeric:true}):tri==='ancien'?date(a.created_at)-date(b.created_at):date(b.created_at)-date(a.created_at))||a.id.localeCompare(b.id));
}

export const TAILLE_PAGE_DASHBOARD=24;
export function limiterTournoisDashboard<T extends {id:string}>(liste:readonly T[],limite:number){
 return liste.slice(0,Math.max(0,limite));
}

/** Favorites are local to an authenticated account, never shared across accounts. */
export function normaliserFavorisDashboard(v:unknown):string[]{
 return Array.isArray(v)?[...new Set(v.filter((id):id is string=>typeof id==='string'&&id.length>0&&id.length<=128))].slice(0,1000):[];
}
export function basculerFavoriDashboard(ids:readonly string[],id:string):string[]{
 return normaliserFavorisDashboard(ids.includes(id)?ids.filter(v=>v!==id):[id,...ids]);
}
export function cleFavorisDashboard(compte:string){return 'tourneo-dashboard-favoris:'+compte;}
