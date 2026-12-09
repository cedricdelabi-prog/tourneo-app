const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync('lib/experience-tourneo.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(require,mod,mod.exports);
const {OPTIONS_EXPERT,normaliserExperience,optionActive,optionSupport,optionOnglet,PROFILS_EXPERIENCE,experienceProfil,formatVisible}=mod.exports;
for(const value of [undefined,null,[],{},true,'expert',{mode:'inconnu',options:['photos']}])assert.equal(normaliserExperience(value).mode,'simple');
const choix=normaliserExperience({mode:'expert',options:['photos','photos','inconnu','tv']});assert.deepEqual(choix.options,['photos','tv']);assert.ok(optionActive(choix,'photos'));assert.equal(optionActive(choix,'affiches'),false);
const simple=normaliserExperience({...choix,mode:'simple'});assert.deepEqual(simple.options,choix.options);for(const [id] of OPTIONS_EXPERT)assert.equal(optionActive(simple,id),false);
assert.ok(optionActive(normaliserExperience({...simple,mode:'expert'}),'photos'));
for(const route of ['inscriptions','affiche','affiches'])assert.equal(optionSupport(route),undefined);
assert.equal(optionSupport('tv'),'tv');assert.equal(optionSupport('affiche',true),'affiches');assert.equal(optionOnglet('matchs'),undefined);
const p=fs.readFileSync('app/tournoi/[id]/affiche/page.tsx','utf8');assert.match(p,/if\(!pret\|\|!personnalisable\)return;const timer/);assert.match(p,/!personnalisable\?'social'/);assert.match(p,/Partager l’affiche/);
console.log('Simple par défaut, options indépendantes, partage toujours accessible, paramètres conservés et affiche standard : OK');

for(const v of [undefined,null,'','invalid','famille'])assert.deepEqual(experienceProfil(v),{mode:'simple',options:[]});
for(const [id,, ,options] of PROFILS_EXPERIENCE.filter(p=>p[0]!=='famille')){const e=experienceProfil(id);assert.equal(e.mode,'expert');assert.deepEqual([...e.options].sort(),[...options].sort());assert.equal(optionActive(e,'photos'),false,'Privacy-sensitive photos are always opt-in');}
assert.equal(formatVisible('doubleElimination','complet',false),false);assert.equal(formatVisible('doubleElimination','doubleElimination',false),true,'Never remove a saved format');assert.equal(formatVisible('doubleElimination','complet',true),true);
const login=fs.readFileSync('app/login/page.tsx','utf8');assert.match(login,/\[CLE_EXPERIENCE\]:experienceProfil\(usage\)/);assert.match(login,/Pour quel usage \? \(facultatif\)/);
console.log('Profils de démarrage, inscription facultative, choix de formats non destructif : OK');
