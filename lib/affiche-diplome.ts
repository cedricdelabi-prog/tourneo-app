import type {ContexteAffiche,TexteAffiche} from '@/lib/affiche';
import {peindreMarqueTourneo,CHARTE_AFFICHE_TOURNEO as charte ,accentImprimable,encreAffiche,estClairAffiche,appliquerThemeAffiche,themeSelonFormat} from '@/lib/affiche-arena';
/** A printable certificate, independent of decorative poster styles. */
export function peindreDiplome(c:CanvasRenderingContext2D,H:number,t:TexteAffiche,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,ctx?:ContexteAffiche){
 const clair=estClairAffiche(c),texte=clair?charte.nuit:'#edf5ff',secondaire=clair?'#486478':'#c1d4e4';
 c.fillStyle=clair?'#ffffff':'#101d31';c.fillRect(0,0,1240,H);
 c.strokeStyle=clair?'#dce5eb':'#36516c';c.lineWidth=2;c.strokeRect(28,28,1184,H-56);
 c.strokeStyle=charte.turquoise;c.lineWidth=3;c.strokeRect(43,43,1154,H-86);
 
 peindreMarqueTourneo(c,marque,70,72,780,116,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo){const r=Math.min(145/logo.width,96/logo.height);c.fillStyle='#fff';c.fillRect(990,72,170,116);c.drawImage(logo,1075-logo.width*r/2,130-logo.height*r/2,logo.width*r,logo.height*r);}
 function centre(s:string,y:number,size:number,color:string=texte,max=2){
  c.font='bold '+size+'px Arial';const lines:string[]=[];let line='';for(const word of s.trim().split(/\s+/)){if(line&&c.measureText(line+' '+word).width>1040){lines.push(line);line=word;}else line=line?line+' '+word:word;}if(line)lines.push(line);
  c.textAlign='center';c.fillStyle=encreAffiche(c,color);for(let i=0;i<Math.min(lines.length,max);i++){let l=lines[i];if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>1040)l=l.slice(0,-2)+'…';c.fillText(l,620,y+i*(size+10));}c.textAlign='left';
 }
 const milieu=H*.49,footer=H-285;
 centre(tr('DIPLÔME DE PARTICIPATION'),320,46,texte,2);
 centre(tr('Décerné à'),milieu-135,32,secondaire);
 centre(ctx?.animation?.noms[0]||'',milieu-55,ctx?.animation?.noms[0]?.length&&ctx.animation.noms[0].length>52?44:62,texte,2);
 c.fillStyle=charte.turquoise;c.fillRect(240,milieu+72,760,5);
 centre(tr('Pour sa participation au tournoi'),milieu+125,28,secondaire,1);
 centre(t.titre,milieu+180,t.titre.length>75?32:38,texte,2);
 if(t.date||t.lieu)centre([t.date,t.lieu].filter(Boolean).join(' · '),footer-30,24,secondaire,2);
 c.strokeStyle='#B8CDDA';c.lineWidth=2;c.beginPath();c.moveTo(75,footer+52);c.lineTo(qr?850:1165,footer+52);c.stroke();
 c.font='bold 22px Arial';c.fillStyle=texte;c.fillText(tr('Organisateur')+(t.organisateur?' : '+t.organisateur:''),75,footer+87,qr?770:1090);
 c.font='20px Arial';c.fillText(tr('Signature de l’organisateur'),75,footer+136,qr?770:1090);
 if(qr){c.fillStyle='#fff';c.fillRect(955,footer+20,210,210);c.imageSmoothingEnabled=false;c.drawImage(qr,965,footer+30,190,190);c.imageSmoothingEnabled=true;}
 if(sponsors.length){const w=(qr?840:1090)/sponsors.length;for(let i=0;i<sponsors.length;i++){const s=sponsors[i],r=Math.min((w-16)/s.width,55/s.height);c.drawImage(s,75+i*w+(w-s.width*r)/2,footer+175+(55-s.height*r)/2,s.width*r,s.height*r);}}
 if(ctx?.liens?.principal&&!qr){c.font='16px Arial';c.fillStyle=secondaire;c.fillText(ctx.liens.principal,75,H-65,1090);}
}
