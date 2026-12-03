"use client";
import Link from "next/link";
import {useState} from "react";
import {tr,useLangue} from "@/lib/langue";
import {LIEN_ANDROID_TOURNEO} from "@/lib/marque-tourneo";
export default function DemarrageGrowth({premier}:{premier:boolean}){
 useLangue();
 const [message,setMessage]=useState("");
 const invitation="https://www.tourneo.org/?utm_source=whatsapp&utm_medium=referral&utm_campaign=organisateur";
 const texte=tr("Découvrez Tourneo pour organiser vos tournois.")+"\n"+invitation+"\nAndroid : "+LIEN_ANDROID_TOURNEO;
 if(premier)return <section className="v2-card" style={{margin:"14px 0"}} aria-labelledby="growth-demarrage"><span className="v2-eyebrow">{tr("Votre premier tournoi")}</span><h2 id="growth-demarrage">{tr("Préparez votre tournoi à votre rythme")}</h2><p>{tr("Vous pouvez commencer avec quelques équipes, vérifier les rencontres et partager votre lien quand tout est prêt.")}</p><ol style={{paddingLeft:22,lineHeight:1.6}}><li>{tr("Choisissez le sport et le format du tournoi.")}</li><li>{tr("Ajoutez vos participants, puis générez les rencontres.")}</li><li>{tr("Partagez les inscriptions ou les résultats avec le QR code.")}</li></ol><div style={{display:"flex",gap:12,flexWrap:"wrap"}}><Link href="/tournoi/nouveau" className="tourneo-explicit-action">{tr("Créer mon premier tournoi")}</Link><Link href="/guides/generateur-tournoi" className="tourneo-explicit-action tourneo-action-secondary">{tr("Calculer mes matchs")}</Link><Link href="/guides/organiser-tournoi" className="tourneo-explicit-action tourneo-action-secondary">{tr("Voir le guide pas à pas")}</Link></div></section>;
 return <details className="v2-card" style={{margin:"14px 0"}}><summary style={{cursor:"pointer",fontWeight:750}}>{tr("Inviter un autre organisateur")}</summary><p>{tr("Vous connaissez un club, un camping ou un ami qui organise des tournois ? Faites-lui découvrir Tourneo.")}</p><div style={{display:"flex",gap:12,flexWrap:"wrap"}}><Link href="/parrainage" className="tourneo-explicit-action">{tr("Créer mon lien de parrainage")}</Link><a className="tourneo-explicit-action" href={"https://wa.me/?text="+encodeURIComponent(texte)} target="_blank" rel="noopener noreferrer">{tr("Partager sur WhatsApp")}</a><button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={async()=>{try{await navigator.clipboard.writeText(texte);setMessage(tr("Lien copié."));}catch{setMessage(tr("Copie indisponible. Utilisez le lien de partage."));}}}>{tr("Copier le lien")}</button></div>{message&&<p role="status">{message}</p>}</details>;
}
