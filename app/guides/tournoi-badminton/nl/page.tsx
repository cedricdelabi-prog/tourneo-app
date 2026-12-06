import type { Metadata } from "next";
import Link from "next/link";
const base="https://www.tourneo.org/guides/tournoi-badminton";
export const metadata:Metadata={
 title:"Gratis badmintontoernooi organiseren | Tourneo",
 description:"Maak een badmintonschema voor 8, 12 of 16 spelers: poules, wedstrijdschema, banen, knock-out en standen met de gratis toernooiplanner Tourneo.",
 alternates:{canonical:base+"/nl",languages:{fr:base,en:base+"/en",de:base+"/de",nl:base+"/nl","x-default":base}},
 robots:{index:process.env.VERCEL_ENV==="production",follow:process.env.VERCEL_ENV==="production"}
};
export default function Page(){return <main lang="nl" style={{maxWidth:840,margin:"auto",padding:"48px 20px",color:"white",lineHeight:1.7}}>
 <nav aria-label="Taal"><Link href="/guides/tournoi-badminton" lang="fr">Français</Link> · <Link href="/guides/tournoi-badminton/en" lang="en">English</Link> · <Link href="/guides/tournoi-badminton/de" lang="de">Deutsch</Link> · <Link href="/guides/tournoi-badminton/nl" lang="nl" aria-current="page">Nederlands</Link></nav>
 <h1>Gratis badmintontoernooi organiseren</h1>
 <p>Organiseer een recreatief badmintontoernooi voor je vereniging, school of vrienden. Bepaal vooraf of je enkelspel of dubbelspel speelt, hoeveel banen beschikbaar zijn en welke spelregels gelden.</p>
 <h2>Wedstrijdschema voor 8, 12 of 16 spelers</h2>
 <ul><li>8 spelers: twee poules van vier leveren 12 poulewedstrijden op. Met vier geplaatste spelers volgen drie knock-outwedstrijden.</li><li>12 spelers: drie poules van vier leveren 18 wedstrijden op. Met acht geplaatste spelers volgen zeven knock-outwedstrijden.</li><li>16 spelers: vier poules van vier leveren 24 wedstrijden op. Met acht geplaatste spelers zijn er in totaal 31 wedstrijden.</li></ul>
 <h2>Poules en speelrondes indelen</h2><p>Een poule van vier kun je in drie rondes indelen: A–B en C–D, A–C en B–D, A–D en B–C. Voorkom dat een speler tegelijk op twee banen moet spelen. Spreek vooraf af hoe spelers zich plaatsen voor de volgende ronde.</p>
 <h2>Hoeveel tijd heb je nodig?</h2><p>Met vier banen en speelblokken van 20 minuten duurt de poulefase voor 16 spelers theoretisch minstens twee uur. Reserveer daarna drie extra speelblokken voor de kwartfinales, halve finales en finale, plus pauzes en ruimte voor vertraging.</p>
 <h2>Scores en standen bijhouden</h2><p>Met Tourneo beheer je deelnemers, wedstrijden, scores en standen online. Gebruik bij officiële wedstrijden de regels en verplichte systemen van de bond. De gratis afdrukbare knock-outschema’s zijn zonder account beschikbaar.</p>
 <p><Link href="/ressources-tournoi/nl" hrefLang="nl">Gratis toernooischema’s downloaden</Link> · <Link href="/communication/nl" hrefLang="nl">Deel Tourneo met je vereniging</Link></p>
 <p><Link href="/login?mode=inscription">Maak gratis een badmintontoernooi</Link></p>
 </main>;}
