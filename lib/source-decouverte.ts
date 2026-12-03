// Attribution déclarative facultative : aucune valeur libre, aucun cookie ou identifiant publicitaire.
export const sourcesDecouverte = [
 ["google","Recherche Google"],
 ["facebook","Facebook"],
 ["instagram","Instagram"],
 ["tiktok","TikTok"],
 ["youtube","YouTube"],
 ["club","Club ou association"],
 ["tournoi","Un tournoi utilisant Tourneo"],
 ["whatsapp","WhatsApp / un proche"],
 ["camping","Camping ou centre de loisirs"],
 ["autre","Autre"],
] as const;
export type SourceDecouverte = typeof sourcesDecouverte[number][0];
export function sourceDecouverte(value:unknown):SourceDecouverte|undefined{
 return sourcesDecouverte.find(([id])=>id===value)?.[0];
}
