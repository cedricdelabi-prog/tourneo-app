"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/lib/supabase";
import {tr,useLangue} from "@/lib/langue";
import {sourcesDecouverte,sourceDecouverte} from "@/lib/source-decouverte";
export default function SourceDecouverteProfil(){
 useLangue();
 const [source,setSource]=useState(""),[initiale,setInitiale]=useState(""),[pret,setPret]=useState(false),[occupe,setOccupe]=useState(false),[message,setMessage]=useState(""),[revision,setRevision]=useState(0);
 const verrou=useRef(false);
 useEffect(()=>{let actif=true;setPret(false);void(async()=>{try{const r=await supabase.auth.getUser();if(!actif)return;if(r.error||!r.data.user)throw new Error("Compte");const s=sourceDecouverte(r.data.user.user_metadata?.tourneo_source_decouverte)||"";setSource(s);setInitiale(s);setPret(true);setMessage("");}catch{if(actif)setMessage(tr("Réponse momentanément indisponible."));}})();return()=>{actif=false;};},[revision]);
 async function sauver(e:React.FormEvent){e.preventDefault();if(!pret||verrou.current)return;verrou.current=true;setOccupe(true);setMessage("");try{const valeur=sourceDecouverte(source)||null;const r=await supabase.auth.updateUser({data:{tourneo_source_decouverte:valeur}});if(r.error||!r.data.user)throw new Error("Compte");setInitiale(valeur||"");setMessage(tr("Réponse enregistrée."));}catch{setMessage(tr("Enregistrement non confirmé. Réessayez."));}finally{verrou.current=false;setOccupe(false);}}
 return <details className="v2-card"><summary style={{cursor:"pointer",fontWeight:750}}>{tr("Comment avez-vous connu Tourneo ? (facultatif)")}</summary><p>{tr("Vous pouvez modifier ou retirer cette réponse à tout moment. Elle sert uniquement à établir des statistiques de découverte.")}</p>{pret?<form className="v2-form" onSubmit={sauver}><label>{tr("Canal de découverte")}<select value={source} disabled={occupe} onChange={e=>setSource(e.target.value)}><option value="">{tr("Je préfère ne pas répondre")}</option>{sourcesDecouverte.map(([id,label])=><option key={id} value={id}>{tr(label)}</option>)}</select></label><button type="submit" disabled={occupe||source===initiale}>{tr("Enregistrer ma réponse")}</button></form>:<button type="button" onClick={()=>setRevision(v=>v+1)}>{tr("Actualiser")}</button>}{message&&<p role="status">{message}</p>}</details>;
}
