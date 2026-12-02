"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import TourneoBrand from "@/components/TourneoBrand";
import SelecteurLangue from "@/components/SelecteurLangue";
import { tr, trModele, useLangue } from "@/lib/langue";
import styles from "./DecouvrirTourneo.module.css";
import CompteurCommunaute from "@/components/CompteurCommunaute";
import SceneTourneo from "@/components/SceneTourneo";
import InstallerTourneo from "@/components/InstallerTourneo";

const ecrans = [
 {repere:"PILOTAGE",titre:"Votre tournoi. En direct.",texte:"Créez les matchs, pilotez les scores et diffusez-les sur grand écran.",court:"Piloter"},
 {repere:"JOUEURS & SPECTATEURS",titre:"Tout le monde dans le jeu.",texte:"Les rencontres, les classements et les pronostics gratuits sur chaque téléphone.",court:"Suivre"},
 {repere:"COMMUNICATION & ACCUEIL",titre:"Faites venir. Faites jouer.",texte:"Affiches personnalisables, inscriptions et pointage QR. Partagez aussi les résultats.",court:"Partager"},
] as const;
function FlechePartage(){return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>;}
export default function DecouvrirTourneo(){
 useLangue();
 const [ecran,setEcran]=useState(0),[tv,setTv]=useState(0),[lecture,setLecture]=useState(false),[survol,setSurvol]=useState(false),[focus,setFocus]=useState(false),[visible,setVisible]=useState(true),[mouvementReduit,setMouvementReduit]=useState(true);
 const depart=useRef<{x:number;y:number}|null>(null),courant=ecrans[ecran];
 useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");const mouvement=()=>setMouvementReduit(media.matches),visibilite=()=>setVisible(!document.hidden);mouvement();visibilite();try{setLecture(localStorage.getItem("tourneo-decouverte-v2")!=="vue");}catch{setLecture(true);}media.addEventListener("change",mouvement);document.addEventListener("visibilitychange",visibilite);return()=>{media.removeEventListener("change",mouvement);document.removeEventListener("visibilitychange",visibilite);};},[]);
 const anime=lecture&&!survol&&!focus&&visible&&!mouvementReduit;
 useEffect(()=>{if(!anime)return;const timer=window.setTimeout(()=>{setEcran(i=>(i+1)%ecrans.length);setTv(0);},4700);return()=>window.clearTimeout(timer);},[ecran,anime]);
 useEffect(()=>{if(ecran!==0||!anime)return;const timer=window.setInterval(()=>setTv(i=>(i+1)%3),1500);return()=>window.clearInterval(timer);},[ecran,anime]);
 function choisir(index:number){setLecture(false);setTv(0);setEcran((index+ecrans.length)%ecrans.length);}
 function terminer(){try{localStorage.setItem("tourneo-decouverte-v2","vue");}catch{}}
 return <main className={styles.page}><div className={styles.shell}>
 <header className={styles.entete}><Link href="/" aria-label={tr("Accueil Tourneo")} className={styles.logo}><TourneoBrand compact/></Link><div className={styles.utilitaires}><SelecteurLangue/><nav className={styles.acces} aria-label={tr("Accès au compte")}><Link href="/login" onClick={terminer} className={styles.connexion}>{tr("Se connecter")}</Link><Link href="/login?mode=inscription" onClick={terminer} className={styles.inscription}>{tr("S’inscrire")} <FlechePartage/></Link></nav></div></header>
 <InstallerTourneo/>
 <section className={styles.presentation} aria-label={tr("Découvrir Tourneo")} aria-roledescription={tr("Carrousel")} onMouseEnter={()=>setSurvol(true)} onMouseLeave={()=>setSurvol(false)} onFocusCapture={()=>setFocus(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setFocus(false);}} onKeyDown={e=>{if((e.key==="ArrowRight"||e.key==="ArrowLeft")&&e.target instanceof HTMLElement&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();choisir(ecran+(e.key==="ArrowRight"?1:-1));}}}>
 <div className={styles.contenu} onPointerDown={e=>{if(e.pointerType==="touch")depart.current={x:e.clientX,y:e.clientY};}} onPointerCancel={()=>{depart.current=null;}} onPointerUp={e=>{const d=depart.current;depart.current=null;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)choisir(ecran+(dx<0?1:-1));}}>
 <div className={styles.texte} aria-live={lecture?"off":"polite"} aria-atomic="true"><p className={styles.repere}>{tr(courant.repere)}</p><h1>{tr(courant.titre)}</h1><p className={styles.description}>{tr(courant.texte)}</p></div>
 <div className={styles.visuel}><SceneTourneo ecran={ecran} tv={tv}/></div>
 <div className={styles.actionZone}><div className={styles.actions}><Link href="/login?mode=inscription" onClick={terminer} className={styles.principal}>{tr("Créer mon tournoi")} <FlechePartage/></Link><Link href="/decouvrir" className={styles.secondaire} onClick={terminer}>{tr("Découvrir les tournois")} <span aria-hidden="true">→</span></Link></div><CompteurCommunaute/></div>
 </div>
 <div className={styles.commandes}><div className={styles.pagination} role="group" aria-label={tr("Les 3 écrans de présentation")}>{ecrans.map((item,i)=><button type="button" key={item.repere} onClick={()=>choisir(i)} aria-label={trModele("Écran {0} : {1}",i+1,tr(item.repere))} aria-current={i===ecran?"step":undefined}><span>{String(i+1).padStart(2,"0")}</span>{tr(item.court)}</button>)}</div><div className={styles.fleches}>{!mouvementReduit&&<button type="button" aria-label={tr(lecture?"Mettre la présentation en pause":"Lancer le défilement automatique")} aria-pressed={lecture} onClick={()=>setLecture(v=>!v)}>{lecture?"Ⅱ":"▷"}</button>}<button type="button" aria-label={tr("Écran précédent")} onClick={()=>choisir(ecran-1)}>←</button><button type="button" aria-label={tr("Écran suivant")} onClick={()=>choisir(ecran+1)}>→</button></div></div>
 </section><footer className={styles.pied}><span>Tourneo · www.tourneo.org</span><nav aria-label={tr("En savoir plus")}><Link href="/guides">{tr("Guides")}</Link><Link href="/regles">{tr("Règles des jeux")}</Link><Link href="/contact">{tr("Contact")}</Link><Link href="/confidentialite">{tr("Confidentialité")}</Link></nav></footer></div></main>;
}
