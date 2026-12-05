import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import TourneoBrand from "@/components/TourneoBrand";
import {LIEN_ANDROID_TOURNEO} from "@/lib/marque-tourneo";
import {guidesCroissance,lienGuideCroissance} from "@/lib/guides-croissance";
type Props={params:Promise<{usage:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return guidesCroissance.map(g=>({usage:g.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {usage}=await params;const g=guidesCroissance.find(x=>x.slug===usage);if(!g)return {};
 const url="https://www.tourneo.org"+lienGuideCroissance(g.slug);
 return {title:g.titre+" | Tourneo",description:g.description,alternates:{canonical:url},openGraph:{title:g.titre,description:g.description,url,siteName:"Tourneo",images:[{url:"https://www.tourneo.org/tourneo-officiel.png",alt:"Tourneo"}]},robots:{index:process.env.VERCEL_ENV==="production",follow:process.env.VERCEL_ENV==="production"}};
}
export default async function Page({params}:Props){
 const {usage}=await params;const g=guidesCroissance.find(x=>x.slug===usage);if(!g)notFound();
 const inscription="/login?mode=inscription&retour=%2Ftournoi%2Fnouveau&utm_source=tourneo&utm_medium=seo&utm_campaign="+encodeURIComponent(g.slug);
 return <main className="v2-page"><div className="v2-shell" style={{maxWidth:880}}><header style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><Link href="/" aria-label="Accueil Tourneo"><TourneoBrand compact/></Link><Link href="/guides">Tous les guides</Link></header><article><section className="v2-card"><span className="v2-eyebrow">Guide pratique · Tourneo</span><h1>{g.icone} {g.titre}</h1><p>{g.description}</p></section>{g.conseils.map((conseil,i)=><section className="v2-card" key={i}><h2>{["Préparer le tournoi","Choisir une organisation","Anticiper le jour J"][i]}</h2><p>{conseil}</p></section>)}<section className="v2-card"><h2>Préparez vos matchs gratuitement</h2><p>Estimez vos besoins en terrains et en temps avant de créer votre tournoi.</p><div style={{display:"flex",gap:12,flexWrap:"wrap"}}><Link className="tourneo-explicit-action" href="/guides/generateur-tournoi">Calculer mes matchs</Link><Link className="tourneo-explicit-action" href={inscription}>Créer mon tournoi gratuitement</Link></div></section><section className="v2-card"><h2>À lire aussi</h2><ul><li><Link href="/guides/organiser-tournoi">Organiser un tournoi de A à Z</Link></li><li><Link href="/guides/duree-tournoi">Estimer la durée</Link></li><li><Link href="/formats-tournoi">Comparer les formats</Link></li>{g.slug!=="logiciel-tournoi-gratuit"&&<li><Link href="/guides/organiser/logiciel-tournoi-gratuit">Logiciel gratuit de gestion de tournoi</Link></li>}<li><Link href="/ressources-tournoi/fr">Modèles de tableaux de tournoi gratuits</Link></li></ul></section></article><footer style={{display:"flex",gap:16,flexWrap:"wrap",padding:"16px 0"}}><Link href="/">Tourneo.org</Link><a href={LIEN_ANDROID_TOURNEO} rel="noopener noreferrer" target="_blank">Disponible sur Android</a><Link href="/confidentialite">Confidentialité</Link></footer></div></main>;
}
