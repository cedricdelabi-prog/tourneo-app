"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import TourneoBrand from "@/components/TourneoBrand";
import {supabase} from "@/lib/supabase";
import {tr,useLangue} from "@/lib/langue";
import {champsClub,type ClubGrowth} from "@/lib/club-growth";
import {libelleSport} from "@/lib/libelles-sports";
export default function ClubsGrowth(){
 useLangue();const [clubs,setClubs]=useState<ClubGrowth[]>([]),[charge,setCharge]=useState(true),[erreur,setErreur]=useState(false),[page,setPage]=useState(0),[suite,setSuite]=useState(false),[revision,setRevision]=useState(0);
 useEffect(()=>{let actif=true;setCharge(true);setErreur(false);setClubs([]);void(async()=>{try{const r=await supabase.from("tourneo_clubs_growth").select(champsClub).eq("publie",true).eq("suspendu",false).order("nom").order("id").range(page*24,page*24+24);if(!actif)return;if(r.error||!Array.isArray(r.data))throw new Error("clubs");setClubs((r.data as ClubGrowth[]).slice(0,24));setSuite(r.data.length>24);}catch{if(actif)setErreur(true);}finally{if(actif)setCharge(false);}})();return()=>{actif=false;};},[page,revision]);
 return <main className="v2-page"><div className="v2-shell"><Link href="/"><TourneoBrand compact/></Link><p><Link href="/decouvrir">{tr("Découvrir les tournois")}</Link> · <Link href="/ambassadeurs">{tr("Programme ambassadeurs")}</Link></p><section className="v2-card"><h1>{tr("Clubs et associations sur Tourneo")}</h1><p>{tr("Découvrez les structures qui ont choisi de publier leur fiche. Les fiches sont déclaratives, non vérifiées et ne signifient pas un partenariat officiel.")}</p><Link className="tourneo-explicit-action" href="/profil?onglet=club">{tr("Présenter mon club")}</Link></section><section className="v2-card" aria-busy={charge}>{charge&&<p role="status">{tr("Chargement…")}</p>}{erreur&&<><p role="alert">{tr("Annuaire momentanément indisponible.")}</p><button type="button" onClick={()=>setRevision(v=>v+1)}>{tr("Réessayer")}</button></>}{!charge&&!erreur&&!clubs.length&&<p>{tr("Aucune fiche publiée pour le moment.")}</p>}{clubs.map(c=><article className="v2-entry" key={c.id}><h2><Link href={"/clubs/"+encodeURIComponent(c.id)}>{c.nom}</Link></h2><p>{[c.ville,c.sport?tr(libelleSport(c.sport)):""].filter(Boolean).join(" · ")}</p></article>)}<div style={{display:"flex",gap:12}}><button type="button" disabled={charge||page===0} onClick={()=>setPage(v=>v-1)}>{tr("Précédent")}</button><button type="button" disabled={charge||erreur||!suite} onClick={()=>setPage(v=>v+1)}>{tr("Suivant")}</button></div></section></div></main>;
}
