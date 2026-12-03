import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {languesRessources,estLangueRessource} from "@/lib/ressources-tournoi";
import {communication} from "@/lib/communication-tourneo";
import Kit from "./kit";
type Props={params:Promise<{lang:string}>};
const base="https://www.tourneo.org/communication/";
export const dynamicParams=false;
export function generateStaticParams(){return languesRessources.map(lang=>({lang}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {lang}=await params;if(!estLangueRessource(lang))return {};const l=communication[lang];return {title:l.titre+" | Tourneo",description:l.description,alternates:{canonical:base+lang,languages:Object.fromEntries([...languesRessources.map(v=>[v,base+v]),["x-default",base+"fr"]])},robots:{index:process.env.VERCEL_ENV==="production",follow:process.env.VERCEL_ENV==="production"}};}
const labels={fr:"Français",en:"English",nl:"Nederlands",de:"Deutsch"};
export default async function Page({params}:Props){const {lang}=await params;if(!estLangueRessource(lang))notFound();const l=communication[lang];return <main lang={lang} className="v2-page"><div className="v2-shell" style={{maxWidth:960}}><header style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><Link href="/"><img src="/tourneo-officiel.png" alt="Tourneo" width={80} height={80} style={{borderRadius:16}}/></Link><nav aria-label="Language" style={{display:"flex",gap:12,flexWrap:"wrap"}}>{languesRessources.map(v=><Link key={v} href={"/communication/"+v} hrefLang={v} aria-current={v===lang?"page":undefined}>{labels[v]}</Link>)}</nav></header><section className="v2-card"><h1>{l.titre}</h1><p>{l.description}</p></section><Kit lang={lang}/></div></main>;}
