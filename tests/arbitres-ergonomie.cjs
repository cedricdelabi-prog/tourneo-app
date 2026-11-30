const fs=require('node:fs'),assert=require('node:assert/strict');
const s=fs.readFileSync('components/ArbitresTournoi.tsx','utf8');
assert.match(s,/tourneo-referee-settings"><summary/,'Referee management is collapsed by default');
assert.match(s,/window\.confirm\(tr\('Retirer les droits de cet arbitre \?'\)\)/,'Revoking referee access requires explicit confirmation');
assert.match(s,/window\.confirm\(tr\('Écarter cette proposition de score \? Cette action ne valide pas le match\.'\)\)/,'Rejecting a proposed score requires explicit confirmation');
assert.match(s,/eq\('updated_at',p\.updated_at\)/,'Score updates keep their concurrency safeguard');
assert.match(s,/tourneo_ajouter_arbitre/,'Existing authorized referee assignment is unchanged');
console.log('Referee panel: safe confirmations and existing authorized actions OK');
