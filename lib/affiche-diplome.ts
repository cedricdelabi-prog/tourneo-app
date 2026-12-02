import type {ContexteAffiche,TexteAffiche} from '@/lib/affiche';
import {peindreMarqueTourneo,CHARTE_AFFICHE_TOURNEO as charte,accentImprimable,encreAffiche,estClairAffiche} from '@/lib/affiche-arena';

/** One certificate composition for print, square and story. No simulated signature or seal. */
export function peindreDiplome(c:CanvasRenderingContext2D,H:number,t:TexteAffiche,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,ctx?:ContexteAffiche){
 const clair=estClairAffiche(c),ink=clair?charte.nuit:'#edf5ff',muted=clair?'#486478':'#c1d4e4',gold=accentImprimable(c,'#F6CB68');
 c.fillStyle=clair?'#ffffff':'#101d31';c.fillRect(0,0,1240,H);
 c.strokeStyle=clair?'#dce5eb':'#36516c';c.lineWidth=2;c.strokeRect(32,32,1176,H-64);
 c.fillStyle=charte.bleu;c.fillRect(32,32,820,5);c.fillStyle=charte.turquoise;c.fillRect(852,32,356,5);
 peindreMarqueTourneo(c,marque,70,62,780,116,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo&&logo.width&&logo.height){const r=Math.min(145/logo.width,96/logo.height);c.fillStyle='#fff';c.fillRect(990,62,170,116);c.drawImage(logo,1075-logo.width*r/2,120-logo.height*r/2,logo.width*r,logo.height*r);}
 function centre(s:string,y:number,size:number,color=ink,max=2,min=20,weight=700){
  if(!s)return;let lines:string[]=[];
  for(;;){c.font=weight+' '+size+'px Arial';lines=[];let current='';for(const word of s.trim().split(/\s+/)){const next=current?current+' '+word:word;if(current&&c.measureText(next).width>1040){lines.push(current);current=word;}else current=next;}if(current)lines.push(current);if(lines.length<=max&&lines.every(l=>c.measureText(l).width<=1040)||size<=min)break;size-=2;}
  c.textAlign='center';c.fillStyle=encreAffiche(c,color);lines.slice(0,max).forEach((l,i)=>{if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>1040)l=l.slice(0,-2)+'…';c.fillText(l,620,y+i*(size+10),1040);});c.textAlign='left';
 }
 c.fillStyle=gold;c.fillRect(570,207,100,4);
 centre(tr('DIPLÔME DE PARTICIPATION'),Math.max(270,H*.20),46,ink,1,25,800);
 centre(tr('Décerné à'),H*.34,32,muted,1);
 centre(ctx?.animation?.noms[0]||'',H*.42,Math.min(94,H*.066),ink,2,34,900);
 c.fillStyle=gold;c.fillRect(320,H*.55,600,3);
 centre(tr('Pour sa participation au tournoi'),H*.61,30,muted,1);
 centre(t.titre,H*.655,44,ink,2,26,800);
 centre(t.date,H*.745,27,muted,1,18);
 centre(t.lieu,H*.78,27,muted,1,18);
 const footer=H-220,qrSize=156,qrX=994,qrY=footer+15;
 c.strokeStyle=clair?'#dce5eb':'#36516c';c.lineWidth=2;c.beginPath();c.moveTo(75,footer);c.lineTo(1165,footer);c.stroke();
 c.font='700 25px Arial';c.fillStyle=ink;c.fillText(tr('Organisateur')+(t.organisateur?' : '+t.organisateur:''),75,footer+36,qr?850:1090);
 c.font='20px Arial';c.fillStyle=muted;c.fillText(tr('Signature de l’organisateur'),75,footer+86,qr?850:1090);
 c.strokeStyle=clair?'#b8cdda':'#36516c';c.beginPath();c.moveTo(75,footer+112);c.lineTo(430,footer+112);c.stroke();
 if(qr){c.save();c.fillStyle='#fff';c.fillRect(qrX-10,qrY-10,qrSize+20,qrSize+20);c.imageSmoothingEnabled=false;c.drawImage(qr,qrX,qrY,qrSize,qrSize);c.restore();}
 const logos=sponsors.filter(s=>s.width>0&&s.height>0).slice(0,6);
 if(logos.length){const w=(qr?840:1090)/logos.length;logos.forEach((s,i)=>{const r=Math.min((w-18)/s.width,43/s.height),x=75+i*w; c.fillStyle='#fff';c.fillRect(x+4,footer+124,w-8,53);c.drawImage(s,x+(w-s.width*r)/2,footer+129+(43-s.height*r)/2,s.width*r,s.height*r);});}
 if(ctx?.liens?.principal&&!qr){c.font='16px Arial';c.fillStyle=muted;c.fillText(ctx.liens.principal,75,H-55,1090);}
}
