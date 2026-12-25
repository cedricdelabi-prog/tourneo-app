"use client";
import {tr,trModele,useLangue} from "@/lib/langue";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import TourneoRetour from "@/components/TourneoRetour";
import TourneoBrand from "@/components/TourneoBrand";
import MenuCompteTourneo from '@/components/MenuCompteTourneo';
import {useExperienceTourneo} from '@/components/ExperienceTourneo';
import {optionActive,optionNavigation} from '@/lib/experience-tourneo';
import dynamic from 'next/dynamic';
const AccesMessagesTourneo=dynamic(()=>import('@/components/AccesMessagesTourneo'));
import SelecteurEspace from '@/components/SelecteurEspace';
import {liensEspace, type Espace} from '@/lib/espace';
const sections = [
    ["/dashboard", "Mes tournois"], ["/evenements", "Événements"], ["/decouvrir","Découvrir les tournois"], ["/clubs","Clubs et associations"], ["/parrainage","Parrainage"],
    ["/groupes", "Groupes"], ["/activite", "Activité"],
    ["/outils", "Outils"], ["/regles", "Règles des jeux"], ["/olympiades", "Olympiades"], ["/arbitrage", "Arbitrage"], ["/statistiques", "Statistiques"], ["/profil", "Mon profil"],
] as const;
type Active = "dashboard" | "tournoi" | "profil" | "aide" | "contact" | "none";
export default function TourneoNav({ active = "none", onLogout, primaryLabel, primaryHref, showBack = active === "tournoi", backHref = "/dashboard", backLabel = "Mes tournois", contextLabel }: {
    active?: Active;
    showBack?: boolean;
    backHref?: string;
    backLabel?: string;
    contextLabel?: string;
    onLogout?: () => void | Promise<void>;
    primaryLabel?: string;
    primaryHref?: string;
}) {
    const langue=useLangue();
    const accessibilite={fr:"Accessibilité et affichage",en:"Accessibility and display",nl:"Toegankelijkheid en weergave",de:"Barrierefreiheit und Anzeige"}[langue];
    const pathname = usePathname();
    const {experience}=useExperienceTourneo();
    const visible=(href:string)=>{const o=optionNavigation(href);return !o||optionActive(experience,o);};
    const [espace,setEspace]=useState<Espace>('organisateur');
    const principaux=liensEspace(espace);
    const accueil=principaux[0];
    const [moreOpen, setMoreOpen] = useState(false);
    const panel = useRef<HTMLDialogElement>(null);
    const desktopMore = useRef<HTMLDetailsElement>(null);
    const moreButton = useRef<HTMLButtonElement>(null);
    const selected = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
    const tournoiCourant = espace === 'organisateur' ? /^\/tournoi\/([^/]+)(?:\/|$)/.exec(pathname)?.[1] : undefined;
    const lienTournoi = tournoiCourant && tournoiCourant !== 'nouveau' ? `/tournoi/${encodeURIComponent(tournoiCourant)}` : null;
    const actionMobile = espace === 'organisateur' ? (lienTournoi || '/tournoi/nouveau') : espace === 'arbitre' ? '/outils' : '/activite';
    useEffect(() => { setMoreOpen(false); }, [pathname, espace]);
    useEffect(() => { if(desktopMore.current)desktopMore.current.open=false; }, [pathname, espace]);
    useEffect(() => {
        if (!moreOpen)
            return;
        const sheet=panel.current;
        if(!sheet)return;
        const body=document.body,root=document.documentElement;
        const y=window.scrollY,x=window.scrollX;
        const avant={position:body.style.position,top:body.style.top,width:body.style.width,overflow:body.style.overflow};
        const overflow=root.style.overflow;
        Object.assign(body.style,{position:"fixed",top:-y+"px",width:"100%",overflow:"hidden"});
        root.style.overflow="hidden";
        sheet.showModal();
        const large=window.matchMedia("(min-width:761px)");
        const fermer=()=>{if(large.matches)setMoreOpen(false)};
        large.addEventListener("change",fermer);
        return ()=>{
            large.removeEventListener("change",fermer);
            sheet.close();
            Object.assign(body.style,avant);
            root.style.overflow=overflow;
            window.scrollTo({left:x,top:y,behavior:"instant"});
        };
    }, [moreOpen]);
    return <>
    <header className="tourneo-top-nav">
      <div className="tourneo-nav-heading">
        <Link href={accueil[0]} className="tourneo-brand-link" aria-label={`Tourneo — ${tr(accueil[1])}`}><TourneoBrand compact/></Link>
        <div className="tourneo-header-actions"><button type="button" className="tourneo-header-access" title={accessibilite} aria-label={accessibilite} aria-haspopup="dialog" aria-controls="tourneo-access-dialog" onClick={()=>window.dispatchEvent(new Event("tourneo:ouvrir-accessibilite"))}><span aria-hidden="true">♿</span></button><Link href="/profil#carte-joueur" className="tourneo-qr-shortcut" aria-label={tr("Mon QR code joueur")} title={tr("Mon QR code joueur")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h4v4h-7z"/></svg><span>{tr("Mon QR")}</span></Link>{optionActive(experience,'discussions')&&<AccesMessagesTourneo/>}<MenuCompteTourneo onLogout={onLogout}/>{primaryLabel&&primaryHref&&<Link className="tourneo-header-create" href={primaryHref}>{tr(primaryLabel)}</Link>}</div>
      </div>

      <div className="tourneo-navigation-row">{showBack && <div className="tourneo-context-bar"><TourneoRetour href={backHref}>{tr(backLabel)}</TourneoRetour>{tr(contextLabel) && <span className="tourneo-context-label">{tr(contextLabel)}</span>}</div>}{active!=='tournoi'&&<><SelecteurEspace onEspace={setEspace}/><nav className="tourneo-desktop-nav" aria-label={tr("Navigation principale")}>
        {principaux.filter(([href])=>!["/activite","/profil"].includes(href)).map(([href, label]) => <Link key={href} href={href} aria-current={selected(href) ? "page" : undefined}>{tr(label)}</Link>)}
        {espace !== 'admin' && <details ref={desktopMore} className="tourneo-desktop-more"><summary>{tr("Plus d’outils")}</summary><div>{sections.filter(([href]) => visible(href)&&!["/dashboard", "/outils", "/activite", "/profil"].includes(href) && !principaux.some(([principal])=>principal===href)).map(([href, label]) => <Link key={href} href={href} aria-current={selected(href) ? "page" : undefined}>{tr(label)}</Link>)}</div></details>}
      </nav></>}</div>
    </header>
    <nav className="tourneo-mobile-bottom-nav" aria-label={tr("Navigation mobile")}>
      <Link href={accueil[0]} aria-current={selected(accueil[0]) ? "page" : undefined}><span aria-hidden="true">⌂</span><small>{tr(accueil[1])}</small></Link>
      <Link href={actionMobile} aria-current={selected(actionMobile) ? "page" : undefined} aria-label={tr(lienTournoi ? "Revenir à mon tournoi" : espace === "organisateur" ? "Créer un tournoi" : espace === "arbitre" ? "Outils" : "Activité")}><span aria-hidden="true">{lienTournoi ? "▣" : espace === "organisateur" ? "＋" : espace === "arbitre" ? "⚒" : "◷"}</span><small>{tr(lienTournoi ? "Tournoi" : espace === "organisateur" ? "Créer" : espace === "arbitre" ? "Outils" : "Activité")}</small></Link>
      <Link href="/profil#carte-joueur" className="tourneo-qr-mobile" aria-label={tr("Mon QR code joueur")} onClick={()=>{if(pathname==="/profil")document.getElementById("carte-joueur")?.scrollIntoView({block:"start",behavior:"instant"});}}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h4v4h-7z"/></svg><small>{tr("Mon QR")}</small></Link>
      <Link href="/profil" aria-current={selected("/profil") ? "page" : undefined}><span aria-hidden="true">◎</span><small>{tr("Profil")}</small></Link>
      <button type="button" ref={moreButton} aria-haspopup="dialog" aria-expanded={moreOpen} aria-controls={moreOpen?"tourneo-mobile-more":undefined} onClick={() => setMoreOpen(v => !v)}><span aria-hidden="true">•••</span><small>{tr("Plus")}</small></button>
    </nav>
    {moreOpen && <dialog id="tourneo-mobile-more" ref={panel} className="tourneo-mobile-more" aria-label={tr("Autres rubriques")}
      onCancel={e=>{e.preventDefault();setMoreOpen(false)}}
      onClick={e=>{if(e.target===e.currentTarget)setMoreOpen(false)}}>
      <div className="tn-sheet">
       <div className="tn-sheet-title"><strong>{tr("Plus")}</strong><button type="button" onClick={()=>setMoreOpen(false)} aria-label={tr("Fermer")}>×</button></div>
       <nav className="tn-sheet-links" aria-label={tr("Autres rubriques")}>
      {espace==="organisateur"&&<>
        <div className="tourneo-mobile-more-heading">{tr("Organiser")}</div>
        <Link href="/dashboard" onClick={()=>setMoreOpen(false)} aria-current={selected("/dashboard")?"page":undefined}>{tr("Mes tournois")}</Link>
        <Link href="/tournoi/nouveau" onClick={()=>setMoreOpen(false)} aria-current={selected("/tournoi/nouveau")?"page":undefined}>{tr("Créer un tournoi")}</Link>
        {visible('/evenements')&&<Link href="/evenements" onClick={()=>setMoreOpen(false)} aria-current={selected("/evenements")?"page":undefined}>{tr("Événements")}</Link>}
        {visible('/groupes')&&<Link href="/groupes" onClick={()=>setMoreOpen(false)} aria-current={selected("/groupes")?"page":undefined}>{tr("Groupes")}</Link>}
        <Link href="/activite" onClick={()=>setMoreOpen(false)} aria-current={selected("/activite")?"page":undefined}>{tr("Activité")}</Link>
        <div className="tourneo-mobile-more-heading">{tr("Outils")}</div>
        {sections.filter(([href])=>visible(href)&&["/outils","/regles","/olympiades","/arbitrage","/statistiques"].includes(href)).map(([href,label])=><Link key={href} href={href} onClick={()=>setMoreOpen(false)} aria-current={selected(href)?"page":undefined}>{tr(label)}</Link>)}
      </>}
      {espace!=="organisateur"&&<>
        {principaux.filter(([href])=>href!=="/profil"&&href!==accueil[0]&&href!==actionMobile).map(([href,label])=><Link key={href} href={href} onClick={()=>setMoreOpen(false)} aria-current={selected(href)?"page":undefined}>{tr(label)}</Link>)}
        <Link href="/regles" onClick={()=>setMoreOpen(false)} aria-current={selected("/regles")?"page":undefined}>{tr("Règles des jeux")}</Link>
      </>}
      <div className="tourneo-mobile-more-heading">{tr("Tourneo Explore")}</div>
      {visible('/clubs')&&<Link href="/clubs" onClick={()=>setMoreOpen(false)} aria-current={selected("/clubs")?"page":undefined}>{tr("Clubs et associations")}</Link>}
      <Link href="/decouvrir" onClick={()=>setMoreOpen(false)} aria-current={selected("/decouvrir")?"page":undefined}>{tr("Découvrir les tournois")}</Link>
      <Link href="/parrainage" onClick={()=>setMoreOpen(false)}>{tr("Parrainage")}</Link>
      <div className="tourneo-mobile-more-heading">{tr("Aide")}</div>
      <Link href="/aide" onClick={() => setMoreOpen(false)}>{tr("Comment ça marche ?")}</Link>
      <Link href="/contact" onClick={() => setMoreOpen(false)}>{tr("Contact")}</Link>

    </nav></div></dialog>}
  </>;
}
