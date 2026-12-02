const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');const modules=new Map();function load(file){if(modules.has(file))return modules.get(file).exports;const m={exports:{}};modules.set(file,m);new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(id=>id.startsWith('@/')?load(id.slice(2)+'.ts'):require(id),m,m.exports);return m.exports;}
const{texteDepuisTournoi,appliquerPersonnalisation,dateAffiche}=load('lib/affiche.ts');const {normaliserOptionsV2}=load('lib/options-v2.ts');
const source={optionsV2:{depart:'2026-11-20T14:30',lieu:'Boulodrome',organisateur:'Club'}};const base=texteDepuisTournoi('Notre tournoi',source,'Mon compte');assert.equal(base.lieu,'Boulodrome');assert.equal(base.organisateur,'Club');assert.equal(base.date,source.optionsV2.depart);assert.equal(appliquerPersonnalisation(base,{date:'',lieu:'',titre:'Titre personnalisé'}).date,base.date,'old blank poster fields do not hide tournament metadata');assert.equal(appliquerPersonnalisation(base,{version:2,modifications:{lieu:''}}).lieu,'','intentional clearing is preserved');const suivant=texteDepuisTournoi('Notre tournoi',{optionsV2:{...source.optionsV2,depart:'2026-11-21T16:00'}});assert.equal(appliquerPersonnalisation(suivant,{version:2,modifications:{lieu:'Mon terrain'}}).date,'2026-11-21T16:00','unmodified fields follow current tournament settings');assert.equal(appliquerPersonnalisation(base,{version:2,modifications:{logo:'https://untrusted.invalid/picture'}}).logo,'');assert.ok(dateAffiche(base.date,'fr-FR').includes('novembre'));assert.ok(dateAffiche(base.date,'en-GB').includes('November'));assert.ok(dateAffiche(base.date,'nl-BE').includes('november'));const options=normaliserOptionsV2({...source.optionsV2,lieu:' Boulodrome '});assert.equal(options.lieu,'Boulodrome');assert.equal(options.depart,source.optionsV2.depart);const{urlPubliqueTournoi}=load('lib/url-publique.ts');assert.equal(urlPubliqueTournoi('abc','inscriptions'),'https://tourneo-v2-test.vercel.app/inscriptions/abc');
const {campagneDisponible,joursAvantTournoi,normaliserCampagne}=load('lib/campagne-affiche.ts');
const maintenant=new Date(2026,11,1,23,55),etat={ouvert:true,capacite:32,occupees:29,echeance:null,demarre:false,verifieA:maintenant.getTime()};
assert.equal(joursAvantTournoi('2026-12-02T00:01',maintenant),1);
assert.deepEqual(campagneDisponible('compte','2026-12-08T14:00',maintenant,null,false),{cle:'J-{0}',nombre:7});
assert.deepEqual(campagneDisponible('compte','2026-12-01T14:00',maintenant,null,false),{cle:'C’est aujourd’hui !'});
assert.equal(campagneDisponible('compte','2026-11-30T14:00',maintenant,null,false),null);
assert.deepEqual(campagneDisponible('places','',maintenant,etat,true),{cle:'Plus que {0} places',nombre:3});
assert.deepEqual(campagneDisponible('places','',maintenant,{...etat,occupees:31},true),{cle:'Dernière place disponible'});
for(const e of [null,{...etat,occupees:32},{...etat,occupees:10},{...etat,ouvert:false},{...etat,demarre:true},{...etat,verifieA:etat.verifieA-61000},{...etat,echeance:'2026-11-30T14:00'}])assert.equal(campagneDisponible('places','',maintenant,e,true),null);
assert.equal(campagneDisponible('ouverture','',maintenant,etat,false),null);assert.equal(normaliserCampagne('fake'),'standard');
const {recompensesAffiche,normaliserCelebration}=load('lib/celebration-affiche.ts');
const joueurs=['a','b','c','d'].map(id=>({id,nom:id,emoji:'',couleur:'#fff'}));
const m=(id,journee,equipe1Id,equipe2Id,score1='2',score2='0')=>({id,journee,equipe1Id,equipe2Id,score1,score2});
const coupe=[m(1,1,'a','b'),m(2,1,'c','d'),m(3,2,'c','a')];
const finale=recompensesAffiche('elimination',joueurs,coupe,[1,2,3]);assert.equal(finale.champion.equipe.id,'c');assert.deepEqual(finale.finalistes.map(l=>l.equipe.id),['c','a']);assert.equal(finale.podium.length,0);
assert.equal(recompensesAffiche('elimination',joueurs,coupe,[1,2]).termine,false);
assert.equal(recompensesAffiche('complet',joueurs,[m(1,1,'a','b')],[1]).termine,false);
const ligue=[m(1,1,'a','b'),m(2,1,'c','d'),m(3,2,'a','c'),m(4,2,'b','d'),m(5,3,'a','d'),m(6,3,'b','c')];
assert.deepEqual(recompensesAffiche('complet',joueurs,ligue,[1,2,3,4,5,6]).podium.map(l=>l.equipe.id),['a','b','c']);
const egalites=ligue.map(x=>({...x,score1:'1',score2:'1'}));assert.equal(recompensesAffiche('complet',joueurs,egalites,[1,2,3,4,5,6]).champion,null);
assert.equal(normaliserCelebration('fake'),'standard');
const {supportsAnimation,lotEquipesAffiche}=load('lib/affiche-animation.ts');
const supports=supportsAnimation(joueurs,[m(1,1,'a','b','',''),m(2,2,'a','c','1',''),m(3,3,'b','d','',''),m(4,4,'a','unknown','','')],[3]);
assert.equal(supports.filter(s=>s.type==='equipe').length,4);assert.deepEqual(supports.filter(s=>s.type==='rencontre').map(s=>s.noms),[['a','b']]);
const {planifierPack}=load('lib/pack-communication.ts');
const choix={annonces:true,animation:true,resultats:true,pronostics:true,partenaires:true,impression:true,surPlace:false};
const pp={donnees:{equipes:joueurs,matchs:[],matchsValides:[],formatTournoi:'complet'},texte:{...base,date:'2026-12-08T14:00'},dateReelle:'2026-12-08T14:00',maintenant,inscriptions:etat,pronostics:{actif:true,mode:'vainqueur',ferme:false},liens:{inscriptions:'https://test/inscriptions',resultats:'https://test/partage',pronostics:'https://test/pronostics'},choix,sponsors:['logo'],sport:'Football',tr:s=>s,trNombre:(s,n)=>s.replace('{0}',n),dateFormatee:'8 décembre',locale:'fr-FR'};
const avant=planifierPack(pp);assert.equal(new Set(avant.map(p=>p.nom)).size,avant.length);assert.ok(avant.some(p=>p.nom==='flyers-a6'));assert.ok(avant.some(p=>p.nom==='dernieres-places'));assert.ok(avant.some(p=>p.modele==='partenaires'));assert.ok(!avant.some(p=>p.modele==='resultats'));
const ferme=planifierPack({...pp,inscriptions:{...etat,ouvert:false},pronostics:{actif:true,mode:'vainqueur',ferme:true}});assert.ok(!ferme.some(p=>p.modele==='inscriptions'||p.modele==='pronostics'));
const apres=planifierPack({...pp,donnees:{...pp.donnees,cree:true,termine:true,matchs:coupe,matchsValides:[1,2,3],formatTournoi:'elimination'}});assert.ok(apres.some(p=>p.nom==='champion-story'));assert.ok(apres.some(p=>p.nom==='finalistes-publication'));assert.ok(!apres.some(p=>p.modele==='inscriptions'||p.modele==='pronostics'||p.modele==='animation'&&p.contexte.animation?.type!=='score'));
const {crc32,zipPack}=load('lib/zip-pack.ts');assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
(async()=>{const z=await zipPack([{nom:'test.txt',contenu:new Blob(['Tourneo'])},{nom:'second.txt',contenu:new Blob(['équipe'])}]);const b=Buffer.from(await z.arrayBuffer());assert.equal(b.readUInt32LE(0),0x04034b50);assert.equal(b.readUInt32LE(b.length-22),0x06054b50);assert.equal(b.readUInt16LE(b.length-12),2);await assert.rejects(zipPack([{nom:'../bad',contenu:new Blob(['x'])}]));await assert.rejects(zipPack([{nom:'a',contenu:new Blob(['x'])},{nom:'a',contenu:new Blob(['y'])}]));})().catch(e=>{console.error(e);process.exitCode=1;});
const scores=supportsAnimation(joueurs,[m(1,1,'a','b','0','0'),m(2,2,'a','c','2','1'),m(3,3,'b','d','1','')],[1,3]);assert.deepEqual(scores.filter(s=>s.type==='score').map(s=>s.score),[['0','0']]);assert.equal(scores.filter(s=>s.type==='rencontre').length,0);
const grands=supportsAnimation(Array.from({length:29},(_,i)=>({id:String(i),nom:'Équipe '+i})),[],[]);assert.deepEqual([1,2,3].map(n=>lotEquipesAffiche(grands,n).length),[12,12,5]);assert.equal(new Set([1,2,3].flatMap(n=>lotEquipesAffiche(grands,n).map(s=>s.id))).size,29);
const groupe=planifierPack({...pp,choix:{...choix,carre:true,lotEquipe:2},donnees:{...pp.donnees,equipes:Array.from({length:29},(_,i)=>({id:String(i),nom:'Équipe '+i}))}});assert.equal(groupe.filter(x=>x.nom.startsWith('participant-lot-2-')).length,12);assert.ok(groupe.some(x=>x.nom==='inscriptions-carre'));assert.ok(!groupe.some(x=>x.nom==='presentation-participant'));
assert.ok(apres.some(p=>p.nom==='score-valide'&&p.contexte.animation.score.join('-')==='2-0'));
const dipl=supportsAnimation(joueurs,[m(1,1,'a','b','0','0'),m(2,2,'c','d','1','0')],[1]);assert.deepEqual(dipl.filter(s=>s.type==='diplome').map(s=>s.id),['diplome:a','diplome:b']);
const avecDiplomes=planifierPack({...pp,choix:{...choix,diplomes:true},donnees:{...pp.donnees,cree:true,matchs:coupe,matchsValides:[1,2,3],formatTournoi:'elimination'}});assert.equal(avecDiplomes.filter(p=>p.nom.startsWith('diplome-')).length,4);assert.ok(avecDiplomes.filter(p=>p.nom.startsWith('diplome-')).every(p=>p.format==='A4'));
assert.equal(planifierPack({...pp,choix:{...choix,diplomes:true}}).filter(p=>p.nom.startsWith('diplome-')).length,0);
const {selectionSupportAffiche,parametresSupportAffiche,parametresResultatsAffiche,normaliserRetourAffiche,normaliserAnimationAffiche}=load('lib/raccourcis-affiche.ts');
const cible={id:'equipe:équipe & 2',type:'equipe',noms:['Équipe 2']};const params=parametresSupportAffiche(cible,'classement'),relecture=new URLSearchParams(params.toString());
assert.equal(relecture.get('support'),cible.id);assert.equal(relecture.get('retour'),'classement');assert.equal(relecture.get('format'),'social');
assert.equal(selectionSupportAffiche([cible],'equipe',cible.id),cible);assert.equal(selectionSupportAffiche([cible],'equipe','equipe:absente'),undefined);assert.equal(selectionSupportAffiche([cible],'score',cible.id),undefined);assert.equal(selectionSupportAffiche([cible],'equipe',''),cible);
const scoreLien=parametresSupportAffiche({id:'match:12',type:'score',noms:['a','b'],score:['0','0']},'matchs');assert.equal(scoreLien.get('format'),'carre');assert.equal(selectionSupportAffiche([{id:'match:12',type:'rencontre',noms:['a','b']}],'score',scoreLien.get('support')),undefined);
assert.equal(parametresResultatsAffiche('champion').get('celebration'),'champion');assert.equal(normaliserRetourAffiche('https://external.invalid'),'matchs');assert.equal(normaliserAnimationAffiche('bad'),'equipe');
const organisateur=fs.readFileSync('app/tournoi/[id]/page.tsx','utf8'),editeur=fs.readFileSync('app/tournoi/[id]/affiche/page.tsx','utf8');assert.ok(organisateur.includes("parametresSupportAffiche(support,'matchs')"));assert.ok(organisateur.includes("parametresSupportAffiche(support,'classement')"));assert.ok(editeur.includes("setSupportId(demande.get('support')||'')"));assert.ok(editeur.includes('selectionSupportAffiche(optionsAnimation,typeAnimation,supportId)'));
const {clePhotoAffiche}=load('lib/photos-affiches-locales.ts');assert.notEqual(clePhotoAffiche('compte-a','tournoi'),clePhotoAffiche('compte-b','tournoi'));assert.notEqual(clePhotoAffiche('compte-a','tournoi-1'),clePhotoAffiche('compte-a','tournoi-2'));
const packUI=fs.readFileSync('components/PackCommunication.tsx','utf8');assert.ok(packUI.includes("photos:false"));assert.ok(packUI.includes("choix.photos&&plan.contexte.animation?.type==='equipe'"));assert.ok(packUI.includes('clePhotoAffiche(auth.data.user.id,id)'));
const {bilanAffiche,legendeBilan}=load('lib/bilan-affiche.ts');const bilan=bilanAffiche(joueurs,[m(1,1,'a','b','0','0'),m(2,2,'a','c','4','2'),m(3,3,'b','d','100','1')],[1,2]);assert.deepEqual(bilan,{participants:3,rencontres:2,points:6,meilleurScore:4});assert.equal(bilanAffiche(joueurs,[],[]),null);assert.ok(legendeBilan(bilan,s=>s,false).startsWith('BILAN PROVISOIRE'));
const {normaliserAccentAffiche,accentArena:accentClubTest}=load('lib/affiche-arena.ts');const {normaliserFavoriAffiche,cleFavoriAffiche}=load('lib/favori-affiche.ts');assert.equal(normaliserAccentAffiche('#000000'),'');assert.equal(normaliserAccentAffiche('#ff9dae'),'#FF9DAE');assert.equal(accentClubTest('resultats','arena','#FF9DAE'),'#FF9DAE');assert.deepEqual(normaliserFavoriAffiche({style:'__proto__',accent:'url(x)'}),{style:'arena',accent:''});assert.notEqual(cleFavoriAffiche('a'),cleFavoriAffiche('b'));assert.ok(apres.some(p=>p.nom==='bilan-en-chiffres'&&p.contexte.bilan.rencontres===3));
const {signerPublication,SITE_TOURNEO,LOGO_OFFICIEL_TOURNEO,LIEN_ANDROID_TOURNEO}=load('lib/marque-tourneo.ts');
assert.equal(SITE_TOURNEO,'www.tourneo.org');assert.equal(LOGO_OFFICIEL_TOURNEO,'/tourneo-officiel.png');const signee=signerPublication('Match 3 – 1',s=>s);assert.equal(signee,'Match 3 – 1\n\nCréé avec Tourneo · https://tourneo.org\nAndroid · Google Play : '+LIEN_ANDROID_TOURNEO);assert.equal(signerPublication(signee,s=>s),signee);assert.ok(apres.every(p=>p.legende.includes('https://tourneo.org')&&p.legende.endsWith(LIEN_ANDROID_TOURNEO)));assert.ok(apres.every(p=>!p.lien||p.legende.includes(p.lien)));
const tv=fs.readFileSync('components/EcranTV.tsx','utf8');assert.ok(tv.includes('src={LOGO_OFFICIEL_TOURNEO}'));assert.ok(!tv.includes('tournoi?.logo||"/tourneo-icon.png"'));assert.ok(tv.includes('src={tournoi.logo}'));
const {planifierCarrousel}=load('lib/carrousel-communication.ts');const slides=planifierCarrousel(apres);assert.ok(slides.length>=2&&slides.length<=8);assert.ok(slides.every((p,i)=>p.format==='social'&&p.nom.startsWith('carrousel-'+String(i+1).padStart(2,'0'))&&p.legende.includes(LIEN_ANDROID_TOURNEO)));assert.ok(!slides.some(p=>p.nom.includes('diplome')||p.nom.includes('flyers')));assert.ok(slides.some(p=>p.nom.includes('champion')));assert.equal(planifierCarrousel([]).length,0);
const poster=fs.readFileSync('lib/affiche.ts','utf8');
const {FORMATS_AFFICHE}=load('lib/affiche.ts'),{STYLES_AFFICHE,normaliserStyleAffiche,accentArena}=load('lib/affiche-arena.ts');
assert.deepEqual(FORMATS_AFFICHE.story,[1080,1920]);assert.deepEqual(FORMATS_AFFICHE.carre,[1080,1080]);assert.equal(Object.keys(STYLES_AFFICHE).length,6);assert.equal(normaliserStyleAffiche('unknown'),'arena');assert.equal(normaliserStyleAffiche('__proto__'),'arena');assert.equal(normaliserStyleAffiche('esport'),'esport');assert.equal(new Set(Object.keys(STYLES_AFFICHE).map(s=>accentArena('inscriptions',s))).size,6);
assert.match(poster,/c.translate\(0,\(hauteur-H\)\/2\)/,'Story reserves margins for platform overlays');
const flyer=fs.readFileSync('lib/flyers-a6.ts','utf8');
const pronostics=fs.readFileSync('lib/affiche-pronostics.ts','utf8');
assert.ok(poster.includes('contexte?.liens&&!qri'),'A QR poster should not repeat raw technical URLs');
assert.ok(poster.includes('contexte?.liens?.photos'),'Photos remain accessible as a readable link');
assert.ok(!flyer.includes('HOTE_PUBLIC_V2'),'A6 flyer does not print a technical deployment hostname');
assert.ok(!pronostics.includes('HOTE_PUBLIC_V2'),'Prediction poster does not print a technical deployment hostname');
assert.ok(flyer.includes("tr('Créez. Jouez. Gagnez.')"),'A6 flyer uses Tourneo signature');
assert.ok(pronostics.includes("tr('Créez. Jouez. Gagnez.')"),'Prediction poster uses Tourneo signature');
console.log('Affiches : métadonnées du tournoi, anciennes personnalisations vides, retouches volontaires, langues et QR sur adresse publique V2 : OK');

 // Brand signature is consistent and resilient, including a failed logo load.
 {const {peindreMarqueTourneo}=load('lib/affiche-arena.ts');const drawn=[],images=[];
 const c={save(){},restore(){},beginPath(){},moveTo(){},arcTo(){},closePath(){},fill(){},clip(){},fillRect(){},drawImage(...a){images.push(a)},fillText(...a){drawn.push(a)}};
 peindreMarqueTourneo(c,{width:200,height:100},0,0,760,120,'Créez. Jouez. Gagnez.');
 assert.equal(images.length,1);assert.equal(images[0][0].width,200);assert.equal(images[0][3]/images[0][4],2,'official logo preserves proportions');assert.equal(drawn[0][0],'Tourneo');assert.equal(drawn[1][0],'Disponible sur Android');assert.equal(drawn[2][0],'www.tourneo.org');assert.ok(drawn.every(a=>a[3]>0));
 peindreMarqueTourneo(c,{width:0,height:0},0,0,760,120,'');assert.equal(images.length,1);
 }

