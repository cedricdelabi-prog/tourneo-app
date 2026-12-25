"use client";
import {useRef,useState}from'react';
import {changerLangue,useLangue,tr,type Langue}from'@/lib/langue';
import {supabase}from'@/lib/supabase';
const langues=[{code:'fr',nom:'Français',drapeau:'🇫🇷'},{code:'en',nom:'English',drapeau:'🇬🇧'},{code:'nl',nom:'Nederlands',drapeau:'🇳🇱'},{code:'de',nom:'Deutsch',drapeau:'🇩🇪'}]as const;
export default function SelecteurLangue({compact=false}:{compact?:boolean}={}){const langue=useLangue(),[message,setMessage]=useState(''),[occupe,setOccupe]=useState(false);const verrou=useRef(false);
 async function choisir(code:Langue){if(verrou.current)return;verrou.current=true;setOccupe(true);window.dispatchEvent(new Event('tourneo-langue-choisie'));changerLangue(code);setMessage('');try{const a=await supabase.auth.getUser();if(a.data.user){const r=await supabase.from('tourneo_preferences').upsert({user_id:a.data.user.id,langue:code},{onConflict:'user_id'});if(r.error)throw r.error;}window.dispatchEvent(new Event('tourneo-preferences'));}catch{setMessage('Langue changée sur cet appareil. Synchronisation du compte indisponible.');}finally{verrou.current=false;setOccupe(false);}}
 if(compact)return <label className="tn-locale">
  <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
  <span aria-hidden="true">{langue.toUpperCase()} ⌄</span>
  <select value={langue} aria-label={tr("Langue de l’application")} disabled={occupe} onChange={e=>void choisir(e.target.value as Langue)}>
   {langues.map(l=><option key={l.code} value={l.code} lang={l.code}>{l.nom}</option>)}
  </select>
  {message&&<span role="status">{tr(message)}</span>}
 </label>;
 return <div className="tourneo-language tourneo-language-flags" role="group" aria-label={tr('Langue de l’application')}>{langues.map(l=><button type="button" key={l.code} lang={l.code} aria-label={l.nom} title={l.nom} aria-pressed={langue===l.code} disabled={occupe} onClick={()=>void choisir(l.code)}><svg viewBox="0 0 30 20" width="27" height="18" focusable="false" aria-hidden="true">{l.code==='fr'?<><path fill="#002395" d="M0 0h10v20H0z"/><path fill="#fff" d="M10 0h10v20H10z"/><path fill="#ED2939" d="M20 0h10v20H20z"/></>:l.code==='nl'?<><path fill="#AE1C28" d="M0 0h30v7H0z"/><path fill="#fff" d="M0 7h30v6H0z"/><path fill="#21468B" d="M0 13h30v7H0z"/></>:l.code==='de'?<><path fill="#111" d="M0 0h30v7H0z"/><path fill="#D00" d="M0 7h30v6H0z"/><path fill="#FFCE00" d="M0 13h30v7H0z"/></>:<><path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" strokeWidth="5" d="m0 0 30 20M30 0 0 20"/><path stroke="#C8102E" strokeWidth="2" d="m0 0 30 20M30 0 0 20"/><path stroke="#fff" strokeWidth="7" d="M15 0v20M0 10h30"/><path stroke="#C8102E" strokeWidth="4" d="M15 0v20M0 10h30"/></>}</svg><span className="tourneo-flag-code" aria-hidden="true">{l.code.toUpperCase()}</span></button>)}{message&&<p role="status" className="tourneo-language-message">{tr(message)}</p>}</div>;
}
