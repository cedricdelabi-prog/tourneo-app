const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{
 const db=new PGlite(),t='20000000-0000-4000-8000-000000000001',t2='20000000-0000-4000-8000-000000000002',owner='10000000-0000-4000-8000-000000000001',other='10000000-0000-4000-8000-000000000002',i='30000000-0000-4000-8000-000000000001',refuse='30000000-0000-4000-8000-000000000002',i2='30000000-0000-4000-8000-000000000003';
 const q=async(sql)=>(await db.query(sql)).rows;
 const as=async(role,user='')=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user]);await db.exec('set role '+role);};
 const appeler=(tournoi,inscription)=>q("select public.tourneo_accueil_pointage('"+tournoi+"','"+inscription+"') as nouveau");
 const sql=fs.readFileSync('docs/sql/pointage_qr_v2_additif.sql','utf8');
 try{
  await db.exec("create role anon;create role authenticated;create schema auth;create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create table public.tournois(id uuid primary key,user_id uuid not null);create table public.tourneo_inscriptions(id uuid primary key,tournoi_id uuid references public.tournois(id),statut text,present boolean);alter table public.tournois enable row level security;alter table public.tourneo_inscriptions enable row level security;revoke all on public.tournois,public.tourneo_inscriptions from anon,authenticated;");
  await db.query('insert into public.tournois values ($1,$2),($3,$4)',[t,owner,t2,other]);
  await db.query("insert into public.tourneo_inscriptions values ($1,$2,'accepte',false),($3,$2,'refuse',false),($4,$5,'accepte',false)",[i,t,refuse,i2,t2]);
  await db.exec(sql);
  assert.equal((await q('select count(*)::int as n from public.tourneo_inscriptions where present'))[0].n,0,'Installation does not mark anybody present');
  await as('anon');await assert.rejects(appeler(t,i),/permission/i);
  await as('authenticated',other);await assert.rejects(appeler(t,i),/organisateur/i);
  await as('authenticated',owner);await assert.rejects(appeler(t,refuse),/introuvable/i);await assert.rejects(appeler(t,i2),/introuvable/i);
  await assert.rejects(q("update public.tourneo_inscriptions set present=true"),/permission/i);
  assert.equal((await appeler(t,i))[0].nouveau,true);assert.equal((await appeler(t,i))[0].nouveau,false,'Duplicate check-in is idempotent');
  await db.exec('reset role');assert.equal((await q('select count(*)::int as n from public.tourneo_inscriptions where present'))[0].n,1);
  await assert.rejects(db.exec(sql),/déjà présente/i);await db.exec('rollback');
  assert.equal((await q('select count(*)::int as n from public.tourneo_inscriptions where present'))[0].n,1);
  console.log('Pointage serveur : propriétaire, refus anonyme, autre tournoi, inscription refusée, idempotence et non-écrasement : OK');
 }finally{await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
