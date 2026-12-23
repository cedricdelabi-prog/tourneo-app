"use client";

import {useEffect,useRef,useState,type KeyboardEvent} from "react";
import {useLangue,type Langue} from "@/lib/langue";
import {usePathname} from "next/navigation";

type Taille="normal"|"large"|"extra";
type Choix={taille:Taille;contraste:boolean;lecture:boolean;cibles:boolean;mouvement:boolean};
const cle="tourneo-accessibilite-v1";
const defaut:Choix={taille:"normal",contraste:false,lecture:false,cibles:false,mouvement:false};
const dictionnaire={
 fr:{ouvrir:"Accessibilité",titre:"Adapter Tourneo à mes besoins",intro:"Choisissez uniquement les aides qui vous conviennent. Vous pouvez tout désactiver à tout moment.",taille:"Taille de l'affichage",normal:"Normal",large:"Grand",extra:"Très grand",contraste:"Contraste renforcé",lecture:"Lecture plus confortable",cibles:"Boutons plus grands",mouvement:"Limiter les animations",rapide:"Réglages rapides",vue:"Mieux voir",comprendre:"Mieux lire",gestes:"Manipulation facilitée",voix:"Écouter le contenu",arreter:"Arrêter la lecture",reset:"Tout réinitialiser",fermer:"Fermer",aide:"Pour agrandir encore plus, utilisez le zoom du navigateur (Ctrl + + ou Cmd + +). Les lecteurs d'écran et la navigation au clavier restent compatibles.",indisponible:"Lecture vocale indisponible sur cet appareil.",contenu:"Aucun texte à lire sur cette page.",annonce:"Lecture vocale démarrée.",fin:"Lecture terminée.",erreur:"Impossible de démarrer la lecture. Vérifiez les réglages audio."},
 en:{ouvrir:"Accessibility",titre:"Adapt Tourneo to your needs",intro:"Choose the aids that suit you. You can turn them off at any time.",taille:"Display size",normal:"Normal",large:"Large",extra:"Extra large",contraste:"Higher contrast",lecture:"Easier reading",cibles:"Larger buttons",mouvement:"Reduce motion",rapide:"Quick presets",vue:"Better visibility",comprendre:"Easier reading",gestes:"Easier controls",voix:"Read page aloud",arreter:"Stop reading",reset:"Reset all",fermer:"Close",aide:"For larger text, use your browser zoom (Ctrl + + or Cmd + +). Screen readers and keyboard navigation remain available.",indisponible:"Speech is not available on this device.",contenu:"No text to read on this page.",annonce:"Reading started.",fin:"Reading finished.",erreur:"Speech could not start. Check your audio settings."},
 nl:{ouvrir:"Toegankelijkheid",titre:"Pas Tourneo aan uw behoeften aan",intro:"Kies de hulpmiddelen die bij u passen. U kunt ze altijd uitschakelen.",taille:"Weergavegrootte",normal:"Normaal",large:"Groot",extra:"Extra groot",contraste:"Hoger contrast",lecture:"Rustiger lezen",cibles:"Grotere knoppen",mouvement:"Minder beweging",rapide:"Snelle instellingen",vue:"Beter zien",comprendre:"Makkelijker lezen",gestes:"Makkelijker bedienen",voix:"Pagina voorlezen",arreter:"Stop voorlezen",reset:"Alles herstellen",fermer:"Sluiten",aide:"Vergroot verder met browserzoom (Ctrl + + of Cmd + +). Schermlezers en toetsenbordnavigatie blijven beschikbaar.",indisponible:"Spraak is niet beschikbaar op dit apparaat.",contenu:"Geen tekst om voor te lezen.",annonce:"Voorlezen gestart.",fin:"Voorlezen voltooid.",erreur:"Voorlezen kon niet starten. Controleer uw geluid."},
 de:{ouvrir:"Barrierefreiheit",titre:"Tourneo an Ihre Bedürfnisse anpassen",intro:"Wählen Sie passende Hilfen. Sie können alle Einstellungen jederzeit zurücksetzen.",taille:"Anzeigegröße",normal:"Normal",large:"Groß",extra:"Sehr groß",contraste:"Hoher Kontrast",lecture:"Besser lesbar",cibles:"Größere Schaltflächen",mouvement:"Weniger Bewegung",rapide:"Schnellauswahl",vue:"Besser sehen",comprendre:"Leichter lesen",gestes:"Einfacher bedienen",voix:"Seite vorlesen",arreter:"Vorlesen stoppen",reset:"Alles zurücksetzen",fermer:"Schließen",aide:"Nutzen Sie für größere Schrift den Browserzoom (Strg + + oder Cmd + +). Screenreader und Tastaturbedienung bleiben verfügbar.",indisponible:"Sprachausgabe ist auf diesem Gerät nicht verfügbar.",contenu:"Kein Text zum Vorlesen gefunden.",annonce:"Vorlesen gestartet.",fin:"Vorlesen beendet.",erreur:"Vorlesen konnte nicht gestartet werden. Prüfen Sie die Toneinstellungen."}
} as const;

