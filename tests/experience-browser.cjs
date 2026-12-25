const {expert:experienceExpert,simple:experienceSimple}=require('./fixtures-experience.cjs');
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs'),{chromium}=require('playwright'),ts=require('typescript');const cache=new Map();function load(file){if(cache.has(file))return cache.get(file).exports;const m={exports:{}};cache.set(file,m);new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(id=>id.startsWith('@/')?load(id.slice(2)+'.ts'):require(id),m,m.exports);return m.exports;}
const{genererMatchs}=load('lib/tournoi.ts'),{OPTIONS_V2}=load('lib/options-v2.ts');const root='http://127.0.0.1:3214',uid='a1100000-0000-4000-8000-000000000001',tid='a2200000-0000-4000-8000-000000000001';
(async()=>{let browser;const server=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port','3214'],{env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',NEXT_PUBLIC_SUPABASE_URL:'https://kmjfmjhdnokkaiolxiin.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test'},stdio:['ignore','pipe','pipe']});server.stderr.on('data',d=>process.stderr.write(String(d)));try{await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('startup timeout')),45000);server.stdout.on('data',d=>{if(String(d).includes('Ready')){clearTimeout(t);ok();}});server.on('exit',n=>no(Error('server '+n)));});browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{})});for(const width of(process.env.TEST_WIDTHS?process.env.TEST_WIDTHS.split(',').map(Number):[320,390,768,1366])){const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500,locale:'fr-FR'});await ctx.addInitScript(({uid})=>{if(sessionStorage.getItem('guest'))return;const token=btoa(JSON.stringify({alg:'HS256'}))+'.'+btoa(JSON.stringify({sub:uid,exp:Math.floor(Date.now()/1000)+3600}))+'.fixture';localStorage.setItem('sb-kmjfmjhdnokkaiolxiin-auth-token',JSON.stringify({access_token:token,refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:uid,aud:'authenticated'}}));},{uid});const equipes=Array.from({length:8},(_,i)=>({id:'j'+i,nom:'Joueur '+i,emoji:'',couleur:'#123456'})),matchs=genererMatchs(equipes);matchs[0].score1='13';matchs[0].score2='7';let db={id:tid,user_id:uid,nom:'Tournoi convivial',sport:'petanque',created_at:'2026-01-01T12:00:00Z',revision:1,donnees:{cree:true,equipes,matchs,matchsValides:[1],formatTournoi:'complet',optionsV2:{...OPTIONS_V2,terrains:2,duree:10,repos:2,depart:'2026-12-01T14:00'}}},ouvert=true,pronos=true,avisErreur=false,renommageConfirme=false,archivesLongues=false,comparaisonActive=false,panneAnnuaire=false,pannesSync=0,echecsSync=0,modeOuverture='absent',ecrituresOuverture=0,preferences=process.env.TEST_SIMPLE_ONLY==='1'||process.env.TEST_MODE_SWITCH==='1'?structuredClone(experienceSimple):structuredClone(experienceExpert),ecrituresExperience=0,echecExperience=false;await ctx.route('https://kmjfmjhdnokkaiolxiin.supabase.co/**',async route=>{const req=route.request(),p=new URL(req.url()).pathname;let data=[];if(p.endsWith('/auth/v1/user')){if(req.method()==='PUT'){ecrituresExperience++;if(echecExperience){await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'fixture unavailable'})});return;}preferences={...preferences,...req.postDataJSON().data};}data={id:uid,aud:'authenticated',user_metadata:preferences};}else if(p.endsWith('/tournois')){if(process.env.TEST_OPEN_ONLY==='1'){if(req.method()==='PATCH')ecrituresOuverture++;if(modeOuverture==='absent'){await route.fulfill({status:200,contentType:'application/json',body:'null'});return;}if(modeOuverture==='panne'){await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'fixture unavailable'})});return;}}if(req.method()==='PATCH'&&process.env.TEST_SYNC_ONLY==='1'&&pannesSync>0){pannesSync--;echecsSync++;await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'fixture unavailable'})});return;}if(req.method()==='PATCH'&&process.env.TEST_DASHBOARD_ONLY==='1'){if(renommageConfirme){db={...db,...req.postDataJSON(),revision:db.revision+1};data={id:db.id,nom:db.nom};}else data=null;}else {if(req.method()==='PATCH')db={...db,...req.postDataJSON(),revision:db.revision+1};data=process.env.TEST_CREATION_ONLY==='1'&&req.method()==='GET'&&!new URL(req.url()).searchParams.has('id')?[]:process.env.TEST_DASHBOARD_ONLY==='1'?[db,{...db,id:'a2200000-0000-4000-8000-000000000002',nom:'Brouillon basket',sport:'basket',created_at:'2026-02-01T12:00:00Z',donnees:{cree:false,equipes:[],matchs:[]}},...(archivesLongues?Array.from({length:51},(_,i)=>({...db,id:'archive-'+i,nom:'Archive '+String(i+1).padStart(2,'0'),created_at:'2025-01-01T12:00:00Z',donnees:{cree:false,equipes:[],matchs:[]}})):[])]:process.env.TEST_STATS_ONLY==='1'?(comparaisonActive?[db,{...db,id:'a2200000-0000-4000-8000-000000000003',nom:'Édition précédente',donnees:{...db.donnees,equipes:[],matchs:[],matchsValides:[]}}]:[db]):db;}}else if(p.endsWith('/tourneo_evaluations')){if(avisErreur){await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'fixture unavailable'})});return;}data=[{tournoi_id:tid,note:5,commentaire:'Très bon tournoi'},{tournoi_id:tid,note:2,commentaire:'À améliorer'}];}else if(p.endsWith('/profiles'))data=[{id:uid,display_name:'Test',player_code:'TRN-TEST'}];else if(p.endsWith('/rpc/tourneo_mes_participations'))data=[{id:'p1',nom:'Pétanque du club',matchs:[{id:1,journee:1,participant1:'Élodie',participant2:'Jules',score1:'',score2:'',valide:false},{id:2,journee:2,participant1:'Élodie',participant2:'Camille',score1:'0',score2:'2',valide:true}]},{id:'p2',nom:'Tennis',matchs:[]}];else if(p.endsWith('/rpc/tourneo_rechercher_annuaire')){if(panneAnnuaire){await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'fixture unavailable'})});return;}const q=req.postDataJSON();data=(!q.p_lieu||q.p_lieu.toLowerCase()==='calais'||q.p_lieu==='62100')&&(!q.p_sport||q.p_sport==='petanque')?[{id:tid,nom:'Tournoi public de Calais',sport:'petanque',ville:'Calais',code_postal:'62100',date_tournoi:'2027-01-15'}]:[];}else if(p.endsWith('/rpc/tourneo_public_v2'))data=db;else if(p.endsWith('/rpc/tourneo_infos_inscriptions'))data={nom:db.nom,ouvert};else if(p.endsWith('/rpc/tourneo_pronostics_lecture'))data={nom:db.nom,actif:pronos,ferme:!ouvert,demarre:!ouvert,publie:false};else if(p.endsWith('/rpc/tourneo_mon_role_admin'))data=null;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
async function verifierFormats(){
 const {genererMatchsElimination:ko,genererMatchsAllerRetour:ret}=load('lib/tournoi.ts');
 const {prochaineRondeSuisse}=load('lib/formats-avances.ts');
 const {prochainTourParcours}=load('lib/parcours.ts');
 const {genererPartenairesTournants}=load('lib/rotation.ts');
 const mode=process.env.TEST_SIMPLE_ONLY==='1'?'simple':'expert';
 for(const format of ['complet','allerRetour','poules','poulesFinale','elimination','doubleElimination','consolante','rotation','suisse']){
  const joueurs=equipes.map((e,i)=>({...e,nom:i%2?'Club '+i:'Tennis de table de Saint-Martin '+i}));
  let liste=[],poules=[];
  const finir=m=>Object.assign(m,{score1:'13',score2:'0'});
  if(format==='rotation')liste=genererPartenairesTournants(joueurs,5);
  if(format==='suisse')for(let i=1;i<=3;i++)liste.push(...prochaineRondeSuisse(joueurs,liste,i).matchs.map(finir));
  if(format==='complet')liste=genererMatchs(joueurs);
  if(format==='allerRetour')liste=ret(joueurs);
  if(format.startsWith('poules')){
   let id=1;
   poules=[0,1].map(i=>({id:'p'+i,nom:'Poule '+(i+1),equipes:joueurs.slice(i*4,i*4+4)}));
   liste=poules.flatMap(p=>genererMatchs(p.equipes).map(m=>({...m,id:id++})));
  }
  if(format==='elimination'||format==='poulesFinale'){
   let e=format==='elimination'?joueurs:poules.flatMap(p=>p.equipes.slice(0,2)),id=100000,j=format==='elimination'?1:4;
   while(e.length>1){liste.push(...ko(e).map(m=>({...m,id:id++,journee:j})));j++;e=e.filter((_,i)=>!(i%2))}
  }
  if(format==='doubleElimination'||format==='consolante'){
   for(let i=0;i<20;i++){const tour=prochainTourParcours(format,joueurs,liste);if(!tour.length)break;liste.push(...tour.map(finir))}
  }
  liste.slice(0,-1).forEach(finir);Object.assign(liste.at(-1),{score1:'',score2:''});
  await page.evaluate(id=>{for(const k of Object.keys(localStorage))if(k.includes(id))localStorage.removeItem(k)},tid);
  await page.goto('about:blank');
  db={...db,revision:db.revision+1,donnees:{cree:true,equipes:joueurs,formatTournoi:format,poules,qualifiesParPoule:2,matchs:liste,matchsValides:liste.slice(0,-1).map(m=>m.id),optionsV2:{...OPTIONS_V2,terrains:2,rondes:5}}};
  await page.goto(root+'/tournoi/'+tid);

  const vue=page.locator('.tn-switch button').last();
  await vue.waitFor({timeout:15000});
  const relevé=()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  const classique=await relevé();
  await vue.click();
  const cartes=page.locator('.tn-leaf button,.tn-node:enabled');
  await cartes.first().waitFor({timeout:8000});
  for(const w of width===390?[320,390]:[768,1366]){
   await page.setViewportSize({width:w,height:900});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const bilan=await page.evaluate(()=>{
    const all=s=>[...document.querySelectorAll(s)];
    const coupe=all('.tn-node small,.tn-node,.tn-leaf button,.tn-day h3,.tn-tempo button,.tn-tempo strong,.tn-switch button,.tn-node b,.tn-leaf b').filter(x=>x.offsetWidth&&x.clientWidth&&(x.scrollWidth>x.clientWidth+2||x.scrollHeight>x.clientHeight+2));
    return {page:document.documentElement.scrollWidth-innerWidth,coupes:[...new Set(coupe.map(x=>x.className||x.textContent.slice(0,30)))].slice(0,3),noms:all('.tn-node>span>span').filter(x=>x.scrollWidth>x.clientWidth+1).length,eta:document.querySelector('.tn-eta span')?.innerText};
   });
   console.log('AUDIT',mode,format,w,JSON.stringify({...bilan,...(width===w?{classique}:{})}));
  }
  const id=await cartes.first().getAttribute('data-match');
  assert.ok(liste.some(m=>String(m.id)===id));
  await cartes.first().click({timeout:5000});
  await page.locator('#organisateur-match-'+id).waitFor({timeout:5000});
  console.log('FICHE',mode,format,width,id);
 }
}
if(process.env.TEST_MODE_SWITCH==='1'){
 await page.goto(root+'/profil#experience-tourneo');
 const panneau=page.locator('#experience-tourneo');
 await panneau.getByRole('radio',{name:/Mode Simple/}).waitFor({timeout:45000});
 await panneau.getByRole('radio',{name:/Mode Expert/}).check();
 await panneau.getByText('Configurations prêtes à l’emploi',{exact:true}).click();
 await panneau.getByRole('button',{name:/Camping et animation/}).click();
 assert.ok(await panneau.getByRole('checkbox',{name:/Pronostics des spectateurs/}).isChecked());
 assert.equal(await panneau.getByRole('checkbox',{name:/Photos et albums/}).isChecked(),false);
 await panneau.getByRole('checkbox',{name:/Photos et albums/}).check();
 await panneau.getByRole('checkbox',{name:/Écran TV sur PC/}).uncheck();
 const sauver=panneau.getByRole('button',{name:'Enregistrer mon expérience',exact:true});
 echecExperience=true;await sauver.click();await panneau.getByText('Enregistrement impossible. Réessayez.',{exact:true}).waitFor();
 assert.equal(preferences.tourneo_experience_v1.mode,'simple','Failed write cannot change persisted preferences');
 echecExperience=false;await sauver.click();await panneau.getByText('Expérience enregistrée.',{exact:true}).waitFor();
 assert.equal(preferences.tourneo_experience_v1.mode,'expert');assert.ok(preferences.tourneo_experience_v1.options.includes('photos'));assert.ok(!preferences.tourneo_experience_v1.options.includes('tv'));
 const modules=[...preferences.tourneo_experience_v1.options];await page.reload();await page.waitForFunction(()=>{const panel=document.getElementById('experience-tourneo');return panel?.getAttribute('aria-busy')==='false'&&panel.querySelectorAll('input[type=radio]')[1]?.checked===true&&!panel.querySelectorAll('input[type=radio]')[1]?.matches(':disabled');},{},{timeout:45000});assert.ok(await panneau.getByRole('radio',{name:/Mode Expert/}).isChecked());
 await panneau.getByRole('radio',{name:/Mode Simple/}).check();await sauver.click();await panneau.getByText('Expérience enregistrée.',{exact:true}).waitFor();assert.equal(preferences.tourneo_experience_v1.mode,'simple');assert.deepEqual(preferences.tourneo_experience_v1.options,modules);
 await panneau.getByRole('radio',{name:/Mode Expert/}).check();assert.ok(await panneau.getByRole('checkbox',{name:/Photos et albums/}).isChecked());await sauver.click();await panneau.getByText('Expérience enregistrée.',{exact:true}).waitFor();
 assert.deepEqual(preferences.tourneo_experience_v1.options,modules);assert.equal(ecrituresExperience,4);
 assert.equal(db.revision,1,'Profile preferences must not edit a tournament');assert.deepEqual(errors,[]);await ctx.close();console.log('Préférences : profil camping, choix indépendants, échec réseau, rechargement, retour Simple et réactivation : OK');continue;
}
if(process.env.TEST_SIMPLE_ONLY==='1'){
 await page.goto(root+'/tournoi/'+tid);
 await page.getByText('Matchs et planning',{exact:true}).waitFor({timeout:45000});
 assert.ok(await page.getByRole('button',{name:'QR des résultats',exact:true}).isVisible());
 assert.ok(await page.getByRole('button',{name:'Inscriptions / pointage',exact:true}).isVisible());
 assert.equal(await page.locator('.tourneo-tv-shortcut').count(),0);
 assert.equal(await page.locator('.tourneo-other-views').count(),0);
 await page.locator('.tn-simple-summary').waitFor();
 assert.equal(await page.locator('.tourneo-match-quickbar').count(),0);
 assert.equal(await page.locator('.tourneo-organisation-aides').getAttribute('open'),null);
 await page.locator('.tn-switch').getByText('Arbre',{exact:true}).click();
 if(width<900){
   await page.locator('.tn-one-day').waitFor({timeout:5000});
   assert.equal(await page.locator('.tn-day').count(),1);
   await page.locator('.tn-one-day button').last().click();
   assert.equal(await page.locator('.tn-one-day select').inputValue(),'1');
   await page.locator('.tn-leaf button').first().click();
   await page.locator('.tn-back').first().click();
   assert.equal(await page.locator('.tn-one-day select').inputValue(),'1');
 }
 await page.locator('.tn-switch').getByText('Classique',{exact:true}).click();
 console.log('Navigation simple OK',width);
 await page.getByRole('button',{name:'Communication',exact:true}).click();
 assert.ok(await page.getByRole('heading',{name:'Communication du tournoi',exact:true}).isVisible());
 assert.equal(await page.getByText('Affiche spectateurs',{exact:true}).count(),0);
 await verifierFormats();
 await page.goto(root+'/tournoi/'+tid+'/photos');
 await page.getByRole('heading',{name:'Option Expert désactivée',exact:true}).waitFor();
 assert.equal(await page.getByRole('link',{name:'Mon expérience Tourneo',exact:true}).getAttribute('href'),'/profil#experience-tourneo');
 assert.deepEqual(errors,[]);await ctx.close();console.log('Mode Simple : matchs, scores, QR, inscriptions et communication conservés; outils avancés masqués.');continue;
}
if(process.env.TEST_ANNUAIRE_ONLY==='1'){
 await ctx.addInitScript(()=>{sessionStorage.setItem('guest','1');localStorage.removeItem('sb-kmjfmjhdnokkaiolxiin-auth-token');});
 await page.goto(root+'/');
 await page.getByRole('link',{name:'Découvrir les tournois',exact:false}).first().click();
 await page.waitForURL('**/decouvrir');
 await page.getByRole('heading',{name:'Tournoi public de Calais',exact:true}).waitFor({timeout:45000});
 assert.equal(await page.getByRole('link',{name:'Voir les inscriptions'}).getAttribute('href'),'/inscriptions/'+tid);
 await page.getByLabel('Ville ou code postal',{exact:true}).fill('62100');
 await page.getByLabel('Discipline',{exact:true}).selectOption('petanque');
 await page.getByLabel('Mémoriser mes critères sur cet appareil').check();
 await page.getByRole('button',{name:'Rechercher les tournois'}).click();
 await page.getByRole('heading',{name:'Tournoi public de Calais',exact:true}).waitFor();
 await page.reload();
 await page.getByRole('heading',{name:'Tournoi public de Calais',exact:true}).waitFor();
 assert.equal(await page.getByLabel('Ville ou code postal',{exact:true}).inputValue(),'62100');
 assert.equal(await page.getByLabel('Discipline',{exact:true}).inputValue(),'petanque');
 await page.getByLabel('Mémoriser mes critères sur cet appareil').uncheck();
 await page.getByLabel('Ville ou code postal',{exact:true}).fill('introuvable');
 await page.getByRole('button',{name:'Rechercher les tournois'}).click();
 await page.getByText('Aucun tournoi publié pour cette recherche.',{exact:true}).waitFor();
 panneAnnuaire=true;await page.getByRole('button',{name:'Rechercher les tournois'}).click();
 await page.getByText('Annuaire momentanément indisponible.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Aucun tournoi publié pour cette recherche.',{exact:true}).count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('tourneo-annuaire-criteres-v1')),null);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Directory fits mobile viewport');
 assert.deepEqual(errors,[]);await ctx.close();console.log('Annuaire '+width+'px : filtres, lien, mémorisation volontaire, absence de résultat et panne : OK');continue;
}
if(process.env.TEST_OPEN_ONLY==='1'){
 await page.goto(root+'/tournoi/'+tid);
 await page.getByRole('heading',{name:'Impossible d’ouvrir ce tournoi',exact:true}).waitFor({timeout:45000});
 assert.ok(await page.getByText('Tournoi introuvable ou accès indisponible.',{exact:true}).isVisible());
 assert.equal(await page.getByRole('heading',{name:'Créer votre tournoi',exact:true}).count(),0);
 await page.evaluate(({tid})=>{localStorage.setItem('tourneo-v04:'+tid,JSON.stringify({tournoiId:tid,proprietaireCache:'autre-compte',nomTournoi:'Copie privée étrangère',equipes:[],matchs:[],cree:true}));},{tid});
 modeOuverture='panne';await page.getByRole('button',{name:'Réessayer',exact:true}).click();
 await page.getByText('Impossible de charger le tournoi. Vérifiez la connexion puis réessayez.',{exact:true}).waitFor();
 assert.equal(await page.getByText('Copie privée étrangère',{exact:true}).count(),0);
 assert.equal(ecrituresOuverture,0);
 assert.ok(await page.evaluate(({tid})=>localStorage.getItem('tourneo-v04:'+tid).includes('autre-compte'),{tid}),'Failed opening preserves existing local copy');
 modeOuverture='ok';await page.getByRole('button',{name:'Réessayer',exact:true}).click();
 await page.getByText('Matchs et planning',{exact:true}).waitFor({timeout:45000});
 assert.equal(await page.locator('.tourneo-unified-match.is-validated').count(),1);
 assert.equal(ecrituresOuverture,0,'Opening does not rewrite existing scores');
 await page.waitForFunction(({uid,tid})=>Boolean(localStorage.getItem('tourneo-v04:compte:'+uid+':'+tid)),{uid,tid});
 assert.ok(await page.evaluate(({tid})=>localStorage.getItem('tourneo-v04:'+tid).includes('autre-compte'),{tid}),'Successful opening also preserves the foreign legacy snapshot');
 const gestion=page.locator('.tourneo-tournament-more');await gestion.locator(':scope > summary').click();
 assert.equal(await gestion.locator('.tourneo-management-group').count(),4);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Expanded organizer menu fits viewport');
 if(width>=900){
 const [csvClassement]=await Promise.all([page.waitForEvent('download'),gestion.getByRole('button',{name:'Classement CSV (résultats validés)',exact:true}).click()]);
 assert.equal(csvClassement.suggestedFilename(),'tourneo-classement-valide.csv');
 const lignes=fs.readFileSync(await csvClassement.path(),'utf8').split('\r\n').slice(1);
 assert.equal(lignes.reduce((n,l)=>n+Number(l.split(';')[2].replaceAll('"','')),0),2,'One confirmed match contributes exactly two appearances');
 const [csvRencontres]=await Promise.all([page.waitForEvent('download'),gestion.getByRole('button',{name:'Toutes les rencontres CSV',exact:true}).click()]);
 assert.equal(csvRencontres.suggestedFilename(),'tourneo-rencontres.csv');
 const detail=fs.readFileSync(await csvRencontres.path(),'utf8');assert.equal(detail.split('\r\n').length,matchs.length+1);assert.match(detail,/"13";"7";"Validé"/);assert.match(detail,/"À jouer"/);
 assert.equal(ecrituresOuverture,0,'Downloads are read-only');
 await gestion.getByRole('button',{name:'Toutes les rencontres CSV',exact:true}).focus();
 }else{assert.ok(!(await gestion.getByText('Classement CSV (résultats validés)',{exact:true}).isVisible()));assert.ok(!(await gestion.getByText('Toutes les rencontres CSV',{exact:true}).isVisible()));await gestion.locator(':scope > summary').focus();}
 await page.keyboard.press('Escape');
 assert.equal(await gestion.getAttribute('open'),null);assert.ok(await gestion.locator(':scope > summary').evaluate(el=>el===document.activeElement));

 if(width<=760){
   const neuf=Array.from({length:9},(_,i)=>({...equipes[0],id:'e'+i,nom:String(i+1)}));
   db={...db,revision:db.revision+1,donnees:{...db.donnees,equipes:neuf,matchs:genererMatchs(neuf),matchsValides:[]}};
   await page.evaluate(tid=>{for(const k of Object.keys(localStorage))if(k.includes(tid))localStorage.removeItem(k)},tid);
   await page.reload();
   await page.locator('.tn-switch').getByText('Arbre',{exact:true}).click();
   await page.locator('.tn-day').first().waitFor();
   assert.equal(await page.locator('.tn-day').count(),8);
   assert.ok(await page.locator('.tn-day-tree').evaluate(el=>{
     const root=el.querySelector('.tn-root').getBoundingClientRect();
     const day=el.querySelector('h3').getBoundingClientRect();
     const card=el.querySelector('button').getBoundingClientRect();
     return root.bottom<=day.top&&day.bottom<=card.top&&card.width>=el.clientWidth*.8&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1;
   }),'Mobile tree fits the page and uses its full width');
   await page.locator('.tn-calendar-tree select').last().selectOption('1');
   assert.equal(await page.locator('.tn-leaf button').count(),4);
   console.log('Arbre mobile 9 participants et journée 9 OK',width);
 }
 const camping=equipes.slice(0,4);
 const six=genererMatchs(camping);
 for(const m of six.slice(0,4)){m.score1='11';m.score2='0'}
 db={...db,revision:db.revision+1,donnees:{...db.donnees,equipes:camping,matchs:six,matchsValides:[1,2,3,4]}};
 await page.evaluate(tid=>{for(const k of Object.keys(localStorage))if(k.includes(tid))localStorage.removeItem(k)},tid);
 await page.reload();
 const bascule=page.locator('.tourneo-tabs + .tn-switch');
 await bascule.waitFor();
 assert.deepEqual(await bascule.locator('button').allTextContents(),['Classique','Arbre']);
 await page.locator('.tn-cross summary').first().click();
 assert.equal(await page.locator('.tn-matrix button[data-etat=ok]').count(),8);
 assert.equal(await page.locator('.tn-matrix button[data-etat=libre]').count(),4);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 if(width<=760){
  assert.equal(await page.locator('.tourneo-tabs').evaluate(el=>getComputedStyle(el).position),'static');
  const acces=await page.locator('.tourneo-header-access').first().boundingBox();
  assert.ok(acces&&acces.width>=44&&acces.width<=52,'Compact accessible control');
 }
 await page.locator('.tn-matrix button[data-etat=libre]').first().click();
 await page.getByText('Matchs et planning',{exact:true}).waitFor();
 assert.equal(ecrituresOuverture,0,'View switching must not change any scores');
 console.log('Camping 4 participants / 6 matchs, tableau et retour liste OK',width);
 await bascule.getByRole('button',{name:'Arbre',exact:true}).click();
 assert.equal(await page.locator('.tn-day').count(),3);
 if(width>=900){
   const feuille=await page.locator('.tn-leaf button').first().boundingBox();
   const jour=await page.locator('.tn-day h3').first().boundingBox();
   const racine=await page.locator('.tn-root').boundingBox();
   assert.ok(feuille.x+feuille.width<jour.x&&jour.x+jour.width<racine.x);
 }
 const branches=page.locator('.tn-leaf button');
 assert.deepEqual(await branches.evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.match))),six.map(m=>m.id));
 assert.equal(await page.locator('.tn-leaf button[data-etat=ok]').count(),4);
 assert.equal(await page.locator('.tn-leaf button[data-etat=libre]').count(),2);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await page.locator('.tn-calendar-tree select').first().selectOption(camping[0].id);
 assert.equal(await branches.count(),3);
 const cibleCamping=six.find(m=>m.id>4&&[m.equipe1Id,m.equipe2Id].includes(camping[0].id)).id;
 await page.evaluate(()=>window.addEventListener('tourneo:voir-match',e=>window.matchCamping=e.detail.id));
 await page.locator('.tn-leaf button[data-match="'+cibleCamping+'"]').click();
 await page.waitForFunction(id=>window.matchCamping===id,cibleCamping);
 const fiche=page.locator('#organisateur-match-'+cibleCamping);
 await fiche.waitFor();
 assert.equal(await page.locator('.tourneo-unified-match').count(),1);
 assert.equal(await bascule.locator('button[aria-pressed=true]').innerText(),'Arbre');
 assert.equal(ecrituresOuverture,0);
 await fiche.locator('.tourneo-match-advanced summary').click();
 assert.ok(await fiche.getByText('Annonce sur place',{exact:true}).isVisible());
 await fiche.locator('.tourneo-match-advanced summary').click();
 const saisie=fiche.locator('input[inputmode="numeric"]');
 await saisie.nth(0).fill('13');
 await saisie.first().press('Enter');
 assert.ok(await saisie.nth(1).evaluate(n=>n===document.activeElement));
 await saisie.nth(1).fill('7');
 await saisie.nth(1).press('Enter');
 assert.equal(await fiche.getByText('Modifier le résultat',{exact:true}).count(),0);
 console.log('Saisie rapide sans validation automatique OK',width);
 await fiche.getByText('Valider sans changer de match',{exact:true}).click();
 await fiche.getByText('Modifier le résultat',{exact:true}).waitFor({timeout:5000});
 await page.locator('.tn-back').last().click();
 await fiche.waitFor({state:'detached'});
 assert.equal(await branches.count(),3);
 assert.equal(await page.locator('.tn-leaf button[data-match="'+cibleCamping+'"]').getAttribute('data-etat'),'ok');
 await bascule.getByText('Classique',{exact:true}).click();
 await fiche.getByText('Modifier le résultat',{exact:true}).waitFor();
 assert.equal(await saisie.first().inputValue(),'13');
 for(let i=0;i<60&&!db.donnees.matchsValides.includes(cibleCamping);i++)await page.waitForTimeout(100);
 assert.ok(db.donnees.matchsValides.includes(cibleCamping));
 console.log('Camping : arbre, filtre, options, validation et retour classique OK',width);
 const tableau=load('lib/tournoi.ts').genererMatchsElimination(equipes);
 tableau[0].score1='13';tableau[0].score2='7';
 db={...db,revision:db.revision+1,donnees:{...db.donnees,formatTournoi:'elimination',equipes,matchs:tableau,matchsValides:[tableau[0].id]}};
 await page.evaluate(tid=>{for(const k of Object.keys(localStorage))if(k.includes(tid))localStorage.removeItem(k)},tid);
 await page.reload();
 await page.locator('.tn-switch button').last().click();
 assert.equal(await page.locator('.tn-node').count(),7);
 if(width>=900){
   const arbre=page.locator('.tn-tree');
   await page.waitForFunction(()=>document.querySelector('.tn-tree').dataset.layout==='desktop');
   const cartes=await arbre.locator('.tn-node').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().toJSON()));
   assert.ok(cartes[0].right<cartes[4].left&&cartes[4].right<cartes[6].left);
   assert.ok(Math.abs((cartes[0].y+cartes[1].y)/2-cartes[4].y)<1);
   assert.equal(await arbre.locator('svg path').count(),6);
   console.log('Arbre PC 4 quarts, 2 demies, finale OK');
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await page.locator('.tn-node').nth(1).click();
 await page.locator('.tn-back').first().click();
 assert.equal(await page.locator('.tn-node').count(),7);
 const chrono=page.locator('.tn-tempo');
 await chrono.getByText('Démarrer',{exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('.tn-tempo time')?.textContent!=='00:00:00');
 await chrono.getByText('Pause',{exact:true}).click();
 const mesure=await chrono.locator('time').innerText();
 await chrono.locator('summary').click();
 await chrono.getByLabel('Durée totale').fill('90');
 await chrono.getByLabel('Minutes par match').fill('8');
 page.once('dialog',d=>d.accept());
 await chrono.getByText('Appliquer',{exact:true}).click();
 await chrono.getByText('Réglages appliqués.').waitFor();
 for(let i=0;i<60&&db.donnees.optionsV2.duree!==8;i++)await page.waitForTimeout(100);
 assert.equal(db.donnees.optionsV2.duree,8);
 assert.deepEqual(db.donnees.matchs,tableau);
 await page.reload();
 await chrono.getByText('Reprendre',{exact:true}).waitFor();
 assert.equal(await chrono.locator('time').innerText(),mesure);
 await chrono.getByText('Reprendre',{exact:true}).click();
 await chrono.locator('.tn-eta').getByText(/Fin estimée/).waitFor();
 page.once('dialog',d=>d.dismiss());
 await chrono.getByText('Arrêter',{exact:true}).click();
 await chrono.getByText('Pause',{exact:true}).waitFor();
 page.once('dialog',d=>d.accept());
 await chrono.getByText('Arrêter',{exact:true}).click();
 await chrono.getByText('Durée active',{exact:true}).waitFor();
 console.log('Arbre, chrono, reprise et planning',width,'OK');
 await verifierFormats();
 assert.deepEqual(errors,[]);await ctx.close();console.log('Ouverture tournoi : absence, panne, copie étrangère ignorée, reprise sans écrasement : OK');continue;
}
if(process.env.TEST_SYNC_ONLY==='1'){
 await page.goto(root+'/tournoi/'+tid);await page.getByText('Matchs et planning',{exact:true}).waitFor({timeout:45000});
 const score=page.locator('.tourneo-unified-match:not(.is-validated)').first().locator('input[inputmode="numeric"]').first();
 const headerProgress=page.locator(width<900?'.tourneo-cockpit':'.tourneo-progress-card').getByRole('progressbar');
 const progressInitial=await headerProgress.getAttribute('aria-valuenow');
 pannesSync=1;await score.fill('8');
 await page.locator('.tourneo-unified-match:not(.is-validated)').first().locator('input[inputmode="numeric"]').nth(1).fill('3');
 assert.equal(await headerProgress.getAttribute('aria-valuenow'),progressInitial,'Unconfirmed complete score does not advance official progress');
 await page.getByText('Synchronisation interrompue · nouvelle tentative automatique.',{exact:true}).waitFor({timeout:15000});
 await page.getByText('Synchronisé',{exact:true}).waitFor({timeout:15000});
 assert.equal(echecsSync,1);assert.ok(db.donnees.matchs.some(m=>m.score1==='8'));assert.equal(db.donnees.matchs[0].score1,'13');
 await page.locator('.tourneo-sync-pending').waitFor({state:'detached'});
 await ctx.setOffline(true);await page.waitForFunction(()=>!navigator.onLine);
 await score.fill('9');
 await page.locator('.tourneo-sync-pending').waitFor();
 assert.equal(db.donnees.matchs.some(m=>m.score1==='9'),false,'Offline edits stay local until connectivity returns');
 await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.endsWith(':pending')&&localStorage.getItem(k)==='1'));
 await ctx.setOffline(false);
 await page.getByText('Synchronisé',{exact:true}).waitFor({timeout:15000});
 assert.ok(db.donnees.matchs.some(m=>m.score1==='9'));assert.equal(db.donnees.matchs[0].score1,'13');
 await page.locator('.tourneo-sync-pending').waitFor({state:'detached'});
 assert.equal(await page.locator('.tourneo-unified-match.is-validated').count(),1,'Existing confirmed result survived recovery');
 assert.deepEqual(errors,[]);await ctx.close();console.log('Synchronisation mobile : panne temporaire, relance automatique, hors ligne et reprise, résultats préservés : OK');continue;
}
if(process.env.TEST_DASHBOARD_ONLY==='1'){
 await page.goto(root+'/dashboard');
 await page.getByRole('heading',{name:'Tournoi convivial',exact:true}).waitFor({timeout:45000});
 const compteurs=page.locator('.dashboard-metrics');
 assert.deepEqual(await compteurs.locator('strong').allTextContents(),['2','1','1','0']);
 await compteurs.getByRole('button',{name:/À préparer/}).click();
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),1);
 await page.getByRole('heading',{name:'Brouillon basket',exact:true}).waitFor();
 await compteurs.getByRole('button',{name:/En cours/}).click();
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),1);
 await page.getByRole('heading',{name:'Tournoi convivial',exact:true}).waitFor();
 await compteurs.getByRole('button',{name:/Terminés/}).click();
 await page.getByText('Aucun tournoi dans cette sélection.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Voir tous mes tournois'}).click();
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),2);
 const compact=width<900;
 const filtres=page.getByRole('button',{name:'Filtres',exact:true});
 if(compact){
  assert.ok(await filtres.isVisible());
  assert.equal(await filtres.getAttribute('aria-expanded'),'false');
  assert.equal(await page.getByLabel('Discipline',{exact:true}).isVisible(),false);
  assert.ok(await page.locator('.dashboard-toolbar').getByRole('button',{name:'Actualiser',exact:true}).isVisible());
  const geometry=await page.evaluate(()=>{const box=s=>document.querySelector(s).getBoundingClientRect();return {bar:box('.dashboard-search-actions').height,metrics:box('.dashboard-metrics').height,shortcuts:box('.tourneo-dashboard-shortcuts').height,width:document.documentElement.scrollWidth,viewport:innerWidth};});
  assert.ok(geometry.bar<=64&&geometry.metrics<=76&&geometry.shortcuts<=76,'Mobile command controls remain compact: '+JSON.stringify(geometry));
  assert.ok(geometry.width<=geometry.viewport+2,'No horizontal overflow');
  await filtres.click();
 }else assert.equal(await filtres.isVisible(),false);
 await page.getByLabel('Discipline',{exact:true}).selectOption('basket');
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),1);
 await page.getByRole('heading',{name:'Brouillon basket',exact:true}).waitFor();
 await page.getByRole('button',{name:'Effacer les filtres',exact:true}).click();
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),2);
 const etoile=page.getByRole('button',{name:'Ajouter aux favoris : Tournoi convivial',exact:true});
 await etoile.click();
 assert.equal(await page.getByRole('button',{name:'Retirer des favoris : Tournoi convivial',exact:true}).getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:/Mes favoris/}).click();
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),1);
 await page.reload();
 await page.getByRole('button',{name:'Retirer des favoris : Tournoi convivial',exact:true}).waitFor();
 await page.getByRole('button',{name:/Mes favoris/}).click();
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),1);
 await page.getByRole('button',{name:'Retirer des favoris : Tournoi convivial',exact:true}).click();
 await page.getByText('Aucun tournoi dans cette sélection.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Voir tous mes tournois'}).click();
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),2);
 if(compact&&await filtres.getAttribute('aria-expanded')==='false')await filtres.click();
 await page.getByLabel('Trier les tournois').selectOption('ancien');
 if(compact){await filtres.click();assert.equal(await page.getByLabel('Trier les tournois').isVisible(),false);assert.equal(await filtres.getAttribute('data-active'),'true');}
 assert.deepEqual(await page.locator('.dashboard-grid article:visible h2').allTextContents(),['Tournoi convivial','Brouillon basket']);
 await page.getByLabel('Rechercher un tournoi').fill('basket brouillon');
 assert.equal(await page.locator('.dashboard-grid article:visible').count(),1);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Dashboard fits mobile viewport');
 await page.getByLabel('Rechercher un tournoi').fill('');
 const carte=page.locator('.dashboard-grid article').filter({has:page.getByRole('heading',{name:'Tournoi convivial',exact:true})});
 await carte.getByRole('button',{name:/Options du tournoi/}).click();
 page.once('dialog',d=>d.accept('Tournoi renommé'));
 await carte.getByRole('button',{name:'Renommer',exact:true}).click();
 await page.getByText('Renommage non confirmé. Actualisez la liste avant de réessayer.',{exact:true}).waitFor();
 assert.equal(await carte.getByRole('heading',{name:'Tournoi convivial',exact:true}).count(),1);
 assert.ok(await carte.getByRole('button',{name:/Options du tournoi/}).isDisabled());
 await page.locator('.dashboard-toolbar').getByRole('button',{name:'Actualiser',exact:true}).click();
 await page.getByText('Renommage non confirmé. Actualisez la liste avant de réessayer.',{exact:true}).waitFor({state:'detached'});
 assert.ok(await carte.getByRole('button',{name:/Options du tournoi/}).isEnabled());
 renommageConfirme=true;
 // Close a still-open menu by clicking the toolbar, then explicitly reopen it.
 await page.getByLabel('Rechercher un tournoi').click();
 await carte.getByRole('button',{name:/Options du tournoi/}).click();
 page.once('dialog',d=>d.accept('Tournoi renommé'));
 await carte.getByRole('button',{name:'Renommer',exact:true}).click();
 await page.getByRole('heading',{name:'Tournoi renommé',exact:true}).waitFor();
 archivesLongues=true;await page.locator('.dashboard-toolbar').getByRole('button',{name:'Actualiser',exact:true}).click();
 await page.getByRole('button',{name:'Afficher plus de tournois',exact:true}).waitFor();
 assert.equal(await page.locator('.dashboard-grid>article:visible').count(),24);
 await page.getByRole('button',{name:'Afficher plus de tournois',exact:true}).click();
 assert.equal(await page.locator('.dashboard-grid>article:visible').count(),48);
 await page.getByLabel('Rechercher un tournoi').fill('archive 51');
 await page.getByRole('heading',{name:'Archive 51',exact:true}).waitFor();
 assert.equal(await page.locator('.dashboard-grid>article:visible').count(),1,'Search includes records beyond displayed page');
 assert.deepEqual(errors,[]);await ctx.close();console.log(`Tableau de bord ${width}px : compteurs cliquables, filtres distincts, tri, recherche : OK`);continue;
}
if(process.env.TEST_PLAYER_ONLY==='1'){
 await page.goto(root+'/mes-matchs');
 await page.getByRole('heading',{name:'Pétanque du club',exact:true}).waitFor({timeout:45000});
 assert.ok(await page.getByText('Mon prochain match',{exact:true}).isVisible());
 assert.ok(await page.locator('.tourneo-player-quick-links').getByRole('link',{name:'Mes notifications',exact:true}).isVisible());
 assert.equal(await page.getByRole('link',{name:'Voir le match dans le planning partagé',exact:true}).first().getAttribute('href'),'/partage/p1#match-1');
 assert.equal(await page.locator('.tourneo-player-progress').getAttribute('value'),'1');
 await page.getByRole('button',{name:/Matchs validés · 0/}).click();
 await page.getByText('Aucun tournoi dans cette sélection.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Voir tous mes tournois',exact:true}).click();
 await page.getByLabel('Rechercher un tournoi ou un joueur').fill('elodie');
 assert.equal(await page.locator('.tourneo-player-tournament').count(),1);
 await page.getByText('Voir toutes mes rencontres',{exact:false}).click();
 await page.getByText('0 – 2 · Validé par l’organisateur',{exact:true}).waitFor();
 await page.getByRole('group',{name:'Filtrer mes rencontres'}).getByRole('button',{name:'Validés · 1',exact:true}).click();
 assert.equal(await page.locator('.tourneo-player-matches article').count(),1);
 await page.getByText('0 – 2 · Validé par l’organisateur',{exact:true}).waitFor();
 await page.getByRole('group',{name:'Filtrer mes rencontres'}).getByRole('button',{name:'À jouer · 1',exact:true}).click();
 assert.equal(await page.locator('.tourneo-player-matches article').count(),1);
 assert.equal(await page.getByText('0 – 2 · Validé par l’organisateur',{exact:true}).count(),0);
 await page.getByLabel('Rechercher un tournoi ou un joueur').fill('introuvable');
 await page.getByText('Aucun tournoi dans cette sélection.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Voir tous mes tournois',exact:true}).click();
 assert.equal(await page.locator('.tourneo-player-tournament').count(),2);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Player page fits viewport');
 assert.deepEqual(errors,[]);await ctx.close();console.log(`Espace joueur ${width}px : prochain match, filtres, recherche et score nul : OK`);continue;
}
if(process.env.TEST_STATS_ONLY==='1'){
 await page.goto(root+'/statistiques');
 await page.getByText('Très bon tournoi',{exact:true}).waitFor({timeout:45000});
 assert.ok(await page.locator('.stats-sport-cards').isVisible(),'Mobile cards replace wide tables');
 const suiviStats=page.locator('section[aria-labelledby="stats-suivi"]');await suiviStats.waitFor();
 await suiviStats.locator('summary').click();assert.ok(await suiviStats.getByRole('link',{name:'Ouvrir le tournoi',exact:true}).first().isVisible());
 assert.ok(!(await page.locator('.stats-table-scroll').isVisible()),'No sideways table scroll required');
 await page.getByRole('button',{name:'4–5 étoiles',exact:true}).click();
 assert.equal(await page.locator('.stats-review').count(),1);
 await page.getByRole('button',{name:'1–3 étoiles',exact:true}).click();
 await page.getByText('À améliorer',{exact:true}).waitFor();
 assert.equal(await page.locator('.stats-review').count(),1);
 await page.getByRole('button',{name:'Tous les avis',exact:true}).click();
 assert.equal(await page.locator('.stats-review').count(),2);
 if(width>=900){const [csv]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Exporter CSV',exact:true}).click()]);
 assert.equal(csv.suggestedFilename(),'tourneo-statistiques.csv');
 const texte=fs.readFileSync(await csv.path(),'utf8');assert.ok(texte.includes('"Total";"1";"8"')&&texte.includes('"Note moyenne";"3.5"'),'CSV matches loaded statistics');}else assert.ok(!(await page.getByText('Exporter CSV',{exact:true}).isVisible()));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Statistics fit mobile viewport');
 avisErreur=true;await page.getByRole('button',{name:'Actualiser',exact:true}).click();await page.getByText('Les avis ne sont pas disponibles actuellement.',{exact:true}).waitFor();
 assert.equal(await page.locator('.stats-review').count(),0);
 assert.ok(!(await page.getByText('Pas encore de retour',{exact:true}).isVisible()),'Failed review loading is not mistaken for no reviews');
 assert.ok(await page.getByRole('heading',{name:'Mes statistiques',exact:true}).isVisible(),'Tournament statistics remain available');
 comparaisonActive=true;avisErreur=false;
 await page.getByRole('button',{name:'Actualiser',exact:true}).click();
 const comparateur=page.locator('section[aria-labelledby="stats-comparaison"]');
 await comparateur.waitFor();
 await comparateur.locator('select').nth(0).selectOption(tid);
 await comparateur.locator('select').nth(1).selectOption('a2200000-0000-4000-8000-000000000003');
 const participations=comparateur.locator('tr').filter({has:page.getByRole('rowheader',{name:'Participations',exact:true})});
 await participations.waitFor();
 assert.deepEqual(await participations.locator('td').allTextContents(),['8','0']);
 const optionDejaChoisie=comparateur.locator('select').nth(1).locator('option[value="'+tid+'"]');
 assert.equal(await optionDejaChoisie.evaluate(option=>option.disabled),true,'The native option is disabled');
 assert.equal(await comparateur.locator('select').nth(0).inputValue(),tid);
 assert.equal(await comparateur.locator('select').nth(1).inputValue(),'a2200000-0000-4000-8000-000000000003');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Edition comparison fits mobile viewport');
 assert.deepEqual(errors,[]);await ctx.close();console.log(`Statistiques mobile ${width}px : cartes, filtres avis, CSV, panne avis distincte : OK`);continue;
}
await page.goto(root+'/tournoi/nouveau');await page.getByRole('heading',{name:'Créer votre tournoi',exact:true}).waitFor({timeout:45000});const assistant=page.locator('.tourneo-creation-assistant .tourneo-assistant');assert.equal(await assistant.getAttribute('open'),null,'Advisor starts collapsed');await assistant.locator('summary').click();await assistant.getByLabel('Participants prévus',{exact:true}).fill('8');await assistant.getByLabel('Terrains disponibles',{exact:true}).fill('2');await assistant.getByRole('button',{name:'Comparer les formules →',exact:true}).click();await assistant.locator('.tourneo-propositions article').first().waitFor();await assistant.locator('.tourneo-propositions article').filter({hasText:'Plusieurs matchs pour chacun'}).getByRole('button').click();await page.getByText('Formule appliquée. Continuez avec le nom et le sport, puis ajoutez vos participants.',{exact:true}).waitFor();assert.equal(await assistant.getAttribute('open'),null,'choosing a format collapses the helper');assert.equal(await page.getByLabel('Format',{exact:true}).inputValue(),'suisse');assert.ok(await page.getByRole('button',{name:'2 · Participants',exact:true}).isDisabled());await page.getByLabel('Nom du tournoi',{exact:true}).fill('Tournoi test');await page.getByRole('button',{name:'Pétanque Adresse et plein air',exact:false}).click();assert.ok(await page.getByRole('button',{name:'2 · Participants',exact:true}).isEnabled());
 const advanced=page.locator('details.tourneo-optional-panel').filter({has:page.getByLabel('Comptage du résultat',{exact:true})});
 assert.ok(!(await advanced.getAttribute('open')),'Advanced settings start collapsed for beginners');
 await advanced.locator(':scope > summary').click();
 await page.getByLabel('Comptage du résultat',{exact:true}).selectOption('sets');
 const manches=page.getByLabel('Nombre de sets gagnants',{exact:true});
 await manches.fill('');assert.equal(await manches.inputValue(),'');
 await manches.fill('3');await manches.blur();assert.equal(await manches.inputValue(),'3');
 const date=page.locator('.tourneo-date-heure input[type="date"]'),heure=page.locator('.tourneo-date-heure input[type="time"]');
 assert.ok(await heure.isDisabled());await date.fill('2026-12-01');await heure.fill('14:35');
 assert.equal(await heure.inputValue(),'14:35');await date.fill('2026-12-02');assert.equal(await heure.inputValue(),'14:35');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'configuration fits the viewport');
 await page.getByRole('button',{name:'Continuer vers les participants →',exact:true}).click();
 await page.getByRole('button',{name:'Préparer les inscriptions par lien / QR',exact:true}).waitFor();
 await page.waitForFunction(()=>window.scrollY<=5);
 assert.match(await page.locator('.tourneo-step-guidance').innerText(),/Étape 2 sur 3/);
 assert.equal(await page.locator('.tourneo-qr-mobile').count(),1,'QR shortcut available');
 assert.equal(new URL(page.url()).searchParams.get('etape'),'participants');
 if(width<=600&&process.env.TEST_CREATION_ONLY==='1'){
   const plus=page.locator('.tourneo-mobile-bottom-nav button[aria-haspopup=dialog]');
   await plus.scrollIntoViewIfNeeded();
   const avantMenu=await page.evaluate(()=>window.scrollY);
   await plus.click();
   const liensMenu=page.locator('#tourneo-mobile-more .tn-sheet-links');
   await liensMenu.waitFor({timeout:5000});
   assert.ok(await page.evaluate(()=>document.body.style.position==='fixed'&&document.documentElement.style.overflow==='hidden'));
   await liensMenu.hover();
   await page.mouse.wheel(0,1200);
   await page.waitForFunction(()=>{const n=document.querySelector('.tn-sheet-links');return n.scrollHeight<=n.clientHeight||n.scrollTop>0},null,{timeout:4000});
   await page.locator('.tn-sheet-title button').click();
   await page.waitForFunction(y=>Math.abs(window.scrollY-y)<2&&document.body.style.position!=='fixed',avantMenu,{timeout:4000});
   console.log('Menu Plus et retour au formulaire OK',width);
   const equipe=page.getByRole('dialog',{name:'Participant',exact:true});
   const ajouter=page.locator('.tourneo-add-player-main');
   await ajouter.click();
   const nomEquipe=equipe.getByRole('textbox',{name:'Nom',exact:true});
   await nomEquipe.fill('Les Lions');
   const valider=equipe.getByRole('button',{name:'Ajouter le participant',exact:true});
   const taille=page.viewportSize();
   const verifierBouton=()=>page.waitForFunction(()=>{
     const bouton=document.querySelector('dialog[open] section > div:last-child button');
     if(!bouton)return false;
     const r=bouton.getBoundingClientRect();
     return r.height>=44&&r.top>=0&&r.bottom<=window.visualViewport.height+1&&r.left>=0&&r.right<=innerWidth+1&&
       [0.15,0.5,0.85].every(f=>bouton.contains(document.elementFromPoint(r.left+f*r.width,r.bottom-6)));
   },null,{timeout:5000});
   await verifierBouton();
   await equipe.getByText('Photo et apparence de l’équipe',{exact:true}).click();
   await page.setViewportSize({width,height:360});
   await verifierBouton();
   await valider.click();
   await equipe.waitFor({state:'detached'});
   await page.setViewportSize(taille);
   await page.getByText('Les Lions',{exact:true}).first().waitFor();
   console.log('Validation équipe accessible',width);
   assert.equal(await page.locator('.tourneo-mobile-bottom-nav').evaluate(n=>getComputedStyle(n).position),'static');
   await page.goto(root+'/dashboard');
   const reprise=page.locator('.tn-resume');
   await reprise.waitFor({timeout:30000});
   assert.match(await reprise.innerText(),/Tournoi Test/);
   await reprise.click();
   await page.getByText('Brouillon repris sur cet appareil',{exact:true}).waitFor({timeout:10000});
   await page.getByText('Les Lions',{exact:true}).first().waitFor({timeout:5000});
   assert.match(await page.locator('.tourneo-step-guidance').innerText(),/Étape 2 sur 3/);
   console.log('Reprise du brouillon après navigation OK',width);
   const scan=page.getByRole('button',{name:/Scanner le QR du joueur/});
   const dialogue=page.getByRole('dialog',{name:'Scanner le QR joueur'});
   await page.evaluate(()=>{
     window.__qrFixture={calls:0,stops:0,mode:'denied',resolve:null};
     Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>{
       const f=window.__qrFixture;f.calls++;
       if(f.mode==='denied')return Promise.reject(new DOMException('Permission denied','NotAllowedError'));
       return new Promise(resolve=>{f.resolve=()=>resolve({getTracks:()=>[{stop:()=>f.stops++}]});});
     }});
   });
   await scan.click();await dialogue.waitFor();
   await dialogue.getByText('Accès caméra refusé ou indisponible. Autorisez la caméra ou utilisez le code joueur.',{exact:true}).waitFor();
   assert.ok(await dialogue.getByRole('button',{name:'Saisir le code sans caméra'}).isVisible());
   const rect=await dialogue.boundingBox();assert.ok(rect&&rect.x>=0&&rect.x+rect.width<=width+1,'Scanner fits narrow viewport');
   await dialogue.getByRole('button',{name:'Saisir le code sans caméra'}).click();await dialogue.waitFor({state:'detached'});
   await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Code joueur');
   await page.evaluate(()=>window.__qrFixture.mode='pending');
   await scan.click();await dialogue.waitFor();
   await page.waitForFunction(()=>typeof window.__qrFixture.resolve==='function');
   await dialogue.getByRole('button',{name:'Fermer',exact:true}).press('Escape');
   await dialogue.waitFor({state:'detached'});
   await page.evaluate(()=>window.__qrFixture.resolve());
   await page.waitForFunction(()=>window.__qrFixture.stops===1);
   await page.waitForFunction(()=>document.activeElement?.textContent?.includes('Scanner le QR du joueur'));
   assert.equal(await page.evaluate(()=>window.__qrFixture.calls),2,'Two permission attempts, no hidden reopening');
   assert.equal(await page.locator('.tourneo-player-scanner video').count(),0,'Closed scanner removes the video');
   console.log(`Scanner mobile ${width}px : refus caméra, saisie manuelle, Échap, arrêt après autorisation tardive : OK`);
 }
 await page.getByRole('button',{name:'Continuer vers la communication →',exact:true}).click();
 await page.getByRole('heading',{name:'Communication du tournoi',exact:true}).waitFor();
 await page.waitForFunction(()=>window.scrollY<=5);
 assert.equal(new URL(page.url()).searchParams.get('etape'),'communication');
 assert.match(await page.locator('.tn-recap').innerText(),/Tournoi Test/);
 assert.ok(await page.locator('.tn-recap').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'communication fits the viewport');
 assert.equal(new URL(page.url()).searchParams.get('etape'),'communication','communication route remains active');

 await page.getByRole('button',{name:'1 · Sport',exact:true}).click();
 await page.getByLabel('Nom du tournoi',{exact:true}).waitFor();
 await page.waitForFunction(()=>window.scrollY<=5);
 const menu=page.locator('.tourneo-account-menu');await menu.locator(':scope > summary').click();const panel=menu.locator('.tourneo-account-panel');await panel.waitFor();
 const flags=await panel.locator('.tourneo-language-flags>button').evaluateAll(bs=>bs.map(b=>({button:b.getBoundingClientRect().toJSON(),flag:b.querySelector('svg').getBoundingClientRect().toJSON()})));
 assert.equal(flags.length,4);for(const {button:b,flag:f} of flags){assert.ok(f.left>=b.left-1&&f.right<=b.right+1&&f.top>=b.top-1&&f.bottom<=b.bottom+1,'Flag contained in its button');assert.ok(b.height>=44,'Touch target');}
 await panel.locator('.tourneo-account-close').click();assert.equal(await menu.getAttribute('open'),null);
 if(process.env.TEST_CREATION_ONLY==='1'){assert.deepEqual(errors,[]);await ctx.close();console.log(`Création et menu compte ${width}px : OK`);continue;}
