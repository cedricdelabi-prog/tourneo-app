import type {ModeleAffiche} from '@/lib/affiche';
/** User-selectable graphic collections; older drafts use Arena. */
export const STYLES_AFFICHE={
 arena:{nom:'Arena',fond:['#142A50','#0B1C35','#081322'],accent:'#35E0DC'},
 premium:{nom:'Premium',fond:['#302B35','#181925','#0E0E17'],accent:'#F6CB68'},
 street:{nom:'Street',fond:['#252F22','#131F20','#091417'],accent:'#C4F75D'},
 minimal:{nom:'Minimal',fond:['#263B4C','#172B39','#0F1E2B'],accent:'#B9E6F3'},
 festif:{nom:'Festif',fond:['#542B50','#35223D','#1D152A'],accent:'#FFAF94'},
 esport:{nom:'E-sport',fond:['#33216B','#171D45','#0A102C'],accent:'#BBA6FF'}
} as const;
export type StyleAffiche=keyof typeof STYLES_AFFICHE;
export function normaliserStyleAffiche(v:unknown):StyleAffiche{return typeof v==='string'&&Object.prototype.hasOwnProperty.call(STYLES_AFFICHE,v)?v as StyleAffiche:'arena';}
/** A single visual vocabulary for the printed and digital Arena collection. */
export function accentArena(modele:ModeleAffiche,style:StyleAffiche='arena'){return style!=='arena'?STYLES_AFFICHE[style].accent:modele==='resultats'?'#F6CB68':modele==='pronostics'?'#C5B3FF':'#35E0DC';}
export function fondArena(c:CanvasRenderingContext2D,w:number,h:number,modele:ModeleAffiche,style:StyleAffiche='arena'){
 const a=accentArena(modele,style),palette=STYLES_AFFICHE[style].fond,g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,palette[0]);g.addColorStop(.52,palette[1]);g.addColorStop(1,palette[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 const glow=c.createRadialGradient(w*.84,h*.24,0,w*.84,h*.24,w*.72);glow.addColorStop(0,a+'28');glow.addColorStop(1,a+'00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 if(style==='minimal'){c.strokeStyle=a+'44';c.lineWidth=2;c.strokeRect(35,35,w-70,h-70);c.fillStyle=a;c.fillRect(0,0,w,8);c.restore();return;}
 if(style==='premium'){c.strokeStyle=a+'40';c.lineWidth=3;c.strokeRect(32,32,w-64,h-64);}
 if(style==='festif'){for(let i=0;i<22;i++){c.fillStyle=a+'33';c.beginPath();c.arc(w*(.72+(i%5)*.064),h*(.07+Math.floor(i/5)*.06),5+(i%3)*3,0,Math.PI*2);c.fill();}}
 c.fillStyle=a+'13';c.beginPath();c.moveTo(w*.50,0);c.lineTo(w,0);c.lineTo(w,h*.58);c.closePath();c.fill();
 c.fillStyle=a+'19';c.beginPath();c.moveTo(w*.73,0);c.lineTo(w,0);c.lineTo(w,h*.34);c.closePath();c.fill();
 c.fillStyle=a;c.beginPath();c.moveTo(w*.87,0);c.lineTo(w,0);c.lineTo(w,h*.15);c.closePath();c.fill();
 c.strokeStyle=a+'26';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(w*.78+i*35,h*.18);c.lineTo(w+i*35,h*.38);c.stroke();}
 c.fillStyle=a;c.fillRect(0,0,w,12);c.restore();
}
export function blocArena(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,accent:string,rail=6){
 if(w<=0||h<=0)return;c.save();const r=Math.min(18,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();if(rail){c.clip();c.fillStyle=accent;c.fillRect(x,y,rail,h);}c.restore();
}
