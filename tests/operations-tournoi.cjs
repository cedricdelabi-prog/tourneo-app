const assert=require('node:assert/strict');
const fs=require('node:fs');
const moduleSource=fs.readFileSync('lib/operations-tournoi.ts','utf8');
const ui=fs.readFileSync('components/CentreOperationsTournoi.tsx','utf8');
const cockpit=fs.readFileSync('components/ProchaineActionTournoi.tsx','utf8');
assert.match(moduleSource,/function projectionRetard/);
assert.match(moduleSource,/filter\(c=>jouables\.has\(c\.matchId\)\)/,'Only unplayed matches are part of delay projection');
assert.match(moduleSource,/function bilanPresences/);
assert.match(moduleSource,/function prochainPassageJoueur/);
assert.match(ui,/tourneo-pointage-local-v2:/,'Presence is scoped to the tournament');
assert.match(ui,/localStorage\.setItem\(cle/,'Local attendance is explicitly persisted on device only');
assert.match(ui,/ne se synchronise pas entre appareils/,'No false claim of cross-device attendance');
assert.match(ui,/disabled=\{!termine\}/,'Final report cannot be started before completion');
for(let n=1;n<=8;n++)assert.match(ui,new RegExp(n+' · '),'All eight operation areas are reachable');
assert.match(cockpit,/<CentreOperationsTournoi /,'Operations panel is connected to tournament cockpit');
assert.match(ui,/surPartager/,'Use existing final report path');
console.log('Tourneo operations: eight functional entry points and local safety guards OK');

assert.match(ui,/QRCodeSVG value=\{inscriptionPublique\}/,'Registration QR is backed by the existing public registration URL');
assert.match(ui,/ne valide pas une présence/,'Registration QR is not misrepresented as a check-in');
assert.match(ui,/window\.addEventListener\('offline'/,'Connectivity indicator listens to loss of network');
assert.match(ui,/Connexion disponible ne signifie pas que les données sont synchronisées/,'Network status is not conflated with cloud synchronization');
assert.match(ui,/navigator\.clipboard\.writeText/,'Sharing summary copies only on user action');
assert.match(ui,/rapport\.valides/,'Tournament statistics are displayed in the operations panel');

const path=require('node:path'),ts=require('typescript');
const cache=new Map();
function charger(nom){
 const file=path.resolve(__dirname,'..',nom.replace(/^@\//,'')+'.ts');
 if(cache.has(file))return cache.get(file).exports;
 const module={exports:{}};cache.set(file,module);
 const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 new Function('require','module','exports',js)((id)=>id.startsWith('@/')?charger(id):require(id),module,module.exports);
 return module.exports;
}
const {bilanPresences,prochainPassageJoueur,projectionRetard}=charger('lib/operations-tournoi');
const {OPTIONS_V2}=charger('lib/options-v2');
const participants=[{id:'a',nom:'Alice'},{id:'b',nom:'Bob'},{id:'c',nom:'Chloé'}];
const matchs=[{id:1,journee:1,equipe1Id:'a',equipe2Id:'b',score1:'',score2:''},{id:2,journee:2,equipe1Id:'a',equipe2Id:'c',score1:'3',score2:'1'}];
const options={...OPTIONS_V2,terrains:1,duree:10,repos:0,depart:''};
const initial=JSON.stringify(matchs);
assert.deepEqual(bilanPresences(participants,{a:true,c:true}),{total:3,presents:2,absents:1});
assert.deepEqual(bilanPresences([],{}),{total:0,presents:0,absents:0});
assert.equal(prochainPassageJoueur('a',matchs,[1],options),null,'No announcement for a score already entered but awaiting confirmation');
assert.equal(prochainPassageJoueur('a',matchs,[],options)?.match.id,1,'Next unplayed fixture is still announced');
assert.equal(prochainPassageJoueur('b',matchs,[1],options),null,'No false fixture for players whose games are complete');
assert.equal(projectionRetard(matchs,[1],options,0).finPrevue,20,'Original planning is unchanged');
assert.equal(projectionRetard(matchs,[1],options,20).finEstimee,20,'Already scored matches cannot be delayed');
const aJouer=[{...matchs[0],score1:'3',score2:'1'},{...matchs[1],score1:'',score2:''}];
assert.equal(projectionRetard(aJouer,[1],options,20).finEstimee,40,'Delay applies only to upcoming fixtures');
const scenario=charger('lib/imprevus-tournoi').preparerImprevu(aJouer,[1],options,20,[]);
assert.equal(projectionRetard(aJouer,[1],options,20).finEstimee,scenario.finApres,'Preview matches the actual adaptation engine');
assert.equal(projectionRetard(matchs,[1,2],options,30).finEstimee,20,'Completed tournament never shifts');
assert.throws(()=>projectionRetard(matchs,[],options,-1),/Retard invalide/);
assert.equal(JSON.stringify(matchs),initial,'Preview leaves original matches untouched');
console.log('Tourneo operations: local pointage, next fixtures and non-mutating delay projections OK');

const {simulationTerrainSupplementaire}=charger('lib/operations-tournoi');
const court=simulationTerrainSupplementaire(matchs,options);
assert.equal(court?.terrainsAvecAjout,2,'Court simulation is a one-court proposal');
assert.ok((court?.gainMinutes??-1)>=0,'Suggestions never report negative time savings');
assert.equal(JSON.stringify(matchs),initial,'Court simulation does not alter match assignments');
assert.equal(simulationTerrainSupplementaire(matchs,{...options,terrains:32}),null,'Cannot exceed 32 courts');

assert.match(cockpit,/if\(!bilan\.total&&!termine\)return <CentreOperationsTournoi/,'Operational check-in also works before the first match is generated');

// Search and explicit CSV export keep the attendance list manageable with 128 players.
assert.match(ui,/tourneo-operations-presence-search/,'Attendance offers a searchable participant list');
assert.match(ui,/presentsVisibles\.map/,'Search affects only displayed participants');
assert.match(ui,/disabled=\{!equipes\.length\} onClick=\{exporterPresences\}/,'Explicit attendance export is disabled without participants');
assert.match(ui,/URL\.createObjectURL\(new Blob/,'CSV export occurs in the browser');
const {exporterPointageCSV}=charger('lib/operations-tournoi');
const csv=exporterPointageCSV([{id:'x',nom:'=CMD()'},{id:'y',nom:'Jean "Dupont"'}],{x:true});
assert.ok(csv.includes("'=CMD()"),'CSV formula injection is escaped');
assert.ok(csv.includes('Jean ""Dupont""'),'CSV quotations are escaped');
assert.ok(csv.includes('Non pointé'),'Unchecked attendance is not mislabeled as a confirmed absence');

assert.match(ui,/identifiantsEquipes=equipes\.map/,'Attendance reload is keyed by roster identifiers, not on every React array change');
assert.match(ui,/\[cle,identifiantsEquipes\]/,'Score-only rerenders do not reinitialize check-in');

assert.match(ui,/function copierProchainMatch/,'Operator can copy the next game announcement manually');
assert.match(ui,/navigator\.clipboard\.writeText\(message\)/,'Announcements are copied only on explicit action');
assert.match(ui,/Présence non pointée sur cet appareil \(ne signifie pas absent\)/,'Unmarked participants are not falsely reported absent');
assert.match(ui,/Copier l’annonce du match/,'Notification panel does not automatically send messages');
assert.ok(exporterPointageCSV([{id:'newline',nom:'\n=1+1'}],{}).includes("'\n=1+1"),'CSV leading newline is escaped');

const duo=[{id:3,journee:1,equipe1Id:'equipe-a',equipe2Id:'equipe-b',joueurs1Ids:['a','b'],joueurs2Ids:['c','d'],score1:'',score2:''}];
assert.equal(prochainPassageJoueur('equipe-a',duo,[],options)?.match.id,3,'Team lookup works when individual player IDs override team identifiers');
assert.equal(prochainPassageJoueur('a',duo,[],options)?.match.id,3,'Individual player lookup still works');

assert.match(ui,/window\.addEventListener\('storage',changer\)/,'Attendance updates across tabs of the same browser');
assert.match(ui,/event\.key===cle\|\|event\.key===null/,'Unrelated tournament storage updates are ignored');
assert.match(ui,/window\.removeEventListener\('storage',changer\)/,'Attendance listener cleans up on tournament changes');

const scoresDejaSaisis=[{...matchs[0],id:10,score1:'0',score2:'0'},{...matchs[0],id:11,score1:'2',score2:''},{...matchs[0],id:12,manches:[{score1:'2',score2:''}]},{...matchs[0],id:13,journee:2}];
assert.equal(prochainPassageJoueur('a',scoresDejaSaisis,[],options)?.match.id,13,'Do not call zero scores, partial scores or multi-set matches as unplayed');
assert.ok(exporterPointageCSV([{id:'space',nom:'  =1+1'},{id:'bom',nom:'\uFEFF+1'}],{}).includes("'  =1+1"),'Leading spaces cannot bypass CSV formula guards');
assert.ok(exporterPointageCSV([{id:'bom',nom:'\uFEFF+1'}],{}).includes("'\uFEFF+1"),'BOM cannot bypass CSV formula guards');
assert.match(ui,/onClick=\{surImprevu\}/,'Operations panel links to the real planning adaptation');
assert.match(cockpit,/surPartager=\{surPartage\} surImprevu=\{surImprevu\}/,'Existing incident workflow is wired to the operations panel');
