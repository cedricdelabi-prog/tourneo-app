import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {estLangueRessource,languesRessources,ressources} from "@/lib/ressources-tournoi";
import ModeleTournoi from "./modele";
type Props={params:Promise<{lang:string}>};
const base="https://www.tourneo.org/ressources-tournoi/";
export const dynamicParams=false;
export function generateStaticParams(){return languesRessources.map(lang=>({lang}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {lang}=await params;if(!estLangueRessource(lang))return {};const l=ressources[lang];return {title:l.titre+" | Tourneo",description:l.description,alternates:{canonical:base+lang,languages:Object.fromEntries([...languesRessources.map(x=>[x,base+x]),["x-default",base+"fr"]])},openGraph:{title:l.titre,description:l.description,url:base+lang,images:[{url:"https://www.tourneo.org/accueil/01-basket-pilotage-hd.webp",alt:"Tourneo"}]},robots:{index:process.env.VERCEL_ENV==="production",follow:process.env.VERCEL_ENV==="production"}};}
const labels={fr:"Français",en:"English",nl:"Nederlands",de:"Deutsch"};
export default async function Page({params}:Props){const {lang}=await params;if(!estLangueRessource(lang))notFound();const l=ressources[lang];return <main lang={lang} className="v2-page"><div className="v2-shell" style={{maxWidth:880}}><header className="ressource-controles" style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}><Link href="/" aria-label="Tourneo"><img src="/tourneo-officiel.png" alt="Tourneo" width={80} height={80} style={{borderRadius:16}}/></Link><nav aria-label="Language" style={{display:"flex",gap:12,flexWrap:"wrap"}}>{languesRessources.map(x=><Link key={x} href={"/ressources-tournoi/"+x} hrefLang={x} aria-current={lang===x?"page":undefined}>{labels[x]}</Link>)}</nav></header><section className="v2-card ressource-controles"><span className="v2-eyebrow">Tourneo · {l.intro}</span><h1>{l.titre}</h1><p>{l.description}</p></section><ModeleTournoi langue={lang}/></div></main>;}
