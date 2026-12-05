import {chiffresBilan,type BilanAffiche} from '@/lib/bilan-affiche';
import type {CelebrationAffiche} from '@/lib/celebration-affiche';
import {peindreDiplome} from '@/lib/affiche-diplome';
import {peindreSocialEditorial} from '@/lib/affiche-social-editorial';
import {peindreCarre} from '@/lib/affiche-carre';
import type {SupportAnimationAffiche} from '@/lib/affiche-animation';
import {fondArena,accentArena,blocArena,normaliserStyleAffiche,LOGO_AFFICHE_TOURNEO,peindreMarqueTourneo,appliquerThemeAffiche,themeSelonFormat,accentImprimable,encreAffiche,type ThemeAffiche,type StyleAffiche} from '@/lib/affiche-arena';
import {normaliserIdentiteAffiche} from '@/lib/modeles-affiche';
import {lireVisuelAffiche,peindreVisuelAffiche} from '@/lib/visuel-affiche';
import {peindreFlyersA6}from'@/lib/flyers-a6';
import {peindreAffichePronostics}from'@/lib/affiche-pronostics';
import {peindreAnnonceImprimable} from '@/lib/affiche-annonce-imprimable';
import type {Classement}from'@/types';
import {illustrationSport}from'@/lib/illustration-sport';
export type ModeleAffiche='inscriptions'|'resultats'|'pronostics'|'animation'|'partenaires';
export type FormatAffiche='A4'|'A3'|'social'|'story'|'carre'|'flyersA6';
export const FORMATS_AFFICHE={A4:[2480,3508],A3:[3508,4961],social:[1080,1350],story:[1080,1920],carre:[1080,1080],flyersA6:[2480,3508]}as const;
export type TexteAffiche={titre:string;date:string;lieu:string;message:string;logo:string;organisateur?:string};
export type ContexteAffiche={annulation?:{nom:string;motif:string};sport:string;libelleSport:string;illustration:boolean;imageSport?:string;capacite?:number;terrains?:number;locale?:string;sponsors?:string[];liens?:{principal:string;photos?:string};cloturePronostics?:string;sansCompte?:boolean;style?:StyleAffiche;theme?:ThemeAffiche;campagne?:string;celebration?:CelebrationAffiche;finalistes?:boolean;effectif?:number;animation?:SupportAnimationAffiche;animationDetail?:string;imageParticipant?:string;accentClub?:string;bilan?:BilanAffiche};
const borne=(v:unknown,max=180)=>typeof v==='string'?v.slice(0,max):'';
export function texteDepuisTournoi(nom:string,donnees:Record<string,unknown>,structure=''):TexteAffiche{const o=(donnees.optionsV2||{})as Record<string,unknown>;return{titre:borne(nom,150),date:borne(o.depart||donnees.date,100),lieu:borne(o.lieu||donnees.lieu||donnees.adresse),organisateur:borne(o.organisateur||donnees.organisateur||structure,150),message:normaliserIdentiteAffiche(o.identiteAffiche).message,logo:normaliserIdentiteAffiche(o.identiteAffiche).logo};}
export function appliquerPersonnalisation(base:TexteAffiche,ancien:unknown):TexteAffiche{if(!ancien||typeof ancien!=='object')return base;const a=ancien as Record<string,unknown>,modifs=(a.version===2?a.modifications:a)as Record<string,unknown>;if(!modifs||typeof modifs!=='object')return base;const copie={...base};for(const k of Object.keys(base)as(keyof TexteAffiche)[]){const v=modifs[k];if(typeof v==='string'&&v.length<=(k==='logo'?3000000:300)&&(a.version===2||v.trim())){if(k==='logo'&&v&&!/^data:image\/(png|jpeg|webp);base64,/.test(v))continue;copie[k]=v;}}return copie;}
export function dateAffiche(date:string,locale='fr-FR'){if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(date))return date;const d=new Date(date);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(d):date;}
const images=new Map<string,Promise<HTMLImageElement>>();
function image(src:string):Promise<HTMLImageElement>{if(images.has(src))return images.get(src)!;const p=new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>{images.delete(src);reject(new Error('Image illisible'));};i.src=src;});if(images.size>20)images.clear();images.set(src,p);return p;}
export async function logoAffiche(f:File){if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8*1024*1024)throw new Error('Choisissez un logo JPG, PNG ou WebP de moins de 8 Mo.');const url=URL.createObjectURL(f);try{const i=await image(url),c=document.createElement('canvas'),ratio=Math.min(1,700/Math.max(i.width,i.height));c.width=Math.max(1,Math.round(i.width*ratio));c.height=Math.max(1,Math.round(i.height*ratio));c.getContext('2d')!.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/png');}finally{images.delete(url);URL.revokeObjectURL(url);}}
export async function dessinerAffiche(canvas:HTMLCanvasElement,texte:TexteAffiche,modele:ModeleAffiche,format:FormatAffiche,classement:Classement[],officiel:boolean,qr:string,tr:(s:string)=>string,contexte?:ContexteAffiche){
 const[w,h]=FORMATS_AFFICHE[format];canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Aperçu indisponible.');const c:CanvasRenderingContext2D=ctx;appliquerThemeAffiche(c,themeSelonFormat(format,contexte?.theme));const k=w/1240,hauteur=h/k,H=format==='story'?1800:hauteur;c.scale(k,k);
 const imageChoisie=modele==='animation'&&contexte?.animation?.type==='equipe'?contexte.imageParticipant:contexte?.imageSport;
 const [marque,logo,qri,sponsors,photo]=await Promise.all([image(LOGO_AFFICHE_TOURNEO),texte.logo?image(texte.logo):null,qr?image(qr):null,Promise.all((contexte?.sponsors||[]).slice(0,6).map(image)),contexte?.illustration!==false&&lireVisuelAffiche(imageChoisie)?image(imageChoisie!):null]);
 if(format==='flyersA6'){peindreFlyersA6(canvas,{...texte,date:dateAffiche(texte.date,contexte?.locale)},marque,logo,qri,sponsors,tr,contexte,photo);return;}
 const style=normaliserStyleAffiche(contexte?.style),accent=accentImprimable(c,accentArena(modele,style,contexte?.accentClub));fondArena(c,1240,hauteur,modele,style,contexte?.accentClub);
 // Keep the story content outside the top and bottom interface overlays.
 if(format==='story')c.translate(0,(hauteur-H)/2);
 if(modele==='animation'&&contexte?.animation?.type==='diplome'){peindreDiplome(c,H,{...texte,date:dateAffiche(texte.date,contexte.locale)},marque,logo,qri,sponsors,tr,contexte);return;}
 if(['resultats'].includes(modele)||['social','story','carre'].includes(format)){peindreSocialEditorial(c,H,{...texte,date:dateAffiche(texte.date,contexte?.locale)},modele,classement,officiel,marque,logo,qri,sponsors,tr,contexte,photo);return;}
 if(format==='carre'){peindreCarre(c,{...texte,date:dateAffiche(texte.date,contexte?.locale)},modele,classement,officiel,marque,logo,qri,sponsors,tr,contexte,photo);return;}
 if(modele==='inscriptions'&&!contexte?.campagne){peindreAnnonceImprimable(c,H,{...texte,date:dateAffiche(texte.date,contexte?.locale)},marque,logo,qri,sponsors,tr,contexte,photo);return;}
 if(modele==='pronostics'){peindreAffichePronostics(c,H,{...texte,date:dateAffiche(texte.date,contexte?.locale)},marque,logo,qri,sponsors,tr,contexte,photo);return;}
 peindreMarqueTourneo(c,marque,75,48,760,120,tr('Créez. Jouez. Gagnez.'),tr);
 if(logo){const r=Math.min(130/logo.width,100/logo.height);c.fillStyle='#fff';c.fillRect(1000,52,165,110);c.drawImage(logo,1082-logo.width*r/2,107-logo.height*r/2,logo.width*r,logo.height*r);}
 function lignes(s:string,x:number,y:number,size:number,largeur:number,max=2,couleur='#fff',gras=true){c.font=`${gras?'bold':'normal'} ${size}px Arial`;c.fillStyle=encreAffiche(c,couleur);let mot='',tab:string[]=[];for(const m of s.trim().split(/\s+/)){if(c.measureText(mot?mot+' '+m:m).width>largeur&&mot){tab.push(mot);mot=m;}else mot=mot?mot+' '+m:m;}if(mot)tab.push(mot);tab.slice(0,max).forEach((l,i)=>{if(i===max-1&&tab.length>max)l+='…';while(l.length>1&&c.measureText(l).width>largeur)l=l.slice(0,-2)+'…';c.fillText(l,x,y+i*(size+12));});return y+Math.min(max,tab.length)*(size+12);}
 const celebration=modele==='resultats'&&(officiel||contexte?.celebration==='bilan')?contexte?.celebration||'standard':'standard';
 const titreAnimation=modele==='partenaires'?tr('NOS PARTENAIRES'):modele==='animation'?tr(contexte?.animation?.type==='score'?'SCORE VALIDÉ':contexte?.animation?.type==='rencontre'?'PROCHAINE RENCONTRE':'PRÉSENTATION PARTICIPANT'):'';
 const titreCelebration=celebration==='bilan'?tr(officiel?'BILAN DU TOURNOI':'BILAN PROVISOIRE'):celebration==='champion'?tr('CHAMPION'):celebration==='podium'?tr(contexte?.finalistes?'FINALISTES':'PODIUM'):celebration==='merci'?tr('MERCI À TOUS !'):'';
 blocArena(c,75,190,1090,54,'#ffffff0d',accent,4);lignes(titreAnimation||titreCelebration||(modele==='inscriptions'&&contexte?.campagne?contexte.campagne.toLocaleUpperCase(contexte.locale):tr(modele==='inscriptions'?'TOURNOI · INSCRIPTIONS':'TOURNOI · RÉSULTATS')),98,226,contexte?.campagne?32:25,1030,1,accent);
 // The event name is the headline, the sport is supporting information.
 let y=lignes(texte.titre||contexte?.libelleSport||'',75,326,texte.titre.length>75?54:72,1090,2);
 if(contexte?.libelleSport&&texte.titre.toLocaleLowerCase()!==contexte.libelleSport.toLocaleLowerCase())y=lignes(contexte.libelleSport.toLocaleUpperCase(),75,y+5,28,1090,1,accent);
 const reserveSponsors=sponsors.length&&modele!=='partenaires'?150:0,bas=H-455-reserveSponsors;
 if(modele==='partenaires'){
  const top=y+15,rows=Math.ceil(sponsors.length/3),cols=Math.min(3,sponsors.length),cell=1090/Math.max(1,cols),h=Math.min(180,Math.floor((bas-top-55)/Math.max(1,rows))-12);
  for(let i=0;i<sponsors.length;i++){const s=sponsors[i],x=75+(i%cols)*cell+8,ty=top+Math.floor(i/cols)*(h+12),w=cell-16,r=Math.min((w-26)/s.width,(h-20)/s.height);if(h>30){blocArena(c,x,ty,w,h,'#ffffff','#39D5D6',3);c.drawImage(s,x+(w-s.width*r)/2,ty+(h-s.height*r)/2,s.width*r,s.height*r);}}
  lignes(tr('Merci à nos partenaires'),75,bas-12,32,1090,1,accent);
 }else if(modele==='animation'){
  const a=contexte?.animation,top=y+8,dispo=bas-top-42;
  if(a){
   if(a.type==='rencontre'||a.type==='score'){const haut=Math.min(125,Math.max(68,Math.floor((dispo-62)/2)));for(let i=0;i<2;i++){const pos=top+i*(haut+45);blocArena(c,75,pos,1090,haut,'#ffffff14',accent,7);lignes(a.noms[i]||'',100,pos+Math.min(55,haut-15),a.noms[i]?.length>48?34:46,a.score?810:1030,haut>=110?2:1);if(a.score){blocArena(c,955,pos+8,190,haut-16,accent,accent,0);lignes(a.score[i],980,pos+Math.min(52,haut-18),36,140,1,'#08152B');}if(i===0)lignes(a.score?tr('SCORE VALIDÉ'):'VS',a.score?430:585,pos+haut+32,28,a.score?440:130,1,accent);}if(contexte?.animationDetail)lignes(contexte.animationDetail,75,bas-12,25,1090,1,accent);}
   else{const panneau=photo?Math.min(150,Math.max(100,dispo*.45)):Math.max(110,Math.min(dispo,230));blocArena(c,75,top,1090,panneau,'#ffffff14',accent,8);lignes(a.noms[0],100,top+Math.min(65,panneau-25),a.noms[0].length>55?36:50,1030,panneau>=130?2:1);if(dispo>panneau+65&&contexte?.illustration!==false){const h=Math.min(320,dispo-panneau-15);if(h>50){if(photo)peindreVisuelAffiche(c,photo,95,top+panneau+15,1050,h);else illustrationSport(c,contexte.sport,240,top+panneau+15,760,h);}}}
  }
 }else if(modele!=='resultats'){
  if(contexte?.campagne){const espace=bas-y-88;if(espace>=100){const taille=Math.min(90,Math.max(42,Math.floor(espace*.37)));blocArena(c,75,y+5,1090,taille+46,accent,accent,0);lignes(contexte.campagne,100,y+taille+15,taille,1040,1,'#08152B');y+=taille+60;}}
  if(contexte?.illustration!==false){const espace=bas-y-92,haut=Math.min(440,espace);if(haut>=80){const top=y+Math.max(0,(espace-haut)/2);blocArena(c,75,top,1090,haut,'#ffffff08',accent,3);if(photo)peindreVisuelAffiche(c,photo,95,top+8,1050,haut-16);else illustrationSport(c,contexte?.sport||'autre',120,top+4,1000,haut-8);}}
  lignes(texte.message||tr('À vous de jouer !'),75,bas-35,34,1090,2,accent);
 }else if(celebration!=='standard'){
  const haut=y+5,disponible=bas-haut-32;
  if(celebration==='bilan'&&contexte?.bilan){
   const chiffres=chiffresBilan(contexte.bilan,tr),pas=Math.max(80,Math.min(155,Math.floor(disponible/2))),largeur=535;
   chiffres.forEach(([valeur,libelle],i)=>{const x=75+(i%2)*555,cy=haut+Math.floor(i/2)*pas;blocArena(c,x,cy,largeur,pas-8,'#ffffff14',accent,5);lignes(valeur,x+20,cy+Math.min(54,pas*.48),pas<100?32:48,largeur-40,1,accent);lignes(libelle,x+20,cy+Math.min(pas-19,104),pas<100?19:25,largeur-40,1);});
  }else if(celebration==='champion'&&classement[0]){
   const nom=classement[0].equipe.nom;blocArena(c,75,haut,1090,Math.max(120,disponible),'#F6CB681A','#F6CB68',8);
   lignes(tr('CHAMPION'),105,haut+50,30,1030,1,'#F6CB68');
   lignes(nom,105,haut+116,nom.length>55?42:60,1030,2,'#fff');
   if(disponible>290)illustrationSport(c,'autre',810,haut+disponible-150,300,135);
  }else if(celebration==='podium'){
   const lignesPodium=classement.slice(0,contexte?.finalistes?2:3),pas=Math.min(108,Math.max(63,Math.floor(disponible/Math.max(1,lignesPodium.length))));
   lignesPodium.forEach((l,i)=>{const a=['#F6CB68','#C7D6E8','#E2A77B'][i];blocArena(c,75,haut+i*pas,1090,pas-8,a+'20',a,8);lignes(String(i+1).padStart(2,'0'),105,haut+i*pas+Math.min(49,pas-20),36,100,1,a);lignes(l.equipe.nom,210,haut+i*pas+Math.min(49,pas-20),34,920,1);});
  }else if(celebration==='merci'){
   blocArena(c,75,haut,1090,Math.max(120,disponible),'#ffffff0D',accent,8);
   lignes(tr('MERCI À TOUS !'),105,haut+68,54,1030,1,accent);
   if(contexte?.effectif)lignes(String(contexte.effectif)+' '+tr('participants'),105,haut+136,43,1030,1);
   if(disponible>245)lignes(texte.message||tr('Merci à tous les participants !'),105,haut+206,28,1030,2,'#d3e9f6');
  }
 }else{
  if(contexte?.illustration!==false){c.save();c.globalAlpha=.1;if(photo)peindreVisuelAffiche(c,photo,460,y+100,700,380);else illustrationSport(c,contexte?.sport||'autre',460,y+100,700,380);c.restore();}
  y+=14;if(!officiel)y=lignes(tr('Classement provisoire'),75,y,27,1090,1,'#ffd270');
  const n=Math.min(5,Math.max(0,Math.floor((bas-y-40)/80)));classement.slice(0,n).forEach((l,i)=>{const medaille=officiel&&i===0?'#F6CB68':officiel&&i===1?'#C7D6E8':officiel&&i===2?'#E2A77B':'#77DCEB';blocArena(c,75,y,1090,68,i===0&&officiel?'#F6CB6822':'#ffffff09',medaille,5);c.fillStyle=encreAffiche(c,medaille);c.font='900 38px Arial';c.fillText(String(i+1).padStart(2,'0'),99,y+47);lignes(l.equipe.nom,188,y+46,32,940,1);y+=80;});if(!classement.length)lignes(tr('Les résultats seront disponibles après les matchs.'),75,y+25,30,1090,2);if(texte.message)lignes(texte.message,75,bas-25,25,1090,1,'#c4daeb');
 }
 if(sponsors.length&&modele!=='partenaires'){lignes(tr('Avec le soutien de'),75,H-162,20,1090,1,'#b2d3e5');const cellule=1090/sponsors.length;for(let i=0;i<sponsors.length;i++){const s=sponsors[i],mw=Math.min(150,cellule-18),mh=85,r=Math.min(mw/s.width,mh/s.height),cx=75+cellule*i+cellule/2;c.fillStyle='#ffffff';c.fillRect(cx-mw/2-6,H-145,mw+12,97);c.drawImage(s,cx-s.width*r/2,H-139+(85-s.height*r)/2,s.width*r,s.height*r);}}
 blocArena(c,55,bas+28,1130,370,'#10263E',accent,8);
 let infoY=bas+86;const infoLargeur=qri?790:1040;
 if(texte.date)infoY=lignes(dateAffiche(texte.date,contexte?.locale),90,infoY,30,infoLargeur,2);
 if(texte.lieu)infoY=lignes(texte.lieu,90,infoY+8,29,infoLargeur,2,'#d3e9f6');
 if(texte.organisateur)infoY=lignes(texte.organisateur,90,infoY+8,24,infoLargeur,1,'#9bc4db');
 const extras=[];if(modele==='inscriptions'&&contexte?.capacite)extras.push(String(contexte.capacite)+' '+tr('places'));if(modele==='inscriptions'&&contexte?.terrains&&contexte.terrains>1)extras.push(String(contexte.terrains)+' '+tr('terrains'));if(extras.length)lignes(extras.join(' · '),90,Math.min(infoY+8,H-165-reserveSponsors),23,infoLargeur,1,'#a6cfdf');
 blocArena(c,80,bas+320,qri?810:1080,59,accent,accent,0);lignes(tr(modele==='partenaires'?'Merci à nos partenaires':modele==='animation'?((qri||contexte?.liens?.principal)?'Suivre le tournoi':'Créez. Jouez. Gagnez.'):modele==='inscriptions'?((qri||contexte?.liens?.principal)?'Inscrivez-vous en ligne':'Inscriptions sur place'):'Merci à tous les participants !'),100,bas+360,29,infoLargeur-30,1,'#08152B');
 if(qri){c.fillStyle='#fff';c.fillRect(915,bas+62,250,250);c.imageSmoothingEnabled=false;c.drawImage(qri,927,bas+74,226,226);c.imageSmoothingEnabled=true;lignes(tr('Scannez ce code'),915,bas+349,20,250,1,'#e4f3ff');}
 // A scannable QR already carries the destination: do not duplicate a technical URL.
 // In text-link mode, retain the actual URL because visitors need it to join.
 if(contexte?.liens&&!qri){lignes(tr(modele==='inscriptions'?'Inscriptions':'Résultats')+' : '+contexte.liens.principal,75,H-(contexte.liens.photos?38:25),14,1090,1,'#c2dfed',false);if(contexte.liens.photos)lignes(tr('Photos')+' : '+contexte.liens.photos,75,H-15,14,1090,1,'#c2dfed',false);}
 else{lignes(tr('Créez. Jouez. Gagnez.'),75,H-25,20,1090,1,'#a5c8db',false);if(contexte?.liens?.photos)lignes(tr('Photos')+' : '+contexte.liens.photos,75,H-47,14,1090,1,'#c2dfed',false);}
}
