export const languesRessources=["fr","en","nl","de"] as const;
export type LangueRessource=typeof languesRessources[number];
export const ressources={
fr:{titre:"Modèles de tableaux de tournoi gratuits",description:"Préparez un tournoi à élimination directe de 8, 16 ou 32 équipes. Téléchargez une feuille CSV compatible avec Excel ou imprimez votre tableau, sans créer de compte.",equipe:"Équipe",vainqueur:"Vainqueur M",tour:"Tour",match:"Match",a:"Équipe A",b:"Équipe B",score:"Score",finale:"Finale",nombre:"Nombre d’équipes",csv:"Télécharger le CSV",imprimer:"Imprimer / enregistrer en PDF",cta:"Créer mon tournoi en ligne",guide:"Modèle à compléter. Le tableau est vide de scores ; reportez le vainqueur de chaque rencontre au tour suivant. Il n’inclut pas de match pour la troisième place.",intro:"Une feuille gratuite, à utiliser en autonomie pour votre prochain tournoi.",suite:"Vous préférez gérer vos inscriptions, scores et classements en direct ? Découvrez Tourneo, sur le web et Android."},
en:{titre:"Free tournament bracket templates",description:"Plan a single-elimination tournament for 8, 16 or 32 teams. Download an Excel-compatible CSV match sheet or print it without creating an account.",equipe:"Team",vainqueur:"Winner M",tour:"Round",match:"Match",a:"Team A",b:"Team B",score:"Score",finale:"Final",nombre:"Number of teams",csv:"Download CSV",imprimer:"Print / save as PDF",cta:"Create my online tournament",guide:"Blank match sheet. Enter scores and move each winner to the next round. No third-place match is included.",intro:"A free self-service sheet for your next tournament.",suite:"Want to manage registrations, live scores and standings online? Discover Tourneo on the web and Android."},
nl:{titre:"Gratis toernooischema’s",description:"Plan een knock-outtoernooi voor 8, 16 of 32 teams. Download een CSV-bestand voor Excel of druk het schema af zonder account.",equipe:"Team",vainqueur:"Winnaar M",tour:"Ronde",match:"Wedstrijd",a:"Team A",b:"Team B",score:"Score",finale:"Finale",nombre:"Aantal teams",csv:"CSV downloaden",imprimer:"Afdrukken / opslaan als PDF",cta:"Mijn online toernooi maken",guide:"Leeg wedstrijdschema. Vul de scores in en plaats elke winnaar in de volgende ronde. Geen wedstrijd om de derde plaats.",intro:"Een gratis schema om zelf je volgende toernooi te organiseren.",suite:"Inschrijvingen, live scores en standen online beheren? Ontdek Tourneo op het web en Android."},
de:{titre:"Kostenlose Turnierplan-Vorlagen",description:"Planen Sie ein K.-o.-Turnier für 8, 16 oder 32 Teams. Laden Sie eine Excel-kompatible CSV-Datei herunter oder drucken Sie den Spielplan ohne Konto aus.",equipe:"Team",vainqueur:"Sieger M",tour:"Runde",match:"Spiel",a:"Team A",b:"Team B",score:"Ergebnis",finale:"Finale",nombre:"Anzahl der Teams",csv:"CSV herunterladen",imprimer:"Drucken / als PDF speichern",cta:"Mein Online-Turnier erstellen",guide:"Leerer Spielplan. Tragen Sie Ergebnisse ein und übertragen Sie die Sieger in die nächste Runde. Kein Spiel um Platz drei enthalten.",intro:"Eine kostenlose Vorlage für Ihr nächstes Turnier.",suite:"Anmeldungen, Live-Ergebnisse und Tabellen online verwalten? Entdecken Sie Tourneo im Web und auf Android."}
} satisfies Record<LangueRessource,Record<string,string>>;
export const estLangueRessource=(v:string):v is LangueRessource=>languesRessources.includes(v as LangueRessource);
export function feuilleElimination(n:number,langue:LangueRessource){
 if(![8,16,32].includes(n))throw new Error("Format");
 const l=ressources[langue],rows:{id:number;tour:string;a:string;b:string}[]=[];
 let places=Array.from({length:n},(_,i)=>l.equipe+" "+(i+1)),tour=1,id=0;
 while(places.length>1){const suite:string[]=[];for(let i=0;i<places.length;i+=2){id++;rows.push({id,tour:places.length===2?l.finale:l.tour+" "+tour,a:places[i],b:places[i+1]});suite.push(l.vainqueur+id);}places=suite;tour++;}
 return rows;
}
export function csvElimination(n:number,langue:LangueRessource){
 const l=ressources[langue];
 // Fixed, translated labels only. No user-supplied cells.
 const cellule=(v:string|number)=>'"'+String(v).replace(/"/g,'""')+'"';
 return "\uFEFF"+[[l.match,l.tour,l.a,l.b,l.score],...feuilleElimination(n,langue).map(v=>[v.id,v.tour,v.a,v.b,""])].map(ligne=>ligne.map(cellule).join(";")).join("\r\n")+"\r\n\r\nTourneo;https://www.tourneo.org\r\n";
}
