"use client";
import {useCallback,useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';
import {tr,localeFormat} from '@/lib/langue';
type Avis={user_id:string;note:number;commentaire:string;plateforme:string;created_at:string};
const plateformes:Record<string,string>={ios_web:'iPhone / iPad (Web)',android_web:'Android (Web)',android_app:'Application Android',web:'Web'};
export default function AdministrationAvisTourneo(){
 const [repartition,setRepartition]=useState<number[]|null>(null),[avis,setAvis]=useState<Avis[]>([]),[erreur,setErreur]=useState(''),[occupe,setOccupe]=useState(false),[page,setPage]=useState(0);
 const charger=useCallback(async(p:number)=>{
  setOccupe(true);setErreur('');
  try{
   const role=await supabase.rpc('tourneo_mon_role_admin');
   if(role.error||role.data!=='superadmin')throw Error('access');
   const resultats=await Promise.all([1,2,3,4,5].map(note=>supabase.from('tourneo_app_ratings').select('user_id',{count:'exact',head:true}).eq('note',note)));
   const lignes=await supabase.from('tourneo_app_ratings').select('user_id,note,commentaire,plateforme,created_at').order('created_at',{ascending:false}).order('user_id').range(p*50,p*50+49);
   if(resultats.some(r=>r.error)||lignes.error)throw Error('query');
   setRepartition(resultats.map(r=>r.count??0));setAvis(lignes.data??[]);setPage(p);
  }catch{setErreur(tr('Impossible de charger les avis.'));setRepartition(null);setAvis([]);}
  finally{setOccupe(false);}
 },[]);
 useEffect(()=>{void charger(0);},[charger]);
 const total=repartition?.reduce((a,b)=>a+b,0)??0;
 const moyenne=total&&repartition?repartition.reduce((a,b,i)=>a+b*(i+1),0)/total:0;
 return <section className="v2-card"><span className="v2-eyebrow">{tr('Retours utilisateurs')}</span><h2>{tr('Avis privés Tourneo')}</h2><p className="tourneo-tool-note">{tr('Ces notes internes ne sont pas des avis Google Play. Une note par compte.')}</p><button type="button" disabled={occupe} onClick={()=>void charger(0)}>{tr('Actualiser')}</button>{occupe&&<p role="status">{tr('Chargement…')}</p>}{erreur&&<p role="alert">{erreur}</p>}{repartition&&<><div className="stats-metrics"><article className="stats-metric"><span>{tr('Note moyenne')}</span><strong className="stats-metric-value">{total?moyenne.toLocaleString(localeFormat(),{maximumFractionDigits:2})+' / 5':'—'}</strong></article><article className="stats-metric"><span>{tr('Nombre d’avis')}</span><strong className="stats-metric-value">{total}</strong></article></div><ul className="tourneo-admin-breakdown">{[5,4,3,2,1].map(n=><li key={n}><span>{n} ★</span><meter min={0} max={Math.max(total,1)} value={repartition[n-1]} aria-label={n+' étoiles'}/><strong>{repartition[n-1]}</strong></li>)}</ul>{!total&&<p>{tr('Aucun avis enregistré pour le moment.')}</p>}{avis.map(a=><article className="v2-entry" key={a.user_id}><strong>{a.note}/5 ★</strong><p>{a.commentaire||tr('Sans commentaire')}</p><small>{plateformes[a.plateforme]||a.plateforme} · {new Date(a.created_at).toLocaleDateString(localeFormat())}</small></article>)}<div className="tourneo-tool-actions"><button type="button" disabled={occupe||page===0} onClick={()=>void charger(page-1)}>{tr('Précédent')}</button><span>{page+1}</span><button type="button" disabled={occupe||(page+1)*50>=total} onClick={()=>void charger(page+1)}>{tr('Suivant')}</button></div></>}</section>;
}
