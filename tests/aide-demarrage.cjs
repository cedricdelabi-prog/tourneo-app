const assert=require('node:assert/strict'),fs=require('node:fs');
const aide=fs.readFileSync('app/aide/page-content.tsx','utf8');
const dash=fs.readFileSync('app/dashboard/page.tsx','utf8');
assert.match(dash,/href="\/aide"/,'Dashboard has access to help');
const intro=aide.indexOf('aria-label={tr("Comment ça marche ?")}');
const faq=aide.indexOf('{faq.map');
assert.ok(intro>=0 && faq>intro,'Beginner guide is before detailed questions');
for(const label of ['1 · Sport','2 · Participants','3 · Partager','Étape 1 sur 3','Étape 2 sur 3','Étape 3 sur 3'])
  assert.ok(aide.slice(intro,faq).includes(label),'Missing quick start stage '+label);
assert.match(aide,/href="\/tournoi\/nouveau" style=\{s\.quickStartButton\}/,'Help page goes straight to creation');
assert.match(aide,/repeat\(auto-fit,minmax\(230px,1fr\)\)/,'Guide adapts to mobile');
console.log('Centre d’aide Tourneo V2 : démarrage rapide en trois étapes, création directe et FAQ conservée : OK');
