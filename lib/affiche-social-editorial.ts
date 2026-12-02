import type {Classement} from '@/types';
import type {ContexteAffiche,ModeleAffiche,TexteAffiche} from '@/lib/affiche';
import {accentArena,normaliserStyleAffiche,peindreMarqueTourneo,STYLES_AFFICHE,CHARTE_AFFICHE_TOURNEO ,accentImprimable,encreAffiche,estClairAffiche,appliquerThemeAffiche,themeSelonFormat} from '@/lib/affiche-arena';
import {chiffresBilan} from '@/lib/bilan-affiche';
import {illustrationSport} from '@/lib/illustration-sport';
import {peindreVisuelAffiche} from '@/lib/visuel-affiche';

/** Sports editorial system: one dominant message, a quiet brand signature and a compact action strip. */
export function peindreSocialEditorial(c:CanvasRenderingContext2D,H:number,t:TexteAffiche,modele:ModeleAffiche,classement:Classement[],officiel:boolean,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,ctx?:ContexteAffiche,photo?:HTMLImageElement|null){
 const accent=accentImprimable(c,accentArena(modele,normaliserStyleAffiche(ctx?.style),ctx?.accentClub)),a=ctx?.animation;
 const celebr=modele==='resultats'&&(officiel||ctx?.celebration==='bilan')?ctx?.celebration:'standard';
 const x=66,w=1108;
 const palette=STYLES_AFFICHE[normaliserStyleAffiche(ctx?.style)].fond;
 if(estClairAffiche(c)){c.fillStyle='#fff';c.fillRect(0,0,1240,H);}else{const background=c.createLinearGradient(0,0,1240,H);background.addColorStop(0,palette[0]);background.addColorStop(1,palette[2]);c.fillStyle=background;c.fillRect(0,0,1240,H);}
 const strip=c.createLinearGradient(0,0,1240,0);strip.addColorStop(0,CHARTE_AFFICHE_TOURNEO.bleu);strip.addColorStop(1,CHARTE_AFFICHE_TOURNEO.turquoise);c.fillStyle=strip;c.fillRect(0,0,1240,7);
 const font=(size:number,weight=700,italic=false)=>{c.font=(italic?'italic ':'')+weight+' '+size+'px Arial, sans-serif';};
 function fit(s:string,width:number,size:number,min=18,weight=800,italic=false){font(size,weight,italic);while(size>min&&c.measureText(s).width>width){size-=2;font(size,weight,italic);}return size;}
 function line(s:string,px:number,py:number,width:number,size:number,color='#fff',weight=700,align:CanvasTextAlign='left',italic=false){if(!s)return;fit(s,width,size,17,weight,italic);c.fillStyle=encreAffiche(c,color);c.textAlign=align;c.fillText(s,px,py,width);c.textAlign='left';}
 function block(s:string,px:number,py:number,width:number,size:number,min:number,max:number,color='#fff',weight=900,italic=false,align:CanvasTextAlign='left'){
  if(!s)return 0;let lines:string[]=[];function wrap(){const result:string[]=[];let current='';for(const word of s.trim().split(/\s+/)){const next=current?current+' '+word:word;if(current&&c.measureText(next).width>width){result.push(current);current=word;}else current=next;}if(current)result.push(current);return result;}
  for(;;){font(size,weight,italic);lines=wrap();if(lines.length<=max&&lines.every(l=>c.measureText(l).width<=width)||size<=min)break;size-=2;}
  c.fillStyle=encreAffiche(c,color);c.textAlign=align;const step=size*1.03;
  lines.slice(0,max).forEach((l,i)=>{if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>width)l=l.slice(0,-2)+'…';c.fillText(l,px,py+i*step,width);});c.textAlign='left';
  return Math.min(max,lines.length)*step;
 }
 function rule(y:number,color=estClairAffiche(c)?'#dce5eb':'#ffffff35'){c.fillStyle=color;c.fillRect(x,y,w,2);}
 function diagonal(y:number,h:number){if(h<=0)return;c.fillStyle=estClairAffiche(c)?'#f2f6f9':'#ffffff08';c.fillRect(x,y,w,h);}
 function imageZone(y:number,h:number,sport=ctx?.sport||'autre',visuel=photo){if(h<75||ctx?.illustration===false)return;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();if(visuel){peindreVisuelAffiche(c,visuel,x,y,w,h);}else{diagonal(y,h);const iw=Math.min(w,h*2.35);illustrationSport(c,sport,x+(w-iw)/2,y,iw,h);}c.restore();}
 function action(){return modele==='inscriptions'?(qr||ctx?.liens?.principal?'Inscrivez-vous en ligne':'Inscriptions sur place'):modele==='pronostics'?(qr?'Scannez pour participer':'À vous de pronostiquer !'):modele==='partenaires'?'Merci à nos partenaires':qr||ctx?.liens?.principal?'Suivre le tournoi':'Créez. Jouez. Gagnez.';}
 // Mark remains distinct from the optional club mark.
 peindreMarqueTourneo(c,marque,x,24,860,134,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo){const r=Math.min(118/logo.width,80/logo.height);c.fillStyle='#fff';c.fillRect(1018,50,154,96);c.drawImage(logo,1095-logo.width*r/2,98-logo.height*r/2,logo.width*r,logo.height*r);}
 rule(170);
 const sponsorBand=sponsors.length>0&&modele!=='partenaires',footer=H-(sponsorBand?345:235);
 const top=216,bodyEnd=footer-36;
 const label=modele==='animation'?tr(a?.type==='score'?'SCORE VALIDÉ':a?.type==='rencontre'?'PROCHAINE RENCONTRE':'PRÉSENTATION PARTICIPANT'):modele==='partenaires'?tr('NOS PARTENAIRES'):modele==='pronostics'?tr('PRONOSTICS · PUBLIC'):modele==='inscriptions'?tr('TOURNOI · INSCRIPTIONS'):celebr==='bilan'?tr(officiel?'BILAN DU TOURNOI':'BILAN PROVISOIRE'):celebr==='champion'?tr('CHAMPION'):celebr==='podium'?tr(ctx?.finalistes?'FINALISTES':'PODIUM'):celebr==='merci'?tr('TOURNOI · RÉSULTATS'):tr(officiel?'TOURNOI · RÉSULTATS':'Classement provisoire');
 // Small category label, not a second title competing with the content.
 c.fillStyle=accent;c.fillRect(x,top-24,8,29);line(label,x+23,top,w-23,28,accent,800);
 const title= t.titre||ctx?.libelleSport||'';
 if(modele==='inscriptions'||modele==='pronostics'){
  const titleSize=H>1300?116:94,titleY=top+titleSize;const used=block(title.toLocaleUpperCase(ctx?.locale),x,titleY,w,titleSize,42,2,'#fff',900,true);let y=titleY+used-titleSize*.50;
  if(ctx?.libelleSport){line(ctx.libelleSport.toLocaleUpperCase(ctx.locale),x,y+28,w,26,accent,800);y+=43;}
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
  const titleSize=H>1500?64:49,titleY=top+titleSize+8,used=block(title,x,titleY,w,titleSize,30,2,'#fff',800);const y=titleY+used-titleSize*.60+22;
  const messageResultats=modele==='resultats'&&(celebr==='standard'||!celebr)?t.message:'';
  const h=Math.max(120,bodyEnd-y-(messageResultats?42:0));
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
   const gold=accentImprimable(c,'#F6CB68');
   const withPhoto=!!photo&&ctx?.illustration!==false&&h>=620;
   const size=Math.min(120,Math.max(45,h*.15)),numberSize=Math.min(270,h*.33);
   c.save();c.fillStyle=estClairAffiche(c)?'#f7f5ef':'#ffffff09';c.fillRect(x,y,w,h-12);
   const mid=x+w/2;
   const badgeY=y+h*(withPhoto?.28:.36);
   line('01',mid,badgeY,w-96,numberSize,gold,900,'center',true);
   const dividerY=badgeY+Math.min(42,h*.07);c.fillStyle=gold;c.fillRect(mid-84,dividerY,168,3);
   const nameY=dividerY+size+Math.min(30,h*.035);
   const n=block(classement[0].equipe.nom,mid,nameY,w-120,size,30,3,'#fff',900,false,'center');
   const artY=nameY+n-size+28,art=Math.max(0,y+h-artY-26);
   if(withPhoto&&art>100)imageZone(artY,art,ctx?.sport||'autre',photo);
   c.restore();
  }else if(celebr==='bilan'&&ctx?.bilan){
   const ch=h/2;chiffresBilan(ctx.bilan,tr).forEach(([v,l],i)=>{const xx=x+i%2*(w/2+12),yy=y+Math.floor(i/2)*ch;line(v,xx,yy+ch*.52,w/2-32,Math.min(142,ch*.56),accent,900,'left',true);line(l,xx,yy+ch*.81,w/2-32,34,'#fff',700);c.fillStyle=estClairAffiche(c)?'#dce5eb':'#ffffff35';c.fillRect(xx,yy+ch-8,w/2-24,2);});
  }else if(celebr==='merci'){
   line(tr('MERCI À TOUS !'),x,y+Math.min(112,h*.4),w,Math.min(104,h*.35),accent,900,'left',true);if(ctx?.effectif)line(String(ctx.effectif)+' '+tr('participants'),x,y+h*.68,w,44,'#fff');if(t.message)line(t.message,x,bodyEnd-10,w,27,'#d7e6f4');
  }else{
   const podium=celebr==='podium',count=podium?(ctx?.finalistes?2:3):Math.min(5,Math.max(3,Math.floor(h/64))),rows=classement.slice(0,count);
   // Make a shortened ranking explicit, even on a poster without a public QR.
   const extrait=!podium&&classement.length>rows.length;
   if(extrait)line(rows.length+' / '+classement.length+' '+tr('participants'),x+w,y+15,w,21,'#d7e6f4',600,'right');
   const space=Math.max(60,h-(extrait?37:0)),ch=Math.min(podium?250:235,space/Math.max(1,rows.length));
   const start=y+(extrait?37:0)+Math.max(0,(space-ch*rows.length)*.40);
   rows.forEach((r,i)=>{
    const yy=start+i*ch,medal=officiel&&i<3?accentImprimable(c,['#F6CB68','#C7D6E8','#E2A77B'][i]):accent;
    c.fillStyle=estClairAffiche(c)?(officiel&&i===0?'#f7f5ef':'#f2f6f9'):(officiel&&i===0?'#F6CB6814':'#ffffff08');c.fillRect(x,yy,w,ch-8);
    c.fillStyle=medal;c.fillRect(x,yy,5,ch-8);
    line(String(i+1).padStart(2,'0'),x+23,yy+ch*.65,122,Math.min(92,ch*.62),medal,900,'left',true);
    const name=r.equipe.nom,nameWidth=w-205,nameSize=Math.min(70,ch*.48);
    const fitted=fit(name,nameWidth,nameSize,17,800);
    if(fitted<42&&ch>=84)block(name,x+175,yy+ch*.39,nameWidth,Math.min(52,ch*.29),20,2,'#fff',800);
    else line(name,x+175,yy+ch*.65,nameWidth,nameSize,'#fff',800);
   });
   if(!rows.length)block(tr('Les résultats seront disponibles après les matchs.'),x,y+45,w,39,28,2,'#fff',700);
   if(messageResultats)line(messageResultats,x,bodyEnd-5,w,26,'#d7e6f4',600);
  }
 }
 // The QR and event information occupy one compact action strip.
 c.fillStyle=estClairAffiche(c)?'#f2f6f9':'#081526';c.fillRect(0,footer,1240,H-footer);c.fillStyle=accent;c.fillRect(x,footer,w,3);
 const qrSize=192,fw=qr?w-qrSize-42:w;
 line(tr(action()),x,footer+43,fw,32,accent,900);
 line(t.date,x,footer+84,fw,25,'#fff',700);line(t.lieu,x,footer+117,fw,25,'#fff',700);
 line([t.organisateur,modele==='inscriptions'&&ctx?.capacite?String(ctx.capacite)+' '+tr('places'):'',modele==='inscriptions'&&ctx?.terrains&&ctx.terrains>1?String(ctx.terrains)+' '+tr('terrains'):''].filter(Boolean).join(' · '),x,footer+151,fw,22,'#c2d5e5',600);
 if(qr){c.save();c.fillStyle='#fff';c.fillRect(x+w-qrSize-24,footer+10,qrSize+24,qrSize+24);c.imageSmoothingEnabled=false;c.drawImage(qr,x+w-qrSize-12,footer+22,qrSize,qrSize);c.restore();}
 if(ctx?.liens?.principal&&!qr)line(ctx.liens.principal,x,footer+185,w,20,'#d7e6f4',600);
 if(ctx?.liens?.photos)line(ctx.liens.photos,x,footer+218,fw,17,'#d7e6f4',600);
 if(sponsorBand){
  const sy=H-86,cell=Math.min(174,w/sponsors.length);
  line(tr('Avec le soutien de'),x,sy-12,w,19,'#9bb6cb',600);
  for(let i=0;i<sponsors.length;i++){const s=sponsors[i],ww=cell-10,xx=x+i*cell,r=Math.min((ww-14)/s.width,55/s.height);c.fillStyle='#fff';c.fillRect(xx,sy,ww,68);c.drawImage(s,xx+(ww-s.width*r)/2,sy+(68-s.height*r)/2,s.width*r,s.height*r);}
 }
}
