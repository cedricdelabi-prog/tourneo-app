export const CLE_CLUBS_FAVORIS="tourneo-explore-clubs-v1";
export const MAX_CLUBS_FAVORIS=50;
export function idClubValide(id:unknown):id is string{return typeof id==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);}
export function lireClubsFavoris(brut:string|null):string[]{try{const data:unknown=JSON.parse(brut||"[]");return Array.isArray(data)?[...new Set(data.filter(idClubValide).map(id=>id.toLowerCase()))].slice(0,MAX_CLUBS_FAVORIS):[];}catch{return [];}}
export function basculerClubFavori(liste:string[],id:string){if(!idClubValide(id))return liste;const cle=id.toLowerCase();if(liste.includes(cle))return liste.filter(v=>v!==cle);return liste.length<MAX_CLUBS_FAVORIS?[...liste,cle]:liste;}
