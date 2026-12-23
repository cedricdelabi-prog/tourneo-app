// Contact form payload: no session token, full URL, user ID or automatic screenshot.
export const CATEGORIES_CONTACT = ['Signaler un problème','Proposer une amélioration','Poser une question','Donner mon avis'] as const;
export const MAX_CAPTURE_BASE64=1_200_000;
export const MAX_CONTACT_BYTES=1_250_000;
const rubriques=new Set(['dashboard','tournoi','profil','login','aide','contact','activite','decouvrir','outils','clubs','partage','t','joueur','evenements','groupes','statistiques','regles','mes-matchs','arbitrage','olympiades','parrainage']);
export function diagnosticContact(pathname:string,ua:string,touch:number,version:string){
 const partie=pathname.split('/')[1]||'accueil';
 const rubrique=partie==='accueil'||rubriques.has(partie)?partie:'autre';
 const navigateur=/Edg(?:A|iOS)?\/(\d+)/.exec(ua)?'Edge':/Firefox\/(\d+)|FxiOS\/(\d+)/.test(ua)?'Firefox':/Chrome\/(\d+)|CriOS\/(\d+)/.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Autre';
 const appareil=/iPad/.test(ua)||/Macintosh/.test(ua)&&touch>1?'iPad':/iPhone|iPod/.test(ua)?'iPhone':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Macintosh/.test(ua)?'Mac':'Autre';
 return {rubrique,navigateur,appareil,version:version.slice(0,40)};
}
type Diagnostic=ReturnType<typeof diagnosticContact>;
export type ContactValide={categorie:string;nom:string;email:string;message:string;diagnostic?:Diagnostic;capture?:string};
export function validerContact(body:unknown):ContactValide|null{
 if(!body||typeof body!=='object'||Array.isArray(body))return null;
 const b=body as Record<string,unknown>;
 const lire=(v:unknown)=>typeof v==='string'?v.trim():'';
 if(b.website!==undefined&&b.website!=='')return null;
 const categorie=lire(b.categorie)||'Contact',nom=lire(b.nom),email=lire(b.email),message=lire(b.message);
 if(categorie.length>100||/[\x00-\x1f\x7f]/.test(categorie)||nom.length>120||email.length>254||message.length<3||message.length>5000)return null;
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return null;
 const out:ContactValide={categorie,nom,email,message};
 if(b.diagnostic!==undefined){
  if(!b.diagnostic||typeof b.diagnostic!=='object')return null;
  const d=b.diagnostic as Record<string,unknown>;
  const rubrique=lire(d.rubrique),navigateur=lire(d.navigateur),appareil=lire(d.appareil),version=lire(d.version);
  if(!(rubrique==='accueil'||rubrique==='autre'||rubriques.has(rubrique))||!['Edge','Firefox','Chrome','Safari','Autre'].includes(navigateur)||!['iPad','iPhone','Android','Windows','Mac','Autre'].includes(appareil)||!/^[a-zA-Z0-9._-]{1,40}$/.test(version))return null;
  out.diagnostic={rubrique,navigateur,appareil,version};
 }
 if(b.capture!==undefined&&b.capture!==''){
  const c=b.capture;
  if(typeof c!=='string'||c.length>MAX_CAPTURE_BASE64||c.length%4!==0||!/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(c))return null;
  out.capture=c;
 }
 return out;
}
export function texteContact(c:ContactValide){
 const d=c.diagnostic;
 return ['Nouveau message Tourneo','Catégorie : '+c.categorie,'Nom / pseudo : '+(c.nom||'Non renseigné'),'E-mail : '+(c.email||'Non renseigné'),...(d?['Diagnostic : '+d.rubrique+' · '+d.appareil+' · '+d.navigateur+' · '+d.version]:[]),'',c.message].join('\n');
}
