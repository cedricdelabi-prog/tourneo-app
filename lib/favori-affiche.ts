import {normaliserStyleAffiche,normaliserAccentAffiche,type StyleAffiche} from '@/lib/affiche-arena';
export type FavoriAffiche={style:StyleAffiche;accent:string};
export function normaliserFavoriAffiche(v:unknown):FavoriAffiche|null{
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const a=v as Record<string,unknown>;return {style:normaliserStyleAffiche(a.style),accent:normaliserAccentAffiche(a.accent)};
}
export function cleFavoriAffiche(compte:string){return 'tourneo-style-favori:'+compte;}
