import type {Equipe} from '@/types';
export type InscritAccepte={id:string;nom:string;joueurs?:string[]|null;user_id?:string|null;type_participant?:string};
export type InscriptionAcceptee=InscritAccepte;
export function sourcesParticipants(equipes:Equipe[]):Equipe[]{return [...new Map(equipes.flatMap(e=>e.membresOrigine?.length?e.membresOrigine:[e]).map(e=>[e.id,e])).values()];}
export function fusionnerInscrits(equipes:Equipe[],inscrits:InscritAccepte[]):Equipe[]{
 const uniques=new Map<string,InscritAccepte>();
 for(const i of inscrits){
  const ancien=uniques.get(i.id);
  if(ancien&&(ancien.nom!==i.nom||ancien.user_id!==i.user_id||ancien.type_participant!==i.type_participant||JSON.stringify(ancien.joueurs??[])!==JSON.stringify(i.joueurs??[])))throw Error('Une inscription a changé. Actualisez avant de réessayer.');
  uniques.set(i.id,i);
 }
 inscrits=[...uniques.values()];
 const profilsInscrits=new Set<string>();
 for(const i of inscrits){if(i.type_participant==='individuel'&&i.user_id){if(profilsInscrits.has(i.user_id))throw Error('Un même profil est inscrit plusieurs fois.');profilsInscrits.add(i.user_id);}}
 const groupes=equipes.some(e=>e.membresOrigine?.length);
 if(groupes){
  const ids=new Set(inscrits.map(i=>`inscription:${i.id}`));
  const sources=sourcesParticipants(equipes),existants=new Set(sources.map(e=>e.id));
  if(sources.some(m=>m.id.startsWith('inscription:')&&!ids.has(m.id)))throw Error('Une inscription utilisée dans les équipes a été retirée. Reprenez la liste des participants avant de refaire les équipes.');
  const comptes=new Set(sources.map(e=>e.profilId).filter(Boolean));
  if(inscrits.some(i=>!existants.has(`inscription:${i.id}`)&&!(i.type_participant==='individuel'&&i.user_id&&comptes.has(i.user_id))))throw Error('De nouveaux inscrits sont arrivés. Reprenez la liste des participants avant de refaire les équipes.');
  return equipes;
 }
 const comptes=profilsInscrits;
 const manuels=equipes.filter(e=>!e.id.startsWith('inscription:')&&!comptes.has(e.profilId??e.id));
 const cleNom=(nom:string)=>nom.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('fr');
 const nomsManuels=new Set(manuels.map(e=>cleNom(e.nom)));
 if(inscrits.some(i=>nomsManuels.has(cleNom(i.nom))))throw Error('Un participant manuel porte le nom d’une inscription acceptée. Renommez-le avant de démarrer.');
 return [...manuels,...inscrits.map(i=>{const ancien=equipes.find(e=>e.id===`inscription:${i.id}`);return {...ancien,id:`inscription:${i.id}`,nom:i.nom,joueurs:i.joueurs||[],profilId:i.type_participant==='individuel'?i.user_id||undefined:undefined,emoji:ancien?.emoji||'🏅',couleur:ancien?.couleur||'#3B82F6'};})];
}
export const fusionnerInscriptions=fusionnerInscrits;
