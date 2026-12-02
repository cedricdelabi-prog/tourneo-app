const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const page=fs.readFileSync('app/mes-matchs/page.tsx','utf8');
assert.match(page,/classerParticipationsJoueur\(tournois,filtre\)/,'Player UI uses the tested shared classification');
assert.match(page,/tourneo_mes_participations/,'Player data remains sourced from the authenticated RPC');
assert.match(page,/tourneo-player-results/,'Match history remains collapsible');
assert.match(page,/\{pret&&lignes\.map/,'Stale results are hidden while refreshing');
const file=fs.readFileSync('lib/suivi-joueur-v2.ts','utf8');
const js=ts.transpileModule(file,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const moduleJoueur={exports:{}};
new Function('module','exports',js)(moduleJoueur,moduleJoueur.exports);
const {resumeMatchsJoueur}=moduleJoueur.exports;
const match=(id,score1,score2,valide=false,journee=1)=>({id,journee,participant1:'A',participant2:'B',score1,score2,valide});
const source=[match(2,'0','2'),match(1,'','',false),match(4,'1','',false,2),match(3,'1','1',true,2)];
const original=JSON.stringify(source);
const res=resumeMatchsJoueur({id:'demo',nom:'Démo',matchs:source});
assert.equal(res.prochain.id,1,'Next match must be entirely unscored');
assert.equal(res.enAttente,1,'0–2 is a completed unvalidated score');
assert.equal(res.saisiesPartielles,1,'Only a half-entered result counts as partial');
assert.equal(res.valides,1);
assert.deepEqual(res.matchs.map(m=>m.id),[1,2,3,4],'Match order is stable');
assert.equal(JSON.stringify(source),original,'Summary must not mutate scores or input ordering');
assert.equal(resumeMatchsJoueur({id:'empty',nom:'Empty',matchs:[]}).prochain,null);
console.log('Player V2: scored/unscored/partial/confirmed and zero score scenarios OK');

const {normaliserParticipationsJoueur}=moduleJoueur.exports;
assert.deepEqual(normaliserParticipationsJoueur(null),[],'Unexpected API response is not rendered as tournaments');
const normalized=normaliserParticipationsJoueur([
 {id:'t',nom:'Tournoi test',matchs:[{id:1,journee:1,participant1:'A',participant2:'B',score1:0,score2:2,valide:false},null,{id:'invalid',journee:2}]},
 null,{id:5,nom:'Invalid'}
]);
assert.equal(normalized.length,1,'Malformed tournament records are ignored');
assert.equal(normalized[0].matchs.length,1,'Malformed fixture records are ignored');
assert.equal(normalized[0].matchs[0].score1,'0','Numeric score zero must survive API normalization');
assert.equal(resumeMatchsJoueur(normalized[0]).enAttente,1,'Number zero remains a score pending validation');
assert.match(page,/normaliserParticipationsJoueur\(r\.data\)/,'Player UI normalizes external RPC data');

const {classerParticipationsJoueur}=moduleJoueur.exports;
const tournois=[{id:'termine',nom:'Terminé',matchs:[match(1,'0','2',true)]},{id:'sans',nom:'À préparer',matchs:[]},{id:'attente',nom:'À valider',matchs:[match(2,'0','2')]},{id:'suivant',nom:'Prochain',matchs:[match(3,'','')]}];
const avant=JSON.stringify(tournois);
assert.deepEqual(classerParticipationsJoueur(tournois).map(l=>l.t.id),['suivant','attente','sans','termine']);
assert.deepEqual(classerParticipationsJoueur(tournois,'enCours').map(l=>l.t.id),['suivant','attente','sans']);
assert.deepEqual(classerParticipationsJoueur(tournois,'historique').map(l=>l.t.id),['termine']);
assert.equal(JSON.stringify(tournois),avant,'Classification never mutates results');
assert.match(page,/href="\/profil#carte-joueur"/,'Player identity is directly accessible');
assert.match(page,/if\(verrou.current\)return/,'Refresh is protected against rapid repeated taps');
assert.match(page,/aria-pressed=\{filtre===f\}/,'Filter selection is announced');
console.log('Player V2: active tournaments first, history, empty state and QR access OK');

const incoherent={id:'incomplet',nom:'Incomplet',matchs:[match(5,'','',true),match(6,'0','',true)]};
const resumeIncoherent=resumeMatchsJoueur(incoherent);
assert.equal(resumeIncoherent.valides,0,'Legacy validation flag without full score cannot count as confirmed');
assert.equal(resumeIncoherent.prochain.id,5);
assert.equal(resumeIncoherent.saisiesPartielles,1);
assert.equal(classerParticipationsJoueur([incoherent],'enCours').length,1);
assert.equal(normaliserParticipationsJoueur([incoherent])[0].matchs[0].valide,false);
assert.ok(page.includes("etat==='valide'?"),'Only the shared validated-score status renders confirmed results');
assert.match(page,/Toutes vos rencontres actuellement programmées sont validées/,'Current fixtures are not confused with tournament completion');
assert.match(page,/className="tourneo-player-progress"/,'Player progress is accessible');

const {rechercherParticipationsJoueur:chercher}=moduleJoueur.exports;
const recherches=classerParticipationsJoueur([{id:'a',nom:'Pétanque du club',matchs:[{...match(1,'',''),participant1:'Élodie',participant2:'Jules'}]},{id:'b',nom:'Tennis',matchs:[]}]);
assert.equal(chercher(recherches,'elodie petanque')[0].t.id,'a');
assert.equal(chercher(recherches,'jules').length,1);
assert.equal(chercher(recherches,'inconnu').length,0);
assert.equal(chercher(recherches,'').length,2);
assert.equal(resumeMatchsJoueur(normaliserParticipationsJoueur([{id:'v',nom:'Test',matchs:[match(1,'   ','0',true)]}])[0]).valides,0,'Whitespace is not a valid score');
assert.match(page,/rechercherParticipationsJoueur\(classees,recherche\)/,'Search uses normalized matching');
assert.match(page,/resultats.slice\(0,limite\)/,'Long player tournament list is rendered progressively');

const {statutRencontreJoueur:statutRencontre,filtrerRencontresJoueur:filtrerRencontres}=moduleJoueur.exports;
assert.equal(statutRencontre(match(1,'','')),'ajouer');
assert.equal(statutRencontre(match(1,'0','')),'attente');
assert.equal(statutRencontre(match(1,'0','2')),'attente');
assert.equal(statutRencontre(match(1,'0','2',true)),'valides');
assert.equal(statutRencontre(match(1,'','',true)),'ajouer');
assert.equal(filtrerRencontres(source,'valides').length,1);
assert.equal(filtrerRencontres(source,'attente').length,2);
assert.equal(filtrerRencontres(source,'ajouer').length,1);
assert.equal(filtrerRencontres(source,'tous').length,4);
assert.match(page,/ouvert&&<>/,'Collapsed match history avoids rendering full fixtures');
assert.match(page,/liste.slice\(0,limite\)/,'Individual match lists are paginated');
assert.match(page,/Filtrer mes rencontres/,'Players can filter fixtures inside a tournament');

const {etatScoreJoueur,scoreJoueurValide}=moduleJoueur.exports;
for(const invalide of ['-1','1.5','NaN','99999999999999999','abc','01']){
 assert.equal(scoreJoueurValide(invalide),false);
 const m=match(1,invalide,'2',true);
 assert.equal(etatScoreJoueur(m),'incomplet');
 assert.equal(resumeMatchsJoueur({id:'invalid',nom:'Invalid',matchs:[m]}).valides,0);
 assert.equal(normaliserParticipationsJoueur([{id:'invalid',matchs:[m]}])[0].matchs[0].valide,false);
}
assert.equal(scoreJoueurValide('0'),true);
assert.equal(etatScoreJoueur(match(1,'0','0',true)),'valide');
assert.equal(etatScoreJoueur(match(1,'0','0',false)),'attente');
assert.ok(page.includes('href="/activite"'));
assert.ok(page.includes('Voir le match dans le planning partagé'));
