const assert=require("node:assert/strict"),fs=require("node:fs"),ts=require("typescript");
function load(path){const m={exports:{}};new Function("module","exports",ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);return m.exports;}
const {sourcesDecouverte,sourceDecouverte}=load("lib/source-decouverte.ts");
assert.equal(new Set(sourcesDecouverte.map(([s])=>s)).size,sourcesDecouverte.length);
for(const [s] of sourcesDecouverte)assert.equal(sourceDecouverte(s),s);
for(const x of ["",null,undefined,"https://evil.invalid","admin",{}])assert.equal(sourceDecouverte(x),undefined);
const {guidesCroissance,lienGuideCroissance}=load("lib/guides-croissance.ts");
assert.equal(guidesCroissance.length,20);
assert.equal(new Set(guidesCroissance.map(g=>g.slug)).size,20);
for(const g of guidesCroissance){assert.match(g.slug,/^[a-z0-9-]+$/);assert.equal(g.conseils.length,3);assert.ok(g.conseils.every(x=>x.length>40));assert.equal(lienGuideCroissance(g.slug),"/guides/organiser/"+g.slug);}
assert.ok(fs.readFileSync("app/sitemap.ts","utf8").includes("guidesCroissance.map"));
assert.ok(fs.readFileSync("app/login/page.tsx","utf8").includes("tourneo_source_decouverte:sourceDecouverte(decouverte)"));
console.log("Growth : sources bornées, vingt guides uniques et intégration du sitemap OK");

const dashboard=fs.readFileSync("app/dashboard/page.tsx","utf8");assert.match(dashboard,/listeConnue&&!actualisation&&!erreurChargement&&<DemarrageGrowth/);
const admin=fs.readFileSync("app/administration/page.tsx","utf8");assert.ok(admin.includes("role&&tab==='growth'&&<AdministrationGrowth/>"));
const sql=fs.readFileSync("docs/sql/production_v2_growth_admin.sql","utf8");assert.match(sql,/auth\.uid\(\) is null or tourneo_private\.role_admin\(\) is null/);assert.match(sql,/security invoker set search_path = ''/i);assert.match(sql,/revoke all on function public\.tourneo_admin_growth\(integer\) from public,anon,authenticated,service_role/);
const annuaire=fs.readFileSync("app/decouvrir/page.tsx","utf8");assert.ok(annuaire.includes("Partager cette recherche"));assert.ok(annuaire.includes("new URLSearchParams(window.location.search)"));
console.log("Growth : intégrations tableau de bord, annuaire et garde SQL présentes (contrôles statiques)");

const clubs=fs.readFileSync("docs/sql/production_v2_growth_clubs.sql","utf8");assert.match(clubs,/enable row level security/i);assert.match(clubs,/grant select\(id,nom,ville,sport,description,publie\)/i);assert.match(clubs,/owner_id=\(select auth.uid\(\)\)/);const profil=fs.readFileSync("app/joueur/[code]/page.tsx","utf8");assert.ok(profil.includes("proprietaire===profil.id&&resultats.length>0&&<CarteViraleTourneo"));const partage=fs.readFileSync("app/partage/[id]/page.tsx","utf8");assert.ok(partage.includes("!ecranGeant&&!erreur&&tournoiTermine&&<CarteViraleTourneo"));console.log("Growth : annuaire à publication volontaire et exports conditionnés aux profils/résultats (contrôles statiques)");

const moderation=fs.readFileSync("docs/sql/production_v2_growth_clubs_moderation.sql","utf8");assert.match(moderation,/role_admin\(\) is distinct from 'superadmin'/);assert.match(moderation,/tourneo_private\.journal_admin/);assert.match(moderation,/publie and not suspendu/);for(const path of ["app/clubs/page.tsx","app/clubs/[id]/page.tsx"])assert.ok(fs.readFileSync(path,"utf8").includes('.eq("suspendu",false)'));
const {retourPronostics}=load("lib/pronostics.ts");for(const path of ["/tournoi/nouveau","/profil?onglet=club"])assert.equal(retourPronostics("?retour="+encodeURIComponent(path)),path);for(const path of ["//evil.invalid","/tournoi/nouveau?next=evil","/profil?onglet=club&next=evil"])assert.equal(retourPronostics("?retour="+encodeURIComponent(path)),"/dashboard");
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
const traductions=load("lib/traductions-growth.ts").traductionsGrowth;assert.equal(Object.keys(traductions).length,98);for(const v of Object.values(traductions))assert.ok(v.en&&v.nl&&v.de);
console.log("Growth : calculateur, recherches favorites, traductions");

const {construireCalendrierTournoi}=load("lib/explore-calendrier.ts");
const evt={id:"12345678-1234-1234-1234-123456789abc",nom:"Coupe, été; 2027\nBEGIN:VEVENT",sport:"basket",ville:"Lille",code_postal:"59000",date_tournoi:"2027-12-31"};
const ics=construireCalendrierTournoi(evt,new Date("2026-12-02T12:30:00Z"));assert.ok(ics.includes("DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101"));assert.equal(ics.split("\r\n").filter(l=>l==="BEGIN:VEVENT").length,1);assert.ok(ics.includes("DTSTAMP:20261202T123000Z"));assert.equal(construireCalendrierTournoi({...evt,date_tournoi:"2027-02-29"}),null);
console.log("Explore : dates, passage d’année et échappement calendrier");
