"use client";
import {useEffect,useState,type ReactNode} from "react";
import {useParams} from "next/navigation";
import {supabase} from "@/lib/supabase";
import {dateAffiche,dessinerAffiche} from "@/lib/affiche";
import {normaliserIdentiteAffiche} from "@/lib/modeles-affiche";
import {tr} from "@/lib/langue";

import {lireAvisAnnulation,type AvisAnnulation as Avis} from "@/lib/etat-annulation";

export function CommandeAnnulation({id,nom}:{id:string;nom:string}){
 const [motif,saisir]=useState(""),[ouvert,ouvrir]=useState(false),[occupe,attendre]=useState(false),[erreur,signaler]=useState("");
 const [nombre,setNombre]=useState<number|null>(null);
 useEffect(()=>{
  if(!ouvert)return;
  let actif=true;
  supabase.from("tourneo_inscriptions").select("id",{count:"exact",head:true}).eq("tournoi_id",id).not("user_id","is",null).in("statut",["en_attente","a_valider","accepte"]).then(({count,error})=>{if(actif&&!error)setNombre(count);});
  return ()=>{actif=false;};
 },[id,ouvert]);
 async function confirmer(){
  attendre(true);signaler("");
  try{
   const {error}=await supabase.rpc("tourneo_annuler",{p_id:id,p_motif:motif.trim()});
   if(error)throw error;
   window.location.reload();
  }catch{signaler("Confirmation indisponible. Vérifiez votre connexion puis réessayez.");attendre(false);}
 }
 return <section className="v2-card">{ouvert?<><h2>Annuler « {nom} » ?</h2><label>Motif public (facultatif)<textarea maxLength={240} value={motif} onChange={e=>saisir(e.target.value)}/></label>
 <p>Les inscriptions seront fermées. Les inscrits ayant un compte seront informés dans Tourneo. Pour les autres, partagez l’affiche.</p>
 {nombre!==null&&<p>Inscrits joignables dans Tourneo : {nombre}</p>}
 <p><strong>Message aux participants</strong><br/>Tournoi annulé · {nom}<br/>{motif.trim()}</p>
 <button disabled={occupe} onClick={()=>ouvrir(false)}>Revenir au tournoi</button> <button disabled={occupe} onClick={confirmer}>Confirmer l’annulation</button>{erreur&&<p role="alert">{erreur}</p>}</>:<button onClick={()=>ouvrir(true)}>Annuler le tournoi</button>}</section>;
}

function ExportAnnulation({avis,id}:{avis:Avis;id:string}){
 const [url,setUrl]=useState(""),[erreur,setErreur]=useState(false);
 useEffect(()=>{
  let actif=true,objet="";
  async function produire(){
   const {data,error}=await supabase.from("tournois").select("donnees,sport").eq("id",id).single();
   if(error)throw error;
   const identite=normaliserIdentiteAffiche(data.donnees?.optionsV2?.identiteAffiche);
   const canvas=document.createElement("canvas");
   await dessinerAffiche(canvas,{titre:"TOURNOI ANNULÉ",date:avis.date||"",lieu:avis.lieu||"",message:"",logo:identite.logo},"inscriptions","A4",[],false,"",tr,{sport:data.sport,libelleSport:data.sport,illustration:true,sponsors:identite.sponsors,annulation:avis});
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve));
   if(!blob)throw Error();
   if(actif){objet=URL.createObjectURL(blob);setUrl(objet);}
  }
  produire().catch(()=>{if(actif)setErreur(true);});
  return ()=>{actif=false;if(objet)URL.revokeObjectURL(objet);};
 },[avis,id]);
 async function partager(){
  try{const fichier=new File([await (await fetch(url)).blob()],"Tourneo-annulation.png",{type:"image/png"});
   if(navigator.canShare?.({files:[fichier]})){await navigator.share({files:[fichier],title:avis.nom});return;}
   const a=document.createElement("a");a.href=url;a.download=fichier.name;a.click();
  }catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setErreur(true);}
 }
 return <section>{url&&<><img src={url} alt={'Affiche d’annulation de '+avis.nom} style={{width:"100%",maxWidth:400,display:"block"}}/><button onClick={partager}>Partager l’affiche</button> <a href={url} download="Tourneo-annulation.png">Télécharger pour imprimer</a></>}{erreur&&<p role="alert">Affiche indisponible. Rechargez la page pour réessayer.</p>}</section>;
}

export function EtatAnnulation({children,organisateur=false}:{children:ReactNode;organisateur?:boolean}){
 const {id}=useParams<{id:string}>();
 return <ContenuAnnulation key={id} id={id} organisateur={organisateur}>{children}</ContenuAnnulation>;
}
function ContenuAnnulation({children,id,organisateur}:{children:ReactNode;id:string;organisateur:boolean}){
 const [verification,setVerification]=useState(/^[a-f0-9-]{36}$/i.test(id));
 const [avis,setAvis]=useState<Avis|null>(null);
 useEffect(()=>{
  if(!/^[a-f0-9-]{36}$/i.test(id))return;
  let actif=true;
  async function verifier(){try{const {data,error}=await supabase.rpc("tourneo_etat_annulation",{p_id:id});if(actif){const confirme=!error?lireAvisAnnulation(data):null;if(confirme)setAvis(confirme);}}catch{/* A network failure cannot establish cancellation. */}finally{if(actif)setVerification(false);}}
  const attente=setTimeout(()=>{if(actif)setVerification(false);},4000);
  verifier();const timer=setInterval(verifier,30000);window.addEventListener("focus",verifier);
  return ()=>{actif=false;clearTimeout(attente);clearInterval(timer);window.removeEventListener("focus",verifier);};
 },[id]);
 if(verification)return <main className="v2-page" aria-busy="true">Chargement du tournoi…</main>;
 if(!avis)return children;
 return <main className="v2-page"><article className="v2-card"><img width={72} alt="Tourneo" src="/tourneo-officiel.png"/><h1>Tournoi annulé</h1><h2>{avis.nom}</h2><p>{[dateAffiche(avis.date||""),avis.lieu].filter(Boolean).join(" · ")}</p>{avis.motif&&<p>{avis.motif}</p>}{organisateur&&<ExportAnnulation avis={avis} id={id}/>}<a href={organisateur?"/dashboard":"/"}>Retour à Tourneo</a></article></main>;
}
