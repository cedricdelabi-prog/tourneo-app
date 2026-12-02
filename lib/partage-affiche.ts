import {supabase} from '@/lib/supabase';
// Production public sharing uses the server-authorized API, not the disabled direct RPC.
export async function verifierPartageAffiche(id:string):Promise<boolean>{
 try{
  if(process.env.NEXT_PUBLIC_TOURNEO_V2_PRODUCTION_APPROVED==='true'){
   const r=await fetch('/api/partage?id='+encodeURIComponent(id),{cache:'no-store'});return r.ok;
  }
  const r=await supabase.rpc('tourneo_public_v2',{p_id:id});return !r.error&&(Array.isArray(r.data)?r.data.length>0:!!r.data);
 }catch{return false;}
}
