const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {validerFirebaseV2,EXPECTED_PACKAGE,EXPECTED_PROJECT}=require('../scripts/verifier-firebase-v2.cjs');
assert.equal(EXPECTED_PACKAGE,'com.cedricdelabi.tourneo.v2');
assert.equal(EXPECTED_PROJECT,'tourneo-ff779');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tourneo-firebase-v2-'));
const config=(app,project=EXPECTED_PROJECT)=>({project_info:{project_id:project},client:[{client_info:{android_client_info:{package_name:app}},api_key:[{current_key:'test-ne-jamais-afficher'}]}]});
try{
 const file=path.join(tmp,'google-services.json');
 assert.equal(validerFirebaseV2(file).ok,false,'Missing configuration blocks native alerts');
 fs.writeFileSync(file,'INVALID JSON');
 assert.equal(validerFirebaseV2(file).ok,false,'Malformed JSON blocked');
 fs.writeFileSync(file,JSON.stringify(config('com.cedricdelabi.tourneo')));
 assert.match(validerFirebaseV2(file).raison,/distincte de la V1/,'V1 app rejected');
 fs.writeFileSync(file,JSON.stringify(config(EXPECTED_PACKAGE,'autre-projet')));
 assert.equal(validerFirebaseV2(file).ok,false,'Unexpected Firebase project rejected');
 fs.writeFileSync(file,JSON.stringify(config(EXPECTED_PACKAGE)));
 assert.equal(validerFirebaseV2(file).ok,true,'Only V2 app accepted');
 assert.ok(!validerFirebaseV2(file).raison.includes('test-ne-jamais-afficher'),'API key never logged');
 assert.ok(fs.readFileSync('android/.gitignore','utf8').split('\n').includes('google-services.json'),'Local Google config ignored in Git');
 assert.match(fs.readFileSync('android/app/build.gradle','utf8'),/com\.cedricdelabi\.tourneo\.v2/,'Gradle package guard stays active');
 console.log('Firebase Android V2 : projet, package, confidentialité et rejet config V1 vérifiés : OK');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
