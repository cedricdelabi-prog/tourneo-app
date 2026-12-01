import type {ModeleAffiche} from '@/lib/affiche';
/** A single visual vocabulary for the printed and digital Arena collection. */
export function accentArena(modele:ModeleAffiche){return modele==='resultats'?'#F6CB68':modele==='pronostics'?'#C5B3FF':'#35E0DC';}
export function fondArena(c:CanvasRenderingContext2D,w:number,h:number,modele:ModeleAffiche){
 const a=accentArena(modele),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#142A50');g.addColorStop(.52,'#0B1C35');g.addColorStop(1,'#081322');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 const glow=c.createRadialGradient(w*.84,h*.24,0,w*.84,h*.24,w*.72);glow.addColorStop(0,a+'28');glow.addColorStop(1,a+'00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 c.fillStyle=a+'13';c.beginPath();c.moveTo(w*.50,0);c.lineTo(w,0);c.lineTo(w,h*.58);c.closePath();c.fill();
 c.fillStyle=a+'19';c.beginPath();c.moveTo(w*.73,0);c.lineTo(w,0);c.lineTo(w,h*.34);c.closePath();c.fill();
 c.fillStyle=a;c.beginPath();c.moveTo(w*.87,0);c.lineTo(w,0);c.lineTo(w,h*.15);c.closePath();c.fill();
 c.strokeStyle=a+'26';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(w*.78+i*35,h*.18);c.lineTo(w+i*35,h*.38);c.stroke();}
 c.fillStyle=a;c.fillRect(0,0,w,12);c.restore();
}
export function blocArena(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,accent:string,rail=6){
 if(w<=0||h<=0)return;c.save();const r=Math.min(18,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();if(rail){c.clip();c.fillStyle=accent;c.fillRect(x,y,rail,h);}c.restore();
}
