/**
 * Un tableau de bord doit d'abord proposer de reprendre le travail.
 * Les brouillons sont inclus dans "À suivre" et jamais classés comme terminés.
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
