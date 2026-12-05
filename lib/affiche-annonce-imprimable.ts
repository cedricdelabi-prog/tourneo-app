import type {ContexteAffiche,TexteAffiche} from '@/lib/affiche';
import {accentArena,normaliserStyleAffiche,peindreMarqueTourneo,accentImprimable,encreAffiche,estClairAffiche,CHARTE_AFFICHE_TOURNEO} from '@/lib/affiche-arena';
import {illustrationSport} from '@/lib/illustration-sport';
import {peindreVisuelAffiche} from '@/lib/visuel-affiche';
/** Editorial print layout: fixed non-overlapping regions, no full-page decorative photograph. */
export function peindreAnnonceImprimable(c:CanvasRenderingContext2D,H:number,t:TexteAffiche,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,ctx?:ContexteAffiche,photo?:HTMLImageElement|null){
 const x=70,w=1100,clair=estClairAffiche(c),accent=accentImprimable(c,accentArena('inscriptions',normaliserStyleAffiche(ctx?.style),ctx?.accentClub)),muted=clair?'#466175':'#b8cddd',rule=clair?'#d8e2eb':'#36516b',ink=clair?'#10253b':'#f6f9fc';
 const font=(size:number,weight=700)=>{c.font=weight+' '+size+'px Arial, sans-serif';};
 function texte(s:string,px:number,py:number,width:number,size:number,min:number,max:number,color=ink,weight=700){
  if(!s)return 0;let lines:string[]=[];
  for(;;){font(size,weight);lines=[];let current='';for(const word of s.trim().split(/\s+/)){const next=current?current+' '+word:word;if(current&&c.measureText(next).width>width){lines.push(current);current=word;}else current=next;}if(current)lines.push(current);if(lines.length<=max&&lines.every(l=>c.measureText(l).width<=width)||size<=min)break;size-=2;}
  c.fillStyle=encreAffiche(c,color);c.textAlign='left';const step=size*1.14;lines.slice(0,max).forEach((l,i)=>{if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>width)l=l.slice(0,-2)+'…';c.fillText(l,px,py+i*step,width);});return Math.min(max,lines.length)*step;
 }
 function ligne(y:number){c.fillStyle=rule;c.fillRect(x,y,w,2);}
 peindreMarqueTourneo(c,marque,x,45,logo?835:w,122,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo&&logo.width&&logo.height){const r=Math.min(185/logo.width,96/logo.height);c.fillStyle='#fff';c.fillRect(955,45,215,122);c.drawImage(logo,1062.5-logo.width*r/2,106-logo.height*r/2,logo.width*r,logo.height*r);}
 ligne(190);
 const sport=ctx?.libelleSport||tr('TOURNOI');
 c.fillStyle=accent;c.fillRect(x,222,42,5);texte(sport.toLocaleUpperCase(ctx?.locale)+'  /  '+tr('TOURNOI'),x+60,235,w-60,26,20,1,accent,800);
 // Long titles can occupy three lines; the first baseline adapts to their chosen size.
 const taille=t.titre.length>85?72:t.titre.length>45?92:118;
 const titreH=texte(t.titre||sport,x,270+taille,w,taille,38,3,ink,900);
 const debut=Math.max(450,270+titreH+38);
 const logos=sponsors.filter(s=>s.width>0&&s.height>0).slice(0,6);
 const footer=H-62,sponsorY=footer-118,fin=logos.length?sponsorY-32:footer-28;
 const actionY=fin-320,infoY=actionY-340;
 const espaceArt=infoY-debut-30;
 if(espaceArt>76&&ctx?.illustration!==false){
  const h=Math.min(photo?360:290,espaceArt),y=debut+(espaceArt-h)/2;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(photo)peindreVisuelAffiche(c,photo,x,y,w,h);
  else {const iw=Math.min(w,h*2.3);illustrationSport(c,ctx?.sport||'autre',x+(w-iw)/2,y,iw,h);}
  c.restore();
 }
 ligne(infoY);
 const gap=30,cell=(w-gap)/2;
 [[tr('DATE ET HEURE'),t.date||tr('Date à confirmer')],[tr('LIEU'),t.lieu||tr('Lieu à confirmer')]].forEach(([label,value],i)=>{const xx=x+i*(cell+gap);texte(label,xx,infoY+45,cell-16,24,18,1,accent,800);texte(value,xx,infoY+100,cell-16,39,24,3,ink,800);});
 c.fillStyle=rule;c.fillRect(x+cell+gap/2,infoY+25,2,170);
 const extras=[ctx?.capacite?String(ctx.capacite)+' '+tr('places'):'',ctx?.terrains&&ctx.terrains>1?String(ctx.terrains)+' '+tr('terrains'):''].filter(Boolean).join(' · ');
 texte([t.organisateur,extras].filter(Boolean).join('  ·  '),x,infoY+242,w,27,19,1,muted,600);
 if(t.message)texte(t.message,x,infoY+285,w,28,21,2,accent,700);
 // A dedicated action panel separates the practical details from the invitation.
 c.fillStyle=clair?'#f2f6f9':'#10283e';c.fillRect(x,actionY,w,306);
 c.fillStyle=accent;c.fillRect(x,actionY,7,306);
 const actionX=x+32,textWidth=qr?680:w-64;
 if(ctx?.annulation){texte(ctx.annulation.nom,actionX,actionY+68,textWidth,54,30,2,ink,900);texte(ctx.annulation.motif,actionX,actionY+185,textWidth,34,22,4,ink,600);}else {texte(tr(qr||ctx?.liens?.principal?'Inscrivez-vous en ligne':'Inscriptions sur place'),actionX,actionY+91,textWidth,60,36,2,ink,900);
 if(qr){texte(tr('Scannez ce code'),actionX,actionY+218,textWidth,34,23,1,accent,700);const q=262,qx=x+w-q-22,qy=actionY+22;c.save();c.fillStyle='#fff';c.fillRect(qx-10,qy-10,q+20,q+20);c.imageSmoothingEnabled=false;c.drawImage(qr,qx,qy,q,q);c.restore();}
 else if(ctx?.liens?.principal)texte(ctx.liens.principal,actionX,actionY+208,textWidth,29,17,2,accent,600);
 else if(t.message!==tr('À vous de jouer !'))texte(tr('À vous de jouer !'),actionX,actionY+218,textWidth,34,23,1,accent,700);
 }
 if(logos.length){ligne(sponsorY-15);texte(tr('Avec le soutien de'),x,sponsorY+10,w,21,18,1,muted,600);const width=w/logos.length;for(let i=0;i<logos.length;i++){const im=logos[i],ww=Math.min(170,width-12),hh=68,xx=x+width*i+(width-ww)/2,yy=sponsorY+24,r=Math.min((ww-12)/im.width,(hh-12)/im.height);c.fillStyle='#fff';c.fillRect(xx,yy,ww,hh);c.drawImage(im,xx+(ww-im.width*r)/2,yy+(hh-im.height*r)/2,im.width*r,im.height*r);}}
 ligne(footer);texte(ctx?.annulation?'Tourneo.org · Disponible sur Android':tr('Créez. Jouez. Gagnez.'),x,H-27,w-100,21,17,1,muted,600);
 c.fillStyle=CHARTE_AFFICHE_TOURNEO.bleu;c.fillRect(x+w-56,H-44,32,5);c.fillStyle=CHARTE_AFFICHE_TOURNEO.turquoise;c.fillRect(x+w-20,H-44,20,5);
}
