import type {Classement,Equipe,Match} from '@/types';
import type {ContexteAffiche,FormatAffiche,ModeleAffiche,TexteAffiche} from '@/lib/affiche';
import {campagneDisponible,type EtatCampagne} from '@/lib/campagne-affiche';
import {signerPublication} from '@/lib/marque-tourneo';
import {bilanAffiche,legendeBilan} from '@/lib/bilan-affiche';
import {recompensesAffiche} from '@/lib/celebration-affiche';
import {supportsAnimation,lotEquipesAffiche} from '@/lib/affiche-animation';
import {classementTournoi,rencontresValidees} from '@/lib/resultats';
import {normaliserOptionsV2,type OptionsV2} from '@/lib/options-v2';
import {MODES_PRONOSTICS,type EtatPronostics} from '@/lib/pronostics';
export type ChoixPack={annonces:boolean;animation:boolean;resultats:boolean;pronostics:boolean;partenaires:boolean;impression:boolean;surPlace:boolean;carre?:boolean;lotEquipe?:number;diplomes?:boolean;photos?:boolean};
export type DonneesPack={equipes:Equipe[];matchs:Match[];matchsValides:number[];formatTournoi:string;optionsV2?:OptionsV2;poules?:{equipes:Pick<Equipe,'id'>[]}[];qualifiesParPoule?:number;cree?:boolean;termine?:boolean};
export type SupportPack={nom:string;modele:ModeleAffiche;format:FormatAffiche;texte:TexteAffiche;classement:Classement[];officiel:boolean;lien:string;contexte:Partial<ContexteAffiche>;legende:string};
type Params={donnees:DonneesPack;texte:TexteAffiche;dateReelle:string;maintenant:Date;inscriptions:EtatCampagne|null;pronostics:EtatPronostics|null;liens:{inscriptions:string;resultats:string;pronostics:string};choix:ChoixPack;sponsors:string[];sport:string;supportId?:string;tr:(s:string)=>string;trNombre:(s:string,n:number)=>string;dateFormatee:string;locale:string};
export function planifierPack(p:Params):SupportPack[]{
 const {donnees:d,texte,choix,tr,liens,maintenant}=p,regles=normaliserOptionsV2(d.optionsV2),conf=rencontresValidees(d.matchs,d.matchsValides),classement=classementTournoi(d.formatTournoi,d.equipes,conf,regles);
 const recompenses=recompensesAffiche(d.formatTournoi,d.equipes,d.matchs,d.matchsValides,regles,d.poules,d.qualifiesParPoule),supports=supportsAnimation(d.equipes,d.matchs,d.matchsValides),liste:SupportPack[]=[];
 function ajouter(nom:string,modele:ModeleAffiche,format:FormatAffiche,lien:string,contexte:Partial<ContexteAffiche>={},lignes:Classement[]=[],officiel=false,message=texte.message,accroche=''){
  const t={...texte,message};
  liste.push({nom,modele,format,lien,contexte,classement:lignes,officiel,texte:t,legende:signerPublication([accroche,t.titre,p.sport,p.dateFormatee,t.lieu,t.organisateur,message,lien].filter(Boolean).join('\n'),tr)});
 }
 const etat=p.inscriptions,ouvert=campagneDisponible('ouverture',p.dateReelle,maintenant,etat,!!liens.inscriptions),datePassee=!!p.dateReelle&&Number.isFinite(Date.parse(p.dateReelle))&&Date.parse(p.dateReelle)<maintenant.getTime();
 const enLigne=!d.cree&&!d.termine&&!datePassee&&!!ouvert;
 const surPlace=!d.cree&&!d.termine&&!datePassee&&choix.surPlace;
 if(choix.annonces&&(enLigne||surPlace)){
  const lien=enLigne?liens.inscriptions:'',ctx={capacite:enLigne?etat?.capacite:undefined,terrains:regles.terrains};
  ajouter('inscriptions-publication','inscriptions','social',lien,ctx);
  ajouter('inscriptions-story','inscriptions','story',lien,ctx);if(choix.carre)ajouter('inscriptions-carre','inscriptions','carre',lien,ctx);
  if(choix.impression){ajouter('inscriptions-a4','inscriptions','A4',lien,ctx);ajouter('flyers-a6','inscriptions','flyersA6',lien,ctx);}
  const compte=campagneDisponible('compte',texte.date===p.dateReelle?p.dateReelle:'',maintenant,null,false);
  if(compte){const label=compte.nombre===undefined?tr(compte.cle):p.trNombre(compte.cle,compte.nombre);ajouter('compte-a-rebours-story','inscriptions','story',lien,{...ctx,campagne:label},[],false,texte.message,label);}
  const places=campagneDisponible('places',p.dateReelle,maintenant,etat,enLigne);
  if(places){const label=places.nombre===undefined?tr(places.cle):p.trNombre(places.cle,places.nombre);ajouter('dernieres-places','inscriptions','social',lien,{...ctx,campagne:label},[],false,texte.message,label);}
 }
 const pr=p.pronostics;
 if(choix.pronostics&&pr?.actif&&pr.mode&&Object.prototype.hasOwnProperty.call(MODES_PRONOSTICS,pr.mode)&&pr.compatible!==false&&!pr.ferme&&!pr.demarre&&!d.cree&&!d.termine&&(!pr.cloture_at||Date.parse(pr.cloture_at)>maintenant.getTime())&&liens.pronostics){
  const ctx={sansCompte:pr.invites_autorises===true,cloturePronostics:pr.cloture_at?tr('Clôture')+' : '+new Date(pr.cloture_at).toLocaleString(p.locale):undefined};
  ajouter('pronostics-publication','pronostics','social',liens.pronostics,ctx,[],false,tr(MODES_PRONOSTICS[pr.mode]));
  ajouter('pronostics-story','pronostics','story',liens.pronostics,ctx,[],false,tr(MODES_PRONOSTICS[pr.mode]));
 }
 if(choix.animation&&!d.termine&&!recompenses.termine){
  for(const type of (choix.lotEquipe?['rencontre']:['equipe','rencontre']) as ('equipe'|'rencontre')[]){const s=supports.find(x=>x.type===type&&x.id===p.supportId)||supports.find(x=>x.type===type);if(!s)continue;
   const detail=s.type==='rencontre'?[s.journee?tr('Journée')+' '+s.journee:'',s.terrain?tr('Terrain')+' '+s.terrain:''].filter(Boolean).join(' · '):'';
   ajouter(type==='equipe'?'presentation-participant':'prochaine-rencontre','animation',type==='equipe'?'social':'story',liens.resultats,{animation:s,animationDetail:detail},[],false,texte.message,[s.noms.join(' VS '),detail].filter(Boolean).join('\n'));
  }
 }
 if(choix.resultats&&conf.length){
  ajouter('resultats-publication','resultats','social',liens.resultats,{},classement,recompenses.termine);
  const bilan=bilanAffiche(d.equipes,d.matchs,d.matchsValides);if(bilan)ajouter('bilan-en-chiffres','resultats','carre',liens.resultats,{celebration:'bilan',bilan},[],recompenses.termine,'',legendeBilan(bilan,tr,recompenses.termine));
  if(choix.carre)ajouter('resultats-carre','resultats','carre',liens.resultats,{},classement,recompenses.termine);
  const score=supports.find(s=>s.type==='score'&&s.id===p.supportId)||supports.filter(s=>s.type==='score').at(-1);
  if(score?.score){const detail=[score.journee?tr('Journée')+' '+score.journee:'',score.terrain?tr('Terrain')+' '+score.terrain:''].filter(Boolean).join(' · ');ajouter('score-valide','animation',choix.carre?'carre':'social',liens.resultats,{animation:score,animationDetail:detail},[],true,texte.message,score.noms[0]+' '+score.score.join(' – ')+' '+score.noms[1]);}
  if(choix.impression)ajouter('resultats-a4','resultats','A4',liens.resultats,{},classement,recompenses.termine);
  if(recompenses.champion)ajouter('champion-story','resultats','story',liens.resultats,{celebration:'champion'},[recompenses.champion],true,texte.message,tr('CHAMPION')+' : '+recompenses.champion.equipe.nom);
  const podium=recompenses.podium.length?recompenses.podium:recompenses.finalistes;
  if(podium.length)ajouter(recompenses.podium.length?'podium-publication':'finalistes-publication','resultats','social',liens.resultats,{celebration:'podium',finalistes:!recompenses.podium.length},podium,true,texte.message,podium.map((l,i)=>String(i+1)+'. '+l.equipe.nom).join('\n'));
  if(recompenses.termine)ajouter('remerciements','resultats','social',liens.resultats,{celebration:'merci',effectif:d.equipes.length},[],true,texte.message,tr('MERCI À TOUS !'));
 }
 if(choix.animation&&choix.lotEquipe){const lot=lotEquipesAffiche(supports,choix.lotEquipe);if(!lot.length)throw new Error('Empty participant batch');lot.forEach((s,i)=>ajouter('participant-lot-'+choix.lotEquipe+'-'+String(i+1).padStart(2,'0'),'animation',choix.carre?'carre':'social',liens.resultats,{animation:s},[],false,texte.message,s.noms[0]));}
 if(choix.diplomes){const candidats=supports.filter(s=>s.type==='diplome'),lot=choix.lotEquipe||1;const selection=candidats.slice((lot-1)*12,lot*12);selection.forEach((s,i)=>ajouter('diplome-lot-'+lot+'-'+String(i+1).padStart(2,'0'),'animation','A4',liens.resultats,{animation:s},[],true,'',tr('DIPLÔME DE PARTICIPATION')+' : '+s.noms[0]));}
 if(choix.partenaires&&p.sponsors.length)ajouter('partenaires-publication','partenaires','social',liens.resultats,{},[],false,texte.message,tr('Merci à nos partenaires'));
 return liste;
}
