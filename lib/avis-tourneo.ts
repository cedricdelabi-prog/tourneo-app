export const JOUR_AVIS=24*60*60*1000;
export const CLE_AVIS_COMPTE='tourneo-demande-avis-v2-utilisateur';
export type EtatAvis={
  premiere:number;
  visites:number;
  dernierJour:string;
  joursActifs:string[];
  prochaine:number;
  termine:boolean;
};
const estJour=(s:unknown):s is string=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
const estTournoi=(chemin:string)=>/^\/tournoi\/[^/]+$/.test(chemin)&&chemin!=='/tournoi/nouveau';
export const parcoursSuiviAvis=(chemin:string)=>chemin==='/dashboard'||estTournoi(chemin);
export const cleAvisUtilisateur=(identifiant:string)=>CLE_AVIS_COMPTE+':'+identifiant;
// The state is private to this account on this browser. Do not claim it is
// synchronized to the server or infer that merely visiting is submitting a review.
export function miseAJourAvis(brut:unknown,chemin:string,maintenant:number):EtatAvis{
 const o=brut&&typeof brut==='object'&&!Array.isArray(brut)?brut as Record<string,unknown>:{};
 const premiere=typeof o.premiere==='number'&&Number.isFinite(o.premiere)&&o.premiere>0&&o.premiere<=maintenant?o.premiere:maintenant;
 const prochaines=typeof o.prochaine==='number'&&Number.isFinite(o.prochaine)&&o.prochaine>=premiere?o.prochaine:premiere+7*JOUR_AVIS;
 const visites=typeof o.visites==='number'&&Number.isSafeInteger(o.visites)&&o.visites>=0?Math.min(o.visites,10000):0;
 const joursActifs=Array.isArray(o.joursActifs)?[...new Set(o.joursActifs.filter(estJour))].slice(-15):[];
 const dernierJour=estJour(o.dernierJour)?o.dernierJour:'';
 const etat:EtatAvis={premiere,visites,dernierJour,joursActifs,prochaine:prochaines,termine:o.termine===true};
 if(etat.termine||!parcoursSuiviAvis(chemin))return etat;
 const jour=new Date(maintenant).toISOString().slice(0,10);
 if(etat.dernierJour!==jour){etat.visites++;etat.dernierJour=jour;}
 if(estTournoi(chemin)&&!etat.joursActifs.includes(jour))etat.joursActifs=[...etat.joursActifs,jour].slice(-15);
 return etat;
}
export function demandeAvisPossible(etat:EtatAvis,chemin:string,maintenant:number,tournoiTermine=false):boolean{
 if(chemin!=='/dashboard'||etat.termine)return false;
 // A completed tournament is meaningful use even on the first day. Only the untouched
 // initial waiting period may be bypassed; an explicit postponement always wins.
 const attenteInitiale=etat.prochaine===etat.premiere+7*JOUR_AVIS;
 if(tournoiTermine&&(attenteInitiale||maintenant>=etat.prochaine))return true;
 return etat.visites>=3&&etat.joursActifs.length>=2
   &&maintenant>=etat.premiere+7*JOUR_AVIS&&maintenant>=etat.prochaine;
}
export function reporterAvis(etat:EtatAvis,maintenant:number,definitif:boolean):EtatAvis{
 return {...etat,prochaine:maintenant+90*JOUR_AVIS,termine:definitif||etat.termine};
}