await page.screenshot({path:`tests/screenshots/conseiller-${width}.png`,fullPage:true});await page.getByRole('heading',{name:'Créer votre tournoi',exact:true}).scrollIntoViewIfNeeded();await page.screenshot({path:`tests/screenshots/creation-mobile-${width}.png`});
 const tournoiAvantReprise=structuredClone(db);db.donnees.cree=false;
 await page.goto(root+'/tournoi/'+tid+'?etape=communication');
 await page.getByRole('heading',{name:'Communication du tournoi',exact:true}).waitFor();
 await page.reload();
 await page.getByRole('heading',{name:'Communication du tournoi',exact:true}).waitFor();
 db=tournoiAvantReprise;
 await page.evaluate(({tid})=>{for(const key of Object.keys(localStorage))if(key.includes(tid))localStorage.removeItem(key);},{tid});
 await page.goto(root+'/tournoi/'+tid);await page.getByText('Matchs et planning',{exact:true}).waitFor({timeout:45000});
 if(width<=600){
   const scores=page.locator('.tourneo-unified-score-grid').first().locator('input[inputmode="numeric"]');
   assert.equal(await scores.count(),2,'each match has two numeric score fields');
   const bounds=await scores.evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}}));
   assert.ok(bounds.every(b=>b.width>=80&&b.height>=54), 'mobile score fields must be comfortable to tap: '+JSON.stringify(bounds));
   assert.ok(Math.abs(bounds[0].y-bounds[1].y)<12&&Math.abs(bounds[0].x-bounds[1].x)>40,'score fields remain side by side below the participant names');
 }
 const optionsMatch=page.locator('.tourneo-unified-match').first().locator('details.tourneo-match-advanced');
 assert.equal(await optionsMatch.getAttribute('open'),null,'Advanced match actions are hidden initially');
 await optionsMatch.locator('summary').click();
 await optionsMatch.getByRole('button',{name:'Annonce sur place'}).waitFor();
 await optionsMatch.locator('select').waitFor();
 await optionsMatch.locator('summary').click();
 const cockpit=page.locator('.tourneo-cockpit');
 await cockpit.getByRole('heading',{name:'Suivi du tournoi en direct'}).waitFor({timeout:30000});
 const compteurs=cockpit.locator('.tourneo-cockpit-metrics > :is(div,button)');
 assert.equal(await compteurs.count(),4,'organizer match dashboard has four distinct status counters');
 assert.deepEqual(await compteurs.locator('strong').allTextContents(),['1','0','0',String(matchs.length-1)],'all four counters reflect the fixture');
 assert.ok(await cockpit.locator('.tourneo-cockpit-next').isVisible(),'Next match action remains available');
 if(width<900){assert.ok(!(await page.locator('.tourneo-progress-card').isVisible()),'Only one progress display on mobile');assert.ok(await page.getByRole('button',{name:'QR des résultats',exact:true}).isVisible());assert.ok(await page.getByRole('button',{name:'Inscriptions / pointage',exact:true}).isVisible());}
 if(width<900){
  await page.evaluate(()=>{window.__tourneoShared=[];Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.__tourneoShared.push(data);}});});
  await page.getByRole('button',{name:'QR des résultats',exact:true}).click();
  const partage=page.getByRole('dialog',{name:'QR des résultats',exact:true});
  await partage.getByRole('button',{name:'Partager les résultats',exact:true}).click();
  assert.equal(await page.evaluate(()=>window.__tourneoShared.length),1,'One mobile QR entry can share the tournament');
  assert.match(await page.evaluate(()=>window.__tourneoShared[0].url),new RegExp('/t/'+tid+'$'));
  await partage.getByRole('button',{name:'Fermer',exact:true}).click();
 }
 const raccourcis=cockpit.locator('.tourneo-cockpit-metrics > button');
 assert.equal(await raccourcis.count(),3);
 assert.ok(await raccourcis.nth(0).isDisabled(),'no complete result waiting');
 assert.ok(await raccourcis.nth(1).isDisabled(),'no partial result waiting');
 assert.ok(await raccourcis.nth(2).isEnabled(),'next match shortcut is available');
 await raccourcis.nth(2).click();
 await page.locator('.tourneo-unified-match[data-cible="true"]:not(.is-validated)').waitFor({timeout:12000});
 assert.equal(db.donnees.matchs[0].score1,'13','shortcut does not change results');
 assert.equal(await cockpit.getByRole('progressbar').getAttribute('aria-valuenow'),String(Math.round(100/matchs.length)),'validated match progress is calculated accurately');
 if(width>=900)assert.equal(await cockpit.getByRole('link',{name:'Piloter l’écran TV'}).getAttribute('href'),'/tournoi/'+tid+'/tv','TV link opens the right tournament');else assert.ok(!(await cockpit.getByText('Piloter l’écran TV',{exact:true}).isVisible()),'TV absent on phone');
 const quick=page.getByRole('button',{name:'Voir les matchs à traiter',exact:true});
 await quick.click();
 assert.equal(await page.locator('.tourneo-unified-match').count(),matchs.length-1,'One-tap view hides the already confirmed result');
 await page.getByRole('button',{name:'Afficher tous les matchs',exact:true}).first().click();
 assert.equal(await page.locator('.tourneo-unified-match').count(),matchs.length,'All games are available again');
 const filterPanel=page.locator('details.tourneo-match-filter-panel');
 assert.equal(await filterPanel.getAttribute('open'),null,'Advanced filters start folded away');
 await filterPanel.locator('summary').click();
 const filtres=page.locator('.tourneo-match-filters');
 await filtres.getByLabel('Statut des matchs').selectOption('valide');
 assert.equal(await page.locator('.tourneo-unified-match').count(),1,'validated filter shows only confirmed match');
 await filtres.getByLabel('Statut des matchs').selectOption('aValider');
 await page.getByText('Aucun match ne correspond aux filtres sélectionnés.').waitFor();
 assert.equal(await page.locator('.tourneo-unified-match').count(),0,'initial tournament has no unconfirmed complete scores');
 await filtres.getByRole('button',{name:'Effacer les filtres'}).click();
 assert.equal(await page.locator('.tourneo-unified-match').count(),matchs.length,'reset reveals every game');
 await filtres.getByLabel('Rechercher un match').fill('Joueur 0');
 const matchesSearch=await page.locator('.tourneo-unified-match').count();
 assert.ok(matchesSearch>0&&matchesSearch<matchs.length,'team search narrows the planning');
 await filtres.getByRole('button',{name:'Effacer les filtres'}).click();
 await filtres.getByLabel('Statut des matchs').selectOption('valide');
 await cockpit.getByRole('button',{name:'Voir le prochain match'}).click();
 await page.locator('.tourneo-unified-match[data-cible="true"]').waitFor({timeout:12000});
 assert.equal(await page.locator('.tourneo-unified-match').count(),matchs.length,'priority action resets filters and opens the target');
 const matchDejaValide=page.locator('.tourneo-unified-match.is-validated').first();
 await matchDejaValide.getByRole('button',{name:'Match suivant',exact:true}).click();
 await page.locator('.tourneo-unified-match[data-cible="true"]:not(.is-validated)').waitFor({timeout:12000});
 assert.equal(db.donnees.matchs[0].score1,'13','Navigation to next never changes confirmed results');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'match filters fit mobile viewport');
 await cockpit.getByRole('button',{name:'Gérer un imprévu'}).click();
 const incident=page.locator('.tourneo-assistant').filter({hasText:'Gérer un imprévu'});
 assert.equal(await incident.getAttribute('open'),'','cockpit opens the incident assistant');
 await incident.getByLabel('Autre retard (minutes)',{exact:true}).fill('15');await incident.getByLabel('Terrain 2',{exact:true}).check();await incident.getByRole('button',{name:'Comparer les plannings',exact:true}).click();await incident.getByRole('button',{name:'Confirmer le nouveau planning',exact:true}).waitFor();
 assert.equal(await incident.locator('.tourneo-imprevus-metrics>div').count(),4,'four impact indicators are visible');
 if(width>=900){const [comparatif]=await Promise.all([page.waitForEvent('download'),incident.getByRole('button',{name:'Télécharger le comparatif CSV',exact:true}).click()]);assert.equal(comparatif.suggestedFilename(),'tourneo-comparatif-planning.csv');}else assert.ok(!(await incident.getByText('Télécharger le comparatif CSV',{exact:true}).isVisible()));
 assert.equal(db.donnees.optionsV2.adaptationPlanning,undefined,'preview and CSV export must not mutate cloud');await incident.getByRole('button',{name:'Confirmer le nouveau planning',exact:true}).click();await incident.getByText('Planning adapté. Les rencontres et leurs résultats sont conservés.',{exact:true}).waitFor();await page.waitForFunction(()=>JSON.stringify(localStorage).includes('adaptationPlanning'));assert.equal(await incident.getByRole('button',{name:'Annuler cette adaptation',exact:true}).count(),1);await incident.getByRole('button',{name:'Annuler cette adaptation',exact:true}).click();await incident.getByText('Le planning précédent est rétabli.',{exact:true}).waitFor();await incident.getByLabel('Terrain 2',{exact:true}).check();await incident.getByRole('button',{name:'Comparer les plannings',exact:true}).click();await incident.getByRole('button',{name:'Confirmer le nouveau planning',exact:true}).click();await page.waitForTimeout(1200);assert.equal(db.donnees.matchs[0].score1,'13');assert.deepEqual(db.donnees.optionsV2.adaptationPlanning.terrainsFermes,[2]);await page.screenshot({path:`tests/screenshots/imprevus-${width}.png`,fullPage:true});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'incident planner fits the mobile viewport');
 if(process.env.TEST_INCIDENT_ONLY==='1'){
  console.log('Tourneo V2 mobile : prévisualisation, protection des résultats, CSV, application et annulation des imprévus : OK');
  await ctx.close();continue;
 }
 await page.evaluate(()=>{sessionStorage.setItem('guest','1');localStorage.removeItem('sb-kmjfmjhdnokkaiolxiin-auth-token');});await page.goto(root+'/t/'+tid);await page.getByRole('link',{name:'M’inscrire au tournoi',exact:true}).waitFor();assert.equal(await page.getByRole('link',{name:'Faire mon pronostic gratuit',exact:true}).count(),1);ouvert=false;await page.getByRole('button',{name:'Actualiser',exact:true}).click();await page.getByRole('link',{name:'Retrouver mon inscription',exact:true}).waitFor();await page.getByRole('link',{name:'Suivre les matchs et mes favoris',exact:true}).click();await page.getByText('Suivre ma famille ou mes favoris',{exact:true}).waitFor();const famille=page.locator('.tourneo-family');await famille.locator('summary').click();await famille.getByLabel('Joueur 0',{exact:true}).check();await famille.getByLabel('Joueur 1',{exact:true}).check();await famille.getByRole('heading',{name:'Notre programme',exact:true}).waitFor();assert.ok(await famille.locator('.tourneo-family-program li').count()>0);await page.reload();await famille.locator('summary').click();assert.ok(await famille.getByLabel('Joueur 0',{exact:true}).isChecked());assert.ok(await famille.getByLabel('Joueur 1',{exact:true}).isChecked());assert.ok(await page.evaluate(()=>{const bad=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2&&e.getBoundingClientRect().width>0);if(bad.length)console.log(JSON.stringify(bad.map(e=>({tag:e.tagName,text:e.textContent.slice(0,50),style:e.getAttribute('style'),parent:e.parentElement?.getAttribute('style')}))));return document.documentElement.scrollWidth<=innerWidth+2}));await page.screenshot({path:`tests/screenshots/famille-${width}.png`,fullPage:true});await page.evaluate(()=>sessionStorage.removeItem('guest'));await page.goto(root+'/tournoi/'+tid+'/imprimer?kit=1');await page.getByRole('heading',{name:'Préparer le jour J',exact:true}).waitFor();await page.getByRole('heading',{name:'Règles à présenter aux participants',exact:true}).waitFor();assert.equal(await page.locator('.tourneo-kit-signs article').count(),2);assert.ok(await page.getByLabel('Participants et pointage',{exact:true}).isChecked());if(width===1366){await page.pdf({path:'/tmp/tourneo-kit.pdf',preferCSSPageSize:true,printBackground:true});const cp=require('node:child_process'),info=cp.execFileSync('pdfinfo',['/tmp/tourneo-kit.pdf'],{encoding:'utf8'});assert.match(info,/Pages:\s+[2-9]/);const text=cp.execFileSync('pdftotext',['/tmp/tourneo-kit.pdf','-'],{encoding:'utf8'});assert.ok(text.includes('Terrain 1')&&text.includes('Préparer le jour J'),'pack text remains selectable and printable');cp.execFileSync('pdftoppm',['-f','2','-l','2','-scale-to','1400','-singlefile','-png','/tmp/tourneo-kit.pdf','/tmp/tourneo-kit-page2']);const pixels=await require('sharp')('/tmp/tourneo-kit-page2.png').stats();assert.ok(pixels.channels[0].min<30&&pixels.channels[0].mean<254,'printed pack must contain visible ink');}assert.deepEqual(errors,[]);await ctx.close();console.log(`Expérience ${width}px : assistant replié, simulation/application, prévol, imprévu avec aperçu/annulation et scores préservés, QR avant/pendant, famille sans compte persistante : OK (API simulée)`);}}finally{if(browser)await browser.close();server.kill();}})().catch(e=>{console.error(e);process.exitCode=1});
