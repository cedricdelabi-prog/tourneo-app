const assert=require("node:assert/strict"),fs=require("node:fs"),ts=require("typescript");
function load(path){const m={exports:{}};new Function("module","exports",ts.transpileModule(fs.readFileSync(path,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);return m.exports;}
const {sourcesDecouverte,sourceDecouverte}=load("lib/source-decouverte.ts");
assert.equal(new Set(sourcesDecouverte.map(([s])=>s)).size,sourcesDecouverte.length);
for(const [s] of sourcesDecouverte)assert.equal(sourceDecouverte(s),s);
for(const x of ["",null,undefined,"https://evil.invalid","admin",{}])assert.equal(sourceDecouverte(x),undefined);
const {guidesCroissance,lienGuideCroissance}=load("lib/guides-croissance.ts");
assert.equal(guidesCroissance.length,13);
assert.equal(new Set(guidesCroissance.map(g=>g.slug)).size,13);
for(const g of guidesCroissance){assert.match(g.slug,/^[a-z0-9-]+$/);assert.equal(g.conseils.length,3);assert.ok(g.conseils.every(x=>x.length>40));assert.equal(lienGuideCroissance(g.slug),"/guides/organiser/"+g.slug);}
assert.ok(fs.readFileSync("app/sitemap.ts","utf8").includes("guidesCroissance.map"));
assert.ok(fs.readFileSync("app/login/page.tsx","utf8").includes("tourneo_source_decouverte:sourceDecouverte(decouverte)"));
console.log("Growth : sources bornées, treize guides uniques et intégration du sitemap OK");
