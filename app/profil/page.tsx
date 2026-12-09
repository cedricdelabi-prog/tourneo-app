"use client";
import {deconnecterTourneo} from "@/lib/push-client";
import {tr,trModele,useLangue} from "@/lib/langue";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { supabase } from "@/lib/supabase";
import PhotoPrivee from "@/components/PhotoPrivee";
import { referencePhoto } from "@/lib/media-prive";
import { preparerPhotoProfil } from "@/lib/photo-profil";
import ModelesAffiche from '@/components/ModelesAffiche';
import CompteUsage from '@/components/CompteUsage';
import SecuriteCompte from '@/components/SecuriteCompte';
import AlertesExternes from '@/components/AlertesExternes';
import ParametresExperience from "@/components/ParametresExperience";
import {useOptionExpert} from "@/components/ExperienceTourneo";
import PreferencesCompte from "@/components/PreferencesCompte";
import TourneoNav from "@/components/TourneoNav";
import Link from "next/link";
import MonClubGrowth from "@/components/MonClubGrowth";
import SourceDecouverteProfil from "@/components/SourceDecouverteProfil";
type Profil = {
    id: string;
    display_name: string;
    player_code: string;
    avatar_url?: string | null;
    favorite_color?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    city?: string | null;
    ville_publique?:boolean;
};
export default function ProfilPage() {
    const affichesExpert=useOptionExpert('affiches'),clubsExpert=useOptionExpert('clubs');
    useLangue();
    const [profil, setProfil] = useState<Profil | null>(null);
    const [nom, setNom] = useState("");
    const [prenom, setPrenom] = useState("");
    const [nomFamille, setNomFamille] = useState("");
    const [ville, setVille] = useState("");
    const [villePublique,setVillePublique]=useState(false);
    const [couleur, setCouleur] = useState("#3B82F6");
    const [avatar, setAvatar] = useState("");
    const [message, setMessage] = useState("");
    const [messageCarte,setMessageCarte]=useState("");
    const [chargement, setChargement] = useState(true);
    const [enregistrement, setEnregistrement] = useState(false);
    const [photoEnCours, setPhotoEnCours] = useState(false);
    const qrCarte=useRef<HTMLDivElement>(null);
    const verrouPartage=useRef(false);
    const [partageEnCours,setPartageEnCours]=useState(false);
    const inputPhoto = useRef<HTMLInputElement>(null);
    const inputCamera = useRef<HTMLInputElement>(null);
    // State updates render later: reserve the operation synchronously, before any await.
    const actionProfil = useRef(false);
    const verrouChargement=useRef(false);
    useEffect(() => { charger(); }, []);
    async function charger() {
        if(verrouChargement.current||actionProfil.current)return;
        verrouChargement.current=true;
        setChargement(true);
        setMessage("");
        try{
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        const user = sessionData.session?.user;
        if(sessionError)throw sessionError;
        if (!user) {
            window.location.href = new URLSearchParams(window.location.search).get("onglet")==="club"?"/login?mode=inscription&retour=%2Fprofil%3Fonglet%3Dclub":"/login";
            return;
        }
        const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();
        if (error) {
            console.error("Chargement profil :", error);
            setMessage("Impossible de charger votre profil. Réessayez.");
            setChargement(false);
            return;
        }
        if (data) {
            const p = data as Profil;
            setProfil(p);
            setNom(p.display_name || "");
            setPrenom(p.first_name || String(user.user_metadata?.first_name || ""));
            setNomFamille(p.last_name || String(user.user_metadata?.last_name || ""));
            setVille(p.city || String(user.user_metadata?.city || ""));setVillePublique(p.ville_publique===true);
            setCouleur(p.favorite_color || "#3B82F6");
            setAvatar(p.avatar_url || "");
            setChargement(false);
            return;
        }
        const displayName = String(user.user_metadata?.display_name ||
            user.user_metadata?.full_name ||
            `${user.user_metadata?.first_name || ""} ${user.user_metadata?.last_name || ""}`.trim() ||
            user.email?.split("@")[0] ||
            "Joueur");
        const code = `TRN-${user.id.slice(0, 4).toUpperCase()}-${user.id.slice(4, 8).toUpperCase()}`;
        const nouveauProfil = {
            id: user.id,
            display_name: displayName,
            player_code: code,
            first_name: user.user_metadata?.first_name || null,
            last_name: user.user_metadata?.last_name || null,
            city: user.user_metadata?.city || null,
            favorite_color: "#3B82F6",
        };
        const { error: creationError } = await supabase
            .from("profiles")
            .upsert(nouveauProfil, { onConflict: "id", ignoreDuplicates: true });
        if(creationError)throw creationError;
        const {data:profilCree,error:lectureCreation}=await supabase.from("profiles").select("*").eq("id",user.id).single();
        if (lectureCreation || !profilCree) {
            setMessage("Impossible de charger votre profil. Réessayez.");
            setChargement(false);
            return;
        }
        const p = profilCree as Profil;
        setProfil(p);
        setNom(p.display_name || displayName);
        setPrenom(p.first_name || String(user.user_metadata?.first_name || ""));
        setNomFamille(p.last_name || String(user.user_metadata?.last_name || ""));
        setVille(p.city || String(user.user_metadata?.city || ""));setVillePublique(p.ville_publique===true);
        setCouleur(p.favorite_color || "#3B82F6");
        setAvatar(p.avatar_url || "");
        setMessage("Profil Tourneo créé. Vous pouvez maintenant le personnaliser.");
        }catch{setMessage("Impossible de charger votre profil. Réessayez.");}
        finally{verrouChargement.current=false;setChargement(false);}
    }
    async function changerPhoto(source?: File | (() => Promise<File>)) {
        if (!source || !profil || chargement || actionProfil.current)
            return;
        actionProfil.current = true;
        setPhotoEnCours(true);
        setMessage("Préparation de l’avatar…");
        try {
            const brut = typeof source === "function" ? await source() : source;
            const file = await preparerPhotoProfil(brut);
            setMessage("Envoi de l’avatar…");
            const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : file.type === "image/gif" ? "gif" : "jpg";
            const path = `${profil.id}/profil-${crypto.randomUUID()}.${extension}`;
            const bucket = supabase.storage.from("tourneo-media");
            const { error: uploadError } = await bucket.upload(path, file, { contentType: file.type, upsert: false });
            if (uploadError)
                throw uploadError;
            const photo = referencePhoto(path);
            const { data: updated, error: saveError } = await supabase.from("profiles")
                .update({ avatar_url: photo, updated_at: new Date().toISOString() })
                .eq("id", profil.id).select("*").single();
            if (saveError || !updated)
                throw saveError || new Error("Photo non enregistrée.");
            setProfil(updated as Profil);
            setAvatar(photo);
            setMessage("Avatar de profil enregistré ✓");
        }
        catch (error) {
            setMessage(error instanceof Error ? `Photo impossible : ${error.message}` : "Impossible d'enregistrer la photo.");
        }
        finally {
            actionProfil.current = false;
            setPhotoEnCours(false);
            if (inputPhoto.current)
                inputPhoto.current.value = "";
            if (inputCamera.current)
                inputCamera.current.value = "";
        }
    }
    async function choisirEmoji(emoji: string) {
        await changerPhoto(async () => {
            // Use the same private image upload as photos, so the avatar works everywhere.
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = 256;
            const context = canvas.getContext("2d");
            if (!context)
                throw new Error("Impossible de préparer cet emoji. Réessayez.");
            context.font = '168px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
            context.textAlign = "center";
            context.textBaseline = "middle";
            context.fillText(emoji, 128, 140);
            const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
            if (!blob)
                throw new Error("Impossible de préparer cet emoji. Réessayez.");
            return new File([blob], "avatar-emoji.png", { type: "image/png" });
        });
    }
    async function enregistrer() {
        if (chargement || actionProfil.current)
            return;
        if (!profil) {
            setMessage("Votre profil n’est pas encore prêt. Réessayez dans quelques instants.");
            return;
        }
        if (!nom.trim()) {
            setMessage("Ajoutez un nom affiché ou un pseudo avant d’enregistrer.");
            return;
        }
        actionProfil.current = true;
        setEnregistrement(true);
        setMessage("Enregistrement…");
        try {
            const { data, error } = await supabase
                .from("profiles")
                .update({
                display_name: nom.trim(),
                first_name: prenom.trim() || null,
                last_name: nomFamille.trim() || null,
                city: ville.trim() || null,
                ville_publique:villePublique,
                favorite_color: couleur,
                updated_at: new Date().toISOString(),
            })
                .eq("id", profil.id)
                .select("*")
                .single();
            if (error || !data)
                throw error || new Error("Réessayez.");
            setProfil(data as Profil);
            setAvatar(data.avatar_url || "");
            setMessage("Profil enregistré ✓");
        }
        catch {
            setMessage("Enregistrement impossible. Vérifiez votre connexion puis réessayez.");
        }
        finally {
            actionProfil.current = false;
            setEnregistrement(false);
        }
    }
    function lienCarteJoueur(code:string){
        return new URL("/joueur/"+encodeURIComponent(code),window.location.origin).href;
    }
    function imageCarteJoueur(){
        const canvas=qrCarte.current?.querySelector("canvas");
        if(!canvas)throw new Error("QR indisponible");
        const data=canvas.toDataURL("image/png");
        if(!data.startsWith("data:image/png;base64,"))throw new Error("Image indisponible");
        const binaire=atob(data.split(",")[1]);
        const octets=Uint8Array.from(binaire,c=>c.charCodeAt(0));
        return new File([octets],"tourneo-qr-joueur.png",{type:"image/png"});
    }
    async function partagerCarteJoueur(){
        if(!profil?.player_code||verrouPartage.current)return;
        verrouPartage.current=true;setPartageEnCours(true);setMessageCarte("");
        const url=lienCarteJoueur(profil.player_code);
        const texte="Tourneo · "+profil.player_code;
        try{
            if(typeof navigator.share==="function"){
                let fichier:File|undefined;
                try{const image=imageCarteJoueur();if(typeof navigator.canShare==="function"&&navigator.canShare({files:[image]}))fichier=image;}catch{}
                if(fichier)await navigator.share({files:[fichier],title:"Tourneo",text:texte});
                else await navigator.share({title:"Tourneo",text:texte,url});
            }else{
                await navigator.clipboard.writeText(url);
                setMessageCarte("Lien joueur copié ✓");
            }
        }catch(e){
            if(!(e instanceof Error&&e.name==="AbortError"))setMessageCarte("Partage indisponible. Vous pouvez télécharger le QR code ou copier votre code.");
        }finally{verrouPartage.current=false;setPartageEnCours(false);}
    }
    function telechargerCarteJoueur(){
        try{
            const url=URL.createObjectURL(imageCarteJoueur());
            const a=document.createElement("a");a.href=url;a.download="tourneo-qr-joueur.png";
            document.body.appendChild(a);a.click();a.remove();
            window.setTimeout(()=>URL.revokeObjectURL(url),2000);
        }catch{setMessageCarte("Impossible de télécharger le QR code. Réessayez.");}
    }
    async function logout() {
        await deconnecterTourneo();
        window.location.href = "/login";
    }
    return (<main style={s.page}>
      <div style={s.shell}>
        <TourneoNav active="profil" showBack backHref="/dashboard" onLogout={logout} primaryLabel={tr("Créer un tournoi")} primaryHref="/tournoi/nouveau"/>

        <section id="carte-joueur" className="tourneo-player-quick-card" style={{...s.card,marginBottom:16}} aria-labelledby="titre-carte-joueur">
          <span style={s.eyebrow}>{tr("Carte joueur")}</span>
          <h2 id="titre-carte-joueur" style={s.cardTitle}>{tr("Mon QR code joueur")}</h2>
          <p style={s.muted}>{tr("Montrez ce QR à l’organisateur. Votre nom, votre avatar et votre couleur pourront être ajoutés sans ressaisie.")}</p>
          {profil?.player_code ? <div className="tourneo-player-quick-content">
            <div ref={qrCarte} style={{...s.qr,margin:"0 auto"}}><QRCodeCanvas value={lienCarteJoueur(profil.player_code)} size={512} marginSize={4} style={{width:190,height:"auto",maxWidth:"100%"}} role="img" aria-label={tr("Mon QR code joueur")}/></div>
            <div className="tourneo-player-quick-actions">
              <strong style={s.code}>{profil.player_code}</strong>
              <button type="button" className="tourneo-explicit-action" onClick={async()=>{try{await navigator.clipboard.writeText(profil.player_code);setMessageCarte("Code joueur copié ✓");}catch{setMessageCarte("Copie indisponible. Sélectionnez votre code joueur pour le copier.");}}}>{tr("Copier mon code")}</button>
              <button type="button" className="tourneo-explicit-action tourneo-action-secondary" disabled={partageEnCours} onClick={()=>void partagerCarteJoueur()}>{tr("Partager mon code")}</button>
              <button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={telechargerCarteJoueur}>{tr("Télécharger mon QR code")} (PNG)</button>
              <Link className="tourneo-explicit-action tourneo-action-secondary" href={"/joueur/"+encodeURIComponent(profil.player_code)}>{tr("Mon palmarès et ma carte de performance")}</Link>
              {messageCarte&&<p role="status">{tr(messageCarte)}</p>}
            </div>
          </div>:<><p role={chargement?"status":"alert"}>{tr(chargement?"Chargement du profil…":message||"Votre profil n’est pas encore prêt. Réessayez dans quelques instants.")}</p>{!chargement&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>void charger()}>{tr("Réessayer")}</button>}</>}
        </section>

        <nav className="tourneo-profile-shortcuts" aria-label={tr("Accès rapides du profil")}>
          <a href="#identite-profil">{tr("Mon identité")} <span aria-hidden="true">↓</span></a>
          <a href="#preferences-compte">{tr("Mes préférences")} <span aria-hidden="true">↓</span></a>
          <a href="#alertes-appareils">{tr("Alertes sur mes appareils")} <span aria-hidden="true">↓</span></a>
          <a href="#securite-compte">{tr("Connexion et sécurité")} <span aria-hidden="true">↓</span></a>
          <a href="#compte-usage">{tr("Mon compte Tourneo")} <span aria-hidden="true">↓</span></a>
          <a href="#experience-tourneo">{tr("Mon expérience Tourneo")} <span aria-hidden="true">↓</span></a>
          {affichesExpert&&<a href="#modeles-affiche">{tr("Modèles d’affiche")} <span aria-hidden="true">↓</span></a>}
        </nav>
        <section id="identite-profil" className="tourneo-profile-hero" style={s.hero}>
          <div className="tourneo-avatar-picker" style={s.avatarWrap}>
            <div style={{ ...s.avatar, background: couleur }}>
              {avatar ? <PhotoPrivee src={avatar} alt="" style={s.avatarImg}/> : <span>{(nom || "T").slice(0, 1).toUpperCase()}</span>}
            </div>
            <input ref={inputPhoto} hidden type="file" accept="image/*,image/gif" onChange={(e) => changerPhoto(e.target.files?.[0])}/>
            <input ref={inputCamera} hidden type="file" accept="image/*" capture="user" onChange={(e) => changerPhoto(e.target.files?.[0])}/>
            <div className="tourneo-avatar-actions">
              <button type="button" style={s.secondary} disabled={photoEnCours || chargement || enregistrement} onClick={() => inputCamera.current?.click()}>{tr("Prendre une photo")}</button>
              <button type="button" style={s.secondary} disabled={photoEnCours || chargement || enregistrement} onClick={() => inputPhoto.current?.click()}>{tr("Galerie / GIF")}</button>
            </div>
            <span style={{ color: "#b6c6dd", fontSize: 13 }}>{tr("Ou choisissez un emoji")}</span>
            <div className="tourneo-emoji-options" role="group" aria-label={tr("Choisir un emoji comme avatar")}>
              {[["🙂", "Sourire"], ["😎", "Lunettes"], ["🤩", "Étoiles"], ["🦊", "Renard"], ["🐼", "Panda"], ["🦁", "Lion"], ["⚽", "Football"], ["🏀", "Basket"], ["🏓", "Tennis de table"], ["🎾", "Tennis"], ["🎯", "Cible"], ["🏸", "Badminton"]].map(([emoji, label]) => <button key={emoji} type="button" aria-label={trModele("Choisir : {0}", label)} disabled={photoEnCours || chargement || enregistrement} onClick={() => void choisirEmoji(emoji)}>{emoji}</button>)}
            </div>
            <small style={{ color: "#9cafc7", textAlign: "center" }}>{tr("Enregistré automatiquement · Les photos volumineuses sont optimisées (5 Mo max)")}</small>
            {tr(message) && <p role="status" aria-live="polite" style={{ color: "#d5efff", fontSize: 13, textAlign: "center", maxWidth: 260 }}>{tr(message)}</p>}
          </div>
          <div style={s.heroCopy}>
            <span style={s.eyebrow}>{tr("Profil joueur")}</span>
            <h1 style={s.title}>{nom || tr("Mon profil Tourneo")}</h1>
            <p style={s.muted}>{tr("Votre identit\u00E9 vous suit dans les tournois : nom, avatar, couleur, QR et futur palmar\u00E8s.")}</p>
          </div>
        </section>

        <section className="tourneo-profile-identity" style={s.grid}>
          <article style={s.card}>
            <h2 style={s.cardTitle}>{tr("Identité")}</h2>
            <label htmlFor="profil-pseudo" style={s.label}>{tr("Nom affich\u00E9 / pseudo")}</label>
            <input id="profil-pseudo" disabled={!profil||chargement||enregistrement} style={s.input} value={nom} onChange={(e) => setNom(e.target.value)} placeholder={tr("Ex. JeanD")}/>
            <div style={s.two}>
              <div>
                <label htmlFor="profil-prenom" style={s.label}>{tr("Pr\u00E9nom")}</label>
                <input id="profil-prenom" disabled={!profil||chargement||enregistrement} style={s.input} value={prenom} onChange={(e) => setPrenom(e.target.value)} placeholder={tr("Ex. Jean")}/>
              </div>
              <div>
                <label htmlFor="profil-nom" style={s.label}>{tr("Nom")}</label>
                <input id="profil-nom" disabled={!profil||chargement||enregistrement} style={s.input} value={nomFamille} onChange={(e) => setNomFamille(e.target.value)} placeholder={tr("Ex. Dupont")}/>
              </div>
            </div>
            <label htmlFor="profil-ville" style={s.label}>{tr("Ville")}</label>
            <input id="profil-ville" disabled={!profil||chargement||enregistrement} style={s.input} value={ville} onChange={(e) => setVille(e.target.value)} placeholder={tr("Ex. Paris (facultatif)")}/><label style={{...s.label,display:'flex',gap:10,alignItems:'center'}}><input type="checkbox" disabled={!profil||chargement||enregistrement} checked={villePublique} onChange={e=>setVillePublique(e.target.checked)}/>{tr('Afficher ma ville à côté de mon pseudo dans les tournois')}</label><p style={{fontSize:12,color:'#9fb7ce'}}>{tr('Exemple : Alex · Calais. Sans votre accord, votre ville reste privée. Les noms déjà inscrits dans un tournoi ne sont pas modifiés automatiquement.')}</p>

            <label htmlFor="profil-couleur" style={s.label}>{tr("Couleur du profil")}</label>
            <input id="profil-couleur" disabled={!profil||chargement||enregistrement} style={s.colorInput} type="color" value={couleur} onChange={(e) => setCouleur(e.target.value)}/>
            <button type="button" className="tourneo-explicit-action" style={{marginTop:18}} onClick={enregistrer} disabled={!profil||enregistrement || chargement || photoEnCours}>{enregistrement ? tr("Enregistrement…") : chargement ? tr("Chargement du profil…") : tr("Enregistrer mon profil")}</button>
            {message && <div role="status" style={s.feedback}>{tr(message)}</div>}
          </article>


        </section>
        <ParametresExperience />
        <PreferencesCompte />
        <AlertesExternes />
        <SecuriteCompte />
        <CompteUsage />
        {clubsExpert&&profil&&<MonClubGrowth key={profil.id}/>}
        {profil&&<SourceDecouverteProfil key={"source-"+profil.id}/>}
        {affichesExpert&&<ModelesAffiche />}
      </div>
    </main>);
}
const s: Record<string, CSSProperties> = {
    page: { minHeight: "100vh", padding: "22px 18px 80px", background: "radial-gradient(circle at 15% 5%,rgba(124,92,255,.18),transparent 28%),linear-gradient(145deg,#050811,#0B1220)", color: "white", fontFamily: "Inter,system-ui,sans-serif" },
    shell: { width: "100%", maxWidth: 1050, margin: "0 auto" },
    hero: { display: "grid", gridTemplateColumns: "auto 1fr", gap: 22, alignItems: "center", padding: 22, borderRadius: 26, background: "rgba(15,25,43,.75)", border: "1px solid rgba(148,163,184,.14)", marginBottom: 16, overflow: "hidden" },
    avatarWrap: { display: "grid", justifyItems: "center", gap: 8 },
    avatar: { width: 112, height: 112, borderRadius: 30, display: "grid", placeItems: "center", fontSize: 42, fontWeight: 1000, overflow: "hidden", boxShadow: "0 16px 45px rgba(0,0,0,.28)" },
    avatarImg: { width: "100%", height: "100%", objectFit: "cover" },
    heroCopy: { minWidth: 0, overflow: "hidden" },
    eyebrow: { color: "#72E7FF", fontSize: 10, fontWeight: 900, letterSpacing: 1.4, textTransform: "uppercase" },
    title: { margin: "7px 0", fontSize: "clamp(32px,6vw,56px)", overflowWrap: "anywhere" },
    muted: { color: "#8597AF", lineHeight: 1.55, overflowWrap: "anywhere", maxWidth: "100%" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))", gap: 16 },
    card: { minWidth: 0, padding: 22, borderRadius: 24, background: "var(--tn-surface, #121f30)", border: "1px solid var(--tn-line, #2b3d51)", overflow: "hidden" },
    cardTitle: { margin: "7px 0" },
    label: { display: "block", margin: "14px 0 6px", color: "#B7C2D2", fontSize: 13, fontWeight: 800 },
    input: { width: "100%", boxSizing: "border-box", padding: 13, borderRadius: 13, border: "1px solid rgba(148,163,184,.17)", background: "#07101E", color: "white", fontSize: 16 },
    two: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
    colorInput: { width: "100%", height: 50, border: 0, borderRadius: 13, background: "#07101E", padding: 5 },
    primary: { width: "100%", marginTop: 18, padding: 14, border: 0, borderRadius: 14, background: "var(--tn-primary, #45d6cf)", color: "var(--tn-primary-ink, #09262b)", fontWeight: 700, cursor: "pointer" },
    secondary: { padding: "10px 13px", borderRadius: 13, border: "1px solid rgba(148,163,184,.16)", background: "rgba(255,255,255,.035)", color: "white", fontWeight: 800, cursor: "pointer" },
    feedback: { marginTop: 10, color: "#A8EFFF", fontSize: 13 },
    qr: { width: "fit-content", background: "white", padding: 14, borderRadius: 20, margin: "18px auto 12px" },
    code: { display: "block", textAlign: "center", marginBottom: 10, letterSpacing: 1.2, overflowWrap: "anywhere" },
};
