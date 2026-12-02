import type {Classement} from '@/types';
import type {ContexteAffiche,ModeleAffiche,TexteAffiche} from '@/lib/affiche';
import {accentArena,normaliserStyleAffiche,peindreMarqueTourneo,STYLES_AFFICHE,CHARTE_AFFICHE_TOURNEO} from '@/lib/affiche-arena';
import {chiffresBilan} from '@/lib/bilan-affiche';
import {illustrationSport} from '@/lib/illustration-sport';
import {peindreVisuelAffiche} from '@/lib/visuel-affiche';

/** Sports editorial system: one dominant message, a quiet brand signature and a compact action strip. */
export function peindreSocialEditorial(c:CanvasRenderingContext2D,H:number,t:TexteAffiche,modele:ModeleAffiche,classement:Classement[],officiel:boolean,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,ctx?:ContexteAffiche,photo?:HTMLImageElement|null){
 const accent=accentArena(modele,normaliserStyleAffiche(ctx?.style),ctx?.accentClub),a=ctx?.animation;
 const celebr=modele==='resultats'&&(officiel||ctx?.celebration==='bilan')?ctx?.celebration:'standard';
 const x=66,w=1108;
 const palette=STYLES_AFFICHE[normaliserStyleAffiche(ctx?.style)].fond;
 const background=c.createLinearGradient(0,0,1240,H);background.addColorStop(0,palette[0]);background.addColorStop(.55,palette[1]);background.addColorStop(1,palette[2]);c.fillStyle=background;c.fillRect(0,0,1240,H);
 c.save();c.beginPath();c.rect(0,0,1240,H);c.clip();const streak=c.createLinearGradient(200,0,1240,H);streak.addColorStop(0,accent+'00');streak.addColorStop(.45,accent+'15');streak.addColorStop(1,accent+'04');c.fillStyle=streak;c.beginPath();c.moveTo(950,0);c.lineTo(1240,0);c.lineTo(1240,H*.48);c.lineTo(510,H);c.lineTo(310,H);c.closePath();c.fill();
 c.strokeStyle=accent+'22';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(1000+i*26,0);c.lineTo(320+i*26,H);c.stroke();}c.restore();
 const strip=c.createLinearGradient(0,0,1240,0);strip.addColorStop(0,CHARTE_AFFICHE_TOURNEO.bleu);strip.addColorStop(1,CHARTE_AFFICHE_TOURNEO.turquoise);c.fillStyle=strip;c.fillRect(0,0,1240,7);
 const font=(size:number,weight=700,italic=false)=>{c.font=(italic?'italic ':'')+weight+' '+size+'px Arial, sans-serif';};
 function fit(s:string,width:number,size:number,min=18,weight=800,italic=false){font(size,weight,italic);while(size>min&&c.measureText(s).width>width){size-=2;font(size,weight,italic);}return size;}
 function line(s:string,px:number,py:number,width:number,size:number,color='#fff',weight=700,align:CanvasTextAlign='left',italic=false){if(!s)return;fit(s,width,size,17,weight,italic);c.fillStyle=color;c.textAlign=align;c.fillText(s,px,py,width);c.textAlign='left';}
 function block(s:string,px:number,py:number,width:number,size:number,min:number,max:number,color='#fff',weight=900,italic=false,align:CanvasTextAlign='left'){
  if(!s)return 0;let lines:string[]=[];function wrap(){const result:string[]=[];let current='';for(const word of s.trim().split(/\s+/)){const next=current?current+' '+word:word;if(current&&c.measureText(next).width>width){result.push(current);current=word;}else current=next;}if(current)result.push(current);return result;}
  for(;;){font(size,weight,italic);lines=wrap();if(lines.length<=max&&lines.every(l=>c.measureText(l).width<=width)||size<=min)break;size-=2;}
  c.fillStyle=color;c.textAlign=align;const step=size*1.03;
  lines.slice(0,max).forEach((l,i)=>{if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>width)l=l.slice(0,-2)+'…';c.fillText(l,px,py+i*step,width);});c.textAlign='left';
  return Math.min(max,lines.length)*step;
 }
 function rule(y:number,color='#ffffff35'){c.fillStyle=color;c.fillRect(x,y,w,2);}
 function diagonal(y:number,h:number){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,accent+'07');g.addColorStop(1,accent+'28');c.fillStyle=g;c.beginPath();c.moveTo(x+w*.6,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);c.lineTo(x+w*.22,y+h);c.closePath();c.fill();c.strokeStyle=accent+'38';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(x+w*.6+i*30,y);c.lineTo(x+w*.22+i*30,y+h);c.stroke();}c.restore();}
 function imageZone(y:number,h:number){if(h<75||ctx?.illustration===false)return;if(photo){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();peindreVisuelAffiche(c,photo,x,y,w,h);c.restore();}else{diagonal(y,h);illustrationSport(c,ctx?.sport||'autre',x-w*.1,y,w*1.2,h);}}
 function action(){return modele==='inscriptions'?(qr||ctx?.liens?.principal?'Inscrivez-vous en ligne':'Inscriptions sur place'):modele==='pronostics'?(qr?'Scannez pour participer':'À vous de pronostiquer !'):modele==='partenaires'?'Merci à nos partenaires':qr||ctx?.liens?.principal?'Suivre le tournoi':'Créez. Jouez. Gagnez.';}
 // Mark remains distinct from the optional club mark.
 peindreMarqueTourneo(c,marque,x,24,860,134,tr('Créez. Jouez. Gagnez.'));
 if(logo){const r=Math.min(118/logo.width,80/logo.height);c.fillStyle='#fff';c.fillRect(1018,50,154,96);c.drawImage(logo,1095-logo.width*r/2,98-logo.height*r/2,logo.width*r,logo.height*r);}
 rule(170);
 const sponsorBand=sponsors.length>0&&modele!=='partenaires',footer=H-(sponsorBand?345:235);
 const top=216,bodyEnd=footer-36;
 const label=modele==='animation'?tr(a?.type==='score'?'SCORE VALIDÉ':a?.type==='rencontre'?'PROCHAINE RENCONTRE':'PRÉSENTATION PARTICIPANT'):modele==='partenaires'?tr('NOS PARTENAIRES'):modele==='pronostics'?tr('PRONOSTICS · PUBLIC'):modele==='inscriptions'?tr('TOURNOI · INSCRIPTIONS'):celebr==='bilan'?tr(officiel?'BILAN DU TOURNOI':'BILAN PROVISOIRE'):celebr==='champion'?tr('CHAMPION'):celebr==='podium'?tr(ctx?.finalistes?'FINALISTES':'PODIUM'):celebr==='merci'?tr('MERCI À TOUS !'):tr(officiel?'TOURNOI · RÉSULTATS':'Classement provisoire');
 // Small category label, not a second title competing with the content.
 c.fillStyle=accent;c.fillRect(x,top-24,8,29);line(label,x+23,top,w-23,28,accent,800);
 const title= t.titre||ctx?.libelleSport||'';
 if(modele==='inscriptions'||modele==='pronostics'){
  const titleSize=H>1300?116:94,titleY=top+titleSize;const used=block(title.toLocaleUpperCase(ctx?.locale),x,titleY,w,titleSize,42,2,'#fff',900,true);let y=titleY+used-titleSize*.50;
  if(ctx?.libelleSport){line(ctx.libelleSport.toLocaleUpperCase(),x,y+28,w,26,accent,800);y+=43;}
  if(ctx?.campagne){line(ctx.campagne,x,y+58,w,58,accent,900,'left',true);y+=76;}
  if(modele==='pronostics'){
   line(tr('FAITES VOTRE CHOIX'),x,y+64,w,58,'#fff',900,'left',true);y+=83;
   line(t.message,x,y+35,w,31,'#d7e6f4');y+=48;
   line(tr(ctx?.sansCompte?'Sans compte · votre nom suffit':'Participez gratuitement'),x,y+30,w,28,accent);y+=38;
   if(ctx?.cloturePronostics){line(ctx.cloturePronostics,x,y+28,w,23,'#d7e6f4');y+=40;}
   imageZone(y+8,bodyEnd-y-8);
  }else{
   const msg=t.message||tr('À vous de jouer !'),my=bodyEnd-12;
   imageZone(y+10,Math.max(0,my-y-58));line(msg,x,my,w,44,accent,900,'left',true);
  }
 }else{
  const titleY=top+57,used=block(title,x,titleY,w,43,30,2,'#d7e6f4',700);const y=titleY+used+13;
  const h=Math.max(120,bodyEnd-y);
  if(modele==='animation'&&a){
   if(a.type==='equipe'){const nameSize=Math.min(130,Math.max(54,h*.25));const n=block(a.noms[0],x,y+nameSize,w,nameSize,36,2,'#fff',900,true);imageZone(y+n+12,Math.max(0,h-n-14));}
   else{
    const score=a.score?a.score.join(' – '):'VS',scoreSize=Math.min(315,Math.max(82,h*.53));
    diagonal(y,h-30);line(score,620,y+h*.54,w,scoreSize,accent,900,'center',true);
    const namesY=y+h*.72;const namesSize=Math.min(62,Math.max(27,h*.10));
    block(a.noms[0]||'',x+w*.25,namesY,w*.46,namesSize,24,2,'#fff',900,false,'center');block(a.noms[1]||'',x+w*.75,namesY,w*.46,namesSize,24,2,'#fff',900,false,'center');
    if(ctx?.animationDetail)line(ctx.animationDetail,620,bodyEnd-5,w,22,'#d7e6f4',600,'center');
   }
  }else if(modele==='partenaires'){
   const cols=Math.max(1,Math.min(3,sponsors.length)),rows=Math.max(1,Math.ceil(sponsors.length/cols)),cw=w/cols,ch=Math.min(195,(h-40)/rows);
   sponsors.forEach((s,i)=>{const xx=x+(i%cols)*cw+7,yy=y+Math.floor(i/cols)*ch+6,ww=cw-14,hh=ch-12,r=Math.min((ww-24)/s.width,(hh-24)/s.height);c.fillStyle='#fff';c.fillRect(xx,yy,ww,hh);c.drawImage(s,xx+(ww-s.width*r)/2,yy+(hh-s.height*r)/2,s.width*r,s.height*r);});
   line(tr('Merci à nos partenaires'),x,bodyEnd-5,w,29,accent);
  }else if(celebr==='champion'&&classement[0]){
   const size=Math.min(138,Math.max(52,h*.28));const n=block(classement[0].equipe.nom,x,y+size,w,size,38,2,'#fff',900,true);const art=Math.max(0,h-n-18);if(art>100){diagonal(y+n+8,art);illustrationSport(c,'autre',x-w*.05,y+n+8,w*1.10,art);}
  }else if(celebr==='bilan'&&ctx?.bilan){
   const ch=h/2;chiffresBilan(ctx.bilan,tr).forEach(([v,l],i)=>{const xx=x+i%2*(w/2+12),yy=y+Math.floor(i/2)*ch;line(v,xx,yy+ch*.52,w/2-32,Math.min(142,ch*.56),accent,900,'left',true);line(l,xx,yy+ch*.81,w/2-32,34,'#fff',700);c.fillStyle='#ffffff35';c.fillRect(xx,yy+ch-8,w/2-24,2);});
  }else if(celebr==='merci'){
   line(tr('MERCI À TOUS !'),x,y+Math.min(112,h*.4),w,Math.min(104,h*.35),accent,900,'left',true);if(ctx?.effectif)line(String(ctx.effectif)+' '+tr('participants'),x,y+h*.68,w,44,'#fff');if(t.message)line(t.message,x,bodyEnd-10,w,27,'#d7e6f4');
  }else{
   const count=celebr==='podium'?(ctx?.finalistes?2:3):Math.min(5,Math.max(3,Math.floor(h/64))),rows=classement.slice(0,count),ch=Math.min(102,h/Math.max(1,rows.length));
   rows.forEach((r,i)=>{const yy=y+i*ch;line(String(i+1).padStart(2,'0'),x,yy+ch*.63,110,Math.min(58,ch*.65),i===0&&officiel?'#F6CB68':accent,900,'left',true);line(r.equipe.nom,x+130,yy+ch*.63,w-140,Math.min(48,ch*.48),'#fff',800);rule(yy+ch-5);});
   if(!rows.length)block(tr('Les résultats seront disponibles après les matchs.'),x,y+45,w,39,28,2,'#fff',700);
  }
 }
 // The QR and event information occupy one compact action strip.
 c.fillStyle='#081526';c.fillRect(0,footer,1240,H-footer);c.fillStyle=accent;c.fillRect(x,footer,w,3);
 const qrSize=176,fw=qr?w-qrSize-42:w;
 line(tr(action()),x,footer+43,fw,32,accent,900);
 line(t.date,x,footer+84,fw,25,'#fff',700);line(t.lieu,x,footer+117,fw,25,'#fff',700);
 line([t.organisateur,modele==='inscriptions'&&ctx?.capacite?String(ctx.capacite)+' '+tr('places'):'',modele==='inscriptions'&&ctx?.terrains&&ctx.terrains>1?String(ctx.terrains)+' '+tr('terrains'):''].filter(Boolean).join(' · '),x,footer+151,fw,22,'#c2d5e5',600);
 if(qr){c.fillStyle='#fff';c.fillRect(x+w-qrSize-24,footer+12,qrSize+24,qrSize+24);c.imageSmoothingEnabled=false;c.drawImage(qr,x+w-qrSize-12,footer+24,qrSize,qrSize);c.imageSmoothingEnabled=true;}
 if(ctx?.liens?.principal&&!qr)line(ctx.liens.principal,x,footer+185,w,20,'#d7e6f4',600);
 if(ctx?.liens?.photos)line(ctx.liens.photos,x,footer+218,fw,17,'#d7e6f4',600);
 if(sponsorBand){const sy=H-86,cell=w/sponsors.length;line(tr('Avec le soutien de'),x,sy-12,w,19,'#9bb6cb',600);for(let i=0;i<sponsors.length;i++){const s=sponsors[i],ww=cell-12,xx=x+i*cell+6,r=Math.min((ww-14)/s.width,55/s.height);c.fillStyle='#fff';c.fillRect(xx,sy,ww,68);c.drawImage(s,xx+(ww-s.width*r)/2,sy+(68-s.height*r)/2,s.width*r,s.height*r);}}
}
