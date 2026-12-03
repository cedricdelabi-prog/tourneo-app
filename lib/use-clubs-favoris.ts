"use client";
import {useEffect,useState} from "react";
import {CLE_CLUBS_FAVORIS,lireClubsFavoris,basculerClubFavori,MAX_CLUBS_FAVORIS} from "@/lib/clubs-favoris";
export function useClubsFavoris(){
 const [ids,setIds]=useState<string[]>([]),[pret,setPret]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{function lire(){try{setIds(lireClubsFavoris(localStorage.getItem(CLE_CLUBS_FAVORIS)));}catch{}setPret(true);}lire();function externe(e:StorageEvent){if(e.key===CLE_CLUBS_FAVORIS||e.key===null)lire();}window.addEventListener("storage",externe);return()=>window.removeEventListener("storage",externe);},[]);
 function basculer(id:string){try{const avant=lireClubsFavoris(localStorage.getItem(CLE_CLUBS_FAVORIS)),apres=basculerClubFavori(avant,id);if(avant===apres&&avant.length>=MAX_CLUBS_FAVORIS){setMessage("Limite de 50 clubs favoris atteinte.");return;}localStorage.setItem(CLE_CLUBS_FAVORIS,JSON.stringify(apres));setIds(apres);setMessage("");}catch{setMessage("Impossible d’enregistrer sur cet appareil.");}}
 return {ids,pret,message,basculer};
}
