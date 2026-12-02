import type {ModeleAffiche} from '@/lib/affiche';
import {NOM_TOURNEO,SITE_TOURNEO,LOGO_OFFICIEL_TOURNEO,ACCES_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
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
export function accentArena(modele:ModeleAffiche,style:StyleAffiche='arena',accentClub?:string){return normaliserAccentAffiche(accentClub)||(style!=='arena'?STYLES_AFFICHE[style].accent:modele==='resultats'?'#F6CB68':modele==='pronostics'?'#C5B3FF':'#35E0DC');}
export function fondArena(c:CanvasRenderingContext2D,w:number,h:number,modele:ModeleAffiche,style:StyleAffiche='arena',accentClub?:string){
 const a=accentArena(modele,style,accentClub),palette=STYLES_AFFICHE[style].fond,g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,palette[0]);g.addColorStop(.52,palette[1]);g.addColorStop(1,palette[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 const glow=c.createRadialGradient(w*.84,h*.24,0,w*.84,h*.24,w*.72);glow.addColorStop(0,a+'28');glow.addColorStop(1,a+'00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 if(style==='minimal'){c.strokeStyle=a+'44';c.lineWidth=2;c.strokeRect(35,35,w-70,h-70);c.fillStyle=CHARTE_AFFICHE_TOURNEO.turquoise;c.fillRect(0,0,w,8);c.restore();return;}
 if(style==='premium'){c.strokeStyle=a+'40';c.lineWidth=3;c.strokeRect(32,32,w-64,h-64);}
 if(style==='festif'){for(let i=0;i<22;i++){c.fillStyle=a+'33';c.beginPath();c.arc(w*(.72+(i%5)*.064),h*(.07+Math.floor(i/5)*.06),5+(i%3)*3,0,Math.PI*2);c.fill();}}
 c.fillStyle=a+'13';c.beginPath();c.moveTo(w*.50,0);c.lineTo(w,0);c.lineTo(w,h*.58);c.closePath();c.fill();
 c.fillStyle=a+'19';c.beginPath();c.moveTo(w*.73,0);c.lineTo(w,0);c.lineTo(w,h*.34);c.closePath();c.fill();
 c.fillStyle=a;c.beginPath();c.moveTo(w*.87,0);c.lineTo(w,0);c.lineTo(w,h*.15);c.closePath();c.fill();
 c.strokeStyle=a+'26';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(w*.78+i*35,h*.18);c.lineTo(w+i*35,h*.38);c.stroke();}
 const bande=c.createLinearGradient(0,0,w,0);bande.addColorStop(0,CHARTE_AFFICHE_TOURNEO.bleu);bande.addColorStop(1,CHARTE_AFFICHE_TOURNEO.turquoise);c.fillStyle=bande;c.fillRect(0,0,w,12);c.restore();
}
export function blocArena(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,accent:string,rail=6){
 if(w<=0||h<=0)return;c.save();const r=Math.min(18,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();if(rail){c.clip();c.fillStyle=accent;c.fillRect(x,y,rail,h);}c.restore();
}

/** Fixed Tourneo brand signature: the actual official asset and app palette. */
export const LOGO_AFFICHE_TOURNEO=LOGO_OFFICIEL_TOURNEO;
export const CHARTE_AFFICHE_TOURNEO={nuit:'#07121f',bleu:'#087cfa',turquoise:'#39d5d6'} as const;
export function peindreMarqueTourneo(c:CanvasRenderingContext2D,logo:HTMLImageElement,x:number,y:number,largeur:number,hauteur:number,slogan:string){
 if(largeur<=0||hauteur<=0)return;
 c.save();
 // Dedicated dark signature gives the official logo and text a stable contrast on every collection.
 const marge=Math.max(4,Math.round(hauteur*.065)),taille=Math.min(hauteur-2*marge,largeur*.22);
 if(taille<=0){c.restore();return;}
 blocArena(c,x,y,largeur,hauteur,'#07121f',CHARTE_AFFICHE_TOURNEO.bleu,4);
 if(logo.width>0&&logo.height>0){
  const r=Math.min(taille/logo.width,taille/logo.height);
  c.drawImage(logo,x+marge+(taille-logo.width*r)/2,y+(hauteur-logo.height*r)/2,logo.width*r,logo.height*r);
 }
 const tx=x+taille+2*marge+10,espace=largeur-(tx-x)-14;
 if(espace>0){
  c.textAlign='left';c.textBaseline='alphabetic';
  c.font='900 '+Math.round(hauteur*.37)+'px Arial';c.fillStyle='#fff';c.fillText(NOM_TOURNEO,tx,y+hauteur*.37,espace);
  c.font='bold '+Math.round(hauteur*.19)+'px Arial';c.fillStyle=CHARTE_AFFICHE_TOURNEO.turquoise;c.fillText('Web : '+SITE_TOURNEO+' · '+ACCES_ANDROID_TOURNEO,tx,y+hauteur*.64,espace);
  c.font='bold '+Math.round(hauteur*.15)+'px Arial';c.fillStyle='#d3e9f6';c.fillText(slogan,tx,y+hauteur*.85,espace);
 }
 c.restore();
}
