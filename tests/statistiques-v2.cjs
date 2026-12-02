const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const source=fs.readFileSync('lib/statistiques.ts','utf8');
const path=require('node:path'),cache=new Map();
function charger(nom){
 const file=path.resolve(__dirname,'..',nom.replace(/^@\//,'')+'.ts');
 if(cache.has(file))return cache.get(file).exports;
 const module={exports:{}};cache.set(file,module);
 const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','module','exports',js)((id)=>id.startsWith('@/')?charger(id):require(id),module,module.exports);
 return module.exports;
}
const {bornesStatistiques,csvStatistiques,avisStatistiques,statistiquesTournois}=charger('lib/statistiques');
assert.deepEqual(bornesStatistiques('mois',new Date(2026,11,1,1)),{du:'2026-12-01',au:'2026-12-01'});
assert.deepEqual(bornesStatistiques('annee',new Date(2026,11,1,1)),{du:'2026-01-01',au:'2026-12-01'});
assert.equal(csvStatistiques([['A;B','"C"',12,-1],[' =1','\t+2','@TEST','-formula']]),'\uFEFF"A;B";"""C""";"12";"-1"\r\n"\' =1";"\'\t+2";"\'@TEST";"\'-formula"');
assert.deepEqual(avisStatistiques([{tournoi_id:'a',note:5},{tournoi_id:'b',note:4},{tournoi_id:'a',note:0},{tournoi_id:'a',note:NaN}],new Set(['a'])),[{tournoi_id:'a',note:5}]);
const page=fs.readFileSync('app/statistiques/page.tsx','utf8');
assert.match(page,/setPret\(false\);setAvisDisponibles\(false\)/,'Old data hidden while refreshing');
assert.match(page,/setAvis\(avisComplets\?evaluations:\[\]\)/,'Partial evaluation responses never produce a misleading mean');
assert.match(page,/donneesDisponibles&&avisDisponibles&&!evaluations.length/,'Unavailable results are not an empty review list');
assert.match(page,/csvStatistiques\(rapport\)/,'CSV exports use hardened encoding');
assert.match(page,/avisFiltres.slice\(0,limiteAvis\)/,'Long filtered reviews are rendered progressively');
console.log('Statistiques V2 : périodes locales, CSV protégé, notes valides et états de chargement : OK');

assert.match(page,/aria-pressed=\{periodeActive==="mois"\}/,'Active period is announced');
assert.match(page,/stats-sport-cards/,'Mobile discipline cards');
assert.match(page,/aria-pressed=\{triAvis===filtre\}/,'Review filters have accessible state');

assert.ok(source.includes('new Set(validations)'),'Validation lookup is constant-time per match');
assert.match(page,/editionA===editionB/,'Cannot compare an edition to itself');
assert.match(page,/statistiquesTournois\(\[a\]\),statistiquesTournois\(\[b\]\)/,'Comparison uses the same validated metrics as the dashboard');
assert.match(page,/stats-comparaison/);

const match=(id,score1='',score2='')=>({id,journee:1,equipe1Id:'a',equipe2Id:'b',score1,score2});
const tournoi=(id,donnees)=>({id,nom:id,sport:'football',created_at:'2026-12-01',donnees});
const equipes=[{id:'a',nom:'A'},{id:'b',nom:'B'}];
const fixtures=[
 tournoi('priorite',{cree:true,equipes,matchs:[match(1,'0','0'),match(2,'2',''),match(3),match(4,'3','1')],matchsValides:[4,4,999]}),
 tournoi('historique',{cree:true,equipes,matchs:[match(1,'1','1')]}),
 tournoi('brouillon',{cree:false,equipes,matchs:[]}),
 tournoi('nouveau',{cree:true,equipes,matchs:[match(1)],matchsValides:[]}),
 tournoi('incoherent',{cree:true,equipes,matchs:[match(1,'2','')],matchsValides:[1]})
];
const avant=JSON.stringify(fixtures),suivi=statistiquesTournois(fixtures);
assert.equal(suivi.termines,1);assert.equal(suivi.brouillons,1);assert.equal(suivi.enCours,3);
assert.equal(suivi.valides,2);assert.equal(suivi.aValider,1);assert.equal(suivi.incomplets,2);assert.equal(suivi.aJouer,2);
assert.equal(suivi.valides+suivi.aValider+suivi.incomplets+suivi.aJouer,suivi.matchs);
assert.equal(suivi.aSuivre[0].id,'priorite');assert.equal(suivi.aSuivre.length,3);
assert.equal(JSON.stringify(fixtures),avant,'Statistics never change saved matches or confirmations');
assert.equal(statistiquesTournois([]).aSuivre.length,0);
assert.match(page,/stats-suivi/);assert.match(page,/stats\.aSuivre\.slice\(0,5\)/);
assert.match(page,/encodeURIComponent\(t\.id\)/);

const validationNulle=statistiquesTournois([tournoi('null',{cree:true,equipes,matchs:[match(1,'0','0')],matchsValides:null})]);
assert.equal(validationNulle.valides,0,'Explicit null confirmation must not become legacy approval');
assert.equal(validationNulle.termines,0);
assert.equal(validationNulle.aValider,1);
const confirmationVide=statistiquesTournois([tournoi('flag',{cree:true,equipes,matchs:[match(1)],matchsValides:[1]})]);
assert.equal(confirmationVide.incomplets,1);assert.equal(confirmationVide.aJouer,0);
