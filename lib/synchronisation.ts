import type { SupabaseClient } from '@supabase/supabase-js';
export type CopieTournoi = {
    nom: string;
    sport: string;
    donnees: Record<string, unknown>;
};
export type VersionTournoi = {
    id: string;
    revision: number;
    photos_expirent_at: string | null;
    updated_at?: string;
    nom?: string;
    donnees?: Record<string, unknown>;
};
export type ResultatSynchronisation = {
    statut: 'sauve';
    version: VersionTournoi;
} | {
    statut: 'conflit';
    version: VersionTournoi;
};
export function lireRevision(valeur: unknown): number | null {
    if (typeof valeur !== 'number' && (typeof valeur !== 'string' || !/^\d+$/.test(valeur)))
        return null;
    const revision = Number(valeur);
    return Number.isSafeInteger(revision) && revision >= 0 ? revision : null;
}
function canonique(valeur: unknown): string {
    if (Array.isArray(valeur))
        return `[${valeur.map(canonique).join(',')}]`;
    if (valeur && typeof valeur === 'object')
        return `{${Object.entries(valeur).filter(([, v]) => v !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}:${canonique(v)}`).join(',')}}`;
    return JSON.stringify(valeur) ?? 'null';
}
// Compare-and-swap: a stale or unknown base never overwrites the remote tournament.
export async function synchroniserTournoi(client: SupabaseClient, id: string, proprietaire: string, revision: number | null, copie: CopieTournoi): Promise<ResultatSynchronisation> {
    if(!id||!proprietaire)throw new Error('Tournoi inaccessible : votre copie locale reste conservée.');
    const base=lireRevision(revision);
    if (base !== null) {
        const r = await client.from('tournois').update(copie).eq('id', id).eq('user_id', proprietaire).eq('revision', base).select('id,revision,photos_expirent_at,updated_at').maybeSingle();
        if (r.error)
            throw r.error;
        if (r.data){
            if(r.data.id!==id||lireRevision(r.data.revision)===null||Number(r.data.revision)<=base)throw new Error('Confirmation cloud invalide : votre copie locale reste conservée.');
            return { statut: 'sauve', version: r.data };
        }
    }
    const r = await client.from('tournois').select('id,nom,sport,donnees,revision,photos_expirent_at,updated_at').eq('id', id).eq('user_id', proprietaire).maybeSingle();
    if (r.error)
        throw r.error;
    if (!r.data)
        throw new Error('Tournoi inaccessible : votre copie locale reste conservée.');
    if (lireRevision(r.data.revision) === null)
        throw new Error('Version cloud indisponible : votre copie locale reste conservée.');
    const identique = r.data.nom === copie.nom && r.data.sport === copie.sport && canonique(r.data.donnees) === canonique(copie.donnees);
    return { statut: identique ? 'sauve' : 'conflit', version: r.data };
}

/** Bounded exponential retry after a failed request, not while one is in flight. */
export function delaiRelanceSynchronisation(echecs:number):number|null{
 if(!Number.isSafeInteger(echecs)||echecs<1||echecs>5)return null;
 return Math.min(30000,2000*2**(echecs-1));
}

/** A local snapshot belongs to its tournament and account. Legacy snapshots
 * can be recovered only after a successful owner-filtered cloud read. */
export function copieLocaleAutorisee(copie:unknown,id:string,proprietaire:string,accesCloudConfirme=false){
 if(!copie||typeof copie!=='object'||!id||id==='nouveau'||!proprietaire)return false;
 const d=copie as Record<string,unknown>;
 if(d.tournoiId!==id||!Array.isArray(d.equipes)||!Array.isArray(d.matchs))return false;
 return d.proprietaireCache===proprietaire||(!d.proprietaireCache&&accesCloudConfirme);
}

/** Keep account snapshots and their pending/revision markers together. */
export function cleCacheTournoi(id:string,proprietaire:string){
 return 'tourneo-v04:compte:'+encodeURIComponent(proprietaire)+':'+encodeURIComponent(id);
}
export function lireCopieLocaleTournoi(stockage:Pick<Storage,'getItem'>,id:string,proprietaire:string,accesCloudConfirme=false){
 const cle=cleCacheTournoi(id,proprietaire);
 for(const source of [cle,'tourneo-v04:'+id,'tourneo-v04']){
  const brut=stockage.getItem(source);
  if(!brut)continue;
  try{
   const copie=JSON.parse(brut);
   if(!copieLocaleAutorisee(copie,id,proprietaire,accesCloudConfirme))continue;
   return {copie,source,revision:lireRevision(stockage.getItem(source+':revision')),attente:stockage.getItem(source+':pending')!==null};
  }catch{ /* Preserve unparseable snapshots. */ }
 }
 return null;
}

/** A deleted tournament is confirmed only for the exact owner and revision. */
export async function supprimerVersionTournoi(client:SupabaseClient,id:string,proprietaire:string,revision:number|null){
 if(!id||!proprietaire||lireRevision(revision)===null)return false;
 const r=await client.from('tournois').delete().eq('id',id).eq('user_id',proprietaire).eq('revision',revision).select('id').maybeSingle();
 if(r.error)throw r.error;
 return r.data?.id===id;
}
