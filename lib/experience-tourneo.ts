// User-selected presentation preferences ONLY. Never an authorization or billing entitlement.
export const OPTIONS_EXPERT=[
 ['pronostics','Pronostics des spectateurs','Animez le public avec des pronostics gratuits.'],
 ['photos','Photos et albums','Ajoutez des souvenirs et des photos de participants.'],
 ['tv','Écran TV sur PC','Diffusez les rencontres et les classements sur grand écran.'],
 ['arbitrage','Gestion des arbitres','Attribuez des rencontres et vérifiez les propositions.'],
 ['notifications','Notifications avancées','Préparez les rappels et les alertes du tournoi.'],
 ['discussions','Messagerie du tournoi','Échangez autour de votre événement.'],
 ['affiches','Affiches personnalisées','Personnalisez les modèles, couleurs, formats et packs.'],
 ['sponsors','Sponsors et partenaires','Ajoutez les logos de votre club et de vos partenaires.'],
 ['statistiques','Statistiques détaillées','Analysez vos tournois et leurs résultats.'],
 ['exports','Exports et impressions','Exportez les données et dossiers depuis un ordinateur.'],
 ['planning','Planification avancée','Ajustez les règles, les terrains et les imprévus.'],
 ['groupes','Groupes et événements','Organisez les éditions et les groupes récurrents.'],
] as const;
export type OptionExpert=typeof OPTIONS_EXPERT[number][0];
export type ExperienceTourneo={mode:'simple'|'expert';options:OptionExpert[]};
export const CLE_EXPERIENCE='tourneo_experience_v1';
export const EXPERIENCE_SIMPLE:ExperienceTourneo={mode:'simple',options:[]};
export function normaliserExperience(value:unknown):ExperienceTourneo{
 const v=value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
 const opts=Array.isArray(v.options)?v.options:[];
 return {mode:v.mode==='expert'?'expert':'simple',options:OPTIONS_EXPERT.map(([id])=>id).filter(id=>opts.includes(id))};
}
export function optionActive(v:ExperienceTourneo,id:OptionExpert){return v.mode==='expert'&&v.options.includes(id);}
export function optionNavigation(href:string):OptionExpert|undefined{
 if(['/statistiques'].includes(href))return 'statistiques';
 if(['/evenements','/groupes'].includes(href))return 'groupes';
 if(['/olympiades'].includes(href))return 'planning';
 return undefined;
}
export function optionSupport(destination:string,pack=false):OptionExpert|undefined{
 if(pack||destination==='affiches/resultats')return 'affiches';
 if(destination==='tv')return 'tv';
 if(destination.startsWith('pronostics'))return 'pronostics';
 if(destination==='photos')return 'photos';
 if(destination==='arbitres')return 'arbitrage';
 return undefined;
}
export function optionOnglet(onglet:string):OptionExpert|undefined{
 if(onglet==='photos'||onglet==='arbitrage'||onglet==='statistiques'||onglet==='discussions')return onglet;
 return undefined;
}
