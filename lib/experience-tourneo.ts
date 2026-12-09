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
 ['clubs','Gestion des clubs','Retrouvez les outils de votre structure.'],
 ['formats','Formats avancés','Choisissez les formats de compétition complexes.'],
 ['diplomes','Diplômes de participation','Préparez les diplômes des participants.'],
 ['olympiades','Olympiades','Organisez des épreuves et défis multisports.'],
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
export const PROFILS_EXPERIENCE=[
 ['famille','Amis et famille','L’essentiel pour jouer ensemble.',[]],
 ['camping','Camping et animation','Affiches, animation, pronostics et diffusion TV.',['pronostics','tv','affiches','planning']],
 ['club','Club sportif','Arbitrage, statistiques et organisation sportive.',['clubs','arbitrage','statistiques','planning','formats','groupes']],
 ['ecole','École / EPS','Défis, équipes et diplômes.',['olympiades','planning','formats','affiches','diplomes']],
 ['entreprise','Entreprise / association','Événements et communication.',['groupes','planning','affiches','sponsors']],
] as const satisfies readonly (readonly [string,string,string,readonly OptionExpert[]])[];
export type ProfilExperience=typeof PROFILS_EXPERIENCE[number][0];
export function experienceProfil(id:unknown):ExperienceTourneo{
 const profil=PROFILS_EXPERIENCE.find(p=>p[0]===id);
 return normaliserExperience({mode:profil&&profil[0]!=='famille'?'expert':'simple',options:profil?[...profil[3]]:[]});
}
export function formatVisible(format:string,actuel:string,expert:boolean){
 return expert||format===actuel||['complet','elimination','poulesFinale'].includes(format);
}
export function optionNavigation(href:string):OptionExpert|undefined{
 if(['/statistiques'].includes(href))return 'statistiques';
 if(['/evenements','/groupes'].includes(href))return 'groupes';
 if(href==='/olympiades')return 'olympiades';
 if(href==='/clubs')return 'clubs';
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
