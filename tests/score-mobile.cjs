const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const mod={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync('lib/saisie-score.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod,mod.exports);
const parse=mod.exports.normaliserSaisieScore;
assert.equal(parse(''),'','Empty is not zero');
for(const [a,b] of [['0','0'],['00','0'],['0013','13'],['13','13'],['123456789','123456789']])assert.equal(parse(a),b);
for(const raw of ['-1','1.5','1e2','+5','NaN','12abc','1 2','1234567890','💥'])assert.equal(parse(raw),null,raw);
const ui=fs.readFileSync('app/tournoi/[id]/page.tsx','utf8');
assert.match(ui,/if\(score===null\)return/,'Invalid keys ignored');
assert.equal((ui.match(/inputMode="numeric"/g)||[]).length,2,'Both scores use numeric keyboards');
assert.equal((ui.match(/maxLength=\{9\}/g)||[]).length,2,'Scores use bounded length');
assert.match(ui,/Résultat validé/,'Validation described precisely');
const css=fs.readFileSync('app/globals.css','utf8'),mobile=css.slice(css.lastIndexOf('\/\* V2 mobile: give each participant'));
for(const term of ['grid-template-areas:"equipe1 equipe2" "score1 score2"','min-height:56px','font-size:23px','grid-area:score1','grid-area:score2'])
 assert.ok(mobile.includes(term),term);
console.log('Score V2 mobile : champs de 56 px, clavier numérique, zéro distinct du vide, refus des saisies invalides : OK');

const structure=mod.exports.structureModifiable;
assert.equal(structure([],[]),true);
assert.equal(structure([{score1:'',score2:''}],[]),true);
assert.equal(structure([{score1:'0',score2:''}],[]),false,'A partially entered zero is a started result');
assert.equal(structure([{score1:'',score2:'2'}],[]),false);
assert.equal(structure([{score1:'',score2:'',manches:[{score1:'0',score2:''}]}],[]),false,'A started set protects the fixture');
assert.equal(structure([{score1:'',score2:'',manches:[{score1:'',score2:''}]}],[]),true);
assert.equal(structure([{score1:'',score2:''}],[1]),false,'Legacy validation protects the fixture');
assert.match(ui,/const modificationParticipantsAutorisee = structureModifiable\(matchs,matchsValides\)/,'Shared guard prevents destructive structure changes');
assert.match(ui,/const contexte=contexteAjoutJoueur.current;if\(!contexte.modificationParticipantsAutorisee\)/,'Late registration imports are rechecked');
