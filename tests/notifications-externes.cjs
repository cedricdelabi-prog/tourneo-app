const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),vm=require('node:vm');
// Le worker ne doit jamais utiliser la production par erreur ni renvoyer vers le site test.
const sourceWorker=fs.readFileSync('supabase/functions/notifications-tourneo/index.ts','utf8');
const debut=sourceWorker.indexOf('const url='),fin=sourceWorker.indexOf('const compteAndroid=');
assert.ok(debut>=0&&fin>debut);
const configProjet=new Function('Deno',sourceWorker.slice(debut,fin)+'\nreturn site;');
const testRef='kmjfmjhdnokkaiolxiin',prodRef='gjtxlzhfqcecyfciyllc';
function cible(url,ref,approved){
 return configProjet({env:{get:k=>({SUPABASE_URL:url,TOURNEO_NOTIFICATIONS_PROJECT_REF:ref,TOURNEO_NOTIFICATIONS_PRODUCTION_APPROVED:approved})[k]}});
}
const testUrl='https://'+testRef+'.supabase.co',prodUrl='https://'+prodRef+'.supabase.co';
assert.equal(cible(testUrl),'https://tourneo-v2-test.vercel.app');
assert.throws(()=>cible(prodUrl));
assert.throws(()=>cible(prodUrl,prodRef));
assert.throws(()=>cible(prodUrl,prodRef,'false'));
assert.equal(cible(prodUrl,prodRef,'true'),'https://www.tourneo.org');
assert.throws(()=>cible(testUrl,prodRef,'true'));
assert.throws(()=>cible(prodUrl,testRef,'true'));
assert.throws(()=>cible('https://other.supabase.co','other','true'));
assert.throws(()=>cible(prodUrl+'/other',prodRef,'true'));
assert.throws(()=>cible('http://'+prodRef+'.supabase.co',prodRef,'true'));

const mailModule={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync('supabase/functions/notifications-tourneo/message.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mailModule,mailModule.exports);
const exemple=mailModule.exports.formaterAlerte({langue:'fr',nom_tournoi:'Tournoi Été',message:'Votre match commence dans 10 minutes.'},'https://v2.example.test/activite','https://v2.example.test');
assert.match(exemple.subject,/Tournoi Été/);assert.match(exemple.pushBody,/10 minutes/);assert.match(exemple.html,/Voir dans Tourneo/);assert.match(exemple.html,/Gérer mes alertes/);
assert.match(exemple.html,/tourneo-officiel\.png/,'Official logo visible in email HTML');
assert.match(exemple.html,/#080f20/,'Tourneo dark brand background');
assert.match(exemple.html,/#086cdf/,'Tourneo electric blue action');
assert.match(exemple.html,/Créez\. Jouez\. Gagnez/,'Official brand slogan');
assert.match(exemple.html,/width="100"/,'Email logo sized for mobile');
assert.match(exemple.html,/role="presentation"/,'Email table layout for mail clients');
const injection=mailModule.exports.formaterAlerte({message:'<img src=x onerror=alert(1)>'},'https://v2.example.test/activite','https://v2.example.test');
assert.ok(!injection.html.includes('<img src=x'));assert.ok(injection.html.includes('&lt;img'));
const m={exports:{}};
new Function('require','module','exports',ts.transpileModule(fs.readFileSync('supabase/functions/notifications-tourneo/transport.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(id=>id==='./message.ts'?mailModule.exports:require(id),m,m.exports);
(async()=>{const site='https://v2.example.test',base={id:'job',bail:'bail',canal:'push',lien:'/activite',email:null,abonnements:[{id:'device'}]};let sent=0,acks=[];const ack=async(j,ok,expired)=>acks.push({ok,expired});
 await m.exports.traiterEnvois([base],site,async()=>{sent++;return 201},async()=>false,ack);assert.equal(sent,1);assert.equal(acks.pop().ok,true);
 await m.exports.traiterEnvois([base],site,async()=>410,async()=>false,ack);assert.deepEqual(acks.pop(),{ok:false,expired:['device']});
 await m.exports.traiterEnvois([{...base,lien:'https://outside.test/activite'}],site,async()=>{throw new Error('Must not send')},async()=>false,ack);assert.equal(acks.pop().ok,false);
 await m.exports.traiterEnvois([base],site,async()=>500,async()=>false,ack);assert.equal(acks.pop().ok,false);
 const webpush=require('web-push'),crypto=require('node:crypto'),ecdh=crypto.createECDH('prime256v1');ecdh.generateKeys();const keys=webpush.generateVAPIDKeys();webpush.setVapidDetails(site,keys.publicKey,keys.privateKey);const d=webpush.generateRequestDetails({endpoint:'https://fcm.googleapis.com/never-sent',keys:{p256dh:ecdh.getPublicKey().toString('base64url'),auth:crypto.randomBytes(16).toString('base64url')}},'test');assert.ok(d.body.length>0);
 const handlers={},shown=[];vm.runInNewContext(fs.readFileSync('public/sw-v2.js','utf8'),{URL,self:{location:{origin:site},addEventListener:(n,f)=>handlers[n]=f,registration:{showNotification:async(t,p)=>shown.push({title:t,options:p})}}});
 async function push(p){let pending;handlers.push({data:{json:()=>p},waitUntil:v=>pending=v});await pending;}
 await push({url:'https://outside.test/activite',body:'private'});assert.equal(shown.length,0);await push({url:'/activite',body:'Tourneo'});assert.equal(shown.length,1);assert.equal(shown[0].options.data.url,'/activite');
 await push({url:'/activite',title:'Tourneo · Tournoi Test',body:'Votre match débute bientôt'});
 assert.equal(shown[1].title,'Tourneo · Tournoi Test');assert.equal(shown[1].options.icon,'/tourneo-officiel.png');
 console.log('Alertes : chiffrement sans envoi, transport simulé, appareils expirés, erreurs, liens sûrs et service worker : OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
