const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const js=ts.transpileModule(fs.readFileSync('components/OfflineV2.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
const eventMap=new Map(),timers=[],state=[],refs=[];let cursor=0,effect;
const react={useState(v){const i=cursor++;if(!(i in state))state[i]=v;return[state[i],n=>state[i]=typeof n==='function'?n(state[i]):n]},useRef(v){const i=cursor++;return refs[i]||=( {current:v} )},useEffect(fn){if(!effect)effect=fn}};
const jsx=(type,props)=>({type,props});
const m={exports:{}};
new Function('require','module','exports',js)(id=>id==='react'?react:id==='react/jsx-runtime'?{jsx,jsxs:jsx}:{tr:s=>s,useLangue:()=> 'fr'},m,m.exports);
const original={navigator:global.navigator,window:global.window,setTimeout:global.setTimeout,clearTimeout:global.clearTimeout};
function render(){cursor=0;return m.exports.default();}
try{
 Object.defineProperty(global,'navigator',{configurable:true,value:{onLine:true}});
 global.window={addEventListener(name,fn){eventMap.set(name,fn)},removeEventListener(name){eventMap.delete(name)}};
 global.setTimeout=fn=>(timers.push(fn),timers.length);
 global.clearTimeout=()=>{};
 assert.equal(render(),null);const cleanup=effect();assert.equal(render(),null);
 navigator.onLine=false;eventMap.get('offline')();const offline=render();
 assert.match(offline.props.children,/Certaines actions peuvent rester en attente/);
 assert.doesNotMatch(offline.props.children,/les résultats sont enregistrés/,'No unsupported save guarantee');
 navigator.onLine=true;eventMap.get('online')();const online=render();
 assert.match(online.props.children,/vérifiez que vos modifications ont bien été synchronisées/);
 timers.at(-1)();assert.equal(render(),null,'Recovery hint disappears');
 assert.equal(typeof cleanup,'function');cleanup();assert.equal(eventMap.size,0);
 console.log('Hors connexion : aucun faux statut de sauvegarde, rappel de vérifier la reprise réseau : OK');
}finally{
 Object.defineProperty(global,'navigator',{configurable:true,value:original.navigator});
 global.window=original.window;global.setTimeout=original.setTimeout;global.clearTimeout=original.clearTimeout;
}

 // Service worker must never put account pages or token-bearing links in a shared device cache.
 {const vm=require('node:vm');const handlers={},site='https://tourneo-v2-test.vercel.app';
 const ctx={URL,self:{location:{origin:site},addEventListener:(n,f)=>handlers[n]=f}};
 vm.runInNewContext(fs.readFileSync('public/sw-v2.js','utf8'),ctx);
 const eligible=url=>vm.runInNewContext('ressourceCacheable(new URL(candidate))',{...ctx,candidate:url,ressourceCacheable:vm.runInNewContext('ressourceCacheable',ctx)});
 for(const path of ['/dashboard','/profil','/tournoi/secret','/partage/secret','/api/partage','/auth/callback?code=secret'])assert.equal(eligible(site+path),false,path);
 assert.equal(eligible(site+'/_next/static/chunks/app.js'),true);
 assert.equal(eligible(site+'/tourneo-officiel.png'),true);
 assert.equal(eligible('https://other.invalid/_next/static/a.js'),false);
 const src=fs.readFileSync('public/sw-v2.js','utf8');
 assert.doesNotMatch(src,/await caches\.match\(request\)/,'No private navigation replay');
 assert.match(src,/credentials:'omit'/,'Prefetch omits account cookies');
 }
