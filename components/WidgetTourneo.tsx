"use client";
import {useState} from "react";
import {tr,useLangue} from "@/lib/langue";
import {construireWidgetTourneo,lienWidgetTourneo,type TypeLienClub} from "@/lib/widget-growth";
import TourneoBrand from "@/components/TourneoBrand";
export default function WidgetTourneo({type,id}:{type:TypeLienClub;id:string}){
 useLangue();
 const [message,setMessage]=useState("");
 const label=tr(type==="resultats"?"Suivre le tournoi sur Tourneo":type==="inscriptions"?"S’inscrire au tournoi sur Tourneo":"Découvrir notre club sur Tourneo");
 const lien=lienWidgetTourneo(type,id),code=construireWidgetTourneo(type,id,label);
 if(!lien||!code)return null;
 return <details className="v2-card" style={{margin:"12px 0"}}><summary style={{cursor:"pointer",fontWeight:750}}>{tr("Ajouter à mon site internet")}</summary><p>{tr("Copiez ce bouton HTML dans une page de votre site. Il ouvre la page Tourneo dans un nouvel onglet. Aucun script ni accès privé n’est nécessaire.")}</p><a href={lien} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:12,border:"1px solid #536a88",borderRadius:14,background:"#101b30",padding:"12px 18px",color:"#fff",textDecoration:"none"}}><TourneoBrand compact/><span>{label}</span></a><label style={{display:"grid",gap:6,marginTop:12}}>{tr("Code HTML à copier")}<textarea readOnly value={code} rows={5} style={{width:"100%",boxSizing:"border-box"}} onFocus={e=>e.currentTarget.select()}/></label><button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={async()=>{try{await navigator.clipboard.writeText(code);setMessage(tr("Code HTML copié."));}catch{setMessage(tr("Copie indisponible. Sélectionnez le code HTML."));}}}>{tr("Copier le code HTML")}</button>{message&&<p role="status">{message}</p>}</details>;
}
