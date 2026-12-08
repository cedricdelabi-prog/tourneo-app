export type AvisAnnulation={nom:string;date:string|null;lieu:string|null;motif:string};
// The RPC returns a JSON object for a cancelled tournament or null for an active one.
// Arrays, empty objects and malformed responses cannot establish cancellation.
export function lireAvisAnnulation(data:unknown):AvisAnnulation|null{
 if(!data||typeof data!=='object'||Array.isArray(data))return null;
 const v=data as Record<string,unknown>;
 if(typeof v.nom!=='string'||typeof v.motif!=='string')return null;
 if(v.date!==null&&typeof v.date!=='string'||v.lieu!==null&&typeof v.lieu!=='string')return null;
 return {nom:v.nom,motif:v.motif,date:v.date,lieu:v.lieu};
}
