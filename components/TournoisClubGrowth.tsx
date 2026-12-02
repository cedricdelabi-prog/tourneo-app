"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {supabase} from "@/lib/supabase";
import {tr,useLangue,localeFormat} from "@/lib/langue";
import {libelleSport} from "@/lib/libelles-sports";
type T={id:string;nom:string;sport:string;ville:string;date_tournoi:string};
export default function TournoisClubGrowth({id}:{id:string}){
 useLangue();const [etat,setEtat]=useState<{id:string;liste:T[];charge:boolean;erreur:boolean}>({id,liste:[],charge:true,erreur:false});
 useEffect(()=>{let actif=true;setEtat({id,liste:[],charge:true,erreur:false});void(async()=>{try{const r=await supabase.rpc("tourneo_tournois_club_growth",{p_id:id});if(r.error||!Array.isArray(r.data))throw new Error("Club");if(actif)setEtat({id,liste:r.data,charge:false,erreur:false});}catch{if(actif)setEtat({id,liste:[],charge:false,erreur:true});}})();return()=>{actif=false;};},[id]);
 return <section className="v2-card"><h2>{tr("Prochains tournois de ce club")}</h2>{etat.id!==id||etat.charge?<p role="status">{tr("Chargement…")}</p>:etat.erreur?<p role="alert">{tr("Tournois du club momentanément indisponibles.")}</p>:!etat.liste.length?<p>{tr("Aucun tournoi publié par ce club pour le moment.")}</p>:etat.liste.map(t=><article className="v2-entry" key={t.id}><h3>{t.nom}</h3><p>{tr(libelleSport(t.sport))} · {t.ville} · {new Date(t.date_tournoi+"T12:00:00").toLocaleDateString(localeFormat())}</p><Link className="tourneo-explicit-action" href={"/inscriptions/"+encodeURIComponent(t.id)}>{tr("Voir les inscriptions")}</Link></article>)}</section>;
}
