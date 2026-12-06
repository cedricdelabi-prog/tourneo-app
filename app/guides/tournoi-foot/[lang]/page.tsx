import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

const base = "https://www.tourneo.org/guides/tournoi-foot";
const languages = ["en", "de", "nl"] as const;
type Lang = typeof languages[number];
type Props = { params: Promise<{lang: string}> };
const isLang = (v: string): v is Lang => languages.includes(v as Lang);
const alternates = {fr: base, en: base+"/en", de: base+"/de", nl: base+"/nl", "x-default": base};
const copy = {
 en: {
 title:"Free football tournament planner", description:"Organise a football or soccer tournament with free match schedules, groups, knockout brackets, scores and standings using Tourneo.",
 lead:"Plan a friendly football, soccer or five-a-side competition around the available pitches, match length and number of teams. Set the rules and rest periods before publishing the fixtures.",
 sections:[
 ["8 teams: groups and knockout rounds","Two groups of four produce 12 group matches. If the top two from each group qualify, two semi-finals and a final bring the total to 15 matches. On two pitches, the group stage needs at least six time slots; allow extra time for rest, delays and the finals."],
 ["12 teams: a practical football schedule","Three groups of four produce 18 group matches. With three pitches and 15-minute slots, the theoretical minimum for group play is 90 minutes. Eight qualifiers play seven further matches. Reserve sufficient recovery time and announce how the two best third-placed teams qualify."],
 ["Publish fixtures and results","Number the pitches, check that no team plays two matches at once and publish the next fixtures. Agree scoring and tie-break rules in advance. Use federation-approved systems when required for official competitions."],
 ["Manage your tournament online","Tourneo is a free multisport tournament management app. Prepare registrations, teams, fixtures, scores and standings in one place. The printable brackets below are available without signing up."]
 ],
 templates:"Free printable tournament brackets", share:"Share Tourneo with your club", cta:"Create a football tournament", nav:"Language"
 },
 de: {
 title:"Fußballturnier kostenlos planen", description:"Erstellen Sie einen Spielplan für Ihr Fußballturnier: Gruppen, K.-o.-Runden, Ergebnisse und Tabellen mit dem kostenlosen Turnierplaner Tourneo.",
 lead:"Planen Sie ein Freizeitturnier, Hallenturnier oder Kleinfeldturnier nach Anzahl der Mannschaften, Spielfelder und Spielzeit. Legen Sie die Regeln und Erholungszeiten vorab fest.",
 sections:[
 ["8 Mannschaften: Gruppen und K.-o.-Runde","Zwei Gruppen mit je vier Mannschaften ergeben 12 Gruppenspiele. Qualifizieren sich die besten zwei Teams jeder Gruppe, kommen zwei Halbfinals und ein Finale hinzu: insgesamt 15 Spiele. Bei zwei Spielfeldern benötigt die Gruppenphase mindestens sechs Spielblöcke. Planen Sie Pausen und die Finalrunde zusätzlich ein."],
 ["12 Mannschaften: Beispiel für einen Spielplan","Drei Vierergruppen ergeben 18 Gruppenspiele. Bei drei Spielfeldern und 15 Minuten pro Spielblock beträgt die theoretische Mindestdauer der Gruppenphase 90 Minuten. Acht Qualifikanten spielen sieben weitere Spiele. Legen Sie fest, wie die beiden besten Gruppendritten ermittelt werden."],
 ["Spielplan und Ergebnisse veröffentlichen","Nummerieren Sie die Spielfelder, vermeiden Sie zeitgleiche Begegnungen derselben Mannschaft und veröffentlichen Sie die nächsten Spiele. Regeln für Punkte und Gleichstand sollten vorab feststehen. Beachten Sie die Vorgaben des zuständigen Verbandes bei offiziellen Wettbewerben."],
 ["Kostenlose Online-Verwaltung","Tourneo unterstützt die Organisation von Anmeldungen, Mannschaften, Begegnungen, Ergebnissen und Tabellen. Die Druckvorlagen stehen ohne Konto zur Verfügung."]
 ],
 templates:"Kostenlose Turnierplan-Vorlagen",share:"Tourneo im Verein teilen",cta:"Fußballturnier erstellen",nav:"Sprache"
 },
 nl: {
 title:"Gratis voetbaltoernooi organiseren",description:"Maak een wedstrijdschema voor je voetbaltoernooi: poules, knock-outschema’s, scores en standen met de gratis toernooiplanner Tourneo.",
 lead:"Organiseer een recreatief voetbaltoernooi of zaalvoetbaltoernooi op basis van het aantal teams, speelvelden en de wedstrijdduur. Bepaal vooraf de regels en rusttijden.",
 sections:[
 ["8 teams: poules en knock-out","Twee poules van vier teams leveren 12 poulewedstrijden op. Gaan de beste twee teams uit elke poule door, dan volgen twee halve finales en een finale: in totaal 15 wedstrijden. Op twee velden vraagt de poulefase minstens zes speelrondes. Houd rekening met rust en vertraging."],
 ["12 teams: voorbeeld van een wedstrijdschema","Drie poules van vier teams leveren 18 poulewedstrijden op. Met drie velden en speelblokken van 15 minuten duurt de poulefase theoretisch minimaal 90 minuten. Acht geplaatste teams spelen daarna zeven wedstrijden. Leg vooraf vast hoe de twee beste nummers drie worden bepaald."],
 ["Wedstrijdschema en uitslagen delen","Nummer de velden en voorkom dat een team tegelijk op twee velden moet spelen. Publiceer de volgende wedstrijden en spreek regels voor punten en gelijke standen af. Gebruik voor officiële wedstrijden de verplichte bondssystemen."],
 ["Beheer je toernooi online","Tourneo is een gratis multisport-app voor inschrijvingen, teams, wedstrijden, scores en standen. De afdrukbare schema’s zijn zonder account beschikbaar."]
 ],
 templates:"Gratis toernooischema’s downloaden",share:"Deel Tourneo met je vereniging",cta:"Maak een voetbaltoernooi",nav:"Taal"
 }
} satisfies Record<Lang,{title:string;description:string;lead:string;sections:string[][];templates:string;share:string;cta:string;nav:string}>;
export const dynamicParams = false;
export function generateStaticParams(){ return languages.map(lang=>({lang})); }
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {lang}=await params;if(!isLang(lang))return {};
 return {title:copy[lang].title+" | Tourneo",description:copy[lang].description,alternates:{canonical:base+"/"+lang,languages:alternates},robots:{index:process.env.VERCEL_ENV==="production",follow:process.env.VERCEL_ENV==="production"}};
}
export default async function Page({params}:Props){
 const {lang}=await params;if(!isLang(lang))notFound();const c=copy[lang];
 return <main lang={lang} className="v2-page"><div className="v2-shell" style={{maxWidth:880}}>
 <header style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}><Link href="/"><img src="/tourneo-officiel.png" alt="Tourneo" width={80} height={80}/></Link>
 <nav aria-label={c.nav} style={{display:"flex",gap:12,flexWrap:"wrap"}}>{([["fr","Français"],["en","English"],["de","Deutsch"],["nl","Nederlands"]] as const).map(([l,label])=><Link key={l} href={"/guides/tournoi-foot"+(l==="fr"?"":"/"+l)} hrefLang={l} lang={l} aria-current={lang===l?"page":undefined}>{label}</Link>)}</nav></header>
 <article><section className="v2-card"><h1>{c.title}</h1><p>{c.lead}</p></section>{c.sections.map(([title,body])=><section className="v2-card" key={title}><h2>{title}</h2><p>{body}</p></section>)}
 <section className="v2-card" style={{display:"flex",flexDirection:"column",gap:12}}><Link href={"/ressources-tournoi/"+lang} hrefLang={lang}>{c.templates}</Link><Link href={"/communication/"+lang} hrefLang={lang}>{c.share}</Link><Link className="tourneo-explicit-action" href="/login?mode=inscription">{c.cta}</Link></section></article>
 </div></main>;
}
