const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{chromium}=require('playwright');
const root='http://127.0.0.1:3227',google='https://play.google.com/store/apps/details?id=com.cedricdelabi.tourneo';
(async()=>{
 const server=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port','3227'],{env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',NEXT_PUBLIC_SUPABASE_URL:'https://kmjfmjhdnokkaiolxiin.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'ci-fixture-only'},stdio:['ignore','pipe','pipe']});
 server.stderr.on('data',d=>process.stderr.write(String(d)));
 let browser;
 try{
  await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('startup timeout')),45000);server.stdout.on('data',d=>{if(String(d).includes('Ready')){clearTimeout(t);ok();}});server.on('exit',n=>no(Error('server '+n)));});
  browser=await chromium.launch({args:['--no-sandbox']});
  for(const [name,ua,android,width] of [
   ['Android','Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',true,320],
   ['iPhone','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1',false,390]
  ]){
   const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'fr-FR',userAgent:ua});
   let contactPosts=0;
   await ctx.route('**/*',route=>{
    const url=route.request().url();
    if(url.startsWith(root)){if(url.endsWith('/api/contact')&&route.request().method()==='POST')contactPosts++;return route.continue();}
    return route.fulfill({status:200,contentType:'application/json',body:'{}'});
   });
   const page=await ctx.newPage();
   await page.goto(root+'/aide',{waitUntil:'domcontentloaded'});
   const bubble=page.getByRole('button',{name:'Contacter Tourneo'});
   await bubble.waitFor({timeout:45000});await bubble.click();
   const dialog=page.locator('#tourneo-contact-dialog');
   await dialog.waitFor({state:'visible'});
   const link=dialog.getByRole('link',{name:/Noter Tourneo sur Google Play/});
   assert.equal(await link.count(),android?1:0,name+' public rating visibility');
   if(android){
    assert.equal(await link.getAttribute('href'),google);
    assert.equal(await link.getAttribute('target'),'_blank');
    const box=await link.boundingBox();assert.ok(box&&box.width>0&&box.height>=44&&box.x>=0&&box.x+box.width<=width+1);
    const [popup]=await Promise.all([page.waitForEvent('popup'),link.click()]);
    await popup.waitForURL(google);
    assert.equal(contactPosts,0,'Public link must not submit or route private feedback');
    await popup.close();
   }
   await dialog.getByRole('button',{name:'Envoyer un retour privé'}).click();
   await dialog.locator('textarea').waitFor();
   assert.equal(await link.count(),0,'Private feedback form remains separate from public review link');
   assert.equal(contactPosts,0);
   await ctx.close();
   console.log(name+' : liens, séparation des avis et contact, lisibilité : OK');
  }
 }finally{if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
