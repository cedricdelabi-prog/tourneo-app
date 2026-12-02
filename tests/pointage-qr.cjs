const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const mod={exports:{}};new Function('module','exports',ts.transpileModule(fs.readFileSync('lib/pointage-qr.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(mod,mod.exports);
const {codePointage,lireCodePointage}=mod.exports,t='20000000-0000-4000-8000-000000000001',i='20000000-0000-4000-8000-000000000002',autre='20000000-0000-4000-8000-000000000003';
const c=codePointage(t,i);assert.equal(lireCodePointage(c,t),i);assert.equal(lireCodePointage(c,autre),null);assert.equal(lireCodePointage('https://tourneo.org/inscriptions/'+t,t),null);assert.equal(lireCodePointage(c+':'+autre,t),null);assert.equal(codePointage('bad',i),'');
const publicPage=fs.readFileSync('app/inscriptions/[id]/page.tsx','utf8'),organisateur=fs.readFileSync('app/tournoi/[id]/inscriptions/page.tsx','utf8'),ui=fs.readFileSync('components/PointageQrInscription.tsx','utf8');
assert.match(publicPage,/inscription.statut==='accepte'&&!inscription.present/);assert.match(publicPage,/QRCodeSVG value=\{codePointage\(id,inscription.id\)\}/);
assert.match(organisateur,/rpc\('tourneo_accueil_pointage',\{p_tournoi:id,p_inscription:inscriptionId\}/);
assert.match(ui,/x.id===id&&x.statut==='accepte'/);assert.match(ui,/await confirmer\(inscription.id\)/);assert.match(ui,/stream\?\.getTracks\(\).forEach\(t=>t.stop\(\)\)/);assert.match(ui,/if\(!actif\)\{stream.getTracks\(\).forEach\(t=>t.stop\(\)\);return;\}/);
console.log('Pointage QR : code isolé du jeton privé, contrôle tournoi, confirmation explicite, fermeture caméra et RPC synchronisée.');

assert.match(ui,/if\(!e.currentTarget.open\)setCamera\(false\)/,'Closing the panel stops the camera');assert.match(ui,/event.key==='Escape'/,'Escape closes the scanner');
