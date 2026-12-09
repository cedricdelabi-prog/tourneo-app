"use client";
import {useEffect,useRef,useState} from 'react';
import {Capacitor} from '@capacitor/core';
import {supabase} from '@/lib/supabase';
import {tr} from '@/lib/langue';
function plateforme(){
 if(Capacitor.getPlatform()==='android')return 'android_app';
 if(/Android/i.test(navigator.userAgent))return 'android_web';
 if(/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1))return 'ios_web';
 return 'web';
}
export default function FormulaireAvisTourneo({surEnregistrement,manuel=false}:{surEnregistrement?:()=>void;manuel?:boolean}){
 const [note,setNote]=useState(0),[commentaire,setCommentaire]=useState(''),[charge,setCharge]=useState(false),[occupe,setOccupe]=useState(false),[existe,setExiste]=useState(false),[message,setMessage]=useState(''),[erreur,setErreur]=useState('');
 const verrou=useRef(false),compte=useRef('');
 useEffect(()=>{let actif=true;void(async()=>{
  try{
   const a=await supabase.auth.getUser();
   if(!actif)return;
   if(a.error||!a.data.user){setErreur(tr('Connectez-vous pour donner votre avis.'));return;}
   const id=a.data.user.id;compte.current=id;
   const r=await supabase.from('tourneo_app_ratings').select('note,commentaire').eq('user_id',id).maybeSingle();
   if(!actif)return;
   if(r.error){setErreur(tr('Impossible de charger votre avis. Réessayez en actualisant.'));return;}
   if(r.data){setNote(r.data.note);setCommentaire(r.data.commentaire);setExiste(true);}
   setCharge(true);
  }catch{if(actif)setErreur(tr('Impossible de charger votre avis. Réessayez en actualisant.'));}
 })();return()=>{actif=false;};},[]);
 async function envoyer(e:React.FormEvent){
  e.preventDefault();
  if(!charge||note<1||note>5||verrou.current)return;
  verrou.current=true;setOccupe(true);setErreur('');setMessage('');
  try{
   const a=await supabase.auth.getUser();
   if(a.error||!a.data.user||a.data.user.id!==compte.current)throw Error('session');
   const r=await supabase.from('tourneo_app_ratings').upsert({user_id:compte.current,note,commentaire:commentaire.trim(),plateforme:plateforme()},{onConflict:'user_id'});
   if(r.error)throw r.error;
   setExiste(true);setMessage(tr('Merci ! Votre avis privé a été enregistré.'));surEnregistrement?.();
  }catch{setErreur(tr('Votre avis n’a pas été enregistré. Vérifiez votre connexion et réessayez.'));}
  finally{verrou.current=false;setOccupe(false);}
 }
 async function supprimer(){
  if(!existe||verrou.current||!confirm(tr('Supprimer votre avis privé ?')))return;
  verrou.current=true;setOccupe(true);setErreur('');setMessage('');
  try{
   const a=await supabase.auth.getUser();
   if(a.error||a.data.user?.id!==compte.current)throw Error('session');
   const r=await supabase.from('tourneo_app_ratings').delete().eq('user_id',compte.current).select('user_id');
   if(r.error||!r.data?.length)throw Error('delete');
   setExiste(false);setNote(0);setCommentaire('');setMessage(tr('Votre avis a été supprimé.'));
  }catch{setErreur(tr('La suppression n’a pas été confirmée. Réessayez.'));}
  finally{verrou.current=false;setOccupe(false);}
 }
 return <form className="v2-form tourneo-formulaire-avis" onSubmit={envoyer}>
  <p>{tr('Avis privé transmis à Tourneo, distinct des avis Google Play.')}</p>
  {!charge&&!erreur&&<p role="status">{tr('Chargement…')}</p>}
  {charge&&<><div role="group" aria-label={tr('Note de 1 à 5 étoiles')} className="tourneo-avis-etoiles">{[1,2,3,4,5].map(n=><button key={n} type="button" disabled={occupe} onClick={()=>{setNote(n);setMessage('');}} aria-label={n+' '+tr(n===1?'étoile':'étoiles')} aria-pressed={note===n}>{n<=note?'★':'☆'}</button>)}</div>
  <label>{tr('Commentaire (facultatif)')}<textarea value={commentaire} rows={2} maxLength={1000} disabled={occupe} onChange={e=>{setCommentaire(e.target.value);setMessage('');}} placeholder={tr('Une idée, un problème ou un retour ?')}/></label>
  <button type="submit" disabled={occupe||note===0}>{tr(occupe?'Enregistrement…':existe?'Mettre à jour mon avis':'Envoyer mon avis')}</button>
  {manuel&&existe&&<button type="button" disabled={occupe} onClick={()=>void supprimer()}>{tr('Supprimer mon avis')}</button>}</>}
  {erreur&&<p role="alert">{erreur}</p>}{message&&<p role="status">{message}</p>}
 </form>;
}
