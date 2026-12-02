"use client";
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import TourneoBrand from '@/components/TourneoBrand';
import {supabase} from '@/lib/supabase';
import {tr,useLangue,localeFormat} from '@/lib/langue';
import {libellesSports} from '@/lib/catalogue-sports';
type Tournoi={id:string;nom:string;sport:string;ville:string;code_postal:string;date_tournoi:string};
export default function Decouvrir(){
 useLangue();
 const [lieu,setLieu]=useState(''),[sport,setSport]=useState(''),[items,setItems]=useState<Tournoi[]>([]),[charge,setCharge]=useState(false),[erreur,setErreur]=useState(false),[suite,setSuite]=useState(false);
 const generation=useRef(0),recherche=useRef({lieu:'',sport:''});
 async function charger(l:string,s:string,offset=0){
  const g=++generation.current;setCharge(true);setErreur(false);if(!offset){setItems([]);setSuite(false);recherche.current={lieu:l,sport:s};}
  try{const r=await supabase.rpc('tourneo_rechercher_annuaire',{p_lieu:l.trim(),p_sport:s,p_offset:offset});if(g!==generation.current)return;if(r.error||!Array.isArray(r.data))throw r.error||new Error('annuaire');setItems(v=>offset?[...v,...r.data.filter((t:Tournoi)=>!v.some(x=>x.id===t.id))]:r.data);setSuite(r.data.length===25);}catch{if(g===generation.current)setErreur(true);}finally{if(g===generation.current)setCharge(false);}
 }
 useEffect(()=>{void charger('','');return()=>{generation.current++;};},[]);
 return <main className="v2-page"><div className="v2-shell"><TourneoBrand/><p><Link href="/dashboard">{tr('Mes tournois')}</Link></p><section className="v2-card"><h1>{tr('Découvrir les tournois')}</h1><p>{tr('Les tournois publiés volontairement par les organisateurs apparaissent ici.')}</p><p>{tr('Rechercher par ville, code postal ou sport, sans partager votre position.')}</p><form className="v2-form" onSubmit={e=>{e.preventDefault();void charger(lieu,sport);}}><label>{tr('Ville ou code postal')}<input type="search" maxLength={100} value={lieu} onChange={e=>setLieu(e.target.value)}/></label><label>{tr('Discipline')}<select value={sport} onChange={e=>setSport(e.target.value)}><option value="">{tr('Toutes les disciplines')}</option>{Object.entries(libellesSports).map(([v,l])=><option key={v} value={v}>{tr(l)}</option>)}</select></label><button disabled={charge}>{tr('Rechercher les tournois')}</button></form></section><section className="v2-card" aria-busy={charge}>{erreur&&<p role="alert">{tr('Annuaire momentanément indisponible.')}</p>}{charge&&<p role="status">{tr('Chargement…')}</p>}{!charge&&!erreur&&!items.length&&<p>{tr('Aucun tournoi publié pour cette recherche.')}</p>}{items.map(t=><article key={t.id} className="v2-entry"><h2>{t.nom}</h2><p>{tr(libellesSports[t.sport]||t.sport)} · {t.ville} ({t.code_postal})</p><p>{new Date(t.date_tournoi+'T12:00:00').toLocaleDateString(localeFormat())}</p><Link className="tourneo-explicit-action" href={'/inscriptions/'+encodeURIComponent(t.id)}>{tr('Voir les inscriptions')}</Link></article>)}{suite&&<button disabled={charge} onClick={()=>void charger(recherche.current.lieu,recherche.current.sport,items.length)}>{tr('Afficher plus de tournois')}</button>}</section></div></main>;
}
