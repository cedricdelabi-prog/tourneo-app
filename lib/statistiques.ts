import type { Equipe, Match } from "@/types";
import { tournoiEstTermine } from "@/lib/resultats";
import { matchTermine } from "@/lib/formats-avances";
import { normaliserOptionsV2, type OptionsV2 } from "@/lib/options-v2";
export type TournoiStat = { id: string; nom: string; sport: string; created_at: string; donnees: { equipes?: Equipe[]; matchs?: Match[]; matchsValides?: number[]; cree?: boolean; formatTournoi?: string; optionsV2?: Partial<OptionsV2> } | null };
export function statistiquesTournois(tournois: TournoiStat[]) {
  const profils = new Set<string>();
  const sports = new Map<string, { sport: string; tournois: number; participations: number; matchs: number; valides: number }>();
  let participations = 0, matchs = 0, valides = 0, termines = 0, brouillons = 0;
  for (const t of tournois) {
    const d = t.donnees || {};
    const es = Array.isArray(d.equipes) ? d.equipes : [], ms = Array.isArray(d.matchs) ? d.matchs : [];
    const confirmations=Array.isArray(d.matchsValides)?new Set(d.matchsValides):null;
    const joues = ms.filter(m => matchTermine(m) && (!confirmations || confirmations.has(m.id))).length;
    participations += es.length; matchs += ms.length; valides += joues;
    for (const e of es) if (e.profilId) profils.add(e.profilId);
    if (!d.cree && !ms.length) brouillons++;
    if (tournoiEstTermine(d.formatTournoi || "complet", es, ms, normaliserOptionsV2(d.optionsV2), d.matchsValides)) termines++;
    const ligne = sports.get(t.sport) || { sport: t.sport, tournois: 0, participations: 0, matchs: 0, valides: 0 };
    ligne.tournois++; ligne.participations += es.length; ligne.matchs += ms.length; ligne.valides += joues; sports.set(t.sport, ligne);
  }
  return { tournois: tournois.length, termines, brouillons, participations, joueursIdentifies: profils.size, matchs, valides, tauxValidation: matchs ? Math.round(valides * 100 / matchs) : 0, sports: [...sports.values()].sort((a,b) => b.tournois - a.tournois || a.sport.localeCompare(b.sport)) };
}

export function bornesStatistiques(periode:'mois'|'annee',maintenant=new Date()){
 const dateLocale=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 return {du:dateLocale(new Date(maintenant.getFullYear(),periode==='annee'?0:maintenant.getMonth(),1)),au:dateLocale(maintenant)};
}
export function csvStatistiques(lignes:unknown[][]){
 const cellule=(v:unknown)=>{
  const texte=String(v??'');
  // Neutralize formula-like cells, including leading whitespace, in spreadsheet applications.
  const protege=typeof v!=='number'&&/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(texte)?"'"+texte:texte;
  return '"'+protege.replaceAll('"','""')+'"';
 };
 return '\uFEFF'+lignes.map(l=>l.map(cellule).join(';')).join('\r\n');
}
export function avisStatistiques<T extends {tournoi_id:string;note:number}>(avis:T[],ids:Set<string>){
 return avis.filter(a=>ids.has(a.tournoi_id)&&Number.isFinite(a.note)&&a.note>=1&&a.note<=5);
}
