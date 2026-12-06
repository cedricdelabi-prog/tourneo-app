const assert=require("node:assert/strict"),fs=require("node:fs"),ts=require("typescript");
function load(path){const m={exports:{}};new Function("module","exports","require",ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText)(m,m.exports,(id)=>{if(id==="@/lib/ressources-tournoi")return load("lib/ressources-tournoi.ts");if(id==="@/lib/marque-tourneo")return load("lib/marque-tourneo.ts");if(id==="@/lib/url-publique")return load("lib/url-publique.ts");throw new Error("Import non prévu : "+id);});return m.exports;}
const {sourcesDecouverte,sourceDecouverte}=load("lib/source-decouverte.ts");
assert.equal(new Set(sourcesDecouverte.map(([s])=>s)).size,sourcesDecouverte.length);
for(const [s] of sourcesDecouverte)assert.equal(sourceDecouverte(s),s);
for(const x of ["",null,undefined,"https://evil.invalid","admin",{}])assert.equal(sourceDecouverte(x),undefined);
const {guidesCroissance,lienGuideCroissance}=load("lib/guides-croissance.ts");
const slugsGuides = new Set(guidesCroissance.map(g=>g.slug));
assert.ok(guidesCroissance.length >= 26, "Les guides existants doivent rester disponibles");
assert.equal(slugsGuides.size, guidesCroissance.length, "Chaque guide doit avoir un slug unique");
for(const slug of ["basket","padel","volley","handball","tennis","camping","ecole","entreprise","association","amis","16-equipes","8-equipes","32-equipes","rugby","echecs","centre-loisirs","affiche","classement-tournoi-ecran-tv","planning","poules","elimination-directe","logiciel-tournoi-gratuit","4-equipes","6-equipes","10-equipes","12-equipes"]) assert.ok(slugsGuides.has(slug), "Guide manquant : "+slug);
for(const g of guidesCroissance){assert.match(g.slug,/^[a-z0-9-]+$/);assert.ok(g.conseils.length>=3, "Au moins trois conseils par guide");assert.ok(g.conseils.every(x=>x.length>40));assert.equal(lienGuideCroissance(g.slug),"/guides/organiser/"+g.slug);}
assert.ok(fs.readFileSync("app/sitemap.ts","utf8").includes("guidesCroissance.map"));
assert.ok(fs.readFileSync("app/login/page.tsx","utf8").includes("tourneo_source_decouverte:sourceDecouverte(decouverte)"));
console.log("Growth : sources bornées, guides uniques et complets et intégration du sitemap OK");

const dashboard=fs.readFileSync("app/dashboard/page.tsx","utf8");assert.match(dashboard,/listeConnue&&!actualisation&&!erreurChargement&&<DemarrageGrowth/);
const admin=fs.readFileSync("app/administration/page.tsx","utf8");assert.ok(admin.includes("role&&tab==='growth'&&<AdministrationGrowth/>"));
const sql=fs.readFileSync("docs/sql/production_v2_growth_admin.sql","utf8");assert.match(sql,/auth\.uid\(\) is null or tourneo_private\.role_admin\(\) is null/);assert.match(sql,/security invoker set search_path = ''/i);assert.match(sql,/revoke all on function public\.tourneo_admin_growth\(integer\) from public,anon,authenticated,service_role/);
const annuaire=fs.readFileSync("app/decouvrir/page.tsx","utf8");assert.ok(annuaire.includes("Partager cette recherche"));assert.ok(annuaire.includes("new URLSearchParams(window.location.search)"));
console.log("Growth : intégrations tableau de bord, annuaire et garde SQL présentes (contrôles statiques)");

const clubs=fs.readFileSync("docs/sql/production_v2_growth_clubs.sql","utf8");assert.match(clubs,/enable row level security/i);assert.match(clubs,/grant select\(id,nom,ville,sport,description,publie\)/i);assert.match(clubs,/owner_id=\(select auth.uid\(\)\)/);const profil=fs.readFileSync("app/joueur/[code]/page.tsx","utf8");assert.ok(profil.includes("proprietaire===profil.id&&resultats.length>0&&<CarteViraleTourneo"));const partage=fs.readFileSync("app/partage/[id]/page.tsx","utf8");assert.ok(partage.includes("!ecranGeant&&!erreur&&tournoiTermine&&<CarteViraleTourneo"));console.log("Growth : annuaire à publication volontaire et exports conditionnés aux profils/résultats (contrôles statiques)");

