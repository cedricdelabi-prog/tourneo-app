import type {ModeleAffiche} from '@/lib/affiche';
import {NOM_TOURNEO,SITE_TOURNEO,LOGO_OFFICIEL_TOURNEO,MENTION_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
/** User-selectable graphic collections; older drafts use Arena. */
export const STYLES_AFFICHE={
 arena:{nom:'Arena',fond:['#123150','#0C192B','#07121F'],accent:'#39D5D6'},
 premium:{nom:'Premium',fond:['#302B35','#181925','#0E0E17'],accent:'#F6CB68'},
 street:{nom:'Street',fond:['#252F22','#131F20','#091417'],accent:'#C4F75D'},
 minimal:{nom:'Minimal',fond:['#263B4C','#172B39','#0F1E2B'],accent:'#B9E6F3'},
 festif:{nom:'Festif',fond:['#542B50','#35223D','#1D152A'],accent:'#FFAF94'},
 esport:{nom:'E-sport',fond:['#33216B','#171D45','#0A102C'],accent:'#BBA6FF'}
} as const;
export type StyleAffiche=keyof typeof STYLES_AFFICHE;
export function normaliserStyleAffiche(v:unknown):StyleAffiche{return typeof v==='string'&&Object.prototype.hasOwnProperty.call(STYLES_AFFICHE,v)?v as StyleAffiche:'arena';}
// Bright secondary accents preserve legibility on the dark Tourneo background.
export const ACCENTS_CLUB=['#FFCC80','#FF9DAE','#C4F75D','#B9E6F3','#BBA6FF','#F6CB68','#39D5D6'] as const;
export function normaliserAccentAffiche(v:unknown):string{return typeof v==='string'&&(ACCENTS_CLUB as readonly string[]).includes(v.toUpperCase())?v.toUpperCase():'';}
/** A single visual vocabulary for the printed and digital Arena collection. */
export type ThemeAffiche='auto'|'clair'|'sombre';
export type ThemeRenduAffiche='clair'|'sombre';
export function normaliserThemeAffiche(v:unknown):ThemeAffiche{return v==='clair'||v==='sombre'?v:'auto';}
export function themeSelonFormat(format:string,v:unknown='auto'):ThemeRenduAffiche{const choix=normaliserThemeAffiche(v);return choix==='auto'?(format==='A4'||format==='A3'||format==='flyersA6'?'clair':'sombre'):choix;}
const themes=new WeakMap<CanvasRenderingContext2D,ThemeRenduAffiche>();
export function appliquerThemeAffiche(c:CanvasRenderingContext2D,theme:ThemeRenduAffiche){themes.set(c,theme);}
export function estClairAffiche(c:CanvasRenderingContext2D){return themes.get(c)==='clair';}
export function encreAffiche(c:CanvasRenderingContext2D,color:string){if(!estClairAffiche(c))return color;const v=color.replace('#','');if(!/^[a-f0-9]{3}$|^[a-f0-9]{6}$/i.test(v))return color;const h=v.length===3?v.split('').map(x=>x+x).join(''):v;const [r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));if(r*.2126+g*.7152+b*.0722<120)return color;if(r>g*1.12&&g>b*1.12)return '#79501A';return '#18384E';}
export function surfaceAffiche(c:CanvasRenderingContext2D,color:string){if(!estClairAffiche(c))return color;const h=color.toLowerCase();if(h==='#fff'||h==='#ffffff')return '#ffffff';return '#f2f6f9';}
export function accentImprimable(c:CanvasRenderingContext2D,accent:string){if(!estClairAffiche(c))return accent;const h=accent.slice(1);const rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));if(rgb.some(v=>!Number.isFinite(v)))return '#006d80';const f=Math.min(1,105/Math.max(1,rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722));return '#'+rgb.map(v=>Math.round(v*f).toString(16).padStart(2,'0')).join('');}

