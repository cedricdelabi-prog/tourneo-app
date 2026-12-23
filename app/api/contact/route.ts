import { NextResponse } from "next/server";
import { createHash } from 'node:crypto';
import {MAX_CONTACT_BYTES, validerContact, texteContact} from '@/lib/contact-tourneo';

export const runtime = "nodejs";
const fenetre=10*60*1000;
// Best-effort per-instance throttling; no durable identifier or new service.
const quotas=new Map<string,{debut:number;nombre:number}>();
function limiter(request:Request){
 const heure=Date.now();
 for(const [k,v] of quotas)if(heure-v.debut>=fenetre)quotas.delete(k);
 const ip=(request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-forwarded-for')||'inconnue').split(',')[0].trim();
 const cle=createHash('sha256').update(ip.slice(0,128)).digest('hex');
 const q=quotas.get(cle);
 if(q){if(q.nombre>=5)return false;q.nombre++;return true;}
 if(quotas.size>=2000)return false;
 quotas.set(cle,{debut:heure,nombre:1});return true;
}
async function lireCorps(request:Request){
 const annonce=Number(request.headers.get('content-length')||0);
 if(annonce>MAX_CONTACT_BYTES)throw new RangeError();
 const reader=request.body?.getReader();
 if(!reader)throw new SyntaxError();
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let total=0,texte='';
 try{
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_CONTACT_BYTES){await reader.cancel();throw new RangeError();}texte+=decoder.decode(value,{stream:true});}
  return JSON.parse(texte+decoder.decode());
 }finally{reader.releaseLock();}
}
export async function POST(request:Request) {
 const erreur=(message:string,status:number)=>NextResponse.json({error:message},{status});
 const apiKey=process.env.RESEND_API_KEY,contactEmail=process.env.NEXT_PUBLIC_CONTACT_EMAIL;
 if(!apiKey||!contactEmail)return erreur('Le service de contact n’est pas correctement configuré.',503);
 const origin=request.headers.get('origin');
 // Reject cross-site form sends; keep compatibility with existing direct clients.
 if(origin&&origin!==new URL(request.url).origin)return erreur('Origine non autorisée.',403);
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return erreur('Format non accepté.',415);
 if(!limiter(request))return erreur('Trop de messages. Réessayez dans quelques minutes.',429);
 let corps:unknown;
 try{corps=await lireCorps(request);}catch(e){return erreur('Le message ou la capture est trop volumineux ou invalide.',e instanceof RangeError?413:400);}
 const c=validerContact(corps);
 if(!c)return erreur('Vérifiez les informations de votre message.',400);
 if(c.capture){
  const image=Buffer.from(c.capture,'base64');
  if(image.toString('base64')!==c.capture||image.length<4||image[0]!==255||image[1]!==216||image[2]!==255||image[image.length-2]!==255||image[image.length-1]!==217)return erreur('La capture n’est pas une image JPEG valide.',400);
 }
 try{
  const response=await fetch('https://api.resend.com/emails',{
   method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
   body:JSON.stringify({from:'Tourneo <onboarding@resend.dev>',to:[contactEmail],subject:'Tourneo - '+c.categorie,text:texteContact(c),...(c.email?{reply_to:c.email}:{}),...(c.capture?{attachments:[{filename:'tourneo-capture.jpg',content:c.capture}]}:{})}),
   signal:AbortSignal.timeout(15000)
  });
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result?.id){console.error('Contact Tourneo: envoi refusé',response.status);return erreur('L’envoi du message a échoué. Réessayez dans quelques instants.',502);}
  return NextResponse.json({ok:true});
 }catch{console.error('Contact Tourneo: indisponible');return erreur('L’envoi du message a échoué. Réessayez dans quelques instants.',502);}
}