const moderation=fs.readFileSync("docs/sql/production_v2_growth_clubs_moderation.sql","utf8");assert.match(moderation,/role_admin\(\) is distinct from 'superadmin'/);assert.match(moderation,/tourneo_private\.journal_admin/);assert.match(moderation,/publie and not suspendu/);for(const path of ["app/clubs/page.tsx","app/clubs/[id]/page.tsx"])assert.ok(fs.readFileSync(path,"utf8").includes('.eq("suspendu",false)'));
const {retourPronostics}=load("lib/pronostics.ts");for(const path of ["/tournoi/nouveau","/profil?onglet=club","/decouvrir"])assert.equal(retourPronostics("?retour="+encodeURIComponent(path)),path);for(const path of ["//evil.invalid","/tournoi/nouveau?next=evil","/profil?onglet=club&next=evil","/decouvrir?next=evil"])assert.equal(retourPronostics("?retour="+encodeURIComponent(path)),"/dashboard");
console.log("Growth : modération journalisée et retours de connexion bornés (contrôles statiques)");

const {calculerTournoi}=load("lib/calculateur-growth.ts");
const p={equipes:16,format:"poules",poules:4,terrains:2,minutes:12,rotation:3};
assert.deepEqual(calculerTournoi(p),{equipes:16,poules:4,terrains:2,matchs:24,creneaux:12,minutes:177});
assert.equal(calculerTournoi({...p,equipes:8,format:"elimination",terrains:32}).creneaux,3);
assert.equal(calculerTournoi({...p,equipes:10,format:"elimination",terrains:32}).creneaux,4);
assert.equal(calculerTournoi({...p,equipes:5,format:"championnat",terrains:32}).creneaux,5);
assert.equal(calculerTournoi({...p,equipes:2,poules:64,rotation:0}).minutes,12);
const ex=load("lib/explore-recherches.ts"),sport=s=>s==="basket";
assert.deepEqual(ex.lireRecherchesExplore(JSON.stringify([{lieu:" Lille ",sport:"basket"},{lieu:"lille",sport:"basket"},{lieu:"",sport:"invalid"},null]),sport),[{lieu:"Lille",sport:"basket"}]);
assert.equal(ex.lireRecherchesExplore("{invalide",sport).length,0);
assert.equal(ex.lireRecherchesExplore(JSON.stringify(Array.from({length:15},(_,i)=>({lieu:String(i),sport:""}))),sport).length,10);
assert.equal(ex.lienRechercheExplore({lieu:"",sport:""}),"/decouvrir?lieu=&sport=");
const traductions=load("lib/traductions-growth.ts").traductionsGrowth;assert.equal(Object.keys(traductions).length,197);for(const [fr,v] of Object.entries(traductions)){assert.ok(v.en&&v.nl&&v.de);for(const l of ["en","nl","de"])assert.deepEqual([...fr.matchAll(/\{\d+\}/g)].map(m=>m[0]),[...v[l].matchAll(/\{\d+\}/g)].map(m=>m[0]));}
console.log("Growth : calculateur, recherches favorites, traductions");

const {construireCalendrierTournoi}=load("lib/explore-calendrier.ts");
const evt={id:"12345678-1234-1234-1234-123456789abc",nom:"Coupe, été; 2027\nBEGIN:VEVENT",sport:"basket",ville:"Lille",code_postal:"59000",date_tournoi:"2027-12-31"};
const ics=construireCalendrierTournoi(evt,new Date("2026-12-02T12:30:00Z"));assert.ok(ics.includes("DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101"));assert.equal(ics.split("\r\n").filter(l=>l==="BEGIN:VEVENT").length,1);assert.ok(ics.includes("DTSTAMP:20261202T123000Z"));assert.equal(construireCalendrierTournoi({...evt,date_tournoi:"2027-02-29"}),null);
console.log("Explore : dates, passage d’année et échappement calendrier");

