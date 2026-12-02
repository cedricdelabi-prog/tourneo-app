export type ResultatBilan={id:string;sport:string;placement:number;points:number;created_at:string};
function anneeEnregistrement(r:ResultatBilan){const date=new Date(r.created_at);return Number.isFinite(date.getTime())?date.getUTCFullYear():null;}
export function anneesBilan(resultats:readonly ResultatBilan[]){return [...new Set(resultats.map(anneeEnregistrement).filter((a):a is number=>a!==null))].sort((a,b)=>b-a);}
export function bilanAnnuel(resultats:readonly ResultatBilan[],annee:number){
 const lignes=resultats.filter(r=>anneeEnregistrement(r)===annee);
 const victoires=lignes.filter(r=>r.placement===1).length,podiums=lignes.filter(r=>Number.isInteger(r.placement)&&r.placement>=1&&r.placement<=3).length;
 const points=lignes.reduce((n,r)=>n+(Number.isFinite(r.points)?r.points:0),0),sports=new Set(lignes.map(r=>r.sport).filter(Boolean)).size;
 const recompenses=[...(lignes.length>=1?["premier"]:[]),...(lignes.length>=5?["regulier"]:[]),...(lignes.length>=10?["passionne"]:[]),...(victoires>=1?["vainqueur"]:[]),...(podiums>=3?["podiums"]:[]),...(sports>=3?["multisport"]:[])];
 return {resultats:lignes.length,victoires,podiums,points,sports,recompenses};
}
