"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {supabase} from "@/lib/supabase";
import TourneoBrand from "@/components/TourneoBrand";
import WidgetTourneo from "@/components/WidgetTourneo";
import TournoisClubGrowth from "@/components/TournoisClubGrowth";
import {tr,useLangue} from "@/lib/langue";
import {champsClub,type ClubGrowth} from "@/lib/club-growth";
import {libelleSport} from "@/lib/libelles-sports";
import {useClubsFavoris} from "@/lib/use-clubs-favoris";
import {LIEN_ANDROID_TOURNEO} from "@/lib/marque-tourneo";
export default function FicheClub(){
 useLangue();const favoris=useClubsFavoris();const {id}=useParams<{id:string}>();const [club,setClub]=useState<ClubGrowth|null>(null),[charge,setCharge]=useState(true),[erreur,setErreur]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{let actif=true;setClub(null);setCharge(true);setErreur(false);setMessage("");void(async()=>{try{if(!/^[a-f0-9-]{36}$/i.test(id))return;const r=await supabase.from("tourneo_clubs_growth").select(champsClub).eq("id",id).eq("publie",true).eq("suspendu",false).maybeSingle();if(!actif)return;if(r.error)throw r.error;setClub(r.data as ClubGrowth|null);}catch{if(actif)setErreur(true);}finally{if(actif)setCharge(false);}})();return()=>{actif=false;};},[id]);
 async function partager(){try{const url=new URL("/clubs/"+encodeURIComponent(id),window.location.origin).href;if(navigator.share)await navigator.share({title:club?.nom+" · Tourneo",url});else{await navigator.clipboard.writeText(url);setMessage(tr("Lien copié."));}}catch(e){if(!(e instanceof Error&&e.name==="AbortError"))setMessage(tr("Partage indisponible sur cet appareil."));}}
 return <main className="v2-page"><div className="v2-shell"><Link href="/"><TourneoBrand compact/></Link><p><Link href="/clubs">{tr("Tous les clubs")}</Link></p><section className="v2-card">{charge?<p role="status">{tr("Chargement…")}</p>:erreur?<p role="alert">{tr("Fiche momentanément indisponible.")}</p>:!club||club.id!==id?<p>{tr("Cette fiche n’est pas publiée.")}</p>:<><span className="v2-eyebrow">{tr("Fiche club déclarative")}</span><h1>{club.nom}</h1><p>{[club.ville,club.sport?tr(libelleSport(club.sport)):""].filter(Boolean).join(" · ")}</p><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{club.description}</p><button type="button" className="tourneo-explicit-action" onClick={()=>void partager()}>{tr("Partager cette fiche")}</button>{message&&<p role="status">{message}</p>}<button type="button" className="tourneo-explicit-action tourneo-action-secondary" disabled={!favoris.pret} aria-pressed={favoris.ids.includes(id.toLowerCase())} onClick={()=>favoris.basculer(id)}>{tr(favoris.ids.includes(id.toLowerCase())?"Retirer des favoris":"Ajouter aux favoris")}</button>{favoris.message&&<p role="status">{tr(favoris.message)}</p>}<p><Link href={"/decouvrir?lieu="+encodeURIComponent(club.ville)+"&sport="+encodeURIComponent(club.sport)}>{tr("Voir les tournois dans cette ville et discipline")}</Link></p><p>{tr("Ces tournois ne sont pas nécessairement organisés par ce club.")}</p><Link href={"/contact?club="+encodeURIComponent(id)}>{tr("Signaler cette fiche")}</Link></>}</section>{!charge&&!erreur&&club?.id===id&&<TournoisClubGrowth id={id}/>}{!charge&&!erreur&&club?.id===id&&<WidgetTourneo type="club" id={id}/>}<footer><Link href="/">Tourneo.org</Link> · <a href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer">{tr("Disponible sur Android")}</a></footer></div></main>;
}
