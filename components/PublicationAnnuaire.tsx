"use client";
import {useEffect,useRef,useState} from 'react';
import {supabase} from '@/lib/supabase';
import {tr,useLangue} from '@/lib/langue';
export default function PublicationAnnuaire({id,ouvert}:{id:string;ouvert:boolean}){
 useLangue();
 const [disponible,setDisponible]=useState(false),[publie,setPublie]=useState(false),[occupe,setOccupe]=useState(false),[accord,setAccord]=useState(false);
 const [ville,setVille]=useState(''),[code,setCode]=useState(''),[date,setDate]=useState(''),[message,setMessage]=useState('');
 const verrou=useRef(false);
 useEffect(()=>{let actif=true;void(async()=>{try{const r=await supabase.rpc('tourneo_mon_annuaire',{p_id:id});if(!actif||r.error)return;setDisponible(true);if(r.data){setPublie(true);setVille(r.data.ville);setCode(r.data.code_postal);setDate(r.data.date_tournoi);}}catch{}})();return()=>{actif=false;};},[id]);
 async function publier(actif:boolean){
  if(verrou.current||(actif&&(!ouvert||!accord||!ville.trim()||!code.trim()||!date)))return;
  verrou.current=true;setOccupe(true);setMessage('');
  try{const r=await supabase.rpc('tourneo_publier_annuaire',{p_id:id,p_ville:ville.trim(),p_code_postal:code.trim(),p_date:date||null,p_actif:actif});if(r.error||r.data!==actif)throw r.error||new Error('publication');setPublie(actif);setAccord(false);setMessage(actif?'Publication enregistrée.':'Publication retirée.');}catch{setMessage('Action non confirmée. Actualisez avant de réessayer.');}finally{verrou.current=false;setOccupe(false);}
 }
 if(!disponible)return null;
 return <details className="tourneo-optional-panel"><summary>{tr('Publication dans l’annuaire')}</summary><p>{tr('La publication expirera à la date du tournoi.')}</p>{!ouvert&&<p>{tr('Ouvrez et enregistrez les inscriptions avant de publier.')}</p>}<form className="v2-form" onSubmit={e=>{e.preventDefault();void publier(true);}}><label>{tr('Ville')}<input maxLength={100} required value={ville} onChange={e=>setVille(e.target.value)}/></label><label>{tr('Code postal')}<input maxLength={16} required value={code} onChange={e=>setCode(e.target.value)}/></label><label>{tr('Date du tournoi')}<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="v2-check"><input type="checkbox" checked={accord} onChange={e=>setAccord(e.target.checked)}/>{tr('J’accepte de rendre publics le nom du tournoi, le sport, la ville, le code postal, la date et le lien d’inscription.')}</label><button disabled={occupe||!ouvert||!accord}>{tr('Publier dans l’annuaire')}</button>{publie&&<button type="button" disabled={occupe} onClick={()=>void publier(false)}>{tr('Retirer de l’annuaire')}</button>}</form>{message&&<p role="status">{tr(message)}</p>}</details>;
}
