"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import TourneoBrand from "@/components/TourneoBrand";
import {supabase} from "@/lib/supabase";
import {tr,useLangue} from "@/lib/langue";
import {ORIGINE_PUBLIQUE_V2} from "@/lib/url-publique";
import {LIEN_ANDROID_TOURNEO} from "@/lib/marque-tourneo";
type Rapport={code:string|null;inscrits:number;organisateurs:number;attribue:boolean};
const codeValide=(v:string)=>/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
export default function Parrainage(){
 useLangue();
 const [invitation,setInvitation]=useState(""),[user,setUser]=useState(""),[rapport,setRapport]=useState<Rapport|null>(null),[pret,setPret]=useState(false),[occupe,setOccupe]=useState(false),[message,setMessage]=useState("");
 const verrou=useRef(false);
 useEffect(()=>{let actif=true;const c=new URLSearchParams(window.location.search).get("code")||"";setInvitation(codeValide(c)?c.toLowerCase():"");void(async()=>{try{const a=await supabase.auth.getUser();if(!actif)return;const u=a.data.user;if(!u){setPret(true);return;}setUser(u.id);const r=await supabase.rpc("tourneo_mon_parrainage_growth");if(!actif)return;if(r.error||!r.data)throw new Error("Parrainage");setRapport(r.data);setPret(true);}catch{if(actif)setMessage(tr("Parrainage momentanément indisponible."));}})();return()=>{actif=false;};},[]);
 async function action(mode:"creer"|"attribuer"|"retirer"){
 if(!user||!pret||verrou.current)return;
 if(mode==="attribuer"&&!codeValide(invitation))return;
 if(mode==="retirer"&&!confirm(tr("Retirer mon attribution de parrainage ?")))return;
 verrou.current=true;setOccupe(true);setMessage("");
 try{const a=await supabase.auth.getUser();if(a.data.user?.id!==user)throw new Error("Compte");
 const r=mode==="creer"?await supabase.rpc("tourneo_creer_parrain_growth"):mode==="attribuer"?await supabase.rpc("tourneo_attribuer_parrain_growth",{p_code:invitation}):await supabase.rpc("tourneo_retirer_parrain_growth");
 if(r.error)throw r.error;
 if(mode==="attribuer"&&r.data!==true){setMessage(tr("Attribution impossible. Le compte doit être confirmé, récent et ne pas être déjà parrainé par un autre compte."));return;}
 const s=await supabase.rpc("tourneo_mon_parrainage_growth");if(s.error||!s.data)throw new Error("Rapport");setRapport(s.data);setMessage(tr(mode==="creer"?"Votre lien est prêt.":mode==="attribuer"?"Parrainage enregistré.":"Parrainage retiré."));
 }catch{setMessage(tr("Action non confirmée. Réessayez."));}finally{verrou.current=false;setOccupe(false);}
 }
 const lien=rapport?.code?ORIGINE_PUBLIQUE_V2+"/parrainage?code="+encodeURIComponent(rapport.code):"";
 const texte=tr("Découvrez Tourneo pour organiser vos tournois.")+"\n"+lien+"\n"+LIEN_ANDROID_TOURNEO;
 const retour="/parrainage"+(invitation?"?code="+invitation:"");
 return <main className="v2-page"><div className="v2-shell"><Link href="/"><TourneoBrand compact/></Link><section className="v2-card"><span className="v2-eyebrow">Tourneo Growth</span><h1>{tr("Inviter un ami sur Tourneo")}</h1><p>{tr("Partagez votre lien personnel. Un nouveau compte confirmé peut choisir de vous attribuer son inscription pendant ses sept premiers jours. Aucun paiement, avantage financier ou accès aux données du filleul.")}</p>{pret&&!user?<Link className="tourneo-explicit-action" href={"/login?mode=inscription&retour="+encodeURIComponent(retour)}>{tr("Créer un compte Tourneo")}</Link>:null}{pret&&user&&rapport&&<><div className="stats-metrics"><article className="stats-metric"><span>{tr("Inscriptions parrainées")}</span><strong>{rapport.inscrits}</strong></article><article className="stats-metric"><span>{tr("Organisateurs parrainés")}</span><strong>{rapport.organisateurs}</strong></article></div>{!lien?<button type="button" disabled={occupe} onClick={()=>void action("creer")}>{tr("Créer mon lien de parrainage")}</button>:<><label>{tr("Mon lien de parrainage")}<input value={lien} readOnly onFocus={e=>e.currentTarget.select()}/></label><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button type="button" disabled={occupe} onClick={async()=>{try{await navigator.clipboard.writeText(lien);setMessage(tr("Lien copié."));}catch{setMessage(tr("Copie indisponible. Sélectionnez le lien."));}}}>{tr("Copier le lien")}</button><a className="tourneo-explicit-action" href={"https://wa.me/?text="+encodeURIComponent(texte)} target="_blank" rel="noopener noreferrer">{tr("Partager sur WhatsApp")}</a></div></>}</>}{message&&<p role="status">{message}</p>}</section>{pret&&user&&rapport&&<section className="v2-card"><h2>{tr("J’ai été invité")}</h2><p>{tr("L’attribution est facultative et peut être retirée à tout moment.")}</p>{rapport.attribue?<button type="button" disabled={occupe} onClick={()=>void action("retirer")}>{tr("Retirer mon parrainage")}</button>:<><label>{tr("Code de parrainage")}<input maxLength={36} value={invitation} onChange={e=>setInvitation(e.target.value.trim())}/></label><button type="button" disabled={occupe||!codeValide(invitation)} onClick={()=>void action("attribuer")}>{tr("Accepter cette invitation")}</button></>}</section>}<p><Link href="/dashboard">{tr("Mes tournois")}</Link> · <Link href="/confidentialite">{tr("Confidentialité")}</Link></p></div></main>;
}
