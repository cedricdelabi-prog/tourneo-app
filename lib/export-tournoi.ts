import type {Equipe,Match} from '@/types';
import type {OptionsV2} from '@/lib/options-v2';
import {classementTournoi} from '@/lib/resultats';
import {matchTermine,scoreValide} from '@/lib/formats-avances';
import {csvStatistiques} from '@/lib/statistiques';
import {nomParticipant} from '@/lib/rotation';
export function classementValideCSV(format:string,equipes:Equipe[],matchs:Match[],valides:readonly number[],options:OptionsV2){
 const ids=new Set(valides);
 const confirmes=matchs.filter(m=>ids.has(m.id)&&matchTermine(m));
 const lignes=classementTournoi(format,equipes,confirmes,options);
 return csvStatistiques([['Rang','Participant','MJ','V','N','D','Pour','Contre','Diff','Points'],...lignes.map((c,i)=>[i+1,c.equipe.nom,c.mj,c.v,c.n,c.d,c.pour,c.contre,c.diff,c.pts])]);
}
export function rencontresCSV(equipes:Equipe[],matchs:Match[],valides:readonly number[]){
 const ids=new Set(valides),noms=new Map(equipes.map(e=>[e.id,e.nom]));
 const nom=(id:string)=>noms.get(id)??nomParticipant(id,equipes);
 const lignes=[...matchs].sort((a,b)=>a.journee-b.journee||(a.ordre??a.id)-(b.ordre??b.id)||a.id-b.id).map(m=>{
  const complet=matchTermine(m),saisi=scoreValide(m.score1)||scoreValide(m.score2)||(m.manches??[]).some(s=>scoreValide(s.score1)||scoreValide(s.score2));
  const statut=ids.has(m.id)&&complet?'Validé':complet?'À confirmer':saisi?'Saisie en cours':'À jouer';
  return [m.id,m.journee,m.terrain??'',nom(m.equipe1Id),nom(m.equipe2Id),scoreValide(m.score1)?Number(m.score1):'',scoreValide(m.score2)?Number(m.score2):'',statut,(m.manches??[]).map(s=>s.score1+'–'+s.score2).join(' / ')];
 });
 return csvStatistiques([['Match','Tour','Terrain','Participant 1','Participant 2','Score 1','Score 2','Statut','Manches'],...lignes]);
}
export function telechargerCsvTournoi(contenu:string,nom:string){
 const url=URL.createObjectURL(new Blob([contenu],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=nom;
 try{document.body.appendChild(a);a.click();}
 finally{a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),30000);}
}