assert.match(editeur,/canvas\.toBlob\(/,'Poster preview uses compressed binary data');
assert.match(editeur,/new File\(\[rendu\.blob\]/,'Share reuses the already generated PNG');
assert.match(editeur,/URL\.revokeObjectURL\(image\)/,'Canceled renders release memory');
assert.match(editeur,/rendu\.id===id&&rendu\.signature===signature/,'An export cannot reuse the previous tournament');

const simple=fs.readFileSync('app/tournoi/[id]/affiche/page.tsx','utf8');assert.ok(simple.indexOf('className="tourneo-poster-preview-area"')<simple.indexOf('id="poster-personnalisation"'),'Preview comes before optional controls');assert.match(simple,/setPersonnalisation\(false\)/);assert.match(simple,/function modeleStandard\(\)/);assert.match(simple,/verifierPartageAffiche\(id\)/);assert.match(fs.readFileSync('lib/partage-affiche.ts','utf8'),/fetch\('\/api\/partage\?id='/);assert.match(fs.readFileSync('lib/affiche.ts','utf8'),/peindreAnnonceImprimable\(c,H/);

const {themeSelonFormat}=load('lib/affiche-arena.ts');assert.equal(themeSelonFormat('A4'),'clair');assert.equal(themeSelonFormat('flyersA6'),'clair');assert.equal(themeSelonFormat('social'),'sombre');assert.equal(themeSelonFormat('story','clair'),'clair');assert.equal(themeSelonFormat('A3','sombre'),'sombre');

// Regression: all results use the same editorial renderer, certificates preserve the brand and stay on canvas.
assert.ok(poster.includes("['resultats'].includes(modele)||['social','story','carre'].includes(format)"),'All results and digital formats use the editorial renderer');
{const {peindreDiplome}=load('lib/affiche-diplome.ts');const {appliquerThemeAffiche}=load('lib/affiche-arena.ts');for(const H of [1240,1550,1754,1800])for(const theme of ['clair','sombre']){
 const drawn=[],images=[];const c={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},arcTo(){},closePath(){},fill(){},stroke(){},strokeRect(){},fillRect(){},measureText(s){return {width:s.length*18}},drawImage(...a){images.push(a)},fillText(...a){drawn.push(a)}};
 appliquerThemeAffiche(c,theme);const im={width:200,height:200};peindreDiplome(c,H,{titre:'Tournoi des amis',date:'Samedi 21 novembre',lieu:'Calais',message:'',logo:'',organisateur:'Club'},im,im,im,[im,im],s=>s,{animation:{type:'diplome',id:'diplome:a',noms:['Une équipe avec un nom particulièrement long']}});
 assert.ok(drawn.some(a=>a[0]==='Tourneo'));assert.ok(drawn.some(a=>a[0]==='www.tourneo.org'));assert.ok(drawn.some(a=>a[0]==='Disponible sur Android'));assert.ok(drawn.every(a=>a[2]>=0&&a[2]<=H));assert.ok(images.every(a=>a[2]>=0&&a[2]+a[4]<=H));
}}

const {destinationCommunication}=load('lib/raccourcis-affiche.ts');
const ciblePack=destinationCommunication('/tournoi/abc/affiche?modele=inscriptions#pack-communication','abc');
assert.equal(ciblePack.destination,'affiche');assert.equal(ciblePack.pack,true);assert.equal(ciblePack.parametres.get('retour'),'affiches');
assert.equal(destinationCommunication('/tournoi/abc/affiches/resultats','abc').destination,'affiches/resultats');
for(const lien of ['https://outside.test/tournoi/abc/affiche','/tournoi/autre/affiche','/tournoi/abc/supprimer','/tournoi/abc/inscriptions#pack-communication','/tournoi/abc/affiche#autre'])assert.equal(destinationCommunication(lien,'abc'),null);
assert.ok(organisateur.includes("surPartage={() => void preparerSupport('affiche',parametresResultatsAffiche())}"));
assert.ok(organisateur.includes('verrouSupport.current=true'));
assert.ok(organisateur.includes('destinationCommunication(href,tournoiId)'));
assert.ok(packUI.includes('annule.current||!vivant.current||configurationRef.current!==configuration'));
assert.ok(packUI.includes('Annuler la préparation'));
const inscriptionUI=fs.readFileSync('app/tournoi/[id]/inscriptions/page.tsx','utf8');
assert.ok(inscriptionUI.includes("a.download='tourneo-qr-inscription.svg'"));
assert.ok(inscriptionUI.includes('marginSize={4}'));
assert.ok(inscriptionUI.includes('URL.revokeObjectURL(url)'));

const casAffiche=supportsAnimation(joueurs,[{...m(11,1,'a','b','',''),manches:[{score1:'1',score2:''}]},{...m(12,1,'c','d','',''),joueurs1Ids:[],joueurs2Ids:[]}],[]);
assert.deepEqual(casAffiche.filter(s=>s.type==='rencontre').map(s=>s.id),['match:12'],'Partial set match is not announced, empty legacy player arrays fall back to teams');

assert.equal(destinationCommunication('/tournoi/abc/affiche?message=a%3Fb#pack-communication','abc').parametres.get('message'),'a?b');
assert.equal(destinationCommunication('/tournoi/abc/affiche','abc').parametres.get('retour'),'affiches');
