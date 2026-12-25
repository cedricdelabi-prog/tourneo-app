const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const cache = new Map();
function charger(nom) {
  const fichier = path.resolve(__dirname, '..', nom.replace(/^@\//, '') + '.ts');
  if (cache.has(fichier)) return cache.get(fichier).exports;
  const module = { exports: {} }; cache.set(fichier, module);
  const js = ts.transpileModule(fs.readFileSync(fichier, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  new Function('require', 'module', 'exports', js)((id) => id.startsWith('@/') ? charger(id) : require(id), module, module.exports);
  return module.exports;
}
const { genererMatchs, genererMatchsAllerRetour, calculerClassement } = charger('lib/tournoi');
const { lireParticipantsCSV } = charger('lib/import-participants');
const { classementCSV, prochaineRondeSuisse, resultatSerie } = charger('lib/formats-avances');
for (const n of [0, 1, 2, 3, 4, 7, 16, 31, 64]) {
  const equipes = Array.from({ length: n }, (_, i) => ({ id: String(i), nom: `J${i}`, emoji: '', couleur: '' }));
  const aller = genererMatchs(equipes), double = genererMatchsAllerRetour(equipes);
  assert.equal(aller.length, n * Math.max(0, n - 1) / 2);
  assert.equal(double.length, n * Math.max(0, n - 1));
  assert.equal(new Set(double.map(m => m.id)).size, double.length);
  for (const journee of new Set(double.map(m => m.journee))) {
    const ids = double.filter(m => m.journee === journee).flatMap(m => [m.equipe1Id, m.equipe2Id]);
    assert.equal(new Set(ids).size, ids.length, `double programmation: ${n}/${journee}`);
  }
  for (const match of aller) assert.equal(double.filter(m => m.equipe1Id === match.equipe2Id && m.equipe2Id === match.equipe1Id).length, 1);
}
assert.deepEqual(lireParticipantsCSV('\uFEFFNom;Club\r\n"Alice; A";X\r\nBob;Y\r\nbob;Z'), ['Alice; A', 'bob']);
assert.deepEqual(lireParticipantsCSV('Alice\nBob\n'), ['Alice', 'Bob']);
assert.deepEqual(lireParticipantsCSV('Nom,Club\n"Alice ""A""",X'), ['Alice "A"']);
assert.throws(() => lireParticipantsCSV('"incomplet'));
assert.throws(() => lireParticipantsCSV('a'.repeat(101)));
const equipes = [{id:'a',nom:'=CMD()',emoji:'',couleur:''},{id:'b',nom:'Bob',emoji:'',couleur:''}];
const match = {id:1,journee:1,equipe1Id:'a',equipe2Id:'b',score1:'2',score2:'0'};
assert.equal(calculerClassement(equipes,[match])[0].pts,3);
assert.equal(calculerClassement(equipes,[{...match,score1:'-1'}])[0].mj,0);
assert.match(classementCSV(equipes,[match]), /'\=CMD/);
assert.equal(resultatSerie([{score1:'2',score2:'0'},{score1:'1',score2:'0'},{score1:'0',score2:'3'}],2).vainqueur,1);
assert.throws(() => prochaineRondeSuisse(equipes,[{...match,score1:''}],2));
console.log('Tests moteur, aller-retour, import CSV, classement et séries : OK');
const { prochainTourParcours, classementParcours, parcoursTermine } = charger('lib/parcours');
const { planifierMatchs } = charger('lib/planning');
const { tournoiEstTermine,classementTournoi }=charger('lib/resultats');
const { OPTIONS_V2,normaliserOptionsV2 }=charger('lib/options-v2');
for(const n of [2,3,4,5,7,8,15,16,31,32,63,64])for(let seed=0;seed<8;seed++){
  const es=Array.from({length:n},(_,i)=>({id:String(i),nom:`J${i}`,emoji:'',couleur:''}));
  let ms=[],tours=0;const pertes=new Map(es.map(e=>[e.id,0]));
  while(true){const prochain=prochainTourParcours('doubleElimination',es,ms);if(!prochain.length)break;
    assert.ok(++tours<100,'boucle de double élimination');
    const vus=new Set();
    for(const m of prochain){assert.ok(!vus.has(m.equipe1Id)&&!vus.has(m.equipe2Id));vus.add(m.equipe1Id);vus.add(m.equipe2Id);assert.ok(pertes.get(m.equipe1Id)<2&&pertes.get(m.equipe2Id)<2,'participant déjà éliminé');const gagne=((m.id*17+seed*31)%7)>2;m.score1=gagne?'2':'0';m.score2=gagne?'0':'2';const perdant=gagne?m.equipe2Id:m.equipe1Id;pertes.set(perdant,pertes.get(perdant)+1);}
    ms.push(...prochain);
  }
  assert.ok(parcoursTermine('doubleElimination',es,ms));
  assert.equal([...pertes.values()].filter(p=>p<2).length,1);
  assert.ok(ms.length===2*n-2||ms.length===2*n-1,`matchs double élimination ${n}: ${ms.length}`);
  assert.ok(pertes.get(classementParcours('doubleElimination',es,ms)[0].id)<2);
  const planning=planifierMatchs(ms,{terrains:3,duree:15,repos:7});
  for(let i=0;i<planning.length;i++)for(let j=i+1;j<planning.length;j++){
    const a=planning[i],b=planning[j],ma=ms.find(m=>m.id===a.matchId),mb=ms.find(m=>m.id===b.matchId);
    if(a.terrain===b.terrain)assert.ok(a.fin<=b.debut||b.fin<=a.debut);
    if([ma.equipe1Id,ma.equipe2Id].some(id=>id===mb.equipe1Id||id===mb.equipe2Id))assert.ok(a.fin+7<=b.debut||b.fin+7<=a.debut);
  }
}
for(const n of [2,4,8,16,32,64]){
 const es=Array.from({length:n},(_,i)=>({id:String(i),nom:`J${i}`,emoji:'',couleur:''}));let ms=[];
 for(let tour=0;tour<20;tour++){const suite=prochainTourParcours('consolante',es,ms);if(!suite.length)break;ms.push(...suite.map(m=>({...m,score1:'1',score2:'0'})));}
 assert.equal(ms.length,n===2?1:n*1.5-2);
 assert.ok(parcoursTermine('consolante',es,ms));assert.equal(classementParcours('consolante',es,ms)[0].id,'0');
}
assert.equal(resultatSerie([{score1:'',score2:''},{score1:'2',score2:'0'}],1).vainqueur,null);
assert.equal(normaliserOptionsV2({terrains:0,rondes:Infinity}).terrains,1);
assert.equal(calculerClassement(equipes,[match],{pointsVictoire:2,pointsDefaite:1})[0].pts,2);
assert.equal(calculerClassement(equipes,[],{exemptions:[{id:'b',ronde:1}]})[0].equipe.id,'b');
assert.equal(tournoiEstTermine('elimination',equipes,[{...match,score1:'',score2:''}]),false);
console.log('Tests parcours double élimination/consolante, planning et règles V2 : OK');
const { genererPartenairesTournants }=charger('lib/rotation');
const { repartirPoules }=charger('lib/tirages');
const { lireSauvegarde }=charger('lib/sauvegarde');
for(const n of [4,5,6,7,8,11,16,32]){
 const es=Array.from({length:n},(_,i)=>({id:String(i),nom:`J${i}`,niveau:i%5,emoji:'',couleur:'#123456'}));const ms=genererPartenairesTournants(es,8);
 assert.equal(ms.length,Math.floor(n/4)*8);
 for(let ronde=1;ronde<=8;ronde++){const ids=ms.filter(m=>m.journee===ronde).flatMap(m=>[...m.joueurs1Ids,...m.joueurs2Ids]);assert.equal(new Set(ids).size,ids.length);}
 const joues=ms.map(m=>({...m,score1:'2',score2:'0'}));assert.equal(calculerClassement(es,joues).reduce((s,l)=>s+l.mj,0),ms.length*4);
 const sauvegarde=lireSauvegarde(JSON.stringify({version:2,nomTournoi:'Test',sport:'padel',formatTournoi:'rotation',equipes:es,matchs:joues,matchsValides:[],optionsV2:OPTIONS_V2}));assert.equal(sauvegarde.matchs.length,ms.length);
 const groupes=repartirPoules(es,2,'equilibre');assert.ok(Math.abs(groupes[0].length-groupes[1].length)<=1);
}
assert.throws(()=>lireSauvegarde('{"version":1}'));
const exempleSauvegarde={
 version:2,nomTournoi:'Tournoi de contrôle',sport:'petanque',formatTournoi:'complet',
 equipes:[
  {id:'equipe-a',nom:'Équipe A',joueurs:['Alice','Bob'],capitaine:'Alice',position:2,poule:1,
   photo:'media-prive:u/tournois/test/photos/alice.webp',
   membresOrigine:[{id:'joueur-a',nom:'Alice',profilId:'11111111-1111-4111-8111-111111111111'},
                   {id:'joueur-b',nom:'Bob'}]},
  {id:'equipe-b',nom:'Équipe B',joueurs:['Chloé','Daniel']}],
 matchs:[{id:1,journee:1,equipe1Id:'equipe-a',equipe2Id:'equipe-b',score1:'13',score2:'7'}],
 matchsValides:[1,1,42],optionsV2:OPTIONS_V2
};
const restauration=lireSauvegarde(JSON.stringify(exempleSauvegarde));
assert.deepEqual(restauration.equipes[0].membresOrigine.map(m=>m.nom),['Alice','Bob'],
 'Restaurer la composition des équipes, pas seulement leurs noms');
assert.equal(restauration.equipes[0].membresOrigine[0].profilId,'11111111-1111-4111-8111-111111111111');
assert.equal(restauration.equipes[0].photo,exempleSauvegarde.equipes[0].photo);
assert.equal(restauration.equipes[0].position,2);
assert.equal(restauration.equipes[0].poule,1);
assert.deepEqual(restauration.matchsValides,[1],'Écarter les matchs inexistants et les doublons');
const fantome={...exempleSauvegarde,matchs:[{...exempleSauvegarde.matchs[0],equipe1Id:'inconnu'}]};
assert.throws(()=>lireSauvegarde(JSON.stringify(fantome)),/Participant de match inconnu/);
const imageExterne={...exempleSauvegarde,equipes:[{...exempleSauvegarde.equipes[0],photo:'https://tracking.invalid/image.png'},exempleSauvegarde.equipes[1]]};
assert.equal(lireSauvegarde(JSON.stringify(imageExterne)).equipes[0].photo,undefined);
const doublonOrigine={...exempleSauvegarde,equipes:[{...exempleSauvegarde.equipes[0],membresOrigine:[{id:'x',nom:'Alice'},{id:'x',nom:'Bob'}]},exempleSauvegarde.equipes[1]]};
assert.throws(()=>lireSauvegarde(JSON.stringify(doublonOrigine)),/membres dupliqués/);
const rotationValide={...exempleSauvegarde,formatTournoi:'rotation',
 equipes:[...exempleSauvegarde.equipes,{id:'joueur-c',nom:'Charlie'},{id:'joueur-d',nom:'Dora'}],
 matchs:[{id:2,journee:1,equipe1Id:'duo:equipe-a|equipe-b',equipe2Id:'duo:joueur-c|joueur-d',
  joueurs1Ids:['equipe-a','equipe-b'],joueurs2Ids:['joueur-c','joueur-d'],score1:'',score2:''}],
 matchsValides:[]};
assert.equal(lireSauvegarde(JSON.stringify(rotationValide)).matchs.length,1,
 'Ne pas casser les sauvegardes en doubles à partenaires tournants');
const sauvegardeAvancee={...exempleSauvegarde,cree:true,modePoules:'taillePoules',
 nombrePoules:3,taillePoules:6,qualifiesParPoule:1,
 podiumPhotoUrl:'media-prive:u/tournois/test/photos/podium.webp'};
const vAvancee=lireSauvegarde(JSON.stringify(sauvegardeAvancee));
assert.equal(vAvancee.cree,true);
assert.equal(vAvancee.modePoules,'taillePoules');
assert.equal(vAvancee.nombrePoules,3);
assert.equal(vAvancee.taillePoules,6);
assert.equal(vAvancee.qualifiesParPoule,1);
assert.equal(vAvancee.podiumPhotoUrl,sauvegardeAvancee.podiumPhotoUrl);
const finale={...exempleSauvegarde,matchs:[...exempleSauvegarde.matchs,
 {...exempleSauvegarde.matchs[0],id:100001,journee:2,score1:'',score2:''}]};
assert.deepEqual(lireSauvegarde(JSON.stringify(finale)).matchsPhaseFinale.map(m=>m.id),[100001]);
const legacySansOptions=lireSauvegarde(JSON.stringify(exempleSauvegarde));
assert.equal(legacySansOptions.cree,true,'Legacy backups preserve an existing competition by default');
const brouillonPoules={...exempleSauvegarde,formatTournoi:'poules',cree:false,matchs:[],matchsValides:[],poules:[]};
const lectureBrouillon=lireSauvegarde(JSON.stringify(brouillonPoules));
assert.equal(lectureBrouillon.cree,false);
assert.deepEqual(lectureBrouillon.poules,[],'Drafts without generated groups can be restored');
const brouillonRegle={...brouillonPoules,nombrePoules:5,taillePoules:3,qualifiesParPoule:1};
const brouillonRelu=lireSauvegarde(JSON.stringify(brouillonRegle));
assert.equal(brouillonRelu.nombrePoules,5);
assert.equal(brouillonRelu.taillePoules,3);
assert.equal(brouillonRelu.qualifiesParPoule,1);

assert.throws(()=>lireSauvegarde(JSON.stringify({...brouillonPoules,cree:true})),/Répartition des poules/);
const fauxPodium={...sauvegardeAvancee,podiumPhotoUrl:'https://tracking.invalid/podium.png'};
assert.equal(lireSauvegarde(JSON.stringify(fauxPodium)).podiumPhotoUrl,undefined);
const optionsInvalides={...sauvegardeAvancee,nombrePoules:-4,taillePoules:9000,qualifiesParPoule:Infinity};
const champsBornes=lireSauvegarde(JSON.stringify(optionsInvalides));
assert.equal(champsBornes.nombrePoules,2);assert.equal(champsBornes.taillePoules,4);assert.equal(champsBornes.qualifiesParPoule,2);
console.log('Tests rotation, tirages équilibrés et sauvegardes : OK');
for(const n of [4,5,8]){
 const es=Array.from({length:n},(_,i)=>({id:String(i),nom:`J${i}`,emoji:'',couleur:''}));let ms=[],exemptions=[];
 for(let ronde=1;ronde<=(n%2?n:n-1);ronde++){
  const tour=prochaineRondeSuisse(es,ms,ronde,exemptions.map(e=>e.id),{exemptions});
  if(tour.exemptId){assert.ok(!exemptions.some(e=>e.id===tour.exemptId));exemptions.push({id:tour.exemptId,ronde});}
  for(const m of tour.matchs)assert.ok(!ms.some(a=>[a.equipe1Id,a.equipe2Id].sort().join('|')===[m.equipe1Id,m.equipe2Id].sort().join('|')),'répétition suisse évitable');
  ms.push(...tour.matchs.map((m,i)=>({...m,score1:String((i+ronde)%3),score2:String(i%3)})));
 }
}
console.log('Tests appariements suisses et rotation des exemptions : OK');
const {reglesPourSport,erreurScoreSport}=charger('lib/sports');
assert.equal(erreurScoreSport('petanque',13,12,OPTIONS_V2),'');assert.ok(erreurScoreSport('petanque',14,12,OPTIONS_V2));
const badminton={...OPTIONS_V2,...reglesPourSport('badminton')};
assert.equal(erreurScoreSport('badminton',2,0,badminton,[{score1:'21',score2:'15'},{score1:'30',score2:'29'}]),'');
assert.ok(erreurScoreSport('badminton',2,0,badminton,[{score1:'21',score2:'20'},{score1:'21',score2:'15'}]));
console.log('Tests scores par discipline et manches gagnantes : OK');

const {statistiquesTournois}=charger('lib/statistiques');
const joueursStats=[{id:'a',profilId:'p1',nom:'A',emoji:'',couleur:''},{id:'b',profilId:'p2',nom:'B',emoji:'',couleur:''}];
const matchStats={id:1,journee:1,equipe1Id:'a',equipe2Id:'b',score1:'3',score2:'1'};
const bilanStats=statistiquesTournois([
 {id:'t1',sport:'football',donnees:{equipes:joueursStats,matchs:[matchStats],matchsValides:[],cree:true}},
 {id:'t2',sport:'football',donnees:{equipes:joueursStats,matchs:[matchStats],matchsValides:[1],cree:true}},
 {id:'t3',sport:'petanque',donnees:null}
]);
assert.equal(bilanStats.tournois,3);assert.equal(bilanStats.termines,1);assert.equal(bilanStats.brouillons,1);
assert.equal(bilanStats.participations,4);assert.equal(bilanStats.joueursIdentifies,2);
assert.equal(bilanStats.valides,1);assert.equal(bilanStats.tauxValidation,50);
assert.equal(statistiquesTournois([]).tauxValidation,0);
assert.equal(statistiquesTournois([{id:'t',sport:'suisse',donnees:{equipes:joueursStats,matchs:[matchStats],cree:true,formatTournoi:'suisse',optionsV2:{rondes:4}}}]).termines,0);
console.log('Tests statistiques : participations distinctes, validation et tournoi suisse incomplet : OK');

const {classementValideCSV,rencontresCSV}=charger('lib/export-tournoi');
const exportEquipes=[{id:'a',nom:'Alice',emoji:'',couleur:''},{id:'b',nom:'Bob',emoji:'',couleur:''},{id:'c',nom:'Charlie',emoji:'',couleur:''},{id:'d',nom:'=CMD()',emoji:'',couleur:''}];
const exportMatchs=[
 {id:1,journee:1,equipe1Id:'a',equipe2Id:'b',score1:'1',score2:'0'},
 {id:2,journee:1,equipe1Id:'c',equipe2Id:'d',score1:'100',score2:'0'},
 {id:3,journee:2,equipe1Id:'a',equipe2Id:'c',score1:'1',score2:'0'},
 {id:4,journee:2,equipe1Id:'b',equipe2Id:'d',score1:'0',score2:''},
 {id:5,journee:3,equipe1Id:'a',equipe2Id:'d',score1:'',score2:'',manches:[{score1:'0',score2:''}]},
 {id:6,journee:3,equipe1Id:'b',equipe2Id:'c',score1:'',score2:''}
];
const exportClassement=classementValideCSV('elimination',exportEquipes,exportMatchs,[1,2,3],OPTIONS_V2);
assert.match(exportClassement.split('\r\n')[1],/^"1";"Alice"/,'Final winner precedes high-scoring loser');
const sansValidation=classementValideCSV('complet',exportEquipes,[exportMatchs[1]],[],OPTIONS_V2);
assert.ok(sansValidation.split('\r\n').slice(1).every(l=>l.split(';')[2]==='"0"'),'Unconfirmed result excluded from standings');
const exportDetail=rencontresCSV(exportEquipes,exportMatchs,[1,3]);
assert.match(exportDetail,/"1";"0";"Validé"/);
assert.match(exportDetail,/"100";"0";"À confirmer"/);
assert.match(exportDetail,/"0";"";"Saisie en cours"/);
assert.match(exportDetail,/"Saisie en cours";"0–"/);
assert.match(exportDetail,/"À jouer"/);
assert.match(exportDetail,/"'=CMD\(\)"/);
assert.equal(exportDetail.split('\r\n').length,7);
assert.equal(exportMatchs[0].id,1,'Export never mutates fixtures');
const exportUi=fs.readFileSync(path.resolve(__dirname,'../app/tournoi/[id]/page.tsx'),'utf8');
assert.match(exportUi,/classementValideCSV\(formatTournoi,equipes,matchs,matchsValides,optionsV2\)/);
assert.match(exportUi,/archiverAvantChargementCloud\(localStorage,tournoiId,userId,JSON.stringify\(actuel.copie\)\);\s*setArchiveDisponible\(true\);\s*setNomTournoi/,'Restore archives before replacing current results');
console.log('Exports : classement selon le format, scores validés, rencontres détaillées et restauration protégée : OK');

assert.match(exportUi,/const actuel=contexteRestauration.current/,'A delayed file read archives the latest committed snapshot');
assert.match(exportUi,/actuel.tournoiId!==tournoiId\|\|actuel.userId!==userId/,'A delayed restoration cannot cross account or route');

const {rencontresValidees,progressionValidation}=charger('lib/resultats');
assert.equal(rencontresValidees(exportMatchs,[1,1,4,999]).length,1);
assert.deepEqual(rencontresValidees(exportMatchs,[1,2,3]).map(m=>m.id),[1,2,3]);
assert.equal(progressionValidation(2,2,false),99,'A round awaiting another phase is not a finished tournament');
assert.equal(progressionValidation(199,200,false),99,'Rounding does not claim completion');
assert.equal(progressionValidation(0,0,false),0);
assert.equal(progressionValidation(1,4,false),25);
assert.equal(progressionValidation(4,4,true),100);
assert.match(exportUi,/classementTournoi\(formatTournoi, equipes, matchsConfirmes, optionsV2\)/,'Displayed standings exclude unconfirmed scores');
assert.match(exportUi,/progressionValidation\(nombreValides,Math.max\(totalMatchsTheorique,matchs.length\),termine\)/,'Header measures validation, not data entry');

// A confirmed knockout tournament must contain a complete, coherent bracket.
{
 const participants=['a','b','c','d'].map(id=>({id,nom:id,emoji:'',couleur:''}));
 const demi1={id:100001,journee:1,equipe1Id:'a',equipe2Id:'b',score1:'2',score2:'0'};
 const demi2={id:100002,journee:1,equipe1Id:'c',equipe2Id:'d',score1:'1',score2:'0'};
 const finale={id:100003,journee:2,equipe1Id:'a',equipe2Id:'c',score1:'0',score2:'1'};
 const complet=[demi1,demi2,finale],valides=complet.map(m=>m.id);
 assert.equal(tournoiEstTermine('elimination',participants,[demi1],undefined,[demi1.id]),false,'A partial first round is not a final');
 assert.equal(tournoiEstTermine('elimination',participants,complet,undefined,valides),true);
 assert.equal(tournoiEstTermine('elimination',participants,complet,undefined,valides.slice(0,2)),false);
 assert.equal(tournoiEstTermine('elimination',participants,[demi1,demi2,{...finale,equipe2Id:'d'}],undefined,valides),false,'A loser cannot advance');
 assert.equal(tournoiEstTermine('elimination',participants,[demi1,{...demi2,score1:'0'},finale],undefined,valides),false,'No draw in a knockout round');
 assert.equal(tournoiEstTermine('elimination',participants,[demi1,demi2,{...finale,journee:3}],undefined,valides),false,'No missing round');
 assert.equal(tournoiEstTermine('poulesFinale',participants,[{...demi1,id:1},finale],undefined,[1,finale.id]),true,'Two qualified teams may play a single final');
 console.log('Validation des tableaux éliminatoires : OK');
}

{
 const {modifierEquipeEnCours,modificationAffecteTirage,actualiserEquipesPoules}=charger('lib/modification-equipe');
 const a={id:'a',nom:'Seb',emoji:'🎯',couleur:'#3B82F6'};
 const b={id:'b',nom:'Yann',emoji:'🎯',couleur:'#3B82F6'};
 const c={id:'c',nom:'Vero',emoji:'🎯',couleur:'#3B82F6'};
 const mod={...a,photo:'data:image/jpeg;base64,AA==',niveau:1,position:1,poule:undefined,joueurs:[]};
 assert.equal(modificationAffecteTirage(a,mod),false,'Photo and default placement must not recalculate');
 assert.equal(modificationAffecteTirage(a,{...mod,niveau:3}),true,'Changed level can require new draw');
 assert.equal(modificationAffecteTirage(a,{...mod,poule:2}),true,'Changed pool requires new draw');
 assert.equal(modificationAffecteTirage(a,{...mod,position:4}),true,'Changed position requires new draw');
 const nouveau=modifierEquipeEnCours(a,mod);
 const poules=[{id:'p1',terrain:'Table 1',equipes:[a,b]},{id:'p2',terrain:'Table 2',equipes:[c]}];
 const maj=actualiserEquipesPoules(poules,[nouveau,b,c]);
 assert.deepEqual(maj.map(p=>p.equipes.map(e=>e.id)),[['a','b'],['c']]);
 assert.equal(maj[0].terrain,'Table 1');assert.equal(maj[0].equipes[0].photo,mod.photo);
 assert.equal(poules[0].equipes[0].photo,undefined,'Original snapshot unchanged');
 const source=fs.readFileSync('app/tournoi/[id]/page.tsx','utf8');
 assert.match(source,/modificationParticipantsAutorisee && structureChange/);
 assert.match(source,/Conserver le tirage et revenir aux matchs/);
 const modal=fs.readFileSync('components/TeamModal.tsx','utf8');
 assert.match(modal,/PHOTO_MAX_DIMENSION = 320/);
 assert.match(modal,/PHOTO_MAX_DATA_LENGTH = 80_000/);
 console.log('Modification avatar : tirage stable, poules synchronisées, photo limitée : OK');
}
{
 const {actionChrono,temps,projection,adapter,objectif}=charger('lib/tempo');
 const {normaliserOptionsV2}=charger('lib/options-v2');
 const {planifierMatchs}=charger('lib/planning');
 let c=actionChrono(undefined,'jouer',1000);
 c=actionChrono(c,'pause',61000);
 assert.equal(temps(c,100000),60000);
 c=normaliserOptionsV2(JSON.parse(JSON.stringify({chrono:actionChrono(c,'jouer',101000)}))).chrono;
 assert.equal(temps(c,111000),70000);
 assert.equal(temps(actionChrono(c,'fin',121000),150000),80000);
 const o=normaliserOptionsV2({duree:10,terrains:2,score:'sets',setsGagnants:3});
 const ms=charger('lib/tournoi').genererMatchsElimination(Array.from({length:8},(_,id)=>({id:String(id)})));
 assert.deepEqual(projection(ms,[],o,'elimination',8,0),{minutes:40,nombre:7});
 ms[0].score1='0';ms[1].manches=[{score1:'1',score2:''}];
 const avant=JSON.stringify(ms);
 const n=normaliserOptionsV2(adapter(ms,[ms[0].id],o,{...o,terrains:1,duree:6,setsGagnants:1}));
 assert.equal(objectif(ms[1],n),3);
 assert.equal(objectif(ms[2],n),1);
 assert.deepEqual(planifierMatchs(ms,n).slice(0,2),planifierMatchs(ms,o).slice(0,2));
 assert.equal(JSON.stringify(ms),avant);
}
{
 const {projection}=charger('lib/tempo');
 const {OPTIONS_V2}=charger('lib/options-v2');
 const {prochainTourParcours}=charger('lib/parcours');
 const eq=Array.from({length:8},(_,id)=>({id:String(id)}));
 const tour=prochainTourParcours('doubleElimination',eq,[]);
 const estimation=projection(tour,[],{...OPTIONS_V2,duree:10,terrains:4},'doubleElimination',8,0);
 assert.equal(estimation.nombre,15);
 assert.equal(estimation.finalePossible,true);
 const finale=[{equipe1Id:'0',equipe2Id:'1',id:1,journee:1,branche:'principale'},{equipe1Id:'0',equipe2Id:'1',id:2,journee:2,branche:'finale'}];
 assert.equal(projection(finale,[1],OPTIONS_V2,'doubleElimination',2,0).finalePossible,true);
 const reset=projection([...finale,{equipe1Id:'0',equipe2Id:'1',id:3,journee:3,branche:'finale'}],[1,2],OPTIONS_V2,'doubleElimination',2,0);
 assert.equal(reset.nombre,1);
 assert.ok(!reset.finalePossible);
 assert.ok(estimation.minutes>=60);
}

for(let n=4;n<=32;n++){
 const joueurs=Array.from({length:n},(_,i)=>({id:String(i)}));
 const rencontres=genererPartenairesTournants(joueurs,32);
 let avant=new Set();
 const cycle=new Set();
 for(let tour=1;tour<=32;tour++){
  const paires=rencontres.filter(m=>m.journee===tour).flatMap(m=>[m.joueurs1Ids,m.joueurs2Ids]).map(d=>[...d].sort().join('|'));
  for(const duo of paires){
   assert.ok(!avant.has(duo),'Même duo deux fois de suite à '+n+' joueurs');
   if(n%4<=1&&tour<=n-1+n%4){assert.ok(!cycle.has(duo));cycle.add(duo)}
  }
  avant=new Set(paires);
 }
}
