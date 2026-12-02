export const CLE_VEILLE_EXPLORE="tourneo-explore-veille-v1";
export const MAX_VEILLES=5;
export type VeilleExplore={lieu:string;sport:string;vus:string[]};
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function idsVeille(v:unknown){return Array.isArray(v)?[...new Set(v.filter((x):x is string=>typeof x==="string"&&uuid.test(x)).map(x=>x.toLowerCase()))].slice(0,250):[];}
export function cleVeille(v:{lieu:string;sport:string}){return JSON.stringify([v.lieu.trim().normalize("NFC").toLocaleLowerCase("fr-FR"),v.sport]);}
export function lireVeilles(brut:string|null,estSport:(s:string)=>boolean):VeilleExplore[]{
 try{const data:unknown=JSON.parse(brut||"[]");if(!Array.isArray(data))return [];const liste:VeilleExplore[]=[],cles=new Set<string>();for(const v of data){if(!v||typeof v.lieu!=="string"||typeof v.sport!=="string")continue;const lieu=v.lieu.trim().slice(0,100),sport=estSport(v.sport)?v.sport:"";if(!lieu&&!sport)continue;const veille={lieu,sport,vus:idsVeille(v.vus)},cle=cleVeille(veille);if(cles.has(cle))continue;cles.add(cle);liste.push(veille);if(liste.length>=MAX_VEILLES)break;}return liste;}catch{return [];}
}
export function nouveauxTournois<T extends {id:string}>(veille:VeilleExplore,items:T[]){const vus=new Set(veille.vus);return items.filter((t,i)=>uuid.test(t.id)&&!vus.has(t.id.toLowerCase())&&items.findIndex(v=>v.id.toLowerCase()===t.id.toLowerCase())===i);}
