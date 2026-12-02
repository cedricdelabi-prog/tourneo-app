"use client";
import Link from "next/link";
import {useState} from "react";
import {tr,useLangue} from "@/lib/langue";
import {LIEN_ANDROID_TOURNEO,ACCES_ANDROID_TOURNEO} from "@/lib/marque-tourneo";
import {ORIGINE_PUBLIQUE_V2} from "@/lib/url-publique";
import TourneoBrand from "@/components/TourneoBrand";

type Source = "resultats" | "inscription" | "annuaire";
export default function CroissanceTourneo({source,nom,lienPublic}: {source:Source;nom?:string;lienPublic?:string}) {
  useLangue();
  const [message,setMessage]=useState("");
  const site="https://www.tourneo.org";
  const creation="/login?mode=inscription&retour=%2Ftournoi%2Fnouveau&utm_source=tourneo&utm_medium=public&utm_campaign="+source;
  const invitation=site+"/?utm_source=whatsapp&utm_medium=referral&utm_campaign=organisateur";
  const inviter="https://wa.me/?text="+encodeURIComponent(tr("Découvrez Tourneo pour organiser vos tournois.")+"\n"+invitation+"\n"+ACCES_ANDROID_TOURNEO+" : "+LIEN_ANDROID_TOURNEO);
  const url=lienPublic?new URL(lienPublic,ORIGINE_PUBLIQUE_V2).toString():invitation;
  const texte=nom&&lienPublic?nom+" · "+tr("Retrouvez le tournoi sur Tourneo"):tr("Découvrez Tourneo pour organiser vos tournois.");
  const whatsapp="https://wa.me/?text="+encodeURIComponent(texte+"\n"+url+"\n"+ACCES_ANDROID_TOURNEO+" : "+LIEN_ANDROID_TOURNEO);
  async function copier(){
    try{await navigator.clipboard.writeText(url);setMessage(tr("Lien copié."));}
    catch{setMessage(tr("Copie indisponible. Utilisez le lien de partage."));}
  }
  return <aside aria-label={tr("Découvrir Tourneo")} className="tourneo-growth-panel" style={{margin:"24px 0",padding:"clamp(16px,4vw,24px)",border:"1px solid #526b8b",borderRadius:20,background:"#101b30",color:"#f8fafc",display:"grid",gap:12}}>
    <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}><TourneoBrand compact/><span style={{fontWeight:800,fontSize:12,letterSpacing:1.5,color:"#8deaff"}}>TOURNEO · TOURNEO.ORG</span></div>
    <h2 style={{fontSize:"clamp(20px,4vw,27px)",margin:0}}>{tr("Et si le prochain tournoi était le vôtre ?")}</h2>
    <p style={{margin:0,lineHeight:1.5,color:"#d1dbea"}}>{tr("Créez vos rencontres, partagez les inscriptions et suivez les résultats en direct.")}</p>
    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      <Link href={creation} style={{display:"inline-flex",alignItems:"center",minHeight:44,padding:"10px 16px",borderRadius:12,background:"#8deaff",color:"#0b172a",fontWeight:800,textDecoration:"none"}}>{tr("Créer mon propre tournoi")}</Link>
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",minHeight:44,padding:"10px 14px",border:"1px solid #9db3cb",borderRadius:12,color:"#f8fafc",textDecoration:"none",fontWeight:700}}>{tr("Partager sur WhatsApp")}</a>
      <button type="button" onClick={()=>void copier()} style={{minHeight:44,padding:"10px 14px",border:"1px solid #9db3cb",borderRadius:12,color:"#f8fafc",background:"transparent",fontWeight:700}}>{tr("Copier le lien")}</button>
    </div>
    <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>{lienPublic&&<a href={inviter} target="_blank" rel="noopener noreferrer" style={{color:"#8deaff"}}>{tr("Inviter un organisateur")}</a>}<Link href="/decouvrir" style={{color:"#8deaff"}}>{tr("Découvrir les tournois publics")}</Link><a href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer" style={{color:"#8deaff"}}>{tr(ACCES_ANDROID_TOURNEO)}</a></div>
    {message&&<p role="status" style={{margin:0}}>{message}</p>}
  </aside>;
}
