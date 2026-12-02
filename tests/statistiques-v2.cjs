const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const source=fs.readFileSync('lib/statistiques.ts','utf8');
const m={exports:{}};
new Function('require','module','exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(()=>({}),m,m.exports);
const {bornesStatistiques,csvStatistiques,avisStatistiques}=m.exports;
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

assert.match(source,/new Set\(d.matchsValides\)/,'Validation lookup is constant-time per match');
assert.match(page,/editionA===editionB/,'Cannot compare an edition to itself');
assert.match(page,/statistiquesTournois\(\[a\]\),statistiquesTournois\(\[b\]\)/,'Comparison uses the same validated metrics as the dashboard');
assert.match(page,/stats-comparaison/);
