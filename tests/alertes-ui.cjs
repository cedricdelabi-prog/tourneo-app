const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
let hooks=[],cursor=0,effects=[],native=false,available=true,loadError=false,permission='granted',requests=0,inserts=0,deletes=0,unsubscribes=0,upsertFails=false,current=null,autresAppareils=0,dernierPushPref=null;
const react={useState(v){const i=cursor++;if(!(i in hooks))hooks[i]=v;return[hooks[i],v=>hooks[i]=typeof v==='function'?v(hooks[i]):v]},useRef(v){const i=cursor++;return hooks[i]||=( {current:v} )},useEffect(f){const i=cursor++;if(!hooks[i]){hooks[i]=true;effects.push(f)}}};
const subscription={endpoint:'https://fcm.googleapis.com/fake',toJSON:()=>({keys:{p256dh:'key',auth:'key'}}),async unsubscribe(){unsubscribes++;current=null;return true}};
const registration={pushManager:{async getSubscription(){return current},async subscribe(){current=subscription;return subscription}}};
const serviceWorker={getRegistration:async()=>registration,register:async()=>registration,ready:Promise.resolve(registration)};
Object.defineProperty(global,'navigator',{value:{serviceWorker},configurable:true});global.Notification={permission:'default',async requestPermission(){requests++;Notification.permission=permission;return permission}};const listeners=new Map();global.Event=class Event{constructor(type){this.type=type}};global.window={PushManager:function(){},Notification,addEventListener(type,callback){listeners.set(type,callback)},removeEventListener(type){listeners.delete(type)},dispatchEvent(event){listeners.get(event.type)?.()}};
const supabase={auth:{getUser:async()=>({data:{user:{id:'qa'}}})},rpc:async()=>({data:available?{push:true,cle:'public',email:false}:{},error:loadError?{code:'PGRST_TEST'}:null}),from(table){return{select(){return this},eq(){return this},limit:async()=>({data:autresAppareils?[{id:'autre-appareil'}]:[],error:null}),maybeSingle:async()=>({data:table==='tourneo_preferences'?{notifications_sportives:true,notifications_push:false,notifications_email:false}:null,error:null}),insert:async()=>{inserts++;return{}},delete(){deletes++;return{eq(){return this},then(ok){return Promise.resolve({error:null}).then(ok)}}},upsert:async(value)=>{if('notifications_push' in value)dernierPushPref=value.notifications_push;return{error:upsertFails?new Error('offline'):null}}}}};
const m={exports:{}};const jsx=(type,props)=>({type,props});const source=ts.transpileModule(fs.readFileSync('components/AlertesExternes.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('require','module','exports',source)(id=>id==='react'?react:id==='react/jsx-runtime'?{jsx,jsxs:jsx}:id==='@capacitor/core'?{Capacitor:{isNativePlatform:()=>native,getPlatform:()=>'android'}}:id==='@/lib/supabase'?{supabase}:id==='@/lib/push-client'?{clePush:()=>new ArrayBuffer(1)}:{tr:v=>v,useLangue:()=> 'fr'},m,m.exports);
function text(n){if(Array.isArray(n))return n.map(text).join('');return n&&typeof n==='object'?text(n.props?.children):n==null?'':String(n)}
function all(n){if(Array.isArray(n))return n.flatMap(all);return n&&typeof n==='object'?[n,...all(n.props?.children)]:[]}
function render(){cursor=0;const tree=m.exports.default();const todo=effects;effects=[];todo.forEach(f=>f());return tree}
const tick=()=>new Promise(r=>setImmediate(r));async function loaded(){render();await tick();await tick();return render()}
function button(t,label){const b=all(t).find(n=>n.type==='button'&&text(n)===label);assert.ok(b,label);return b}
function reset(){hooks=[];cursor=0;effects=[];current=null;requests=inserts=deletes=unsubscribes=0;upsertFails=false;native=false;available=true;loadError=false;permission='granted';autresAppareils=0;dernierPushPref=null;Notification.permission='default';delete navigator.userAgent;delete navigator.standalone;delete window.matchMedia}
(async()=>{
 reset();let t=await loaded();assert.equal(requests,0,'No permission prompt on opening');assert.equal(button(t,'Activer les e-mails sportifs').props.disabled,true,'No email provider');
 permission='denied';button(t,'Activer sur cet appareil').props.onClick();await tick();t=render();assert.equal(inserts,0);assert.match(text(t),/Autorisation non accordée/);
 reset();t=await loaded();upsertFails=true;const click=button(t,'Activer sur cet appareil').props.onClick;click();click();await tick();await tick();t=render();assert.equal(requests,1,'Rapid clicks serialized');assert.equal(unsubscribes,1,'New device rolled back after failed save');assert.equal(deletes,1);assert.match(text(t),/Activation impossible/);
 reset();native=true;t=await loaded();assert.equal(all(t).filter(n=>n.type==='button'&&text(n)==='Activer sur cet appareil').length,0,'Native APK uses its dedicated native alert control');
 reset();available=false;t=await loaded();assert.equal(button(t,'Activer sur cet appareil').props.disabled,true,'No server configuration');
 reset();loadError=true;t=await loaded();assert.match(text(t),/Configuration des alertes inaccessible.*PGRST_TEST/,'Configuration failure is explained');assert.ok(button(t,'Réessayer le chargement des alertes'),'Retry accessible');assert.equal(button(t,'Activer sur cet appareil').props.disabled,true,'No opt-in on failed load');button(t,'Réessayer le chargement des alertes').props.onClick();t=render();assert.match(text(t),/Chargement des alertes en cours/);assert.equal(button(t,'Vérification en cours…').props.disabled,true);await tick();await tick();t=render();assert.ok(button(t,'Réessayer le chargement des alertes'),'Retry returns after failed load');
 reset();t=await loaded();button(t,'Activer sur cet appareil').props.onClick();await tick();await tick();t=render();assert.equal(button(t,'Désactiver cet appareil').props.disabled,false);button(t,'Désactiver cet appareil').props.onClick();await tick();t=render();assert.equal(unsubscribes,1);assert.match(text(t),/Alertes désactivées/);assert.equal(dernierPushPref,false,'Last device clears push consent');
 reset();t=await loaded();button(t,'Activer sur cet appareil').props.onClick();await tick();await tick();t=render();autresAppareils=1;
 button(t,'Désactiver cet appareil').props.onClick();await tick();t=render();assert.equal(dernierPushPref,true,'Disabling one device never disables a second device');
 reset();navigator.userAgent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)';window.matchMedia=()=>({matches:false});
 t=await loaded();assert.match(text(t),/icône ajoutée à l’écran d’accueil/,'Safari tab explains installation');assert.match(text(t),/tourneo-v2-test\.vercel\.app/,'The exact V2 address is given');assert.match(text(t),/Tourneo V2 \(test\)/,'iOS guide distinguishes V2 from V1');assert.equal(button(t,'Activer sur cet appareil').props.disabled,true,'Safari tab cannot subscribe to iPhone web push');
 reset();navigator.userAgent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)';navigator.standalone=true;
 t=await loaded();assert.equal(button(t,'Activer sur cet appareil').props.disabled,false,'Installed iPhone app may subscribe');
 assert.match(text(t),/Application installée détectée/,'PWA mode is explicit');
 assert.match(text(t),/pas encore demandée/,'System permission state visible');
 button(t,'Activer sur cet appareil').props.onClick();await tick();await tick();t=render();
 assert.match(text(t),/accordée/,'Updated OS consent displayed');
 assert.match(text(t),/Réglages de l’iPhone/,'Sound and banner instructions appear after subscription');
 reset();navigator.userAgent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)';navigator.standalone=true;Notification.permission='denied';permission='denied';
 t=await loaded();assert.match(text(t),/Autorisation iPhone : refusée/,'Denied iOS permission is visible');
 assert.match(text(t),/autorisez les notifications/,'iOS settings path is given');
 assert.match(fs.readFileSync('app/manifest.ts','utf8'),/short_name:'Tourneo V2'/,'PWA icon has distinguishable V2 name');
 assert.match(fs.readFileSync('app/manifest.ts','utf8'),/id:'\/tourneo-v2'/,'PWA identity must be preserved to keep existing installations');
 console.log('Alertes UI : opt-in explicite, refus, double clic, rollback réseau, e-mail absent, APK incompatible et désactivation : OK');
})().catch(e=>{console.error(e);process.exitCode=1});
