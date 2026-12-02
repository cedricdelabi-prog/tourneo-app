"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {supabase} from "@/lib/supabase";
import {tr,useLangue} from "@/lib/langue";
import {CLE_CLUBS_FAVORIS,lireClubsFavoris} from "@/lib/clubs-favoris";
import {CLE_RECHERCHES,lireRecherchesExplore} from "@/lib/explore-recherches";
import {libellesSports} from "@/lib/catalogue-sports";
const estSport=(s:string)=>Object.prototype.hasOwnProperty.call(libellesSports,s);
function normaliser(d:unknown){const v=d&&typeof d==="object"?d as Record<string,unknown>:{};return{clubs:lireClubsFavoris(JSON.stringify(v.clubs??[])),recherches:lireRecherchesExplore(JSON.stringify(v.recherches??[]),estSport)};}
export default function SauvegardeExplore(){
 useLangue();
 const [user,setUser]=useState(""),[date,setDate]=useState<string|null>(null),[pret,setPret]=useState(false),[occupe,setOccupe]=useState(false),[message,setMessage]=useState("");
 const verrou=useRef(false);
 useEffect(()=>{let actif=true;void(async()=>{try{const a=await supabase.auth.getUser();if(!actif)return;const u=a.data.user;if(!u){setPret(true);return;}setUser(u.id);const r=await supabase.from("tourneo_explore_sauvegardes").select("updated_at").eq("user_id",u.id).maybeSingle();if(!actif)return;if(r.error)throw r.error;setDate(r.data?.updated_at||null);setPret(true);}catch{if(actif)setMessage(tr("Sauvegarde momentanément indisponible."));}})();return()=>{actif=false;};},[]);
 async function action(mode:"sauver"|"restaurer"|"supprimer"){
 if(!user||!pret||verrou.current)return;
 if(mode==="sauver"&&date&&!confirm(tr("Remplacer la sauvegarde du compte par les favoris de cet appareil ?")))return;
 if(mode==="restaurer"&&!confirm(tr("Remplacer les favoris de cet appareil par ceux du compte ?")))return;
 if(mode==="supprimer"&&!confirm(tr("Supprimer la sauvegarde du compte sans effacer les favoris locaux ?")))return;
 verrou.current=true;setOccupe(true);setMessage("");try{
 const a=await supabase.auth.getUser();if(a.data.user?.id!==user)throw new Error("Compte");
 const table=supabase.from("tourneo_explore_sauvegardes");
 if(mode==="sauver"){const donnees={clubs:lireClubsFavoris(localStorage.getItem(CLE_CLUBS_FAVORIS)),recherches:lireRecherchesExplore(localStorage.getItem(CLE_RECHERCHES),estSport)},updated_at=new Date().toISOString();const r=await table.upsert({user_id:user,donnees,updated_at},{onConflict:"user_id"}).select("updated_at").single();if(r.error||!r.data)throw new Error("Sauvegarde");setDate(r.data.updated_at);setMessage(tr("Favoris sauvegardés dans votre compte."));}
 else if(mode==="restaurer"){const r=await table.select("donnees,updated_at").eq("user_id",user).single();if(r.error||!r.data)throw new Error("Restauration");const d=normaliser(r.data.donnees);localStorage.setItem(CLE_CLUBS_FAVORIS,JSON.stringify(d.clubs));localStorage.setItem(CLE_RECHERCHES,JSON.stringify(d.recherches));window.location.reload();}
 else{const r=await table.delete().eq("user_id",user).select("user_id").maybeSingle();if(r.error)throw r.error;setDate(null);setMessage(tr("Sauvegarde supprimée."));}
 }catch{setMessage(tr("Action non confirmée. Réessayez."));}finally{verrou.current=false;setOccupe(false);}
 }
 return <details className="v2-card" style={{margin:"12px 0"}}><summary style={{cursor:"pointer",fontWeight:750}}>{tr("Retrouver mes favoris sur un autre appareil")}</summary><p>{tr("Sauvegarde volontaire des clubs et recherches favoris dans votre compte. Le transfert est manuel et ne comprend pas les suivis locaux.")}</p>{pret&&!user?<Link href="/login?retour=%2Fdecouvrir">{tr("Se connecter")}</Link>:user&&pret?<><p>{date?tr("Une sauvegarde est disponible."):tr("Aucune sauvegarde disponible.")}</p><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button type="button" disabled={occupe} onClick={()=>void action("sauver")}>{tr("Sauvegarder cet appareil")}</button><button type="button" disabled={occupe||!date} onClick={()=>void action("restaurer")}>{tr("Restaurer sur cet appareil")}</button><button type="button" disabled={occupe||!date} onClick={()=>void action("supprimer")}>{tr("Supprimer la sauvegarde")}</button></div></>:null}{message&&<p role="status">{message}</p>}</details>;
}
