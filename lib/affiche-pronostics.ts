import {blocArena,accentArena,normaliserStyleAffiche,peindreMarqueTourneo ,accentImprimable,encreAffiche,estClairAffiche,appliquerThemeAffiche,themeSelonFormat} from '@/lib/affiche-arena';
import {peindreVisuelAffiche} from '@/lib/visuel-affiche';
import type {TexteAffiche,ContexteAffiche} from '@/lib/affiche';
import {illustrationSport} from '@/lib/illustration-sport';
// Fixed print regions keep long event names, six sponsors and the QR apart.
export function peindreAffichePronostics(c:CanvasRenderingContext2D,H:number,t:TexteAffiche,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,contexte?:ContexteAffiche,photo?:HTMLImageElement|null){
 const accent=accentImprimable(c,accentArena('pronostics',normaliserStyleAffiche(contexte?.style),contexte?.accentClub));
 const text=(s:string,x:number,y:number,size:number,width:number,max=2,color='#fff')=>{c.font=`bold ${size}px Arial`;c.fillStyle=encreAffiche(c,color);const lines:string[]=[];let line='';for(const word of s.trim().split(/\s+/)){if(line&&c.measureText(line+' '+word).width>width){lines.push(line);line=word;}else line=line?line+' '+word:word;}if(line)lines.push(line);for(let i=0;i<Math.min(max,lines.length);i++){let l=lines[i];if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>width)l=l.slice(0,-2)+'…';c.fillText(l,x,y+i*(size+12));}};
 
 peindreMarqueTourneo(c,marque,75,48,760,120,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo){c.fillStyle='#fff';c.fillRect(1000,58,165,115);const r=Math.min(145/logo.width,95/logo.height);c.drawImage(logo,1082-logo.width*r/2,115-logo.height*r/2,logo.width*r,logo.height*r);}
 blocArena(c,75,190,1090,54,'#ffffff0d',accent,4);text(tr('PRONOSTICS · PUBLIC'),98,226,25,1030,1,accent);
 text(t.titre,75,315,t.titre.length>75?52:74,1090,2);text(contexte?.libelleSport||'',75,490,30,730,1,accent);
 if(contexte?.illustration!==false){c.save();c.beginPath();c.rect(850,460,300,95);c.clip();if(photo)peindreVisuelAffiche(c,photo,850,460,300,95);else illustrationSport(c,contexte?.sport||'autre',850,460,300,95);c.restore();}
 text(t.message||tr('À vous de pronostiquer !'),75,535,28,750,2,'#deedf5');
 const infoTop=H-320-(sponsors.length?110:0),top=615,taille=Math.min(390,infoTop-top-95);
 blocArena(c,55,top-20,1130,taille+76,'#201E45',accent,6);
 if(qr){c.fillStyle='#fff';c.fillRect(80,top,taille,taille);c.imageSmoothingEnabled=false;c.drawImage(qr,92,top+12,taille-24,taille-24);c.imageSmoothingEnabled=true;}
 if(qr)text(tr('Scannez pour participer'),80,top+taille+34,20,380,1,'#E1D8FF');
 const actionX=qr?80+taille+42:85,actionW=1150-actionX;
 text(tr('FAITES VOTRE CHOIX'),actionX,top+60,46,actionW,2);
 text(tr(contexte?.sansCompte?'Sans compte · votre nom suffit':'Participez gratuitement'),actionX,top+190,29,actionW,2,accent);
 text(contexte?.cloturePronostics||tr('Pronostiquez avant le lancement du tournoi'),actionX,top+taille-25,22,actionW,2,'#cce4f1');
 if(!qr&&contexte?.liens?.principal)text(contexte.liens.principal,actionX,top+taille+34,20,actionW,1,'#E1D8FF');
 blocArena(c,55,infoTop,1130,190,'#10263E',accent,6);
 const rows=[t.date,t.lieu,t.organisateur].filter(Boolean);if(t.date)text(t.date,85,infoTop+40,24,1065,1,'#e3edf7');if(t.lieu)text(t.lieu,85,infoTop+92,23,1065,2,'#e3edf7');if(t.organisateur)text(t.organisateur,85,infoTop+170,21,1065,1,'#a8d0e2');
 if(!rows.length)text(tr('Horaires et lieu : renseignez-vous auprès de l’organisateur.'),85,infoTop+70,27,1065,2,'#c3dce9');
 if(sponsors.length){text(tr('Avec le soutien de'),75,H-152,18,1090,1,'#a9d0df');const cellule=1090/sponsors.length;for(let i=0;i<sponsors.length;i++){const s=sponsors[i],mw=Math.min(155,cellule-18),mh=65,r=Math.min(mw/s.width,mh/s.height),x=75+i*cellule+cellule/2;c.fillStyle='#fff';c.fillRect(x-mw/2-6,H-139,mw+12,77);c.drawImage(s,x-s.width*r/2,H-133+(65-s.height*r)/2,s.width*r,s.height*r);}}
 c.fillStyle=estClairAffiche(c)?'#f2f6f9':'#10263E';c.fillRect(55,H-55,1130,48);
 text('Tourneo · www.tourneo.org',75,H-24,24,570,1,'#ffffff');
 text('Web · Android',850,H-24,22,300,1,'#deedf5');
}
