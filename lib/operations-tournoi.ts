import type {Equipe,Match} from '@/types';
import type {OptionsV2} from '@/lib/options-v2';
import {planifierMatchs,joueursDuMatch} from '@/lib/planning';
import {statutMatchCockpit} from '@/lib/cockpit-tournoi';
import {preparerImprevu} from '@/lib/imprevus-tournoi';

export type PresenceLocale=Record<string,boolean>;
/** A local check-in is NOT a server-side registration or a proof of identity. */
export function bilanPresences(equipes:readonly Equipe[],presences:PresenceLocale){
 const ids=new Set(equipes.map(e=>e.id));
 const presents=[...ids].filter(id=>presences[id]===true).length;
 return {total:ids.size,presents,absents:ids.size-presents};
}
export function prochainPassageJoueur(equipeId:string,matchs:readonly Match[],valides:readonly number[],options:OptionsV2){
 const confirms=new Set(valides);
 const creneaux=planifierMatchs([...matchs],options);
 const calendrier=new Map(creneaux.map(c=>[c.matchId,c]));
 return matchs.filter(m=>statutMatchCockpit(m,confirms)==='aJouer'&&(m.equipe1Id===equipeId||m.equipe2Id===equipeId||joueursDuMatch(m).includes(equipeId)))
  .map(match=>({match,creneau:calendrier.get(match.id)||null}))
  .sort((a,b)=>(a.creneau?.debut??Infinity)-(b.creneau?.debut??Infinity)||a.match.id-b.match.id)[0]||null;
}
/** Indicative effect of a late start; never rewrites validated results or server planning. */
export function projectionRetard(matchs:readonly Match[],valides:readonly number[],options:OptionsV2,retard:number){
 if(!Number.isInteger(retard)||retard<0||retard>240)throw new Error('Retard invalide.');
 const planning=planifierMatchs([...matchs],options);
 const conf=new Set(valides);
 const jouables=new Set(matchs.filter(m=>statutMatchCockpit(m,conf)==='aJouer').map(m=>m.id));
 const reste=planning.filter(c=>jouables.has(c.matchId));
 const fin=Math.max(0,...planning.map(c=>c.fin));
 // Same scenario engine as the explicit planning editor.
 const scenario=reste.length&&retard>0?preparerImprevu([...matchs],valides,options,retard,options.adaptationPlanning?.terrainsFermes||[]):null;
 return {reste:reste.length,finPrevue:fin,finEstimee:scenario?.finApres??fin,retard};
}

// Read-only comparison: opening another court is a possibility, never an automatic assignment.
export function simulationTerrainSupplementaire(matchs:readonly Match[],options:OptionsV2){
 if(options.terrains>=32)return null;
 const depart=planifierMatchs([...matchs],options);
 const nouveau=planifierMatchs([...matchs],{...options,terrains:options.terrains+1});
 const fin=(creneaux:typeof depart)=>Math.max(0,...creneaux.map(c=>c.fin));
 const gain=Math.max(0,fin(depart)-fin(nouveau));
 return {terrainsActuels:options.terrains,terrainsAvecAjout:options.terrains+1,gainMinutes:gain,finActuelle:fin(depart),finAvecAjout:fin(nouveau)};
}

// Operator-only CSV export: no remote storage, network request or implicit download.
export function exporterPointageCSV(equipes:readonly Equipe[],presences:PresenceLocale):string{
 const cellule=(v:string)=>'"'+v.replace(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/,prefix=>"'"+prefix).replaceAll('"','""')+'"';
 const lignes=[['Participant','Statut'],...equipes.map(e=>[e.nom,presences[e.id]===true?'Présent':'Non pointé'])];
 return '\uFEFF'+lignes.map(l=>l.map(cellule).join(';')).join('\r\n');
}