const fav=load("lib/clubs-favoris.ts"),clubId="abcdef12-1234-1234-1234-123456789abc";
assert.deepEqual(fav.lireClubsFavoris(JSON.stringify([clubId,clubId.toUpperCase(),"bad",null])),[clubId]);assert.deepEqual(fav.lireClubsFavoris("{invalide"),[]);assert.deepEqual(fav.basculerClubFavori([],clubId),[clubId]);assert.deepEqual(fav.basculerClubFavori([clubId],clubId),[]);assert.deepEqual(fav.basculerClubFavori([],"bad"),[]);
const ids=Array.from({length:60},(_,i)=>"abcdef12-1234-1234-1234-"+i.toString(16).padStart(12,"0"));assert.equal(fav.lireClubsFavoris(JSON.stringify(ids)).length,50);assert.equal(fav.basculerClubFavori(ids.slice(0,50),ids[50]).length,50);
const bilan=load("lib/bilan-annuel-growth.ts");const lignes=[{id:"1",sport:"basket",placement:1,points:3,created_at:"2026-01-01T00:00:00Z"},{id:"2",sport:"padel",placement:2,points:2,created_at:"2026-05-01T00:00:00Z"},{id:"3",sport:"tennis",placement:3,points:1,created_at:"2026-12-31T23:59:59Z"},{id:"4",sport:"basket",placement:1,points:10,created_at:"2025-01-01T00:00:00Z"},{id:"5",sport:"tennis",placement:1,points:10,created_at:"invalid"}];assert.deepEqual(bilan.anneesBilan(lignes),[2026,2025]);assert.deepEqual(bilan.bilanAnnuel(lignes,2026),{resultats:3,victoires:1,podiums:3,points:6,sports:3,recompenses:["premier","vainqueur","podiums","multisport"]});assert.equal(bilan.bilanAnnuel(lignes,2024).recompenses.length,0);
const widget=load("lib/widget-growth.ts");const origine=load("lib/url-publique.ts").ORIGINE_PUBLIQUE_V2;assert.equal(widget.lienWidgetTourneo("resultats",clubId),origine+"/partage/"+clubId);assert.equal(widget.lienWidgetTourneo("inscriptions",clubId),origine+"/inscriptions/"+clubId);assert.ok(ics.replace(/\r\n[ \t]/g,"").includes("URL:"+origine+"/inscriptions/"+evt.id));assert.equal(widget.lienWidgetTourneo("club","https://evil.invalid"),null);const html=widget.construireWidgetTourneo("club",clubId,'<script>alert("x")</script>');assert.ok(html.includes("&lt;script&gt;"));assert.ok(!html.includes("<script>"));assert.ok(html.includes('rel="noopener noreferrer"'));assert.ok(html.includes("/tourneo-officiel.png"));
console.log("Growth : favoris, bilan annuel, récompenses et intégration HTML");

const veille=load("lib/explore-veille.ts");const liste=veille.lireVeilles(JSON.stringify([{lieu:" Lille ",sport:"basket",vus:[clubId,clubId.toUpperCase(),"bad"]},{lieu:"lille",sport:"basket",vus:[]},{lieu:"",sport:"bad",vus:[]}]),s=>s==="basket");assert.deepEqual(liste,[{lieu:"Lille",sport:"basket",vus:[clubId]}]);assert.deepEqual(veille.nouveauxTournois(liste[0],[{id:clubId},{id:ids[1]},{id:ids[1].toUpperCase()},{id:"bad"}]),[{id:ids[1]}]);assert.equal(veille.lireVeilles(JSON.stringify(Array.from({length:8},(_,i)=>({lieu:"ville "+i,sport:"basket",vus:[]}))),s=>s==="basket").length,5);assert.deepEqual(veille.lireVeilles("invalid",()=>true),[]);console.log("Explore : suivis volontaires et déduplication des nouveautés");

assert.ok(fs.readFileSync("app/decouvrir/page.tsx","utf8").includes("<VeilleExplore"));assert.ok(fs.readFileSync("components/VeilleExplore.tsx","utf8").includes("Aucun push ni e-mail"));assert.ok(fs.readFileSync("app/confidentialite/page-content.tsx","utf8").includes("suivis locaux Explore sont conservés uniquement sur votre appareil"));console.log("Explore : navigation et transparence du stockage local");

const compte=fs.readFileSync("docs/sql/production_v2_growth_explore_compte.sql","utf8");assert.match(compte,/growth_sauvegarde_owner.*using\(user_id=\(select auth.uid\(\)\)\)/);assert.match(compte,/growth_alertes_owner/);assert.match(compte,/primary key\(user_id,tournoi_id\)/);assert.match(compte,/join tourneo_annuaire_prive.publications/);assert.match(compte,/c.publie and not c.suspendu/);
const worker=fs.readFileSync("docs/sql/production_v2_growth_explore_worker.sql","utf8");assert.ok(worker.includes("growth_explore_delivery_guard"));assert.ok(worker.includes("join public.tourneo_explore_alertes a on a.user_id=j.user_id"));assert.ok(fs.readFileSync("app/activite/page.tsx","utf8").includes("n.type === 'explore'"));
const refSql=fs.readFileSync("docs/sql/production_v2_growth_parrainage.sql","utf8");assert.match(refSql,/filleul_id uuid primary key/);assert.match(refSql,/p=auth.uid\(\)/);assert.match(refSql,/interval '7 days'/);
for(const path of ["/parrainage","/parrainage?code="+clubId])assert.equal(retourPronostics("?retour="+encodeURIComponent(path)),path);for(const path of ["/parrainage?code="+clubId+"&next=https://evil.invalid","/parrainage?code=invalid"])assert.equal(retourPronostics("?retour="+encodeURIComponent(path)),"/dashboard");
console.log("Growth : sauvegarde, publication club, protection avant envoi et parrainage");

