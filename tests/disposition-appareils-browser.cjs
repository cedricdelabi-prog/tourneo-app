const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
// CSS fixture reproduces the component structure. This is intentionally independent
// of Next.js, authentication and the live database, not an end-to-end app test.
const css=fs.readFileSync('app/globals.css','utf8').replace(/@import\s+["']tailwindcss["'];?/g,'');
const noms=['Jennifer','Cedric','Bastien','Maxime','Équipe des amis de la Côte d’Opale','Les campeurs'];
const tv='<main class="tourneo-tv"><div class="tourneo-tv-shell"><header class="tourneo-tv-heading"><div class="tourneo-tv-identity"><div class="tourneo-tv-signature"><span class="tourneo-tv-brand tourneo-tv-brand-logo"><img alt="Logo Tourneo" width="88" height="88"></span><span><strong>TOURNEO</strong><small>www.tourneo.org</small><small>Android · Google Play</small></span></div></div><h1>Tournoi Camping</h1><div class="tourneo-tv-actions"><button>Activer le son de reprise</button><button>Plein écran</button></div></header><section class="tourneo-tv-board"><h2>Classement provisoire · résultats validés</h2><div class="tourneo-tv-ranking">'+noms.map((nom,i)=>'<article class="tourneo-tv-ranking-row"><strong class="tourneo-tv-rank">'+(i+1)+'</strong><span class="tourneo-tv-player">'+nom+'</span><strong class="tourneo-tv-points">6 <small>Points</small></strong></article>').join('')+'</div><footer><span>TOURNEO · www.tourneo.org</span><span>Page 3 / 3</span><span>Dernière actualisation : 19:49:31</span></footer></section></div></main>';
const mobile='<main><section><button class="tourneo-desktop-only" id="tv">Écran TV</button><button class="tourneo-desktop-only" id="csv">Exporter CSV</button><button id="qr">QR des résultats</button><button id="score">Saisir le score</button><button id="pointage">Inscriptions / pointage</button><button id="partage" class="tourneo-compact-only">Partager les résultats</button></section></main>';
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});try{
 const pc=await browser.newPage({viewport:{width:1366,height:768}});
 for(const [w,h] of [[1024,600],[1366,768],[1920,1080]]){
  await pc.setViewportSize({width:w,height:h});
  await pc.setContent('<!doctype html><html data-tourneo-appareil="ordinateur"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;font-family:Arial,sans-serif}*,*::before,*::after{box-sizing:border-box}'+css+'</style></head><body class="tourneo-arena">'+tv+'</body></html>');
  const g=await pc.evaluate(()=>{const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}};return {rows:[...document.querySelectorAll('.tourneo-tv-ranking-row')].map(e=>({display:getComputedStyle(e).display,row:box(e),cells:[...e.children].map(box)})),footer:box(document.querySelector('.tourneo-tv-board footer')),width:document.documentElement.scrollWidth};});
  assert.equal(g.rows.length,6);assert.ok(g.width<=w+3,'Horizontal overflow '+w);assert.ok(g.footer.bottom<=h+3,'Footer visible '+w);
  for(const {display,row,cells} of g.rows){assert.equal(display,'grid');assert.ok(cells[0].right<=cells[1].left+1&&cells[1].right<=cells[2].left+1,'Three non-overlapping columns '+w);for(const c of cells)assert.ok(c.top>=row.top-1&&c.bottom<=row.bottom+1,'Cell within row '+w);}
  for(let i=1;i<g.rows.length;i++)assert.ok(g.rows[i-1].row.bottom<=g.rows[i].row.top+1,'Rows do not overlap '+w);
  console.log('CSS TV geometry '+w+'x'+h+': OK');
 }
 const tel=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 for(const [page,w,h,device] of [[tel,390,844,'compact'],[tel,932,430,'compact'],[tel,320,568,'compact'],[pc,1366,768,'ordinateur']]){
  await page.setViewportSize({width:w,height:h});await page.setContent('<!doctype html><html data-tourneo-appareil="'+device+'"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+css+'</style></head><body>'+mobile+'</body></html>');
  for(const id of ['tv','csv'])assert.equal(await page.locator('#'+id).isVisible(),device==='ordinateur',id+' '+w);
  for(const id of ['qr','score','pointage'])assert.ok(await page.locator('#'+id).isVisible(),id+' essential '+w);
  assert.equal(await page.locator('#partage').isVisible(),device==='compact','Mobile sharing entry '+w);
  console.log('CSS device actions '+w+'x'+h+': OK');
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
