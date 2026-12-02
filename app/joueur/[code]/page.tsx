"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {tr,trModele,useLangue,localeFormat} from "@/lib/langue";
import {supabase} from "@/lib/supabase";
import PhotoPrivee from "@/components/PhotoPrivee";
import TourneoBrand from "@/components/TourneoBrand";
import CarteViraleTourneo from "@/components/CarteViraleTourneo";
import {ORIGINE_PUBLIQUE_V2} from "@/lib/url-publique";
import BilanAnnuelGrowth from "@/components/BilanAnnuelGrowth";
import {LIEN_ANDROID_TOURNEO} from "@/lib/marque-tourneo";
import {libelleSport} from "@/lib/libelles-sports";
type P={id:string;display_name:string;player_code:string;avatar_url?:string|null;favorite_color?:string|null};
type R={id:string;tournament_name:string;sport:string;placement:number;points:number;created_at:string};
type Etat={code:string;profil:P|null;resultats:R[];statut:"chargement"|"connexion"|"introuvable"|"erreur"|"pret";erreurResultats:boolean};
const initial=(code:string):Etat=>({code,profil:null,resultats:[],statut:"chargement",erreurResultats:false});
export default function JoueurPublic(){
 const langue=useLangue();
 const {code}=useParams<{code:string}>();
 const identifiant=code.toUpperCase();
 const [etat,setEtat]=useState<Etat>(()=>initial(identifiant));
 const [revision,setRevision]=useState(0);
 const [discipline,setDiscipline]=useState("");
 const [message,setMessage]=useState("");
 const [proprietaire,setProprietaire]=useState("");
 const courant=etat.code===identifiant?etat:initial(identifiant);
 useEffect(()=>{
  let actif=true;setEtat(initial(identifiant));setDiscipline("");setMessage("");setProprietaire("");
  async function charger(){
   if(!/^TRN-[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(identifiant)||identifiant.length>80){if(actif)setEtat({...initial(identifiant),statut:"introuvable"});return;}
   try{
    const {data,error}=await supabase.rpc("tourneo_profils_publics",{p_code:identifiant}).select("id,display_name,player_code,avatar_url,favorite_color").maybeSingle();
    if(!actif)return;
    if(error||!data){
     const session=await supabase.auth.getSession();if(!actif)return;
     if(session.error)throw session.error;
     const statut=!session.data.session?"connexion":error?"erreur":"introuvable";
     setEtat({...initial(identifiant),statut});return;
    }
    const profil=data as P;
    const session=await supabase.auth.getSession();if(!actif)return;
    if(!session.error&&session.data.session?.user.id===profil.id)setProprietaire(profil.id);
    setEtat({...initial(identifiant),profil});
    try{
     const resultats:R[]=[];
     for(let debut=0;;debut+=500){
      const rr=await supabase.from("player_results").select("id,tournament_name,sport,placement,points,created_at").eq("profile_id",profil.id).order("created_at",{ascending:false}).order("id").range(debut,debut+499);
      if(!actif)return;
      if(rr.error||!Array.isArray(rr.data))throw rr.error||new Error("résultats");
      resultats.push(...rr.data as R[]);if(rr.data.length<500)break;
     }
     if(actif)setEtat({code:identifiant,profil,resultats,statut:"pret",erreurResultats:false});
    }catch{if(actif)setEtat({code:identifiant,profil,resultats:[],statut:"pret",erreurResultats:true});}
   }catch{if(actif)setEtat({...initial(identifiant),statut:"erreur"});}
  }
  void charger();return()=>{actif=false;};
 },[identifiant,revision]);
 const sports=useMemo(()=>[...new Set(courant.resultats.map(r=>r.sport))].sort((a,b)=>tr(libelleSport(a)).localeCompare(tr(libelleSport(b)))),[courant.resultats,langue]);
 const resultats=useMemo(()=>courant.resultats.filter(r=>!discipline||r.sport===discipline),[courant.resultats,discipline]);
 const points=resultats.reduce((total,r)=>total+(Number.isFinite(r.points)?r.points:0),0);
 const victoires=resultats.filter(r=>r.placement===1).length;
 const profil=courant.profil;
 const retour="/login?retour="+encodeURIComponent("/joueur/"+identifiant);
 function actualiser(){setEtat(initial(identifiant));setRevision(v=>v+1);}
 return <main className="v2-page tourneo-scanned-player"><div className="v2-shell">
  <header className="tourneo-scanned-header"><Link href="/" className="tourneo-scanned-brand" aria-label="Tourneo"><TourneoBrand compact/></Link><Link href="/profil#carte-joueur" className="tourneo-explicit-action tourneo-action-secondary">{tr("Mon QR code joueur")}</Link></header>
  {!profil?<section className="v2-card"><h1>{tr("Profil Tourneo")}</h1>
   {courant.statut==="chargement"?<p role="status">{tr("Chargement…")}</p>:<>
   <p role="alert">{tr(courant.statut==="connexion"?"Connectez-vous à Tourneo pour consulter ce profil.":courant.statut==="introuvable"?"Ce code joueur est introuvable. Vérifiez le QR code.":"Impossible de charger ce profil. Réessayez.")}</p>
   {courant.statut==="connexion"?<Link className="tourneo-explicit-action" href={retour}>{tr("Se connecter")}</Link>:courant.statut==="erreur"?<button type="button" className="tourneo-explicit-action" onClick={actualiser}>{tr("Réessayer")}</button>:<Link className="tourneo-explicit-action" href="/">{tr("Accueil")}</Link>}
   {courant.statut==="connexion"&&<p><Link className="tourneo-explicit-action tourneo-action-secondary" href={retour+"&mode=inscription"}>{tr("Créer un compte Tourneo")}</Link></p>}
   </>}
  </section>:<>
   <section className="v2-card tourneo-scanned-hero">
    {profil.avatar_url?<PhotoPrivee src={profil.avatar_url} alt={tr("Avatar joueur")} className="tourneo-scanned-avatar" style={{width:80,height:80,borderRadius:"50%",objectFit:"cover"}}/>:<span className="tourneo-scanned-avatar" aria-hidden="true">{(profil.display_name||"T").slice(0,1).toUpperCase()}</span>}
    <div><span className="v2-eyebrow">{tr("Profil Tourneo")}</span><h1>{profil.display_name||tr("Joueur")}</h1><p className="tourneo-scanned-code">{profil.player_code}</p></div>
    <button type="button" className="tourneo-explicit-action" onClick={async()=>{try{await navigator.clipboard.writeText(profil.player_code);setMessage("Code joueur copié ✓");}catch{setMessage("Copie indisponible. Sélectionnez votre code joueur pour le copier.");}}}>{tr("Copier le code joueur")}</button>
    <button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={async()=>{try{const url=new URL("/joueur/"+encodeURIComponent(identifiant),window.location.origin).href;if(navigator.share){await navigator.share({title:"Tourneo · "+tr("Profil joueur"),url});}else{await navigator.clipboard.writeText(url);setMessage("Lien copié.");}}catch(e){if(!(e instanceof Error&&e.name==="AbortError"))setMessage("Partage indisponible sur cet appareil.");}}}>{tr("Partager ce profil")}</button>
    {message&&<p role="status">{tr(message)}</p>}
   </section>
   <section className="v2-card"><h2>{tr("Palmarès")}</h2>
    {courant.statut==="chargement"?<p role="status">{tr("Chargement…")}</p>:courant.erreurResultats?<><p role="alert">{tr("Le profil est disponible, mais les résultats n’ont pas pu être chargés.")}</p><button type="button" className="tourneo-explicit-action" onClick={actualiser}>{tr("Réessayer")}</button></>:<>
    {sports.length>1&&<label className="tourneo-scanned-filter">{tr("Discipline")}<select value={discipline} onChange={e=>setDiscipline(e.target.value)}><option value="">{tr("Toutes les disciplines")}</option>{sports.map(s=><option key={s} value={s}>{tr(libelleSport(s))}</option>)}</select></label>}
    <div className="tourneo-scanned-stats">{[[tr("Points"),points],[tr("Victoires"),victoires],[tr("Résultats"),resultats.length]].map(([label,valeur])=><div key={label}><strong>{valeur}</strong><span>{label}</span></div>)}</div>
    {proprietaire===profil.id&&resultats.length>0&&<CarteViraleTourneo titre={tr("Mon palmarès")} nom={profil.display_name||tr("Joueur")} sousTitre={discipline?tr(libelleSport(discipline)):tr("Toutes les disciplines")} chiffres={[{label:tr("Points"),valeur:String(points)},{label:tr("Victoires"),valeur:String(victoires)},{label:tr("Résultats"),valeur:String(resultats.length)}]} lien={ORIGINE_PUBLIQUE_V2+"/joueur/"+encodeURIComponent(identifiant)}/>}
    {resultats.length?resultats.map(r=><article key={r.id} className="tourneo-scanned-result"><div><strong>{r.tournament_name}</strong><small>{tr(libelleSport(r.sport))}{Number.isFinite(Date.parse(r.created_at))?" · "+new Date(r.created_at).toLocaleDateString(localeFormat()):""}</small></div><div><strong>#{r.placement}</strong><small>{trModele("{0} points",r.points)}</small></div></article>):<p>{tr("Aucun tournoi identifié pour le moment.")}</p>}
    </>}
   </section>
   {proprietaire===profil.id&&courant.statut==="pret"&&!courant.erreurResultats&&courant.resultats.length>0&&<BilanAnnuelGrowth resultats={courant.resultats} nom={profil.display_name||tr("Joueur")} code={identifiant}/>}
   <p className="tourneo-scanned-note">{tr("Profil public en lecture seule. Aucune donnée de contact n’est affichée.")}</p>
  </>}
 <footer style={{display:"flex",gap:14,flexWrap:"wrap",padding:"16px 0"}}><Link href="/">Tourneo.org</Link><a href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer">{tr("Disponible sur Android")}</a></footer>
 </div></main>;
}