export function accentArena(modele:ModeleAffiche,style:StyleAffiche='arena',accentClub?:string){return normaliserAccentAffiche(accentClub)||(style!=='arena'?STYLES_AFFICHE[style].accent:modele==='resultats'?'#F6CB68':modele==='pronostics'?'#C5B3FF':'#35E0DC');}
export function fondArena(c:CanvasRenderingContext2D,w:number,h:number,modele:ModeleAffiche,style:StyleAffiche='arena',accentClub?:string){
 const a=accentImprimable(c,accentArena(modele,style,accentClub)),clair=estClairAffiche(c),palette=STYLES_AFFICHE[style].fond;
 if(clair){c.fillStyle='#ffffff';c.fillRect(0,0,w,h);}else{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,palette[0]);g.addColorStop(1,palette[2]);c.fillStyle=g;c.fillRect(0,0,w,h);}
 c.fillStyle=CHARTE_AFFICHE_TOURNEO.bleu;c.fillRect(0,0,w*.72,9);
 c.fillStyle=CHARTE_AFFICHE_TOURNEO.turquoise;c.fillRect(w*.72,0,w*.28,9);
 if(style==='premium'||style==='minimal'){c.strokeStyle=clair?'#dce5eb':a+'40';c.lineWidth=2;c.strokeRect(32,32,w-64,h-64);}

}
export function blocArena(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,accent:string,rail=6){
 if(w<=0||h<=0)return;c.save();const r=Math.min(18,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=surfaceAffiche(c,fill);c.fill();if(rail){c.clip();c.fillStyle=accent;c.fillRect(x,y,rail,h);}c.restore();
}

/** Fixed Tourneo brand signature: the actual official asset and app palette. */
export const LOGO_AFFICHE_TOURNEO=LOGO_OFFICIEL_TOURNEO;
export const CHARTE_AFFICHE_TOURNEO={nuit:'#07121f',bleu:'#087cfa',turquoise:'#39d5d6'} as const;
export function peindreMarqueTourneo(c:CanvasRenderingContext2D,logo:HTMLImageElement,x:number,y:number,largeur:number,hauteur:number,slogan:string,tr:(s:string)=>string=s=>s){
 if(largeur<=0||hauteur<=0)return;c.save();const clair=estClairAffiche(c);
 const marge=Math.max(4,Math.round(hauteur*.075)),taille=Math.min(hauteur-2*marge,largeur*.21);
 if(taille<=0){c.restore();return;}
 // Original asset, never a generated substitute, recolored or stretched.
 const lx=x+marge,ly=y+(hauteur-taille)/2;
 const rLogo=Math.min(16,taille*.1);c.fillStyle='#07121f';c.beginPath();c.moveTo(lx+rLogo,ly);c.arcTo(lx+taille,ly,lx+taille,ly+taille,rLogo);c.arcTo(lx+taille,ly+taille,lx,ly+taille,rLogo);c.arcTo(lx,ly+taille,lx,ly,rLogo);c.arcTo(lx,ly,lx+taille,ly,rLogo);c.closePath();c.fill();
 if(logo.width>0&&logo.height>0){const r=Math.min((taille-8)/logo.width,(taille-8)/logo.height);c.drawImage(logo,lx+(taille-logo.width*r)/2,ly+(taille-logo.height*r)/2,logo.width*r,logo.height*r);}
 const tx=x+taille+2*marge+14,espace=largeur-(tx-x)-12;
 if(espace>0){c.textAlign='left';c.textBaseline='alphabetic';c.font='800 '+Math.round(hauteur*.32)+'px Arial';c.fillStyle=clair?'#10253b':'#ffffff';c.fillText(NOM_TOURNEO,tx,y+hauteur*.36,espace);
 c.font='600 '+Math.round(hauteur*.20)+'px Arial';c.fillStyle=clair?'#27485f':'#e5edf5';c.fillText(tr(MENTION_ANDROID_TOURNEO),tx,y+hauteur*.62,espace);
 c.font='700 '+Math.round(hauteur*.20)+'px Arial';c.fillStyle=clair?'#0059a8':'#72dce8';c.fillText(SITE_TOURNEO,tx,y+hauteur*.86,espace);}
 c.restore();
}
