import type { Equipe, Match } from "@/types";
import { tournoiEstTermine } from "@/lib/resultats";
import { matchTermine } from "@/lib/formats-avances";
import { normaliserOptionsV2, type OptionsV2 } from "@/lib/options-v2";
import { statutMatchCockpit } from "@/lib/cockpit-tournoi";
export type TournoiStat = { id: string; nom: string; sport: string; created_at: string; donnees: { equipes?: Equipe[]; matchs?: Match[]; matchsValides?: number[]; cree?: boolean; formatTournoi?: string; optionsV2?: Partial<OptionsV2> } | null };
export function statistiquesTournois(tournois: TournoiStat[]) {
  const profils = new Set<string>();
  const sports = new Map<string, { sport: string; tournois: number; participations: number; matchs: number; valides: number }>();
  let participations = 0, matchs = 0, valides = 0, termines = 0, brouillons = 0, enCours = 0, aValider = 0, incomplets = 0, aJouer = 0;
  const aSuivre:{id:string;nom:string;aValider:number;incomplets:number;aJouer:number}[]=[];
  for (const t of tournois) {
    const d = t.donnees || {};
    const es = Array.isArray(d.equipes) ? d.equipes : [], ms = Array.isArray(d.matchs) ? d.matchs : [];
    const confirmations=Array.isArray(d.matchsValides)?new Set(d.matchsValides):null;
    // Legacy tournaments without explicit confirmation retain historical completed scores.
    const confirmes=new Set(ms.filter(m=>matchTermine(m)&&(!confirmations||confirmations.has(m.id))).map(m=>m.id));
    const joues=ms.filter(m=>confirmes.has(m.id)).length;
    const suivi={aValider:0,incomplets:0,aJouer:0};
    for(const m of ms){
      const statut=statutMatchCockpit(m,confirmes);
      if(statut==='aValider')suivi.aValider++;
      else if(statut==='saisieIncomplet')suivi.incomplets++;
      else if(statut==='aJouer')suivi.aJouer++;
    }
    aValider+=suivi.aValider;incomplets+=suivi.incomplets;aJouer+=suivi.aJouer;
    participations += es.length; matchs += ms.length; valides += joues;
    for (const e of es) if (e.profilId) profils.add(e.profilId);
    const termine=tournoiEstTermine(d.formatTournoi || "complet", es, ms, normaliserOptionsV2(d.optionsV2), d.matchsValides);
    if(termine)termines++;
    else if(!d.cree&&!ms.length)brouillons++;
    else enCours++;
    if(!termine&&(suivi.aValider||suivi.incomplets||suivi.aJouer))aSuivre.push({id:t.id,nom:t.nom,...suivi});
    const ligne = sports.get(t.sport) || { sport: t.sport, tournois: 0, participations: 0, matchs: 0, valides: 0 };
    ligne.tournois++; ligne.participations += es.length; ligne.matchs += ms.length; ligne.valides += joues; sports.set(t.sport, ligne);
  }
  aSuivre.sort((a,b)=>(b.aValider+b.incomplets)-(a.aValider+a.incomplets)||b.aJouer-a.aJouer||a.nom.localeCompare(b.nom)||a.id.localeCompare(b.id));
  return { tournois: tournois.length, termines, brouillons, enCours, aValider, incomplets, aJouer, aSuivre, participations, joueursIdentifies: profils.size, matchs, valides, tauxValidation: matchs ? Math.round(valides * 100 / matchs) : 0, sports: [...sports.values()].sort((a,b) => b.tournois - a.tournois || a.sport.localeCompare(b.sport)) };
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
