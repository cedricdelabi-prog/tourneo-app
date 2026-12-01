// Brand discovery is separate from the event's environment-specific public URL.
export const NOM_TOURNEO='TOURNEO';
export const SITE_TOURNEO='tourneo.org';
export const LIEN_TOURNEO='https://tourneo.org';
export const LOGO_OFFICIEL_TOURNEO='/tourneo-officiel.png';
export function signaturePublication(tr:(s:string)=>string){return tr('Créé avec Tourneo')+' · '+LIEN_TOURNEO;}
export function signerPublication(texte:string,tr:(s:string)=>string){
 const signature=signaturePublication(tr),base=texte.trimEnd();
 return base===signature||base.endsWith('\n'+signature)?base:[base,signature].filter(Boolean).join('\n\n');
}
