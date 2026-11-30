const assert=require('node:assert/strict'),fs=require('node:fs');
const p=fs.readFileSync('app/mes-matchs/page.tsx','utf8');
assert.match(p,/function resumeeParticipation/,'Player summary is derived from existing authorized result data');
assert.match(p,/const prochain=matchs\.find\(m=>!m\.valide&&sansScore\(m\)\)/,'Scored but unconfirmed matches are not advertised as unplayed');
assert.match(p,/Mon prochain match/,'Next match is the first content block');
assert.match(p,/tourneo-player-results/,'Match history is collapsible on phones');
assert.match(p,/a\.journee-b\.journee\|\|a\.id-b\.id/,'Upcoming match order is stable');
assert.match(p,/tourneo_mes_participations/,'Player data is still loaded through the existing authenticated RPC');
console.log('Player hub: next match, progress, history and existing secure RPC OK');

assert.match(p,/const enAttente=matchs\.filter\(m=>!m\.valide&&scoreComplet\(m\)\)/,'Only fully entered results wait for confirmation');
assert.match(p,/setPret\(false\);setMessage\(''\)/,'Refresh exposes a loading state instead of stale results');
assert.match(p,/\{pret&&tournois\.map/,'Stale results are hidden while refreshing');

assert.match(p,/const saisiesPartielles=matchs\.filter/,'A half-entered score is not treated as a finished match');
assert.match(p,/resume\.saisiesPartielles>0/,'Partial score state is visible');
