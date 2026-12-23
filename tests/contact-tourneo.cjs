const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function compiler(path,imports={}){
 const m={exports:{}};
 const src=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','module','exports',src)(id=>Object.hasOwn(imports,id)?imports[id]:require(id),m,m.exports);
 return m.exports;
}
const lib=compiler('lib/contact-tourneo.ts');
const {diagnosticContact,validerContact,texteContact,MAX_CONTACT_BYTES}=lib;
const d=diagnosticContact('/tournoi/SECRET?token=SECRET','Mozilla Macintosh Version/17 Safari/605',5,'abc123');
assert.deepEqual(d,{rubrique:'tournoi',navigateur:'Safari',appareil:'iPad',version:'abc123'});
assert.equal(JSON.stringify(d).includes('SECRET'),false);
const c={categorie:'Signaler un problème',email:'test@example.com',message:'Une erreur à signaler.',diagnostic:d};
assert.ok(validerContact(c));assert.ok(texteContact(validerContact(c)).includes('iPad'));
for(const invalide of [{website:'spam'},{message:'x'},{email:'invalid'},{categorie:'x\nBCC:test@example.com'},{diagnostic:{...d,rubrique:'secret'}},{capture:'data:image/svg+xml;base64,xxx'},{capture:'/9j/'+ 'a'.repeat(1_200_004)}])assert.equal(validerContact({...c,...invalide}),null);
assert.ok(validerContact({categorie:'Autre demande',message:'Ancienne page compatible'}));
const route=compiler('app/api/contact/route.ts',{'@/lib/contact-tourneo':lib,'next/server':{NextResponse:{json:(body,options)=>Response.json(body,options)}}});
process.env.RESEND_API_KEY='test-only';
process.env.NEXT_PUBLIC_CONTACT_EMAIL='support@example.com';
let envoyes=0,refuser=false,mail;
global.fetch=async (url,options)=>{assert.equal(url,'https://api.resend.com/emails');envoyes++;mail=JSON.parse(options.body);return Response.json(refuser?{message:'no'}:{id:'test-id'},{status:refuser?400:200});};
const appel=(data,ip='192.0.2.1',origin='https://tourneo.test')=>route.POST(new Request('https://tourneo.test/api/contact',{method:'POST',headers:{'Content-Type':'application/json','Origin':origin,'x-vercel-forwarded-for':ip},body:JSON.stringify(data)}));
(async()=>{
 const reponse=await appel(c);assert.equal(reponse.status,200);assert.deepEqual(await reponse.json(),{ok:true});
 assert.deepEqual(mail.to,['support@example.com']);assert.equal(mail.reply_to,c.email);assert.ok(mail.text.includes('iPad'));assert.equal(mail.attachments,undefined);
 const jpeg=Buffer.from([255,216,255,224,1,2,255,217]).toString('base64');
 assert.equal((await appel({...c,capture:jpeg})).status,200);assert.deepEqual(mail.attachments,[{filename:'tourneo-capture.jpg',content:jpeg}]);
 assert.equal((await appel({...c,capture:Buffer.from([255,216,255,0,1,2,3,4]).toString('base64')})).status,400);
 assert.equal((await appel(c,'192.0.2.2','https://bad.test')).status,403);
 assert.equal((await appel({...c,message:'x'.repeat(MAX_CONTACT_BYTES)},'192.0.2.2')).status,413);
 refuser=true;assert.equal((await appel(c)).status,502);refuser=false;
 assert.equal((await appel(c)).status,200);assert.equal((await appel(c)).status,429);
 assert.equal(envoyes,4);
 console.log('Contact : diagnostic limité, validation, pièce jointe, réponse directe, erreur prestataire et limitation anti-abus : OK (aucun e-mail réel).');
})().catch(e=>{console.error(e);process.exitCode=1;});
