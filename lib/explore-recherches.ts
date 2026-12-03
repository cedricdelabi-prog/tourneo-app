export type RechercheExplore={lieu:string;sport:string};
export const LIMITE_RECHERCHES=10;
export const CLE_RECHERCHES="tourneo-explore-recherches-v1";
export function normaliserRechercheExplore(v:unknown,estSport:(s:string)=>boolean):RechercheExplore|null{
 if(!v||typeof v!=="object")return null;
 const r=v as Record<string,unknown>;
 if(typeof r.lieu!=="string"||typeof r.sport!=="string")return null;
 const lieu=r.lieu.trim().slice(0,100),sport=estSport(r.sport)?r.sport:"";
 return lieu||sport?{lieu,sport}:null;
}
export function cleRechercheExplore(r:RechercheExplore){return JSON.stringify([r.lieu.normalize("NFC").toLocaleLowerCase("fr-FR"),r.sport]);}
export function lireRecherchesExplore(brut:string|null,estSport:(s:string)=>boolean){
 const liste:RechercheExplore[]=[];const cles=new Set<string>();
 try{const data:unknown=JSON.parse(brut||"[]");if(!Array.isArray(data))return liste;
 for(const v of data){const r=normaliserRechercheExplore(v,estSport);if(!r)continue;const cle=cleRechercheExplore(r);if(cles.has(cle))continue;cles.add(cle);liste.push(r);if(liste.length>=LIMITE_RECHERCHES)break;}}catch{}
 return liste;
}
export function lienRechercheExplore(r:RechercheExplore){const p=new URLSearchParams();p.set("lieu",r.lieu);p.set("sport",r.sport);return "/decouvrir?"+p.toString();}
