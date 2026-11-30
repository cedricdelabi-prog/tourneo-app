"use client";
import {useEffect,useRef,useState}from'react';
import {tr,useLangue}from'@/lib/langue';
import {supabase}from'@/lib/supabase';
import {nomParticipant}from'@/lib/rotation';
import type{Equipe,Match}from'@/types';
type ProfilArbitre = { id: string; display_name: string; player_code: string };
type Proposition={tournoi_id:string;match_id:number;user_id:string;score1:number;score2:number;statut:string;updated_at:string;manches?:Match["manches"]};
export default function ArbitresTournoi({id,equipes,matchs,valides,onImporter,preparation=false}:{id:string;equipes:Equipe[];matchs:Match[];valides:number[];preparation?:boolean;onImporter:(id:number,a:string,b:string,manches?:Match["manches"])=>void}){
 useLangue();
 const [code, setCode] = useState('');
 const [arbitres, setArbitres] = useState<{ user_id: string; nom?: string }[]>([]);
 const [propositions, setPropositions] = useState<Proposition[]>([]);
 const [participantsLies, setParticipantsLies] = useState<ProfilArbitre[]>([]);
 const [message, setMessage] = useState('');
 const [occupe, setOccupe] = useState(false);
 const verrou = useRef(false);
 const requete = useRef(0);
 const [chargement,setChargement]=useState(true);
 const [chargementEchoue,setChargementEchoue]=useState(false);

 async function charger() {
   const ticket=++requete.current;
   setChargement(true);setChargementEchoue(false);
   try{
   const [arbitresReponse, scoresReponse] = await Promise.all([
     supabase.from('tourneo_arbitres').select('user_id').eq('tournoi_id', id),
     supabase.from('tourneo_scores_proposes').select('*').eq('tournoi_id', id).eq('statut', 'propose'),
   ]);
   if (arbitresReponse.error || scoresReponse.error) throw new Error();

   const liste = arbitresReponse.data || [];
   const arbitresIds = new Set(liste.map(a => a.user_id));
   const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
   const participantsIds = new Set(equipes.map(e => e.profilId || e.id).filter(id => uuid.test(id)));
   const ids = [...new Set([...arbitresIds, ...participantsIds])];
   const profils: ProfilArbitre[] = [];
   for (let index = 0; index < ids.length; index += 256) {
     const reponse = await supabase.rpc('tourneo_profils_publics', { p_ids: ids.slice(index, index + 256) })
       .select('id,display_name,player_code');
     if (Array.isArray(reponse.data)) profils.push(...reponse.data);
   }

   if(ticket!==requete.current)return;
   const noms = new Map(profils.map(p => [p.id, p.display_name]));
   setParticipantsLies(profils.filter(p => p.player_code && participantsIds.has(p.id) && !arbitresIds.has(p.id)));
   setArbitres(liste.map(a => ({ ...a, nom: noms.get(a.user_id) })));
   setPropositions(scoresReponse.data || []);
   }catch{
     if(ticket===requete.current)setChargementEchoue(true);
   }finally{
     if(ticket===requete.current)setChargement(false);
   }
 }
 useEffect(()=>{void charger();return()=>{requete.current++;};},[id,equipes]);
 async function action(fn:()=>Promise<void>,actualisation=false){if(verrou.current||(!actualisation&&(chargement||chargementEchoue)))return;verrou.current=true;setOccupe(true);setMessage('');try{await fn();}catch{setMessage('Action non confirmée. Actualisez avant de réessayer.');}finally{verrou.current=false;setOccupe(false);}}
 async function ajouterCode(valeur:string){if(!valeur.trim())return;await action(async()=>{const r=await supabase.rpc('tourneo_ajouter_arbitre',{p_tournoi:id,p_code:valeur.trim().toUpperCase()});if(r.error){setMessage(r.error.message);return;}setCode('');await charger();setMessage('Arbitre ajouté. Il retrouve ce tournoi dans son espace Arbitre.');});}
 async function ajouter(e:React.FormEvent){e.preventDefault();await ajouterCode(code);}
 async function traiter(p:Proposition,importe:boolean){if(importe&&valides.includes(p.match_id))return;if(!importe&&!window.confirm(tr('Écarter cette proposition de score ? Cette action ne valide pas le match.')))return;await action(async()=>{const r=await supabase.from('tourneo_scores_proposes').update({statut:importe?'importe':'ecarte'}).eq('tournoi_id',id).eq('match_id',p.match_id).eq('user_id',p.user_id).eq('updated_at',p.updated_at).eq('score1',p.score1).eq('score2',p.score2).eq('statut','propose').select('match_id').maybeSingle();if(r.error)throw r.error;if(!r.data){await charger();setMessage('La proposition a changé. Vérifiez sa nouvelle version.');return;}if(importe)onImporter(p.match_id,String(p.score1),String(p.score2),p.manches||undefined);await charger();});}
 const matchsParId=new Map(matchs.map(m=>[m.id,m]));
 const propositionsVisibles=propositions.filter(p=>matchsParId.has(p.match_id)).sort((a,b)=>(matchsParId.get(a.match_id)?.journee??0)-(matchsParId.get(b.match_id)?.journee??0)||a.match_id-b.match_id);
 const indisponible=occupe||chargement||chargementEchoue;
 return <section className="v2-card tournoi-arbitrage"><div className="tourneo-section-heading"><div><span className="v2-eyebrow">{tr('Espace organisateur')}</span><h2>{tr('Arbitrage du tournoi')}</h2></div><button type="button" disabled={occupe||chargement} onClick={()=>void action(charger,true)}>{tr('Actualiser')}</button></div><p>{tr('L’arbitre envoie son résultat. Vous le vérifiez puis validez le match. Vous pouvez aussi saisir les scores vous-même dans Matchs.')}</p>{message&&<p role="status">{tr(message)}</p>}{chargement&&<p role="status">{tr('Chargement…')}</p>}{chargementEchoue&&<p role="alert">{tr('Chargement impossible. Vérifiez la connexion et réessayez.')}</p>}
 {!preparation&&<section className="tourneo-proposals"><h3>{tr('Résultats à vérifier')} <span className="tourneo-count-badge">{!chargement&&!chargementEchoue?propositionsVisibles.length:'—'}</span></h3>{!chargement&&!chargementEchoue&&!propositionsVisibles.length&&<p>{tr('Aucun résultat en attente. Les prochains transferts apparaîtront ici.')}</p>}{!chargement&&!chargementEchoue&&propositionsVisibles.map(p=>{const m=matchsParId.get(p.match_id);if(!m)return null;return <article className="v2-entry" key={`${p.match_id}:${p.user_id}`}><small>{tr('Match')} {m.id} · {tr('Tour')} {m.journee}{m.terrain?` · ${tr('Terrain')} ${m.terrain}`:''} · {arbitres.find(a=>a.user_id===p.user_id)?.nom||tr('Arbitre')}</small><h4>{nomParticipant(m.equipe1Id,equipes)} <strong>{p.score1} – {p.score2}</strong> {nomParticipant(m.equipe2Id,equipes)}</h4>{valides.includes(m.id)&&<p>{tr('Validé par l’organisateur')}</p>}{p.manches&&<p>{tr('Sets')} : {p.manches.map(m=>`${m.score1}–${m.score2}`).join(' · ')}</p>}<div className="tourneo-tool-actions"><button type="button" disabled={indisponible||valides.includes(m.id)} onClick={()=>void traiter(p,true)}>{tr('Vérifier ce résultat')}</button><button type="button" disabled={indisponible} onClick={()=>void traiter(p,false)}>{tr('Écarter')}</button></div></article>;})}</section>}
 <details className="tourneo-referee-settings"><summary>{tr('Gérer les arbitres')} · {arbitres.length}</summary><p>{tr('Une même personne peut être arbitre et joueur. Elle change d’espace dans le menu.')}</p><p>{tr('Choisissez un participant lié ou saisissez son code joueur, disponible dans Mon profil.')}</p>
 {participantsLies.length > 0 && <div className="tourneo-referee-candidates">
   <h4>{tr('Participants disponibles')}</h4>
   {participantsLies.map(p => <div key={p.id}>
     <strong>{p.display_name}</strong>
     <button type="button" disabled={indisponible} onClick={() => void ajouterCode(p.player_code)}>{tr('Désigner comme arbitre')}</button>
   </div>)}
 </div>}
 <form onSubmit={ajouter} className="tourneo-referee-form">
   <label htmlFor="code-arbitre">{tr('Code joueur de l’arbitre')}
     <input id="code-arbitre" value={code} onChange={e => setCode(e.target.value)} maxLength={50} placeholder="TRN-…" autoComplete="off"/>
   </label>
   <button type="submit" disabled={indisponible || !code.trim()}>{tr('Ajouter l’arbitre')}</button>
 </form>
 <p className="tourneo-tool-note">{tr('Un arbitre qui transmet ses scores doit avoir un compte Tourneo. Sans compte, les outils restent accessibles et l’organisateur saisit les résultats.')}</p>
 <ul>{arbitres.map((a,i)=><li key={a.user_id}><strong>{a.nom||`${tr('Arbitre')} ${i+1}`}</strong><button type="button" disabled={indisponible} onClick={()=>{if(!window.confirm(tr('Retirer les droits de cet arbitre ?')))return;void action(async()=>{const r=await supabase.from('tourneo_arbitres').delete().eq('tournoi_id',id).eq('user_id',a.user_id);if(r.error)throw r.error;await charger();});}}>{tr('Retirer l’accès')}</button></li>)}</ul></details></section>;
}
