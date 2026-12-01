import type {SupportPack} from '@/lib/pack-communication';
/** Ordered, consistent 4:5 social slides; never reuse printed certificates or flyers. */
export function planifierCarrousel(plans:readonly SupportPack[]):SupportPack[]{
 const priorites=['inscriptions-publication','compte-a-rebours-story','dernieres-places','pronostics-publication','presentation-participant','prochaine-rencontre','resultats-publication','score-valide','champion-story','podium-publication','finalistes-publication','bilan-en-chiffres','remerciements','partenaires-publication'];
 const selection:SupportPack[]=[];
 for(const nom of priorites){const p=plans.find(x=>x.nom===nom);if(p)selection.push(p);}
 // Retain a partner slide at the end if a long campaign exceeds the limit.
 const partenaires=selection.find(p=>p.nom==='partenaires-publication');
 const principaux=selection.filter(p=>p!==partenaires).slice(0,partenaires?7:8);
 if(partenaires)principaux.push(partenaires);
 return principaux.map((p,i)=>({...p,nom:'carrousel-'+String(i+1).padStart(2,'0')+'-'+p.nom,format:'social'}));
}
