"use client";
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {supabase} from '@/lib/supabase';
import {cleAvisUtilisateur,demandeAvisPossible,miseAJourAvis,reporterAvis,type EtatAvis} from '@/lib/avis-tourneo';

const review=registerPlugin<{requestReview():Promise<{attempted:boolean}>}>('TourneoReview');

export default function DemandeAvisTourneo(){
 const chemin=usePathname();
 const [visible,setVisible]=useState(false),[note,setNote]=useState(0);
 const cleCompte=useRef('');
 useEffect(()=>{
  let present=true;
  let timer:ReturnType<typeof setTimeout>|undefined;
  setVisible(false);
  setNote(0);
  cleCompte.current='';
  async function verifier(){
   if(!chemin||(!chemin.startsWith('/tournoi/')&&chemin!=='/dashboard'))return;
   try{
    const {data,error}=await supabase.auth.getUser();
    if(error||!data.user||!present)return;
    const cle=cleAvisUtilisateur(data.user.id);
    const maintenant=Date.now();
    const brut=localStorage.getItem(cle);
    let ancien:unknown=null;
    try{ancien=brut?JSON.parse(brut):null;}catch{/* Start a new local counter. */}
    const etat=miseAJourAvis(ancien,chemin,maintenant);
    localStorage.setItem(cle,JSON.stringify(etat));
    if(!present)return;
    cleCompte.current=cle;
    if(!demandeAvisPossible(etat,chemin,maintenant))return;
    // A tournament must never be interrupted: the invite is dashboard-only.
    timer=setTimeout(()=>{
      if(!present||cleCompte.current!==cle||document.visibilityState!=='visible')return;
      if(Capacitor.getPlatform()==='android'){
        if(!Capacitor.isPluginAvailable('TourneoReview'))return;
        try{
          localStorage.setItem(cle,JSON.stringify(reporterAvis(etat,Date.now(),false)));
          void review.requestReview().catch(()=>{});
        }catch{/* Never interrupt the dashboard. */}
        return;
      }
      setVisible(true);
    },8000);
   }catch{/* Review prompts are optional, never block tournament workflows. */}
  }
  void verifier();
  return()=>{present=false;if(timer)clearTimeout(timer);};
 },[chemin]);

 function fermer(definitif=false){
  setVisible(false);
  setNote(0);
  try{
   const cle=cleCompte.current;
   if(!cle)return;
   const brut=localStorage.getItem(cle);
   if(!brut)return;
   const ancien=JSON.parse(brut) as EtatAvis;
   localStorage.setItem(cle,JSON.stringify(reporterAvis(ancien,Date.now(),definitif)));
  }catch{/* Optional local review state may be unavailable. */}
 }
 if(!visible)return null;
 return <aside className="tourneo-avis-invite" role="dialog" aria-label="Votre avis sur Tourneo" aria-modal="false">
  <button type="button" className="tourneo-avis-fermer" onClick={()=>fermer()} aria-label="Fermer">×</button>
  <div className="tourneo-avis-entete"><img src="/tourneo-icon.png" alt="Logo Tourneo" width={48} height={48}/><strong>Vous aimez Tourneo ?</strong></div>
  <p>Après quelques tournois, votre retour nous aide à améliorer l’application.</p>
  <div role="group" aria-label="Note de 1 à 5 étoiles">{[1,2,3,4,5].map(n=><button key={n} type="button" onClick={()=>setNote(n)} aria-label={n+' étoile'+(n>1?'s':'')} aria-pressed={note===n}>{n<=note?'★':'☆'}</button>)}</div>
  {note>0&&<><p>Votre note de {note}/5 n’est pas envoyée automatiquement.</p><a href={'/contact?objet='+encodeURIComponent('Avis Tourneo '+note+'/5')} onClick={()=>fermer(true)}>Envoyer mon avis à Tourneo</a></>}
  <button type="button" className="tourneo-avis-plus-tard" onClick={()=>fermer()}>Plus tard</button>
  <button type="button" className="tourneo-avis-plus-tard" onClick={()=>fermer(true)}>Ne plus me demander</button>
 </aside>;
}
