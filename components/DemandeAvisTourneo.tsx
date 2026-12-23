"use client";
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {tr,useLangue} from '@/lib/langue';
import {LIEN_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
import {cleAvisUtilisateur,demandeAvisPossible,miseAJourAvis,reporterAvis,type EtatAvis} from '@/lib/avis-tourneo';

const review=registerPlugin<{requestReview():Promise<{attempted:boolean}>}>('TourneoReview');

// The layout tracks tournament visits. The dashboard instance alone prompts, once
// the authenticated tournament list has been loaded successfully.
export default function DemandeAvisTourneo({dashboardUsage}:{dashboardUsage?:boolean|null}={}){
 useLangue();
 const chemin=usePathname();
 const [visible,setVisible]=useState(false);
 const [android,setAndroid]=useState(false);
 const cleCompte=useRef('');
 useEffect(()=>{
  let present=true;
  let timer:ReturnType<typeof setTimeout>|undefined;
  setVisible(false);
  setAndroid(false);
  cleCompte.current='';
  async function verifier(){
   if(!['www.tourneo.org','tourneo.org','tourneo-app.vercel.app'].includes(window.location.hostname))return;
   if(Capacitor.getPlatform()!=='android'&&!/Android/i.test(navigator.userAgent))return;
   if(!chemin)return;
   if(dashboardUsage===undefined){if(!chemin.startsWith('/tournoi/'))return;}
   else if(chemin!=='/dashboard'||dashboardUsage===null)return;
   setAndroid(true);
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
    if(!demandeAvisPossible(etat,chemin,maintenant,dashboardUsage===true))return;
    // A tournament must never be interrupted: the invite is dashboard-only.
    timer=setTimeout(()=>{
      if(!(present&&cleCompte.current===cle&&document.visibilityState==='visible'))return;
      if(document.querySelector('dialog[open]'))return; // Never interrupt a support conversation or another modal.
      // Re-read local state: clicking the manual link, opting out or another tab
      // may have changed eligibility while this timer was waiting.
      let actuel:EtatAvis;
      try{actuel=miseAJourAvis(JSON.parse(localStorage.getItem(cle)||'null'),chemin,Date.now());}catch{return;}
      if(!demandeAvisPossible(actuel,chemin,Date.now(),dashboardUsage===true))return;
      // Do not display a custom rating question before Google's native review card.
      if(Capacitor.getPlatform()==='android'&&Capacitor.isPluginAvailable('TourneoReview')){
        try{localStorage.setItem(cle,JSON.stringify(reporterAvis(actuel,Date.now(),false)));}catch{}
        void review.requestReview().catch(()=>{});
        return;
      }
      setVisible(true);
    },8000);
   }catch{/* Review prompts are optional, never block tournament workflows. */}
  }
  void verifier();
  return()=>{present=false;if(timer)clearTimeout(timer);};
 },[chemin,dashboardUsage]);

 function fermer(definitif=false){
  setVisible(false);
  try{
   const cle=cleCompte.current;
   if(!cle)return;
   const brut=localStorage.getItem(cle);
   if(!brut)return;
   const ancien=JSON.parse(brut) as EtatAvis;
   localStorage.setItem(cle,JSON.stringify(reporterAvis(ancien,Date.now(),definitif)));
  }catch{/* Optional local review state may be unavailable. */}
 }
 const afficherLien=android&&dashboardUsage===true;
 if(!visible&&!afficherLien)return null;
 return <>
 {afficherLien&&<a className="tourneo-google-play-link" href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer" onClick={()=>fermer()}><span aria-hidden="true">☆</span> {tr('Noter Tourneo sur Google Play')}</a>}
 {visible&&<aside className="tourneo-avis-invite" role="dialog" aria-label="Votre avis sur Tourneo" aria-modal="false">
  <button type="button" className="tourneo-avis-fermer" onClick={()=>fermer()} aria-label="Fermer">×</button>
  <div className="tourneo-avis-entete"><img src="/tourneo-icon.png" alt="Logo Tourneo" width={48} height={48}/><strong>Votre avis sur Tourneo</strong></div>
  <p>Votre avis public aide les futurs utilisateurs à découvrir Tourneo. Notez l’application directement sur Google Play.</p>
  <a href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer" onClick={()=>fermer()}>Noter sur Google Play</a>
  <button type="button" className="tourneo-avis-plus-tard" onClick={()=>fermer()}>Plus tard</button>
  <button type="button" className="tourneo-avis-plus-tard" onClick={()=>fermer(true)}>Ne plus me demander</button>
 </aside>}
 </>;
}
