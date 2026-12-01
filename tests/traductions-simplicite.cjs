const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const source=fs.readFileSync('lib/traductions-simplicite.ts','utf8');
const mod={exports:{}};
new Function('module','exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod,mod.exports);
const dict=mod.exports.traductionsSimplicite;
assert.ok(Object.keys(dict).length>=35);
const files=['app/dashboard/page.tsx','lib/dashboard-intuitif.ts','app/tournoi/[id]/page.tsx'];
const pages=files.map(f=>fs.readFileSync(f,'utf8'));
const essentiels=['Votre prochaine étape','À préparer','En cours','Terminés','Scores saisis','Continuer la préparation','Reprendre les matchs','1 · Sport','2 · Participants','3 · Partager','Étape 1 sur 3 — Donnez un nom à votre tournoi et choisissez le sport et le format. Les réglages conseillés sont déjà prêts.','Étape 2 sur 3 — Ajoutez les joueurs ou les équipes. Vous pourrez ensuite préparer les inscriptions et les affiches.','Étape 3 sur 3 — Partage et affiches sont facultatifs. Quand les participants sont prêts, appuyez sur « Démarrer le tournoi ».'];
for(const label of essentiels){
 assert.ok(pages.some(s=>s.includes(label)),'Label appears in the app: '+label);
 assert.ok(dict[label],'Missing label: '+label);
 for(const l of ['en','nl','de'])assert.ok(typeof dict[label][l]==='string'&&dict[label][l].trim().length>0,'Missing '+l+': '+label);
}
const langue=fs.readFileSync('lib/langue.ts','utf8');
assert.match(langue,/traductionsSimplicite/,'New strings registered in i18n catalog');
console.log('Clarté Tourneo : '+Object.keys(dict).length+' textes en FR / EN / NL / DE, navigation et création traduites : OK');
