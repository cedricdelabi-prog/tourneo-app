export type Chrono={debut:number; reprise:number; cumul:number; fin:number};
export function lireChrono(c?:Chrono){
 if(!c||![c.debut,c.reprise,c.cumul,c.fin].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000)
 ||!c.debut||c.reprise&&c.reprise<c.debut||c.fin&&(c.fin<c.debut||c.reprise))return undefined;
 return {debut:c.debut,reprise:c.reprise,cumul:c.cumul,fin:c.fin};
}

import {normaliserIdentiteAffiche, type IdentiteAffiche} from '@/lib/modeles-affiche';
export type OptionsV2 = {
  identiteAffiche?:IdentiteAffiche;
  rappelAvant?:0|15|30;
  fuseauHoraire?:string;
  budgetMinutes?:number;
  chrono?:Chrono;
  chronoManuel?:boolean;
  manchesFixes?:Record<number,number>;
  participantsPrevus?:number;
  adaptationPlanning?:{debutMinimum:number;terrainsFermes:number[];fixes:{matchId:number;terrain:number;debut:number;fin:number}[]};
  tirage: 'aleatoire' | 'equilibre' | 'manuel';
  mode: 'simple' | 'expert';
  score: 'points' | 'sets';
  setsGagnants: number;
  cibleManche:number;
  ecartManche:number;
  plafondManche:number;
  cibleDecisive:number;
  pointsVictoire: number;
  pointsNul: number;
  pointsDefaite: number;
  rondes: number;
  exemptions: { ronde: number; id: string }[];
  terrains: number;
  duree: number;
  repos: number;
  depart: string;
  diffuserBilan?:boolean;
  lieu?:string;
  organisateur?:string;
};
export const OPTIONS_V2: OptionsV2 = { tirage:'aleatoire',mode:'simple',score:'points',setsGagnants:2,cibleManche:0,ecartManche:1,plafondManche:0,cibleDecisive:0,pointsVictoire:3,pointsNul:1,pointsDefaite:0,rondes:4,exemptions:[],terrains:1,duree:15,repos:0,depart:'',diffuserBilan:true };
export function normaliserOptionsV2(value: Partial<OptionsV2> | undefined): OptionsV2 {
  const source = value || {};
  const entier = (v: unknown, min:number,max:number,defaut:number) => typeof v==='number' && Number.isInteger(v)&&v>=min&&v<=max ? v : defaut;
  return {...OPTIONS_V2,
    identiteAffiche:source.identiteAffiche?normaliserIdentiteAffiche(source.identiteAffiche):undefined,
    chrono:lireChrono(source.chrono),chronoManuel:source.chronoManuel===true||undefined,
    manchesFixes:source.manchesFixes?Object.fromEntries(Object.entries(source.manchesFixes).filter(([id,n])=>Number.isSafeInteger(Number(id))&&entier(n,1,5,0)>0)):undefined,
    budgetMinutes:entier(source.budgetMinutes,5,1440,0)||undefined,participantsPrevus:entier(source.participantsPrevus,2,128,0)||undefined,
    rappelAvant:source.depart&&(source.rappelAvant===15||source.rappelAvant===30)?source.rappelAvant:0,
    fuseauHoraire:typeof source.fuseauHoraire==='string'&&source.fuseauHoraire.length<=100?source.fuseauHoraire:'Europe/Paris',
    adaptationPlanning:normaliserAdaptationPlanning(source.adaptationPlanning),
    tirage:source.tirage==='equilibre'||source.tirage==='manuel'?source.tirage:'aleatoire',
    mode: source.mode === 'expert' ? 'expert' : 'simple',
    score: source.score === 'sets' ? 'sets' : 'points',
    cibleManche:entier(source.cibleManche,0,1000,0),ecartManche:entier(source.ecartManche,1,10,1),plafondManche:entier(source.plafondManche,0,1000,0),cibleDecisive:entier(source.cibleDecisive,0,1000,0),
    setsGagnants:entier(source.setsGagnants,1,5,2), pointsVictoire:entier(source.pointsVictoire,0,100,3),pointsNul:entier(source.pointsNul,0,100,1),pointsDefaite:entier(source.pointsDefaite,0,100,0),
    rondes:entier(source.rondes,1,32,4),terrains:entier(source.terrains,1,32,1),duree:entier(source.duree,1,240,15),repos:entier(source.repos,0,120,0),
    diffuserBilan:source.diffuserBilan===true,
    depart:typeof source.depart==='string'&&Number.isFinite(Date.parse(source.depart))?source.depart:'',
    lieu:typeof source.lieu==='string'?source.lieu.trim().slice(0,180):'',
    organisateur:typeof source.organisateur==='string'?source.organisateur.trim().slice(0,150):'',
    exemptions:Array.isArray(source.exemptions)?source.exemptions.filter(e=>e&&typeof e.id==='string'&&Number.isInteger(e.ronde)&&e.ronde>0&&e.ronde<=32):[],
  };
}

export function normaliserAdaptationPlanning(a:OptionsV2['adaptationPlanning']):OptionsV2['adaptationPlanning']{
 if(!a||!Number.isFinite(a.debutMinimum)||a.debutMinimum<0||a.debutMinimum>525600||!Array.isArray(a.terrainsFermes)||!Array.isArray(a.fixes))return undefined;
 const fixes=a.fixes.filter(c=>c&&Number.isSafeInteger(c.matchId)&&Number.isInteger(c.terrain)&&c.terrain>=1&&c.terrain<=32&&Number.isFinite(c.debut)&&c.debut>=0&&Number.isFinite(c.fin)&&c.fin>c.debut&&c.fin<=525600).slice(0,20000);
 return{debutMinimum:a.debutMinimum,terrainsFermes:[...new Set(a.terrainsFermes.filter(n=>Number.isInteger(n)&&n>=1&&n<=32))],fixes};
}
