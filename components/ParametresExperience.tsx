"use client";
import {useEffect,useRef,useState} from 'react';
import {useExperienceTourneo} from '@/components/ExperienceTourneo';
import {OPTIONS_EXPERT,PROFILS_EXPERIENCE,experienceProfil,normaliserExperience,type ExperienceTourneo,type OptionExpert} from '@/lib/experience-tourneo';
import {tr,useLangue} from '@/lib/langue';
export default function ParametresExperience(){
 useLangue();
 const {experience,pret,connecte,erreur,enregistrer,recharger}=useExperienceTourneo();
 const [choix,setChoix]=useState<ExperienceTourneo>(experience),[occupe,setOccupe]=useState(false),[message,setMessage]=useState('');
 const [modifie,setModifie]=useState(false);
 const verrou=useRef(false);
 useEffect(()=>{if(!modifie)setChoix(experience);},[experience,modifie]);
 function changer(v:ExperienceTourneo){setModifie(true);setChoix(normaliserExperience(v));setMessage('');}
 function cocher(id:OptionExpert,actif:boolean){changer({...choix,options:actif?[...choix.options,id]:choix.options.filter(o=>o!==id)});}
 async function sauver(){if(verrou.current||occupe||!pret||!connecte||erreur)return;verrou.current=true;setOccupe(true);setMessage('');try{await enregistrer(choix);setModifie(false);setMessage('Expérience enregistrée.');}catch{setMessage('Enregistrement impossible. Réessayez.');}finally{verrou.current=false;setOccupe(false);}}
 return <section id="experience-tourneo" className="v2-card tourneo-experience-settings" aria-busy={!pret||occupe}>
 <span className="v2-eyebrow">Tourneo</span><h2>{tr('Mon expérience Tourneo')}</h2><p>{tr('Choisissez les outils qui vous sont utiles. Les deux modes sont gratuits actuellement.')}</p>
 <fieldset disabled={!pret||!connecte||erreur||occupe} className="tourneo-experience-choices"><legend>{tr('Mode d’utilisation')}</legend>
 {(['simple','expert'] as const).map(mode=><label key={mode} className="tourneo-experience-choice"><input type="radio" name="experience-tourneo" checked={choix.mode===mode} onChange={()=>changer({...choix,mode})}/><span><strong>{tr(mode==='simple'?'Mode Simple':'Mode Expert')}</strong><small>{tr(mode==='simple'?'Créer, jouer, classer et partager.':'Activer les outils avancés de votre choix.')}</small></span></label>)}
 </fieldset>
 <p className="tourneo-experience-note">{tr('Les résultats, les liens publics, les QR codes et les affiches prêtes à partager restent disponibles dans les deux modes. Vos données existantes sont conservées.')}</p>
 <details className="tourneo-optional-panel"><summary>{tr('Configurations prêtes à l’emploi')}</summary><p>{tr('Choisissez un profil pour proposer une sélection de modules. Vous pouvez ensuite la modifier avant d’enregistrer.')}</p><div className="tourneo-experience-presets">{PROFILS_EXPERIENCE.map(([id,titre,description])=><button type="button" disabled={!pret||!connecte||erreur||occupe} key={id} onClick={()=>changer(experienceProfil(id))}><strong>{tr(titre)}</strong><small>{tr(description)}</small></button>)}</div></details>
 {choix.mode==='expert'&&<fieldset disabled={!pret||!connecte||erreur||occupe} className="tourneo-experience-options"><legend>{tr('Mes options Expert')}</legend>{OPTIONS_EXPERT.map(([id,titre,description])=><label key={id}><input type="checkbox" checked={choix.options.includes(id)} onChange={e=>cocher(id,e.target.checked)}/><span><strong>{tr(titre)}</strong><small>{tr(description)}</small></span></label>)}</fieldset>}
 <button type="button" className="tourneo-explicit-action" disabled={!pret||!connecte||erreur||occupe||!modifie} onClick={()=>void sauver()}>{tr('Enregistrer mon expérience')}</button>
 {!pret&&<p role="status">{tr('Chargement…')}</p>}{erreur&&<><p role="alert">{tr('Impossible de charger vos préférences. Réessayez.')}</p><button type="button" onClick={()=>void recharger()}>{tr('Réessayer')}</button></>}{message&&<p role="status">{tr(message)}</p>}
 </section>;
}
