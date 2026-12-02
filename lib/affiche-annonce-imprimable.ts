import type {ContexteAffiche,TexteAffiche} from '@/lib/affiche';
import {accentArena,blocArena,normaliserStyleAffiche,peindreMarqueTourneo ,accentImprimable,encreAffiche,estClairAffiche,appliquerThemeAffiche,themeSelonFormat} from '@/lib/affiche-arena';
import {illustrationSport} from '@/lib/illustration-sport';
import {peindreVisuelAffiche} from '@/lib/visuel-affiche';
/** Standard A4/A3: poster-first hierarchy, event information and one clear action. */
export function peindreAnnonceImprimable(c:CanvasRenderingContext2D,H:number,t:TexteAffiche,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,ctx?:ContexteAffiche,photo?:HTMLImageElement|null){
 const x=70,w=1100,accent=accentImprimable(c,accentArena('inscriptions',normaliserStyleAffiche(ctx?.style),ctx?.accentClub));
 const font=(size:number,weight=700)=>{c.font=weight+' '+size+'px Arial, sans-serif';};
 function texte(s:string,px:number,py:number,width:number,size:number,min:number,max:number,color='#fff',weight=700){
  if(!s)return 0;let lines:string[]=[];
  for(;;){font(size,weight);lines=[];let current='';for(const word of s.trim().split(/\s+/)){const next=current?current+' '+word:word;if(current&&c.measureText(next).width>width){lines.push(current);current=word;}else current=next;}if(current)lines.push(current);if(lines.length<=max&&lines.every(l=>c.measureText(l).width<=width)||size<=min)break;size-=2;}
  c.fillStyle=encreAffiche(c,color);c.textAlign='left';const step=size*1.14;lines.slice(0,max).forEach((l,i)=>{if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>width)l=l.slice(0,-2)+'…';c.fillText(l,px,py+i*step,width);});return Math.min(max,lines.length)*step;
 }
 peindreMarqueTourneo(c,marque,x,45,logo?835:w,122,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo&&logo.width&&logo.height){blocArena(c,955,45,215,122,'#fff',accent,0);const r=Math.min(185/logo.width,96/logo.height);c.drawImage(logo,1062.5-logo.width*r/2,106-logo.height*r/2,logo.width*r,logo.height*r);}
 const sport=ctx?.libelleSport||tr('TOURNOI');
 c.fillStyle=accent;c.fillRect(x,204,44,5);texte(sport.toLocaleUpperCase(ctx?.locale)+'  /  '+tr('TOURNOI'),x,242,w,29,22,1,accent,800);
 texte(t.titre||sport,x,343,w,92,48,2,'#fff',900);
 const ctaY=H-420-(sponsors.length?150:0),metaY=ctaY-340,heroTop=478,heroH=metaY-heroTop-22;
 if(heroH>70&&ctx?.illustration!==false){if(photo)peindreVisuelAffiche(c,photo,x+14,heroTop+10,w-28,heroH-20);else{c.save();c.globalAlpha=.92;illustrationSport(c,ctx?.sport||'autre',x+30,heroTop+10,w-60,heroH-20);c.restore();}}
 const gap=18,cell=(w-gap)/2;const infos=[[tr('DATE ET HEURE'),t.date||tr('Date à confirmer')],[tr('LIEU'),t.lieu||tr('Lieu à confirmer')]];
 infos.forEach(([label,value],i)=>{const xx=x+i*(cell+gap);blocArena(c,xx,metaY,cell,206,'#10263E',accent,6);texte(label,xx+22,metaY+42,cell-44,26,20,1,accent,800);texte(value,xx+22,metaY+96,cell-44,42,26,3,'#fff',800);});
 const extras=[ctx?.capacite?String(ctx.capacite)+' '+tr('places'):'',ctx?.terrains&&ctx.terrains>1?String(ctx.terrains)+' '+tr('terrains'):''].filter(Boolean).join(' · ');
 texte([t.organisateur,extras].filter(Boolean).join('  ·  '),x,metaY+242,w,29,19,1,'#c8dcec',700);
 texte(t.message||tr('À vous de jouer !'),x,metaY+285,w,33,23,2,accent,800);
 blocArena(c,x,ctaY,w,306,'#10263e',accent,8);
 const textWidth=qr?720:w-52;
 texte(tr(qr||ctx?.liens?.principal?'Inscrivez-vous en ligne':'Inscriptions sur place'),x+24,ctaY+92,textWidth,57,36,2,'#fff',900);
 if(qr){texte(tr('Scannez ce code'),x+24,ctaY+212,textWidth,32,24,1,accent,700);const q=256,qx=x+w-q-26,qy=ctaY+25;c.fillStyle='#fff';c.fillRect(qx-8,qy-8,q+16,q+16);c.imageSmoothingEnabled=false;c.drawImage(qr,qx,qy,q,q);c.imageSmoothingEnabled=true;}
 else if(ctx?.liens?.principal)texte(ctx.liens.principal,x+24,ctaY+208,textWidth,26,17,2,accent,600);
 else texte(tr('À vous de jouer !'),x+24,ctaY+212,textWidth,32,24,1,accent,700);
 if(sponsors.length){texte(tr('Avec le soutien de'),x,ctaY+346,w,23,20,1,'#c8dcec',600);const width=w/sponsors.length;for(let i=0;i<sponsors.length;i++){const im=sponsors[i];if(!im.width||!im.height)continue;const ww=Math.min(170,width-12),hh=86,xx=x+width*i+(width-ww)/2,yy=ctaY+358,r=Math.min((ww-12)/im.width,(hh-12)/im.height);blocArena(c,xx,yy,ww,hh,'#fff',accent,0);c.drawImage(im,xx+(ww-im.width*r)/2,yy+(hh-im.height*r)/2,im.width*r,im.height*r);}}
 texte(tr('Créez. Jouez. Gagnez.'),x,H-28,w,23,18,1,'#c8dcec',600);
}
