const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();const owner='10000000-0000-4000-8000-000000000001',other='10000000-0000-4000-8000-000000000002',id='20000000-0000-4000-8000-000000000001';
const q=async(sql)=>(await db.query(sql)).rows;
const as=async(role,user='')=>{await db.exec('reset role');await db.exec("select set_config('request.jwt.claim.sub','"+user+"',false)");await db.exec('set role '+role);};
try{
 await db.exec("create role anon;create role authenticated;create schema auth;create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create table public.tournois(id uuid primary key,user_id uuid,nom text,sport text,donnees jsonb);create table public.tourneo_inscriptions_config(tournoi_id uuid primary key,ouvert boolean,echeance timestamptz);");
 await db.exec("insert into public.tournois values('"+id+"','"+owner+"','Club test','petanque','{\"cree\":false}');insert into public.tourneo_inscriptions_config values('"+id+"',true,null)");
 await db.exec(fs.readFileSync('docs/sql/annuaire_v2_proposition.sql','utf8'));
 const rechercher="select * from public.tourneo_rechercher_annuaire('Calais','petanque',0)";
 const publier="select public.tourneo_publier_annuaire('"+id+"','Calais','62100',current_date+1,true)";
 await as('anon');assert.equal((await q(rechercher)).length,0,'No automatic opt-in');await assert.rejects(q(publier),/permission/i);
 await as('authenticated',other);await assert.rejects(q(publier),/organisateur/i);
 await as('authenticated',owner);await q(publier);
 await as('anon');const publicRows=await q(rechercher);assert.equal(publicRows.length,1);assert.deepEqual(Object.keys(publicRows[0]).sort(),['id','nom','sport','ville','code_postal','date_tournoi'].sort());await assert.rejects(q('select * from tourneo_annuaire_prive.publications'),/permission/i);
 await db.exec('reset role');await db.exec("update public.tourneo_inscriptions_config set ouvert=false");await as('anon');assert.equal((await q(rechercher)).length,0,'Closed registration is hidden');
 await db.exec('reset role');await db.exec("update public.tourneo_inscriptions_config set ouvert=true");await as('authenticated',owner);await q("select public.tourneo_publier_annuaire('"+id+"','', '',null,false)");await as('anon');assert.equal((await q(rechercher)).length,0,'Withdrawn listing is hidden');
 console.log('Annuaire : opt-in, propriété, projection limitée, retrait et clôture vérifiés sur base fictive.');
 }finally{await db.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

const page=fs.readFileSync('app/decouvrir/page.tsx','utf8');assert.match(page,/Mémoriser mes critères sur cet appareil/);assert.match(page,/if\(memoriser\)localStorage.setItem/);assert.match(page,/prochainOffset.current=offset\+r.data.length/);

const publication=fs.readFileSync('components/PublicationAnnuaire.tsx','utf8');assert.match(publication,/!disponible\|\|lecture!=='ok'/,'Unverified publication cannot be retried blindly');assert.match(publication,/setDisponible\(false\);setLecture\('erreur'\)/,'Unconfirmed update locks publishing until refresh');

assert.match(publication,/expiree\?'Publication expirée'/,'Expired listing is not marked active');

assert.match(fs.readFileSync('components/DecouvrirTourneo.tsx','utf8'),/href="\/decouvrir"/,'Directory is reachable without an account from the home page');
assert.match(fs.readFileSync('app/login/page.tsx','utf8'),/href="\/decouvrir"/,'Directory is reachable from sign-in');
assert.match(publication,/expiree=!!datePubliee/,'Publication status reflects the saved date, not draft input');
