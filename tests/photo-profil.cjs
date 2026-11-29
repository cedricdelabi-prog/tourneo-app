const assert=require('node:assert/strict');
const fs=require('node:fs'),ts=require('typescript');
const m={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync('lib/photo-profil.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
const {preparerPhotoProfil,TAILLE_AVATAR_MAX}=m.exports;
const image=(type,size)=>new File([new Uint8Array(size)],'capture',{type});
const inputSmall=image('image/jpeg',10000);
(async()=>{
  assert.equal(await preparerPhotoProfil(inputSmall),inputSmall,'Small JPEG is not modified');
  const gif=image('image/gif',15000);
  assert.equal(await preparerPhotoProfil(gif),gif,'GIF animation preserved');
  await assert.rejects(()=>preparerPhotoProfil(image('image/gif',TAILLE_AVATAR_MAX+1)),/GIF dépasse 5 Mo/);
  await assert.rejects(()=>preparerPhotoProfil(image('application/pdf',500)),/Format non pris en charge/);
  await assert.rejects(()=>preparerPhotoProfil(image('image/jpeg',31*1024*1024)),/30 Mo/);
  let created=0,revoked=0,draw=0,width=0,height=0,quality=[];
  const beforeURL=global.URL,beforeImage=global.Image,beforeDocument=global.document;
  try {
    global.URL={createObjectURL(){created++;return 'blob:profil'},revokeObjectURL(){revoked++}};
    global.Image=class {naturalWidth=4032; naturalHeight=3024; set src(value){if(value!=='blob:profil')throw Error('Wrong blob URL');this.onload();}};
    global.document={createElement(type){assert.equal(type,'canvas');const canvas={width:0,height:0};canvas.getContext=()=>({fillStyle:'',fillRect(){},drawImage(){draw++;width=canvas.width;height=canvas.height}});canvas.toBlob=(fn,mime,q)=>{quality.push(q);fn(new Blob([new Uint8Array(q>.7?TAILLE_AVATAR_MAX+1:30000)],{type:mime}))};return canvas}};
    const big=image('image/jpeg',6*1024*1024);
    const compressed=await preparerPhotoProfil(big);
    assert.equal(compressed.type,'image/jpeg');
    assert.equal(compressed.name,'photo-profil-tourneo.jpg');
    assert.equal(compressed.size,30000,'Second compression pass reduces oversized first pass');
    assert.deepEqual(quality,[.85,.65]);
    assert.ok(width<=1600&&height<=1600);
    assert.equal(created,1);assert.equal(revoked,1);assert.equal(draw,1);
    const heic=image('image/heic',1024);
    const converted=await preparerPhotoProfil(heic);
    assert.equal(converted.type,'image/jpeg','HEIC is normalized for browser preview');
    assert.equal(created,2);assert.equal(revoked,2);
    global.Image=class{set src(v){this.onerror();}};
    await assert.rejects(()=>preparerPhotoProfil(heic),/Photo illisible/);
    assert.equal(revoked,3,'Even a failed camera decode releases the blob URL');
  } finally {
    global.URL=beforeURL;global.Image=beforeImage;global.document=beforeDocument;
  }
  console.log('Photo profil iPhone : compression grand format, HEIC, GIF préservé, contrôle taille et nettoyage mémoire : OK');
})().catch(e=>{console.error(e);process.exitCode=1});
