import {blocArena,accentArena,normaliserStyleAffiche,peindreMarqueTourneo ,accentImprimable,encreAffiche,estClairAffiche,appliquerThemeAffiche,themeSelonFormat} from '@/lib/affiche-arena';
import {peindreVisuelAffiche} from '@/lib/visuel-affiche';
import type {TexteAffiche,ContexteAffiche} from '@/lib/affiche';
// A4 at 300 dpi, four identical A6 cards; content stays inside printer margins.
export function peindreFlyersA6(canvas:HTMLCanvasElement,t:TexteAffiche,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,contexte?:ContexteAffiche,photo?:HTMLImageElement|null){
 canvas.width=2480;canvas.height=3508;const c=canvas.getContext('2d');if(!c)throw new Error('Aperçu indisponible.');appliquerThemeAffiche(c,themeSelonFormat('flyersA6',contexte?.theme));const clair=estClairAffiche(c),accent=accentImprimable(c,accentArena('inscriptions',normaliserStyleAffiche(contexte?.style),contexte?.accentClub));c.fillStyle=clair?'#fff':'#102038';c.fillRect(0,0,2480,3508);
 const wrap=(s:string,size:number,width:number)=>{c.font=`bold ${size}px Arial`;const lines:string[]=[];let line='';for(const word of s.trim().split(/\s+/)){if(line&&c.measureText(line+' '+word).width>width){lines.push(line);line=word;}else line=line?line+' '+word:word;}if(line)lines.push(line);return lines;};
 const text=(s:string,x:number,y:number,size:number,max=2,color=clair?'#153851':'#edf5ff',width=1080)=>{const lines=wrap(s,size,width);c.fillStyle=clair?encreAffiche(c,color):color==='#526b7b'||color==='#126771'||color==='#137b85'?'#9ae6eb':color;lines.slice(0,max).forEach((line,i)=>{let l=line;if(i===max-1&&lines.length>max)l+='…';while(c.measureText(l).width>width&&l.length>1)l=l.slice(0,-2)+'…';c.fillText(l,x,y+i*(size+12));});};
 for(let row=0;row<2;row++)for(let col=0;col<2;col++){
  c.save();c.translate(col*1240,row*1754);peindreMarqueTourneo(c,marque,65,65,765,120,tr('Créez. Jouez. Gagnez.'),tr);
  if(logo){const r=Math.min(160/logo.width,105/logo.height);c.fillStyle='#fff';c.fillRect(990,72,175,108);c.drawImage(logo,1077-logo.width*r/2,126-logo.height*r/2,logo.width*r,logo.height*r);}
  blocArena(c,75,215,1090,66,clair?'#EAF8F8':'#1c344b',accent,5);text(contexte?.campagne||tr('TOURNOI · INSCRIPTIONS'),96,258,contexte?.campagne?36:28,1,'#126771');text(contexte?.libelleSport||'',80,336,38,1);
  const maxLignes=photo?3:4;let size=photo?48:62;while(size>32&&wrap(t.titre,size,1080).length>maxLignes)size-=2;text(t.titre,80,395,size,maxLignes);if(photo){const top=395+(Math.min(maxLignes,wrap(t.titre,size,1080).length)-1)*(size+12)+24;peindreVisuelAffiche(c,photo,80,top,1080,Math.max(0,680-top));}
  c.fillStyle=clair?'#dce5eb':'#ffffff30';c.fillRect(80,698,1080,3);
  if(t.date){text(tr('DATE ET HEURE'),80,735,26,1,'#126771',500);text(t.date,80,791,40,2,undefined,515);}
  if(t.lieu){text(tr('LIEU'),650,735,26,1,'#126771',500);text(t.lieu,650,791,40,2,undefined,510);}
  if(t.organisateur)text(t.organisateur,80,930,32,1,'#526b7b');
  if(qr){
   blocArena(c,75,1000,1090,490,'#0B2442',accent,6);
   text(tr('Inscrivez-vous en ligne'),110,1130,57,3,'#fff',515);
   text(tr('Scannez ce code'),110,1350,34,2,'#126771',515);
   const qs=420,qx=710,qy=1035;c.fillStyle='#fff';c.fillRect(qx-10,qy-10,qs+20,qs+20);c.save();c.imageSmoothingEnabled=false;c.drawImage(qr,qx,qy,qs,qs);c.restore();
  }else{
   blocArena(c,75,1000,1090,410,'#0B2442',accent,6);
   text(tr(contexte?.liens?.principal?'Inscrivez-vous en ligne':'Inscriptions sur place'),110,1140,60,2,'#fff',1020);
   if(contexte?.liens?.principal)text(contexte.liens.principal,110,1300,30,3,'#126771',1020);
  }
  if(t.message)text(t.message,80,sponsors.length?1535:1560,30,2,'#526b7b',1080);
  // Sponsor logos are optional and kept apart from the QR and practical details.
  if(sponsors.length){const y=1650,cell=1060/sponsors.length;for(let i=0;i<sponsors.length;i++){const s=sponsors[i],r=Math.min((cell-18)/s.width,55/s.height);c.drawImage(s,90+i*cell+(cell-s.width*r)/2,y-50,s.width*r,s.height*r);}}
  text(tr('Créez. Jouez. Gagnez.'),80,1690,27,1,'#526b7b');c.restore();
 }
 c.save();c.strokeStyle='#7f949f';c.lineWidth=2;c.setLineDash([12,12]);c.beginPath();c.moveTo(1240,20);c.lineTo(1240,3488);c.moveTo(20,1754);c.lineTo(2460,1754);c.stroke();c.restore();
}