function valider(source:unknown):Choix {
 if(!source||typeof source!=="object")return {...defaut};
 const v=source as Partial<Choix>;
 return {taille:v.taille==="large"||v.taille==="extra"?v.taille:"normal",contraste:v.contraste===true,lecture:v.lecture===true,cibles:v.cibles===true,mouvement:v.mouvement===true};
}
function appliquer(valeur:Choix){
 const html=document.documentElement;
 html.dataset.tourneoAccessSize=valeur.taille;
 html.dataset.tourneoAccessContrast=String(valeur.contraste);
 html.dataset.tourneoAccessReading=String(valeur.lecture);
 html.dataset.tourneoAccessTargets=String(valeur.cibles);
 html.dataset.tourneoAccessMotion=String(valeur.mouvement);
}
export default function AccessibiliteUniverselle(){
 const langue=useLangue();
 const chemin=usePathname();
 const mots=dictionnaire[langue as Langue]||dictionnaire.fr;
 const [choix,setChoix]=useState<Choix>(defaut);
 const [charge,setCharge]=useState(false);
 const [ouvert,setOuvert]=useState(false);
 const [parle,setParle]=useState(false);
 const [message,setMessage]=useState("");
 const dialogue=useRef<HTMLDialogElement>(null);
 const declencheur=useRef<HTMLButtonElement>(null);
 const retourFocus=useRef<HTMLElement|null>(null);
 const sequenceVocale=useRef(0);
 useEffect(()=>{
  try{
   const ancien=localStorage.getItem(cle);
   if(ancien){const sauvegarde=valider(JSON.parse(ancien));setChoix(sauvegarde);appliquer(sauvegarde);}
  }catch{/* Storage may be blocked in private mode. */}
  setCharge(true);
 },[]);
 useEffect(()=>{
  if(!charge)return; // Do not overwrite stored preferences with defaults during hydration.
  appliquer(choix);
  try{localStorage.setItem(cle,JSON.stringify(choix));}catch{/* Settings still work for this session. */}
 },[choix,charge]);
 useEffect(()=>()=>{sequenceVocale.current++;if(typeof window!=="undefined"&&"speechSynthesis" in window)window.speechSynthesis.cancel();},[]);
 useEffect(()=>{sequenceVocale.current++;if("speechSynthesis" in window)window.speechSynthesis.cancel();setParle(false);setMessage("");},[chemin]);
 function changer<K extends keyof Choix>(nom:K,valeur:Choix[K]){setChoix(p=>({...p,[nom]:valeur}));}
 function preset(nom:"vue"|"comprendre"|"gestes"){
  if(nom==="vue")setChoix({taille:"extra",contraste:true,lecture:false,cibles:true,mouvement:false});
  if(nom==="comprendre")setChoix({taille:"large",contraste:false,lecture:true,cibles:true,mouvement:true});
  if(nom==="gestes")setChoix({taille:"normal",contraste:false,lecture:false,cibles:true,mouvement:true});
 }
 function ouvrir(){
  if(!dialogue.current||dialogue.current.open)return;
  retourFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
  dialogue.current.showModal();
  setOuvert(true);
 }
 // The account menu can open the same dialog without duplicating accessibility controls.
 useEffect(()=>{
  const depuisMenu=()=>ouvrir();
  window.addEventListener('tourneo:ouvrir-accessibilite',depuisMenu);
  return()=>window.removeEventListener('tourneo:ouvrir-accessibilite',depuisMenu);
 },[]);
 function fermer(){dialogue.current?.close();}
 function fermerEtat(){setOuvert(false);const cible=retourFocus.current;retourFocus.current=null;if(cible?.isConnected&&cible.getClientRects().length)cible.focus();else (document.querySelector<HTMLButtonElement>(".tourneo-header-access")||declencheur.current)?.focus();}
 function appuiClavier(event:KeyboardEvent<HTMLDialogElement>){
  if(event.key==="Escape"&&parle)stopper();
 }
 function stopper(){
  sequenceVocale.current++;
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  setParle(false);setMessage("");
 }
 function ecouter(){
  if(parle){stopper();return;}
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){setMessage(mots.indisponible);return;}
  const selection=window.getSelection()?.toString().trim();
  const zone=document.querySelector("main, [role='main']")||document.querySelector("h1")?.parentElement;
  // Never read the settings dialog itself, hidden text, or private form values.
  const contenu=(selection||((zone as HTMLElement|null)?.innerText||"")).trim().slice(0,3500);
  if(!contenu){setMessage(mots.contenu);return;}
  sequenceVocale.current++;
  const revision=sequenceVocale.current;
  window.speechSynthesis.cancel();
  const parole=new SpeechSynthesisUtterance(contenu);
  parole.lang=langue==="en"?"en-GB":langue==="nl"?"nl-NL":langue==="de"?"de-DE":"fr-FR";
  parole.rate=.9;
  parole.onend=()=>{if(revision!==sequenceVocale.current)return;setParle(false);setMessage(mots.fin);};
  parole.onerror=()=>{if(revision!==sequenceVocale.current)return;setParle(false);setMessage(mots.erreur);};
  setParle(true);setMessage(mots.annonce);
  window.speechSynthesis.speak(parole);
 }
 return <>
  <button ref={declencheur} type="button" className="tourneo-access-trigger" onClick={ouvrir} aria-haspopup="dialog" aria-expanded={ouvert} aria-controls="tourneo-access-dialog" title={mots.ouvrir}>
   <span aria-hidden="true">♿</span><span>{mots.ouvrir}</span>
  </button>
  <dialog id="tourneo-access-dialog" className="tourneo-access-dialog" ref={dialogue} onClose={fermerEtat} onKeyDown={appuiClavier} onClick={event=>{if(event.target===dialogue.current)fermer();}} aria-labelledby="tourneo-access-title" aria-describedby="tourneo-access-intro">
   <div className="tourneo-access-panel">
    <header><h2 id="tourneo-access-title">{mots.titre}</h2><button type="button" className="tourneo-access-close" onClick={fermer} aria-label={mots.fermer}>×</button></header>
    <p id="tourneo-access-intro">{mots.intro}</p>
    <fieldset><legend>{mots.rapide}</legend><div className="tourneo-access-presets">
      {(["vue","comprendre","gestes"] as const).map(v=><button type="button" key={v} onClick={()=>preset(v)}>{mots[v]}</button>)}
    </div></fieldset>
    <fieldset><legend>{mots.taille}</legend><div className="tourneo-access-size">
     {(["normal","large","extra"] as const).map(v=><button type="button" key={v} aria-pressed={choix.taille===v} onClick={()=>changer("taille",v)}>{mots[v]}</button>)}
    </div></fieldset>
    <div className="tourneo-access-options">
     {([
      ["contraste",mots.contraste,"◐"],
      ["lecture",mots.lecture,"≡"],
      ["cibles",mots.cibles,"⊕"],
      ["mouvement",mots.mouvement,"◌"]
     ] as const).map(([nom,libelle,symbole])=><label key={nom}><input type="checkbox" checked={choix[nom]} onChange={e=>changer(nom,e.target.checked)}/><span aria-hidden="true">{symbole}</span><span>{libelle}</span></label>)}
    </div>
    <div className="tourneo-access-actions">
     <button type="button" onClick={ecouter} aria-pressed={parle}>{parle?mots.arreter:mots.voix}</button>
     <button type="button" onClick={()=>{setChoix({...defaut});stopper();}}>{mots.reset}</button>
    </div>
    {message&&<p role="status" aria-live="polite">{message}</p>}
    <p className="tourneo-access-hint">{mots.aide}</p>
    <button type="button" className="tourneo-access-done" onClick={fermer}>{mots.fermer}</button>
   </div>
  </dialog>
 </>;
}
