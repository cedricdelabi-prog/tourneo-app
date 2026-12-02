"use client";
import {useEffect,useRef,useState} from 'react';
import {supabase} from '@/lib/supabase';
import {tr,useLangue} from '@/lib/langue';
export default function PublicationAnnuaire({id,ouvert}:{id:string;ouvert:boolean}){
 useLangue();
 const [disponible,setDisponible]=useState(false),[publie,setPublie]=useState(false),[occupe,setOccupe]=useState(false),[accord,setAccord]=useState(false);
 const [ville,setVille]=useState(''),[code,setCode]=useState(''),[date,setDate]=useState(''),[datePubliee,setDatePubliee]=useState(''),[message,setMessage]=useState('');
 const [lecture,setLecture]=useState<'chargement'|'ok'|'erreur'|'absent'>('chargement'),[revision,setRevision]=useState(0);
 const verrou=useRef(false);
 useEffect(()=>{let actif=true;setLecture('chargement');setDisponible(false);setAccord(false);void(async()=>{try{const r=await supabase.rpc('tourneo_mon_annuaire',{p_id:id});if(!actif)return;if(r.error){setLecture(r.error.code==='PGRST202'||r.error.code==='42883'?'absent':'erreur');return;}setDisponible(true);setLecture('ok');setPublie(!!r.data);setVille(r.data?.ville||'');setCode(r.data?.code_postal||'');setDate(r.data?.date_tournoi||'');setDatePubliee(r.data?.date_tournoi||'');}catch{if(actif)setLecture('erreur');}})();return()=>{actif=false;};},[id,revision]);
 async function publier(actif:boolean){
  if(verrou.current||!disponible||lecture!=='ok'||(actif&&(!ouvert||!accord||!ville.trim()||!code.trim()||!date)))return;
  verrou.current=true;setOccupe(true);setMessage('');
  try{const r=await supabase.rpc('tourneo_publier_annuaire',{p_id:id,p_ville:ville.trim(),p_code_postal:code.trim(),p_date:date||null,p_actif:actif});if(r.error||r.data!==actif)throw r.error||new Error('publication');setPublie(actif);setDatePubliee(actif?date:'');setAccord(false);setMessage(actif?'Publication enregistrée.':'Publication retirée.');}catch{setMessage('Action non confirmée. Actualisez avant de réessayer.');setDisponible(false);setLecture('erreur');}finally{verrou.current=false;setOccupe(false);}
 }
 const aujourdHui=new Date().toISOString().slice(0,10),expiree=!!datePubliee&&datePubliee<aujourdHui,dateInvalide=!!date&&date<aujourdHui;
 if(lecture==='absent')return null;
 return <details className="tourneo-optional-panel"><summary>{tr('Publication dans l’annuaire')} · {tr(lecture==='ok'?(publie?(expiree?'Publication expirée':ouvert?'Publication active':'Publication masquée — inscriptions fermées'):'Non publié'):'État non vérifié')}</summary>{lecture==='chargement'&&<p role="status">{tr('Chargement…')}</p>}{lecture==='erreur'&&<div role="alert"><p>{tr(message||'Annuaire momentanément indisponible.')}</p><button type="button" onClick={()=>{setMessage('');setRevision(v=>v+1);}}>{tr('Actualiser')}</button></div>}{disponible&&<><p>{tr('La publication expirera à la date du tournoi.')}</p>{!ouvert&&<p>{tr('Ouvrez et enregistrez les inscriptions avant de publier.')}</p>}<form className="v2-form" onSubmit={e=>{e.preventDefault();void publier(true);}}><fieldset disabled={occupe} style={{minWidth:0,border:0,padding:0}}><label>{tr('Ville')}<input maxLength={100} required value={ville} onChange={e=>setVille(e.target.value)}/></label><label>{tr('Code postal')}<input maxLength={16} required value={code} onChange={e=>setCode(e.target.value)}/></label><label>{tr('Date du tournoi')}<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="v2-check"><input type="checkbox" checked={accord} onChange={e=>setAccord(e.target.checked)}/>{tr('J’accepte de rendre publics le nom du tournoi, le sport, la ville, le code postal, la date et le lien d’inscription.')}</label><button disabled={occupe||!ouvert||!accord||dateInvalide}>{tr('Publier dans l’annuaire')}</button>{publie&&<button type="button" disabled={occupe} onClick={()=>void publier(false)}>{tr('Retirer de l’annuaire')}</button>}</fieldset></form>{message&&<p role="status">{tr(message)}</p>}</>}</details>;
}
