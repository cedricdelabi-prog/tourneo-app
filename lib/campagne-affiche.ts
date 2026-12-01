/** Campaign claims are derived from current event data, never invented. */
export type CampagneAffiche='standard'|'compte'|'ouverture'|'places';
export type EtatCampagne={ouvert:boolean;capacite:number;occupees:number;echeance:string|null;demarre:boolean;verifieA:number};
export function normaliserCampagne(v:unknown):CampagneAffiche{return v==='compte'||v==='ouverture'||v==='places'?v:'standard';}
export function joursAvantTournoi(date:string,maintenant:Date):number|null{
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(date))return null;
 const cible=new Date(date);if(!Number.isFinite(cible.getTime()))return null;
 const jour=(d:Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 return Math.round((jour(cible)-jour(maintenant))/86400000);
}
export function campagneDisponible(campagne:CampagneAffiche,date:string,maintenant:Date,etat:EtatCampagne|null,inscriptionEnLigne:boolean):{cle:string;nombre?:number}|null{
 if(campagne==='standard')return null;
 if(campagne==='compte'){
  const jours=joursAvantTournoi(date,maintenant);
  if(jours===null||jours<0||jours>365)return null;
  return jours===0?{cle:'C’est aujourd’hui !'}:{cle:'J-{0}',nombre:jours};
 }
 if(!inscriptionEnLigne||!etat||etat.demarre||!etat.ouvert||maintenant.getTime()-etat.verifieA>60000||maintenant.getTime()<etat.verifieA)return null;
 if(etat.echeance&&!(Date.parse(etat.echeance)>maintenant.getTime()))return null;
 if(!Number.isInteger(etat.capacite)||!Number.isInteger(etat.occupees)||etat.capacite<1||etat.occupees<0)return null;
 const reste=etat.capacite-etat.occupees;
 if(reste<=0)return null;
 if(campagne==='ouverture')return {cle:'Inscriptions ouvertes'};
 if(reste>Math.min(5,Math.max(1,Math.ceil(etat.capacite*.2))))return null;
 return reste===1?{cle:'Dernière place disponible'}:{cle:'Plus que {0} places',nombre:reste};
}
