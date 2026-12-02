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
