"use client";
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {LIEN_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
import {cleAvisUtilisateur,demandeAvisPossible,miseAJourAvis,reporterAvis,type EtatAvis} from '@/lib/avis-tourneo';

const review=registerPlugin<{requestReview():Promise<{attempted:boolean}>}>('TourneoReview');

export default function DemandeAvisTourneo(){
 const chemin=usePathname();
 const [visible,setVisible]=useState(false);
 const cleCompte=useRef('');
 useEffect(()=>{
  let present=true;
  let timer:ReturnType<typeof setTimeout>|undefined;
  setVisible(false);
  cleCompte.current='';
  async function verifier(){
   if(!['www.tourneo.org','tourneo.org','tourneo-app.vercel.app'].includes(window.location.hostname))return;
   if(Capacitor.getPlatform()!=='android'&&!/Android/i.test(navigator.userAgent))return;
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
      if(!(present&&cleCompte.current===cle&&document.visibilityState==='visible'))return;
      // Do not display a custom rating question before Google's native review card.
      if(Capacitor.getPlatform()==='android'&&Capacitor.isPluginAvailable('TourneoReview')){
        try{localStorage.setItem(cle,JSON.stringify(reporterAvis(etat,Date.now(),false)));}catch{}
        void review.requestReview().catch(()=>{});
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
  <div className="tourneo-avis-entete"><img src="/tourneo-icon.png" alt="Logo Tourneo" width={48} height={48}/><strong>Votre avis sur Tourneo</strong></div>
  <p>Votre avis public aide les futurs utilisateurs à découvrir Tourneo. Notez l’application directement sur Google Play.</p>
  <a href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer" onClick={()=>fermer(true)}>Noter sur Google Play</a>
  <button type="button" className="tourneo-avis-plus-tard" onClick={()=>fermer()}>Plus tard</button>
  <button type="button" className="tourneo-avis-plus-tard" onClick={()=>fermer(true)}>Ne plus me demander</button>
 </aside>;
}
