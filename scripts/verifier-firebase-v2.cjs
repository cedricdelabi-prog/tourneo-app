// Tourneo V2 only. Never print or commit the contents of google-services.json.
const fs=require('node:fs');
const path=require('node:path');
const EXPECTED_PACKAGE='com.cedricdelabi.tourneo.v2';
const EXPECTED_PROJECT='tourneo-ff779';
function validerFirebaseV2(file) {
  if(!fs.existsSync(file))return {ok:false,raison:'Firebase V2 absent : ajoutez android/app/google-services.json téléchargé pour com.cedricdelabi.tourneo.v2.'};
  let json;
  try { json=JSON.parse(fs.readFileSync(file,'utf8')); }
  catch {return {ok:false,raison:'Fichier Firebase invalide. Téléchargez à nouveau le JSON Android de Tourneo V2.'};}
  if(json?.project_info?.project_id!==EXPECTED_PROJECT)
    return {ok:false,raison:'Mauvais projet Firebase : attendu tourneo-ff779 (pas un projet de production ou une autre application).'};
  if(!Array.isArray(json.client)||!json.client.some(c=>c?.client_info?.android_client_info?.package_name===EXPECTED_PACKAGE))
    return {ok:false,raison:'Mauvaise application Firebase : créez l’application Android com.cedricdelabi.tourneo.v2, distincte de la V1.'};
  return {ok:true,raison:'Configuration Firebase V2 valide pour com.cedricdelabi.tourneo.v2.'};
}
if(require.main===module){
  const fichier=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'..','android','app','google-services.json');
  const etat=validerFirebaseV2(fichier);
  process.stdout.write(etat.raison+'\n');
  if(!etat.ok)process.exitCode=1;
}
module.exports={validerFirebaseV2,EXPECTED_PACKAGE,EXPECTED_PROJECT};
