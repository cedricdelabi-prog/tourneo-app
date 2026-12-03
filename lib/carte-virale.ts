import {LOGO_OFFICIEL_TOURNEO, SITE_TOURNEO} from "@/lib/marque-tourneo";
export type CarteVirale={titre:string;nom:string;sousTitre:string;chiffres:{label:string;valeur:string}[];lien:string;android:string;format:"carre"|"story"};
function texte(ctx:CanvasRenderingContext2D,valeur:string,x:number,y:number,max:number,taille:number,min=26){
 let s=taille;while(s>min){ctx.font="800 "+s+"px system-ui, sans-serif";if(ctx.measureText(valeur).width<=max)break;s-=2;}
 ctx.font="800 "+s+"px system-ui, sans-serif";ctx.fillText(valeur,x,y,max);
}
export function construireCarteVirale(canvas:HTMLCanvasElement,d:CarteVirale,logo:HTMLImageElement,qr:HTMLCanvasElement){
 const w=1080,h=d.format==="story"?1920:1080;canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas indisponible");
 const fond=ctx.createLinearGradient(0,0,w,h);fond.addColorStop(0,"#070b17");fond.addColorStop(.55,"#182449");fond.addColorStop(1,"#112d42");ctx.fillStyle=fond;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle="#52658b";ctx.lineWidth=3;ctx.strokeRect(44,44,w-88,h-88);
 const y=d.format==="story"?180:84;ctx.drawImage(logo,80,y,150,150);
 ctx.fillStyle="#82e9ff";texte(ctx,"TOURNEO",265,y+69,720,54);ctx.fillStyle="#c6d6ee";texte(ctx,d.titre,265,y+120,710,35);
 const centre=d.format==="story"?h*.34:365;
 ctx.fillStyle="#fff";texte(ctx,d.nom,80,centre,920,92);
 ctx.fillStyle="#c6d6ee";texte(ctx,d.sousTitre,80,centre+78,920,38);
 const n=Math.max(1,Math.min(3,d.chiffres.length));const bloc=(920-20*(n-1))/n;
 d.chiffres.slice(0,3).forEach((stat,i)=>{const x=80+i*(bloc+20),sy=centre+130;ctx.fillStyle="#253756";ctx.fillRect(x,sy,bloc,156);ctx.fillStyle="#82e9ff";texte(ctx,stat.valeur,x+18,sy+72,bloc-36,60);ctx.fillStyle="#fff";texte(ctx,stat.label,x+18,sy+120,bloc-36,30);});
 const qy=h-318;ctx.fillStyle="#fff";ctx.fillRect(80,qy,210,210);ctx.imageSmoothingEnabled=false;ctx.drawImage(qr,80,qy,210,210);ctx.imageSmoothingEnabled=true;
 ctx.fillStyle="#fff";texte(ctx,SITE_TOURNEO,325,qy+68,660,43);ctx.fillStyle="#c6d6ee";texte(ctx,d.android,325,qy+123,660,32);ctx.fillStyle="#82e9ff";texte(ctx,"Tourneo",325,qy+177,660,34);
}
export async function chargerLogoCarte(){const img=new Image();img.src=LOGO_OFFICIEL_TOURNEO;await img.decode();return img;}