assert.ok(fs.readFileSync('app/login/page.tsx','utf8').includes('window.location.replace(retour)'));assert.ok(fs.readFileSync('components/AlertesExploreCompte.tsx','utf8').includes('/login?retour=%2Fdecouvrir'));assert.ok(fs.readFileSync('components/SauvegardeExplore.tsx','utf8').includes('/login?retour=%2Fdecouvrir'));

const ressources=load("lib/ressources-tournoi.ts");for(const lang of ressources.languesRessources){for(const n of [8,16,32]){const rows=ressources.feuilleElimination(n,lang);assert.equal(rows.length,n-1);assert.deepEqual(rows.map(x=>x.id),Array.from({length:n-1},(_,i)=>i+1));assert.equal(rows.at(-1).tour,ressources.ressources[lang].finale);for(const x of rows.slice(n/2)){assert.ok(Number(x.a.replace(ressources.ressources[lang].vainqueur,""))<x.id);assert.ok(Number(x.b.replace(ressources.ressources[lang].vainqueur,""))<x.id);}const csv=ressources.csvElimination(n,lang);assert.ok(csv.startsWith("\uFEFF"));assert.ok(csv.includes("https://www.tourneo.org"));}}assert.throws(()=>ressources.feuilleElimination(7,"fr"));console.log("Ressources : 12 modèles, dépendances des vainqueurs et exports CSV");

const communication=load("lib/communication-tourneo.ts");for(const lang of communication.languesRessources){const l=communication.communication[lang];assert.equal(l.messages.length,3);assert.equal(l.themes.length,3);assert.equal(l.visuels.length,4);for(let i=0;i<3;i++){const t=communication.texteCommunication(lang,i);assert.ok(t.includes("https://tourneo.org"));assert.ok(t.includes("https://play.google.com/store/apps/details?id=com.cedricdelabi.tourneo"));}}assert.equal(communication.visuelsCommunication.length,4);assert.ok(communication.visuelsCommunication.some(v=>v.src==="/tourneo-officiel.png"));console.log("Communication : 12 textes et 4 visuels officiels");

// Vérifier les contenus localisés des modèles, sans modifier le calcul des rencontres.
for(const lang of ressources.languesRessources){const c=ressources.conseilsRessources[lang];for(const k of ["titre","format","planning","gestion","partage","badminton","liens"])assert.ok(typeof c[k]==="string"&&c[k].trim().length>0,lang+" : "+k);for(const n of [7,15,31])assert.ok(c.format.includes(String(n)));}
const pageRessources=fs.readFileSync("app/ressources-tournoi/[lang]/page.tsx","utf8");assert.ok(pageRessources.includes("conseilsRessources[lang]"));assert.ok(pageRessources.includes('"/guides/tournoi-badminton/"+lang'));assert.ok(!pageRessources.includes('lang!=="nl"'));
for(const lang of ["en","de"])assert.ok(fs.readFileSync("app/guides/tournoi-badminton/"+lang+"/page.tsx","utf8").includes('href="/ressources-tournoi/'+lang+'"'));
console.log("SEO international : conseils FR/EN/DE/NL et liens locaux présents");

const footInternational=fs.readFileSync("app/guides/tournoi-foot/[lang]/page.tsx","utf8");assert.ok(footInternational.includes('export const dynamicParams = false'));assert.ok(footInternational.includes('languages = ["en", "de", "nl"]'));assert.ok(footInternational.includes('languages:alternates'));for(const lang of ["en","de","nl"]){assert.ok(fs.readFileSync("app/sitemap.ts","utf8").includes("/guides/tournoi-foot/"+lang));assert.ok(fs.readFileSync("app/guides/tournoi-foot/page.tsx","utf8").includes("/guides/tournoi-foot/"+lang));assert.ok(fs.readFileSync("app/guides/tournoi-foot/page-content.tsx","utf8").includes("/guides/tournoi-foot/"+lang));}console.log("SEO football international : routes statiques, sitemap et liens réciproques");

for(const lang of ["fr","en","de","nl"]){const path="app/guides/tournoi-badminton"+(lang==="fr"?"":"/"+lang)+"/page.tsx";const source=fs.readFileSync(path,"utf8");assert.ok(source.includes("/nl"));assert.ok(source.includes("x-default"));}assert.ok(fs.readFileSync("app/sitemap.ts","utf8").includes("/guides/tournoi-badminton/nl"));assert.ok(fs.readFileSync("app/guides/tournoi-foot/page-content.tsx","utf8").includes("tournoi de soccer au Québec"));console.log("SEO francophonie et badminton : liens réciproques, sitemap, contenu localisé");
