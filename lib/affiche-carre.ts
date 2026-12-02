import type {Classement} from '@/types';
import type {ContexteAffiche,ModeleAffiche,TexteAffiche} from '@/lib/affiche';
import {chiffresBilan} from '@/lib/bilan-affiche';
import {accentArena,blocArena,normaliserStyleAffiche,peindreMarqueTourneo ,accentImprimable,encreAffiche,estClairAffiche,appliquerThemeAffiche,themeSelonFormat} from '@/lib/affiche-arena';
import {illustrationSport} from '@/lib/illustration-sport';
import {peindreVisuelAffiche} from '@/lib/visuel-affiche';
/** A separate composition for 1080 x 1080, rather than cropping a vertical poster. */
export function peindreCarre(c:CanvasRenderingContext2D,t:TexteAffiche,modele:ModeleAffiche,classement:Classement[],officiel:boolean,marque:HTMLImageElement,logo:HTMLImageElement|null,qr:HTMLImageElement|null,sponsors:HTMLImageElement[],tr:(s:string)=>string,ctx?:ContexteAffiche,photo?:HTMLImageElement|null){
 const accent=accentImprimable(c,accentArena(modele,normaliserStyleAffiche(ctx?.style),ctx?.accentClub)),a=ctx?.animation,celebration=(officiel||ctx?.celebration==='bilan')&&modele==='resultats'?ctx?.celebration:'standard';
 function texte(s:string,x:number,y:number,w:number,size:number,color='#fff',max=1){
  c.font='bold '+size+'px Arial';c.fillStyle=encreAffiche(c,color);let line='';const lines:string[]=[];
  for(const word of s.trim().split(/\s+/)){if(line&&c.measureText(line+' '+word).width>w){lines.push(line);line=word;}else line=line?line+' '+word:word;}if(line)lines.push(line);
  lines.slice(0,max).forEach((l,i)=>{if(i===max-1&&lines.length>max)l+='…';while(l.length>1&&c.measureText(l).width>w)l=l.slice(0,-2)+'…';c.fillText(l,x,y+i*(size+9));});
 }
 peindreMarqueTourneo(c,marque,55,42,780,116,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo){const r=Math.min(155/logo.width,94/logo.height);c.fillStyle='#fff';c.fillRect(1000,45,180,112);c.drawImage(logo,1090-logo.width*r/2,101-logo.height*r/2,logo.width*r,logo.height*r);}
 const label=modele==='animation'?tr(a?.type==='diplome'?'DIPLÔME DE PARTICIPATION':a?.type==='score'?'SCORE VALIDÉ':a?.type==='rencontre'?'PROCHAINE RENCONTRE':'PRÉSENTATION PARTICIPANT'):modele==='partenaires'?tr('NOS PARTENAIRES'):modele==='pronostics'?tr('PRONOSTICS · PUBLIC'):modele==='inscriptions'?(ctx?.campagne||tr('TOURNOI · INSCRIPTIONS')):celebration==='bilan'?tr(officiel?'BILAN DU TOURNOI':'BILAN PROVISOIRE'):celebration==='champion'?tr('CHAMPION'):celebration==='podium'?tr(ctx?.finalistes?'FINALISTES':'PODIUM'):celebration==='merci'?tr('MERCI À TOUS !'):tr(officiel?'TOURNOI · RÉSULTATS':'Classement provisoire');
 blocArena(c,55,178,1130,48,'#ffffff14',accent,4);texte(label,75,211,1080,25,accent);
 texte(t.titre,55,281,1130,t.titre.length>75?43:48,'#fff',2);
 const top=395,bas=790;
 if(modele==='animation'&&a){
  if(a.type==='diplome'){blocArena(c,55,top,1130,270,'#ffffff14',accent,8);texte(tr('Décerné à'),80,top+55,1070,28,accent);texte(a.noms[0],80,top+135,1070,48,'#fff',2);texte(tr('Pour sa participation au tournoi'),80,top+225,1070,27,accent);}
  else if(a.type==='equipe'){blocArena(c,55,top,1130,180,'#ffffff14',accent,8);texte(a.noms[0],80,top+69,1070,a.noms[0].length>55?40:54,'#fff',2);if(ctx?.illustration!==false){if(photo)peindreVisuelAffiche(c,photo,80,top+190,1080,175);else illustrationSport(c,ctx?.sport||'autre',200,top+185,840,180);}}
  else{for(let i=0;i<2;i++){const y=top+i*160;blocArena(c,55,y,1130,112,'#ffffff14',accent,7);texte(a.noms[i]||'',80,y+46,a.score?855:1060,36,'#fff',2);if(a.score){blocArena(c,985,y+12,175,88,accent,accent,0);texte(a.score[i],1005,y+70,135,48,'#08152B');}}texte(a.score?tr('SCORE VALIDÉ'):'VS',490,top+144,350,28,accent);if(ctx?.animationDetail)texte(ctx.animationDetail,55,bas-30,1130,24,accent);}
 }else if(modele==='partenaires'){
  const cols=Math.max(1,Math.min(3,sponsors.length)),rows=Math.max(1,Math.ceil(sponsors.length/cols)),w=1130/cols,h=Math.min(175,Math.floor(310/rows));
  sponsors.forEach((s,i)=>{const x=55+(i%cols)*w+5,y=top+Math.floor(i/cols)*h,r=Math.min((w-34)/s.width,(h-22)/s.height);blocArena(c,x,y,w-12,h-8,'#fff',accent,3);c.drawImage(s,x+(w-12-s.width*r)/2,y+(h-8-s.height*r)/2,s.width*r,s.height*r);});
  texte(tr('Merci à nos partenaires'),55,bas-18,1130,33,accent);
 }else if(modele==='resultats'){
  if(celebration==='bilan'&&ctx?.bilan){chiffresBilan(ctx.bilan,tr).forEach(([v,l],i)=>{const x=55+(i%2)*575,y=top+Math.floor(i/2)*170;blocArena(c,x,y,555,155,'#ffffff14',accent,6);texte(v,x+22,y+65,510,54,accent);texte(l,x+22,y+115,510,26,'#fff',1);});}
  else if(celebration==='champion'&&classement[0]){blocArena(c,55,top,1130,250,'#F6CB681A','#F6CB68',8);texte(tr('CHAMPION'),80,top+55,1060,36,'#F6CB68');texte(classement[0].equipe.nom,80,top+132,1060,54,'#fff',2);}
  else if(celebration==='merci'){blocArena(c,55,top,1130,250,'#ffffff14',accent,8);texte(tr('MERCI À TOUS !'),80,top+85,1060,56,accent);if(ctx?.effectif)texte(String(ctx.effectif)+' '+tr('participants'),80,top+156,1060,42);}
  else{const lignes=classement.slice(0,celebration==='podium'?(ctx?.finalistes?2:3):4);lignes.forEach((l,i)=>{const y=top+i*83;blocArena(c,55,y,1130,72,'#ffffff14',accent,5);texte(String(i+1).padStart(2,'0'),78,y+48,90,35,officiel&&i<3?['#F6CB68','#C7D6E8','#E2A77B'][i]:accent);texte(l.equipe.nom,180,y+48,965,35);});if(!lignes.length)texte(tr('Les résultats seront disponibles après les matchs.'),55,top+55,1130,32,'#fff',2);}
 }else{
  const principal=modele==='pronostics'?tr('FAITES VOTRE CHOIX'):ctx?.campagne||t.message||tr('À vous de jouer !');
  blocArena(c,55,top,1130,112,accent,accent,0);texte(principal,78,top+44,1070,38,'#08152B',2);
  if(modele==='pronostics'){texte(t.message,55,top+172,1130,36,'#fff',2);texte(tr(ctx?.sansCompte?'Sans compte · votre nom suffit':'Participez gratuitement'),55,top+285,1130,30,accent);if(ctx?.cloturePronostics)texte(ctx.cloturePronostics,55,bas-20,1130,23);}
  else if(ctx?.illustration!==false){if(photo)peindreVisuelAffiche(c,photo,55,top+128,1130,235);else illustrationSport(c,ctx?.sport||'autre',170,top+128,900,235);}
 }
 blocArena(c,55,805,1130,276,'#10263E',accent,6);
 const w=qr?820:1060;texte(ctx?.libelleSport||'',75,839,w,23,accent);if(t.date)texte(t.date,75,876,w,25);if(t.lieu)texte(t.lieu,75,913,w,26,'#d3e9f6',2);if(t.organisateur)texte(t.organisateur,75,986,w,23,'#9bc4db');
 const action=modele==='inscriptions'?(qr||ctx?.liens?.principal?'Inscrivez-vous en ligne':'Inscriptions sur place'):modele==='pronostics'?(qr?'Scannez pour participer':'À vous de pronostiquer !'):modele==='partenaires'?'Merci à nos partenaires':qr||ctx?.liens?.principal?'Suivre le tournoi':'Créez. Jouez. Gagnez.';
 texte(tr(action),75,1042,w,28,accent);
 if(qr){c.fillStyle='#fff';c.fillRect(925,821,240,240);c.imageSmoothingEnabled=false;c.drawImage(qr,936,832,218,218);c.imageSmoothingEnabled=true;}
 if(sponsors.length&&modele!=='partenaires'){const cell=1130/sponsors.length;for(let i=0;i<sponsors.length;i++){const s=sponsors[i],w=cell-15,x=55+i*cell+7,r=Math.min((w-12)/s.width,65/s.height);c.fillStyle='#fff';c.fillRect(x,1095,w,75);c.drawImage(s,x+(w-s.width*r)/2,1095+(75-s.height*r)/2,s.width*r,s.height*r);}}
 if(ctx?.liens?.principal&&!qr){texte(ctx.liens.principal,55,1200,1130,16,'#c2dfed');if(ctx.liens.photos)texte(ctx.liens.photos,55,1222,1130,14,'#c2dfed');}
 else texte(tr('Créez. Jouez. Gagnez.'),55,1210,1130,20,'#a5c8db');
}
