const {expert:experienceExpert,simple:experienceSimple}=require('./fixtures-experience.cjs');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const root='http://127.0.0.1:3217';
const uid='b1000000-0000-4000-8000-000000000001';
const tid='b2000000-0000-4000-8000-000000000001';
const adresse='https://kmjfmjhdnokkaiolxiin.supabase.co';
const equipes=[{id:'a',nom:'Les Bleus'},{id:'b',nom:'Les Rouges'}];
const matchs=[{id:1,equipe1Id:'a',equipe2Id:'b',journee:1,ordre:1,terrain:1,score1:'',score2:''}];
const tournoi={nom:'Coupe Tourneo V2',donnees:{equipes,matchs,matchsValides:[],formatTournoi:'complet',optionsV2:{terrains:1,duree:10,repos:0,depart:'2026-12-01T14:00'}}};
const etat={reglages:null,revision:0,presence:null,patchs:[],panneRPC:false,echecs:0};
function jeton(){return Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:uid,exp:Math.floor(Date.now()/1000)+3600,role:'authenticated'})).toString('base64url')+'.fixture';}
async function contexte(browser,viewport){
 const ctx=await browser.newContext({viewport,locale:'fr-FR'});
 await ctx.addInitScript(({uid,token})=>{
  const s={access_token:token,refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,token_type:'bearer',user:{id:uid,aud:'authenticated',email:'fixture@example.invalid',user_metadata:{}}};
  localStorage.setItem('sb-kmjfmjhdnokkaiolxiin-auth-token',JSON.stringify(s));
  localStorage.setItem('tourneo-langue','fr');
 },{uid,token:jeton()});
 await ctx.route(adresse+'/**',async route=>{
  const req=route.request(),path=new URL(req.url()).pathname;
  let data=[];
  if(path.endsWith('/rpc/tourneo_etat_annulation'))data=null;else if(path.endsWith('/auth/v1/user'))data={id:uid,aud:'authenticated',email:'fixture@example.invalid',user_metadata:experienceExpert};
  else if(path.endsWith('/tournois'))data=tournoi;
  else if(path.endsWith('/tourneo_tv_pilotage')){
   data=etat.reglages===null?null:{reglages:etat.reglages,revision:etat.revision,derniere_tv_at:etat.presence};
  }else if(path.endsWith('/rpc/tv_pilotage_initialiser')){
   const config=req.postDataJSON().p_reglages;
   assert.equal(Object.prototype.hasOwnProperty.call(config,'brouillonAnnonce'),false,'initialization excludes private draft');
   if(etat.reglages===null||Object.keys(etat.reglages).length===0){
    etat.reglages=config;etat.revision++;
   }
   data=[{nouveaux_reglages:etat.reglages,nouvelle_revision:etat.revision}];
  }else if(path.endsWith('/rpc/tv_pilotage_ping')){
   etat.presence=new Date().toISOString();
   if(etat.reglages===null){etat.reglages={};etat.revision=1;}
   data=etat.presence;
  }else if(path.endsWith('/rpc/tv_pilotage_appliquer')){
   if(etat.panneRPC){
    etat.echecs++;
    return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Réseau de test temporairement indisponible'})});
   }
   const patch=req.postDataJSON().p_patch;
   assert.equal(Object.prototype.hasOwnProperty.call(patch,'brouillonAnnonce'),false,'private draft must never be sent');
   etat.patchs.push(patch);
   etat.reglages={...(etat.reglages||{}),...patch};
   etat.revision++;
   data=[{nouveaux_reglages:etat.reglages,nouvelle_revision:etat.revision}];
  }
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
 });
 return ctx;
}
async function verifierDispositionTV(browser){
 const original=structuredClone(tournoi.donnees),initial=structuredClone(etat);
 const noms=['Jennifer','Cedric','Bastien','Maxime','Équipe des amis de la Côte d’Opale','Les campeurs'];
 tournoi.donnees={...original,equipes:noms.map((nom,i)=>({id:'j'+i,nom,emoji:'',couleur:'#12627a'})),matchs:noms.slice(1).map((_,i)=>({id:i+1,equipe1Id:'j0',equipe2Id:'j'+(i+1),journee:i+1,score1:'3',score2:'1'})),matchsValides:[1,2,3,4,5]};
 etat.reglages={afficherClassement:true,afficherMatchs:false,afficherProgression:false,afficherSponsors:false,defilement:false,pageManuelle:0,debutDefilement:Date.now(),pause:false,message:'',appel:null};etat.revision=100;
 const ctx=await contexte(browser,{width:1366,height:768});try{
  const page=await ctx.newPage();page.on('pageerror',e=>console.error('TV browser error:',e.message));const response=await page.goto(root+'/tournoi/'+tid+'/tv?ecran=1',{waitUntil:'domcontentloaded'});console.log('TV HTTP',response?.status());
  try{await page.locator('.tourneo-tv-ranking-row').first().waitFor({timeout:50000});}catch(e){console.error('TV visible content:',(await page.locator('body').innerText()).slice(0,1200));throw e;}
  for(const [width,height] of [[1024,600],[1366,768],[1920,1080],[1280,720]]){
   await page.setViewportSize({width,height});
   await page.locator('.tourneo-tv-ranking-row').last().waitFor();
   const g=await page.evaluate(()=>{
    const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const rows=[...document.querySelectorAll('.tourneo-tv-ranking-row')];const list=document.querySelector('.tourneo-tv-ranking');
    return {rows:rows.map(e=>({row:box(e),cells:[...e.children].map(box),grid:getComputedStyle(e).display})),list:{height:list.clientHeight,scroll:list.scrollHeight},shell:box(document.querySelector('.tourneo-tv-shell')),footer:box(document.querySelector('.tourneo-tv-board footer')),width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth};
   });
   assert.equal(g.rows.length,6,'All six ranking rows retained after rotation '+width+'x'+height);
   assert.ok(g.scrollWidth<=width+3,'No page overflow '+width+'x'+height);
   assert.ok(g.shell.width>=width-40,'Use available screen width '+width+'x'+height);
   assert.ok(g.footer.bottom<=height+2,'Footer stays visible '+width+'x'+height);
   for(const {row,cells,grid} of g.rows){
    assert.equal(grid,'grid','Rank / name / points must stay in three columns');
    assert.ok(cells[0].right<=cells[1].left+1&&cells[1].right<=cells[2].left+1,'No horizontal cell collision '+width+'x'+height);
    for(const c of cells)assert.ok(c.top>=row.top-1&&c.bottom<=row.bottom+1&&c.left>=row.left-1&&c.right<=row.right+1,'Content remains inside its row '+width+'x'+height);
   }
   for(let i=1;i<g.rows.length;i++)assert.ok(g.rows[i-1].row.bottom<=g.rows[i].row.top+1,'Rows never overlap '+width+'x'+height);
   assert.ok(g.list.scroll<=g.list.height+3,'Six rows fit without scrolling '+width+'x'+height+' '+JSON.stringify(g.list));
   console.log('TV ranking geometry '+width+'x'+height+': OK');
  }
  // The phone does not mount the public TV screen, including after rotation.
  const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
  try{const tel=await mobile.newPage();await tel.goto(root+'/tournoi/'+tid+'/tv?ecran=1');await tel.getByRole('heading',{name:'Diffusion TV sur ordinateur'}).waitFor();await tel.setViewportSize({width:932,height:430});await tel.getByRole('heading',{name:'Diffusion TV sur ordinateur'}).waitFor();assert.equal(await tel.locator('.tourneo-tv').count(),0);}finally{await mobile.close();}
  // Confirm the same layout still works on a match page, without changing the slide count remotely.
  etat.reglages={...etat.reglages,afficherClassement:false,afficherMatchs:true};etat.revision++;
  await page.locator('.tourneo-tv-matches article').first().waitFor({timeout:18000});
  for(const [width,height] of [[1024,600],[1366,768],[1920,1080]]){
   await page.setViewportSize({width,height});
   const ok=await page.evaluate(()=>[...document.querySelectorAll('.tourneo-tv-matches article')].every(e=>{const r=e.getBoundingClientRect();return [...e.children].every(c=>{const b=c.getBoundingClientRect();return b.top>=r.top-1&&b.bottom<=r.bottom+1&&b.left>=r.left-1&&b.right<=r.right+1})}));
   assert.ok(ok,'Match rows remain readable '+width+'x'+height);
  }
 }finally{await ctx.close();tournoi.donnees=original;Object.assign(etat,initial);}
}
(async()=>{
 const env={...process.env,NEXT_PUBLIC_SUPABASE_URL:adresse,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_browser_fixture',NEXT_PUBLIC_TOURNEO_V2_PRODUCTION_APPROVED:'false',NEXT_TELEMETRY_DISABLED:'1'};
 const server=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port','3217'],{env,stdio:['ignore','pipe','pipe']});server.stderr.on('data',d=>process.stderr.write(String(d)));
 let browser,organisateur,publicTV;
 try{
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Next.js startup timeout')),50000);
   server.stdout.on('data',d=>{if(String(d).includes('Ready')){clearTimeout(timer);resolve();}});
   server.on('exit',code=>reject(Error('Next.js stopped: '+code)));
  });
  browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{})});
  if(process.env.TEST_TV_LAYOUT_ONLY==='1'){await verifierDispositionTV(browser);return;}
  organisateur=await contexte(browser,{width:1366,height:900});
  publicTV=await contexte(browser,{width:1280,height:720});
  const pc=await organisateur.newPage(),tv=await publicTV.newPage(),erreurs=[];
  for(const page of [pc,tv])page.on('pageerror',e=>erreurs.push(e.message));
  await pc.goto(root+'/tournoi/'+tid+'/tv',{waitUntil:'domcontentloaded'});
  await pc.getByRole('heading',{name:'Écran TV'}).waitFor({timeout:50000});
  await tv.goto(root+'/tournoi/'+tid+'/tv?ecran=1',{waitUntil:'domcontentloaded'});
  await tv.getByRole('heading',{name:'Coupe Tourneo V2'}).waitFor({timeout:50000});
  await pc.getByText('Une TV connectée à votre compte transmet des signaux récents.',{exact:false}).waitFor({timeout:30000});
  await pc.getByRole('button',{name:'Annonce buvette'}).click();
  await tv.getByText('La buvette est ouverte. Retrouvez-nous à l’espace buvette.',{exact:true}).waitFor({timeout:18000});
  assert.equal(etat.reglages.message.startsWith('La buvette est ouverte'),true);
  await pc.getByRole('button',{name:'Pause 10 min'}).click();
  await tv.getByRole('heading',{name:'Pause du tournoi'}).waitFor({timeout:18000});
  await pc.getByRole('button',{name:'Reprendre le tournoi'}).click();
  await tv.getByRole('heading',{name:'Pause du tournoi'}).waitFor({state:'hidden',timeout:18000});
  await pc.locator('details.tourneo-tv-fold').nth(3).locator('summary').click();
  await pc.getByLabel('Appeler un match sur la TV').selectOption('1');
  await tv.locator('.tourneo-tv-call-full').getByText('Prochain match : appel des joueurs').waitFor({timeout:18000});
  assert.match(await tv.locator('.tourneo-tv-call-full h2').innerText(),/Les Bleus.*Les Rouges/s);
  assert.equal(etat.reglages.appel,1);
  await pc.getByRole('button',{name:'Terminer l’appel et reprendre la diffusion'}).click();
  await tv.locator('.tourneo-tv-call-full').waitFor({state:'hidden',timeout:18000});
  await pc.getByLabel('Préparer une annonce au public').fill('Brouillon confidentiel');
  assert.equal(etat.patchs.some(p=>JSON.stringify(p).includes('Brouillon confidentiel')),false);
  etat.panneRPC=true;
  await pc.getByRole('button',{name:'Diffuser l’annonce maintenant'}).click();
  await pc.getByRole('alert').filter({hasText:'Commande non transmise à la TV distante'}).waitFor({timeout:18000});
  assert.equal(etat.patchs.some(p=>p.message==='Brouillon confidentiel'),false,'failed command must not appear as delivered');
  assert.equal(await pc.evaluate(()=>Object.keys(localStorage).some(k=>k.endsWith(':commandes-en-attente'))),true,'unsent command is retained across reload');
  await pc.reload({waitUntil:'domcontentloaded'});
  await pc.getByRole('alert').filter({hasText:'Commande non transmise à la TV distante'}).waitFor({timeout:20000});
  etat.panneRPC=false;
  await pc.evaluate(()=>window.dispatchEvent(new Event('online')));
  await pc.getByRole('alert').filter({hasText:'Commande non transmise à la TV distante'}).waitFor({state:'hidden',timeout:18000});
  await tv.getByText('Brouillon confidentiel',{exact:true}).waitFor({timeout:18000});
  assert.equal(etat.patchs.some(p=>p.message==='Brouillon confidentiel'),true,'automatic retry delivers the pending published message after reconnect');
  assert.equal(await pc.evaluate(()=>Object.keys(localStorage).some(k=>k.endsWith(':commandes-en-attente'))),false,'successful automatic retry clears pending storage');

  await pc.getByLabel('Préparer une annonce au public').fill('Annonce ancienne à confirmer');
  etat.panneRPC=true;
  await pc.getByRole('button',{name:'Diffuser l’annonce maintenant'}).click();
  await pc.getByRole('alert').filter({hasText:'Commande non transmise à la TV distante'}).waitFor({timeout:18000});
  await pc.evaluate(()=>{
   const key=Object.keys(localStorage).find(k=>k.endsWith(':commandes-en-attente-depuis'));
   if(!key)throw Error('Missing retry timestamp');
   localStorage.setItem(key,String(Date.now()-180000));
  });
  await pc.reload({waitUntil:'domcontentloaded'});
  await pc.getByRole('alert').filter({hasText:'Commande non transmise à la TV distante'}).waitFor({timeout:18000});
  etat.panneRPC=false;
  await pc.evaluate(()=>window.dispatchEvent(new Event('online')));
  await pc.waitForTimeout(6500);
  assert.equal(etat.patchs.some(p=>p.message==='Annonce ancienne à confirmer'),false,'stale unsent message must not replay automatically');
  await pc.getByRole('button',{name:'Réessayer l’envoi des commandes'}).click();
  await pc.getByRole('alert').filter({hasText:'Commande non transmise à la TV distante'}).waitFor({state:'hidden',timeout:18000});
  await tv.getByText('Annonce ancienne à confirmer',{exact:true}).waitFor({timeout:18000});
  assert.equal(etat.patchs.some(p=>p.message==='Annonce ancienne à confirmer'),true,'manual retry remains available for old pending actions');
  assert.ok(!erreurs.length,'No React browser exceptions: '+erreurs.join('; '));
  assert.ok(await pc.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'organizer cockpit fits desktop');
  assert.ok(await tv.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'public TV fits desktop width');
  console.log('V2 TV multi-context: remote heartbeat, announcement, pause/resume, player call, automatic recovery after reload, stale-command protection, manual fallback, draft privacy, responsive layout: OK');
  await verifierDispositionTV(browser);
 }finally{
  if(organisateur)await organisateur.close();
  if(publicTV)await publicTV.close();
  if(browser)await browser.close();
  server.kill();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
