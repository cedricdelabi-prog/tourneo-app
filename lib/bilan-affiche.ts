import type {Equipe,Match} from '@/types';
import {supportsAnimation} from '@/lib/affiche-animation';
export type BilanAffiche={participants:number;rencontres:number;points:number;meilleurScore:number};
export function bilanAffiche(equipes:Equipe[],matchs:Match[],valides:readonly number[]):BilanAffiche|null{
 const supports=supportsAnimation(equipes,matchs,valides),scores=supports.filter(s=>s.type==='score'&&s.score&&s.score.every(v=>/^(0|[1-9]\d*)$/.test(v)&&Number.isSafeInteger(Number(v))));
 if(!scores.length)return null;
 let points=0,meilleurScore=0;
 for(const s of scores){const a=Number(s.score![0]),b=Number(s.score![1]);points+=a+b;meilleurScore=Math.max(meilleurScore,a,b);}
 if(!Number.isSafeInteger(points))return null;
 return {participants:supports.filter(s=>s.type==='diplome').length,rencontres:scores.length,points,meilleurScore};
}
export function chiffresBilan(bilan:BilanAffiche,tr:(s:string)=>string):[string,string][]{
 return [[String(bilan.participants),tr('Participants ayant joué')],[String(bilan.rencontres),tr('Rencontres validées')],[String(bilan.points),tr('Total des scores')],[String(bilan.meilleurScore),tr('Score le plus élevé')]];
}
export function legendeBilan(bilan:BilanAffiche,tr:(s:string)=>string,officiel:boolean){
 return [tr(officiel?'BILAN DU TOURNOI':'BILAN PROVISOIRE'),...chiffresBilan(bilan,tr).map(([v,l])=>v+' '+l)].join('\n');
}
