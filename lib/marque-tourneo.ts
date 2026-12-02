// Brand discovery is separate from the event's environment-specific public URL.
export const NOM_TOURNEO='Tourneo';
export const SITE_TOURNEO='www.tourneo.org';
export const LIEN_TOURNEO='https://tourneo.org';
export const LIEN_ANDROID_TOURNEO='https://play.google.com/store/apps/details?id=com.cedricdelabi.tourneo';
export const ACCES_ANDROID_TOURNEO='Android · Google Play';
export const MENTION_ANDROID_TOURNEO='Disponible sur Android';
export const LOGO_OFFICIEL_TOURNEO='/tourneo-officiel.png';
export function signaturePublication(tr:(s:string)=>string){return tr('Créé avec Tourneo')+' · '+LIEN_TOURNEO+'\n'+ACCES_ANDROID_TOURNEO+' : '+LIEN_ANDROID_TOURNEO;}
export function signerPublication(texte:string,tr:(s:string)=>string){
 const signature=signaturePublication(tr),base=texte.trimEnd();
 return base===signature||base.endsWith('\n'+signature)?base:[base,signature].filter(Boolean).join('\n\n');
}
