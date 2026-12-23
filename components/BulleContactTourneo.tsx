"use client";
import {useEffect,useRef,useState,type FormEvent,type ChangeEvent} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {useLangue} from '@/lib/langue';
import {supabase} from '@/lib/supabase';
import {Capacitor} from '@capacitor/core';
import {LIEN_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
import {cleAvisUtilisateur,miseAJourAvis,reporterAvis} from '@/lib/avis-tourneo';
import {CATEGORIES_CONTACT,MAX_CAPTURE_BASE64,diagnosticContact} from '@/lib/contact-tourneo';

const mots={
 fr:{ouvrir:'Contacter Tourneo',titre:'Échangeons ensemble !',intro:'Une question, un bug ou une idée ? Écrivez-nous directement.',categories:['Signaler un problème','Proposer une amélioration','Poser une question','Envoyer un retour privé'],avisPublic:'Noter Tourneo sur Google Play',avisPublicInfo:'Avis public sur le Play Store',retour:'Autre sujet',email:'Votre e-mail pour recevoir une réponse',message:'Votre message',placeholder:'Expliquez-nous votre demande…',capture:'Joindre une capture d’écran',retirer:'Retirer la capture',diagnostic:'Joindre les informations techniques (rubrique, appareil, navigateur, version)',confidentialite:'Confidentialité',precaution:'N’envoyez pas de mot de passe ni de données sensibles. Vérifiez le contenu de votre capture.',envoyer:'Envoyer',envoi:'Envoi en cours…',erreur:'L’envoi a échoué. Votre message est conservé, réessayez.',image:'Image non utilisable. Choisissez une capture PNG, JPEG ou WebP de moins de 10 Mo.',merci:'Merci pour votre retour !',recu:'Votre message a été transmis à l’équipe Tourneo.',fermer:'Fermer',nouveau:'Écrire un autre message'},
 en:{ouvrir:'Contact Tourneo',titre:'Let’s talk!',intro:'A question, a bug or an idea? Write to us directly.',categories:['Report a problem','Suggest an improvement','Ask a question','Send private feedback'],avisPublic:'Rate Tourneo on Google Play',avisPublicInfo:'Public review on the Play Store',retour:'Other topic',email:'Your email for a reply',message:'Your message',placeholder:'Tell us what happened…',capture:'Attach a screenshot',retirer:'Remove screenshot',diagnostic:'Include technical information (section, device, browser, version)',confidentialite:'Privacy',precaution:'Do not send passwords or sensitive data. Check your screenshot.',envoyer:'Send',envoi:'Sending…',erreur:'Sending failed. Your message is kept; try again.',image:'Choose a PNG, JPEG or WebP screenshot under 10 MB.',merci:'Thank you for your feedback!',recu:'Your message has been sent to the Tourneo team.',fermer:'Close',nouveau:'Write another message'},
 nl:{ouvrir:'Contact met Tourneo',titre:'Laten we praten!',intro:'Een vraag, een fout of een idee? Schrijf ons direct.',categories:['Een probleem melden','Een verbetering voorstellen','Een vraag stellen','Privéfeedback geven'],avisPublic:'Beoordeel Tourneo op Google Play',avisPublicInfo:'Openbare beoordeling in de Play Store',retour:'Ander onderwerp',email:'Je e-mailadres voor een antwoord',message:'Je bericht',placeholder:'Vertel ons wat er is gebeurd…',capture:'Een schermafbeelding toevoegen',retirer:'Schermafbeelding verwijderen',diagnostic:'Technische informatie toevoegen (rubriek, apparaat, browser, versie)',confidentialite:'Privacy',precaution:'Stuur geen wachtwoorden of gevoelige gegevens. Controleer je schermafbeelding.',envoyer:'Versturen',envoi:'Versturen…',erreur:'Versturen mislukt. Je bericht blijft bewaard; probeer opnieuw.',image:'Kies een PNG-, JPEG- of WebP-afbeelding onder 10 MB.',merci:'Bedankt voor je feedback!',recu:'Je bericht is verstuurd naar het Tourneo-team.',fermer:'Sluiten',nouveau:'Een nieuw bericht schrijven'},
 de:{ouvrir:'Tourneo kontaktieren',titre:'Reden wir!',intro:'Eine Frage, ein Fehler oder eine Idee? Schreib uns direkt.',categories:['Problem melden','Verbesserung vorschlagen','Frage stellen','Privates Feedback senden'],avisPublic:'Tourneo bei Google Play bewerten',avisPublicInfo:'Öffentliche Bewertung im Play Store',retour:'Anderes Thema',email:'Deine E-Mail für eine Antwort',message:'Deine Nachricht',placeholder:'Beschreibe dein Anliegen…',capture:'Screenshot anhängen',retirer:'Screenshot entfernen',diagnostic:'Technische Informationen hinzufügen (Bereich, Gerät, Browser, Version)',confidentialite:'Datenschutz',precaution:'Keine Passwörter oder sensiblen Daten senden. Prüfe deinen Screenshot.',envoyer:'Senden',envoi:'Wird gesendet…',erreur:'Senden fehlgeschlagen. Deine Nachricht bleibt erhalten; versuche es erneut.',image:'Wähle ein PNG-, JPEG- oder WebP-Bild unter 10 MB.',merci:'Vielen Dank für dein Feedback!',recu:'Deine Nachricht wurde an das Tourneo-Team gesendet.',fermer:'Schließen',nouveau:'Neue Nachricht schreiben'}
};
async function compresserCapture(fichier:File){
 if(!['image/jpeg','image/png','image/webp'].includes(fichier.type)||fichier.size>10*1024*1024)throw Error();
 const url=URL.createObjectURL(fichier);
 try{
  const image=new Image();image.src=url;await image.decode();
  if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>40_000_000)throw Error();
  const facteur=Math.min(1,1280/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.naturalWidth*facteur));canvas.height=Math.max(1,Math.round(image.naturalHeight*facteur));
  const ctx=canvas.getContext('2d');if(!ctx)throw Error();
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const c=canvas.toDataURL('image/jpeg',.76).split(',')[1];
  if(!c||c.length>MAX_CAPTURE_BASE64)throw Error();return c;
 }finally{URL.revokeObjectURL(url);}
}
export default function BulleContactTourneo({version}:{version:string}){
 const langue=useLangue(),m=mots[langue],chemin=usePathname();
 const dialogue=useRef<HTMLDialogElement>(null),bouton=useRef<HTMLButtonElement>(null),fichier=useRef<HTMLInputElement>(null);
 const verrou=useRef(false),revision=useRef(0),editionEmail=useRef(false),compte=useRef<string|null>(null);
 const [ouvert,setOuvert]=useState(false),[categorie,setCategorie]=useState<number|null>(null),[email,setEmail]=useState(''),[nom,setNom]=useState(''),[message,setMessage]=useState(''),[capture,setCapture]=useState(''),[diagnostic,setDiagnostic]=useState(true),[website,setWebsite]=useState(''),[envoi,setEnvoi]=useState(false),[imageEnCours,setImageEnCours]=useState(false),[erreur,setErreur]=useState<'envoi'|'image'|null>(null),[succes,setSucces]=useState(false);
 const [plateformeAvis,setPlateformeAvis]=useState<'native'|'web'|null>(null);
 const exclu=chemin==='/contact'||/(?:^|\/)(?:tv|ecran|imprimer|affiche|affiches|flyers)(?:\/|$)/.test(chemin);
 useEffect(()=>{if(dialogue.current?.open)dialogue.current.close();else {revision.current++;setOuvert(false);}},[chemin]);
 function ouvrir(){
  if(!dialogue.current||dialogue.current.open)return;
  const native=Capacitor.getPlatform()==='android';
  setPlateformeAvis(native?'native':/Android/i.test(navigator.userAgent)?'web':null);
  dialogue.current.showModal();setOuvert(true);
  const n=++revision.current;
  void supabase.auth.getSession().then(({data})=>{
   const user=data.session?.user;
   if(n!==revision.current)return;
   const id=user?.id||'invite';
   if(compte.current!==null&&compte.current!==id){vider();editionEmail.current=false;setEmail('');}
   compte.current=id;
   if(!editionEmail.current)setEmail(user?.email||'');
   const pseudo=user?.user_metadata?.display_name;
   setNom(typeof pseudo==='string'?pseudo.slice(0,120):'');
  }).catch(()=>{});
 }
 function ouvrirAvisPublic(){
  // A click is not a review submission. Only postpone the optional automatic
  // invitation locally, if the current account has already been identified.
  try{
   const id=compte.current;if(!id||id==='invite')return;
   const cle=cleAvisUtilisateur(id),maintenant=Date.now();
   const etat=miseAJourAvis(JSON.parse(localStorage.getItem(cle)||'null'),chemin,maintenant);
   localStorage.setItem(cle,JSON.stringify(reporterAvis(etat,maintenant,false)));
  }catch{/* No local storage available: keep the store link usable. */}
 }
 function fermer(){dialogue.current?.close();}
 function ferme(){revision.current++;setOuvert(false);bouton.current?.focus();}
 function vider(){setCategorie(null);setMessage('');setCapture('');setErreur(null);setSucces(false);setWebsite('');if(fichier.current)fichier.current.value='';}
 async function ajouter(e:ChangeEvent<HTMLInputElement>){
  const f=e.target.files?.[0];if(!f)return;
  setErreur(null);setImageEnCours(true);setCapture('');
  try{setCapture(await compresserCapture(f));}catch{setErreur('image');if(fichier.current)fichier.current.value='';}
  finally{setImageEnCours(false);}
 }
 async function envoyer(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(verrou.current||categorie===null||imageEnCours||message.trim().length<3)return;
  verrou.current=true;setEnvoi(true);setErreur(null);
  const controleur=new AbortController(),delai=window.setTimeout(()=>controleur.abort(),25000);
  try{
   const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({categorie:CATEGORIES_CONTACT[categorie],nom,email:email.trim(),message:message.trim(),website,...(diagnostic?{diagnostic:diagnosticContact(chemin,navigator.userAgent,navigator.maxTouchPoints||0,version)}:{}),...(capture?{capture}:{})}),signal:controleur.signal});
   const data=await r.json().catch(()=>null);
   if(!r.ok||data?.ok!==true)throw Error();
   setSucces(true);setMessage('');setCapture('');if(fichier.current)fichier.current.value='';
  }catch{setErreur('envoi');}finally{window.clearTimeout(delai);verrou.current=false;setEnvoi(false);}
 }
 if(exclu)return null;
 return <>
  <button type="button" ref={bouton} className="tourneo-contact-bubble" aria-label={m.ouvrir} title={m.ouvrir} aria-haspopup="dialog" aria-controls="tourneo-contact-dialog" aria-expanded={ouvert} onClick={ouvrir}><svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11.5a8.3 8.3 0 0 1-8.5 8.2H10l-5.3 2 1.2-4.1A8 8 0 0 1 3 11.5a8.5 8.5 0 0 1 17 0Z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" strokeWidth="2.6"/></svg></button>
  <dialog ref={dialogue} id="tourneo-contact-dialog" className="tourneo-contact-dialog" aria-labelledby="tourneo-contact-title" onClose={ferme} onClick={e=>{if(e.target===dialogue.current)fermer();}}>
   <div className="tourneo-contact-panel">
    <header className="tourneo-contact-header"><div><strong>Tourneo</strong><h2 id="tourneo-contact-title">{m.titre}</h2></div><button type="button" className="tourneo-contact-close" onClick={fermer} aria-label={m.fermer}>×</button></header>
    {succes?<div role="status" className="tourneo-contact-success"><span aria-hidden="true">✓</span><h3>{m.merci}</h3><p>{m.recu}</p><button className="tourneo-contact-submit" type="button" onClick={fermer}>{m.fermer}</button><button type="button" className="tourneo-contact-back" onClick={vider}>{m.nouveau}</button></div>:categorie===null?<><p className="tourneo-contact-intro">{m.intro}</p>{plateformeAvis&&<a className="tourneo-contact-play" href={LIEN_ANDROID_TOURNEO} target={plateformeAvis==='native'?'_self':'_blank'} rel="noopener noreferrer" onClick={ouvrirAvisPublic}><span className="tourneo-contact-play-icon" aria-hidden="true">☆</span><span><strong>{m.avisPublic}</strong><small>{m.avisPublicInfo}</small></span><b aria-hidden="true">↗</b></a>}<div className="tourneo-contact-categories">{m.categories.map((label,i)=><button type="button" key={label} onClick={()=>{setCategorie(i);setErreur(null);}}><span aria-hidden="true">{['!','✦','?','☆'][i]}</span>{label}<b aria-hidden="true">›</b></button>)}</div></>:<form className="tourneo-contact-form" onSubmit={envoyer}>
     <button type="button" className="tourneo-contact-back" onClick={()=>setCategorie(null)} disabled={envoi}>‹ {m.retour}</button><strong>{m.categories[categorie]}</strong>
     <label>{m.email}<input type="email" autoComplete="email" maxLength={254} required={categorie===2} value={email} onChange={e=>{editionEmail.current=true;setEmail(e.target.value);}} disabled={envoi}/></label>
     <label>{m.message}<textarea required minLength={3} maxLength={5000} rows={4} value={message} placeholder={m.placeholder} onChange={e=>setMessage(e.target.value)} disabled={envoi}/></label>
     <input className="tourneo-contact-trap" type="text" name="website" tabIndex={-1} aria-hidden="true" autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/>
     <label className="tourneo-contact-file">{m.capture}<input ref={fichier} type="file" accept="image/png,image/jpeg,image/webp" onChange={ajouter} disabled={envoi||imageEnCours}/></label>
     {capture&&<div className="tourneo-contact-preview"><img src={'data:image/jpeg;base64,'+capture} alt={m.capture}/><button type="button" onClick={()=>{setCapture('');if(fichier.current)fichier.current.value='';}} disabled={envoi}>{m.retirer}</button></div>}
     <label className="tourneo-contact-diagnostic"><input type="checkbox" checked={diagnostic} onChange={e=>setDiagnostic(e.target.checked)} disabled={envoi}/><span>{m.diagnostic}</span></label>
     <p className="tourneo-contact-note">{m.precaution} <Link href="/confidentialite#contact-support">{m.confidentialite}</Link></p>
     {erreur&&<p role="alert" className="tourneo-contact-error">{erreur==='image'?m.image:m.erreur}</p>}
     <button className="tourneo-contact-submit" type="submit" disabled={envoi||imageEnCours||message.trim().length<3}>{envoi?m.envoi:m.envoyer}</button>
    </form>}
   </div>
  </dialog>
 </>;
}
