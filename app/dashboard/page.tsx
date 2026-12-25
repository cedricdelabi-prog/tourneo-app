"use client";
import {horloge} from "@/lib/tempo";
import {deconnecterTourneo} from "@/lib/push-client";
import {tr,trModele,useLangue,localeFormat} from "@/lib/langue";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "@/lib/supabase";
import TourneoNav from "@/components/TourneoNav";
import DemandeAvisTourneo from "@/components/DemandeAvisTourneo";
import {cleCacheTournoi} from "@/lib/synchronisation";
import {useOptionExpert} from "@/components/ExperienceTourneo";
import {useOrdinateur} from "@/lib/appareil";
import dynamic from "next/dynamic";
import DemarrageGrowth from "@/components/DemarrageGrowth";
const AssociationClubGrowth=dynamic(()=>import("@/components/AssociationClubGrowth"));
const ProchaineEdition=dynamic(()=>import("@/components/ProchaineEdition"));
import Link from "next/link";
import {actionTournoiDashboard,choisirTournoiAReprendre,statutTournoiDashboard,correspondFiltreDashboard,trierTournoisDashboard,type FiltreDashboard,type TriDashboard,TAILLE_PAGE_DASHBOARD,limiterTournoisDashboard,normaliserFavorisDashboard,basculerFavoriDashboard,cleFavorisDashboard} from "@/lib/dashboard-intuitif";
import { tournoiEstTermine } from "@/lib/resultats";
import { normaliserOptionsV2, type OptionsV2 } from "@/lib/options-v2";
import type { Equipe, Match as MatchTournoi } from "@/types";
type Tournoi = {
    id: string;
    nom: string;
    sport?: string;
    created_at: string;
    donnees: {
        equipes?: Equipe[];
        matchs?: MatchTournoi[];
        matchsValides?: number[];
        optionsV2?: Partial<OptionsV2>;
        modePoules?: "nombrePoules" | "taillePoules";
        nombrePoules?: number;
        taillePoules?: number;
        qualifiesParPoule?: number;
        formatTournoi?: "rotation" | "suisse" | "doubleElimination" | "consolante" | "allerRetour" | "complet" | "poules" | "elimination" | "poulesFinale";
        cree?: boolean;
    } | null;
};
const FORMAT: Record<string, string> = { rotation: "Partenaires tournants", suisse: "Suisse", doubleElimination: "Double élimination", consolante: "Avec consolante", allerRetour: "Aller-retour", complet: "Championnat", poules: "Poules", elimination: "Élimination directe", poulesFinale: "Poules + finale" };
const SPORT: Record<string, string> = {
    multisport: "Multisport", football: "Football", futsal: "Futsal", basket: "Basket-ball", handball: "Handball", volley: "Volley-ball",
    rugby7: "Rugby à 7 / Touch", hockey: "Hockey", tennis: "Tennis", padel: "Padel", badminton: "Badminton", squash: "Squash",
    "ping-pong": "Tennis de table", petanque: "Pétanque", flechettes: "Fléchettes", bowling: "Bowling", billard: "Billard",
    babyfoot: "Baby-foot", cornhole: "Cornhole", palets: "Palets", molkky: "Mölkky", spikeball: "Roundnet", esport: "E-sport",
    echecs: "Échecs", dames: "Jeu de dames", cartes: "Jeux de cartes", jeuxsociete: "Jeux de société", autre: "Autre"
};
function IconeDashboard({nom}:{nom:'boussole'|'partager'|'reglages'|'favoris'|'actualiser'|'filtres'}){
 const formes={
  boussole:<><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/></>,
  partager:<><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></>,
  reglages:<><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></>,
  favoris:<path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 3Z"/>,
  actualiser:<><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.7 8.2A7.5 7.5 0 0 1 19 9.5L20 12M4 12l1 2.5a7.5 7.5 0 0 0 13.3 1.3"/></>,
  filtres:<><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="#17334b"/><circle cx="15" cy="17" r="2.5" fill="#17334b"/></>
 };
 return <svg className="dashboard-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{formes[nom]}</svg>;
}
export default function DashboardPage() {
    const langue=useLangue();
    const clubsExpert=useOptionExpert('clubs');
    const ordinateur=useOrdinateur();
    const [filtresOuverts,setFiltresOuverts]=useState(false);
    const [tournois, setTournois] = useState<Tournoi[]>([]);
    const [recherche, setRecherche] = useState("");
    const [filtre, setFiltre] = useState<FiltreDashboard>("tous");
    const [tri,setTri]=useState<TriDashboard>("recent");
    const [discipline,setDiscipline]=useState("");
    const [favoris,setFavoris]=useState<string[]>([]);
    const [seulementFavoris,setSeulementFavoris]=useState(false);
    const favorisSet=useMemo(()=>new Set(favoris),[favoris]);
    const [limite,setLimite]=useState(TAILLE_PAGE_DASHBOARD);
    const [brouillonLocal,setBrouillonLocal]=useState("");
    const [listeConnue,setListeConnue]=useState(false);
    const [actualiseA,setActualiseA]=useState<number|null>(null);
    const [chargement, setChargement] = useState(true);
    const [erreurChargement, setErreurChargement] = useState("");
    const [menuOuvert, setMenuOuvert] = useState<string | null>(null);
    const [cacheCompte, setCacheCompte] = useState("");
    const [actualisation,setActualisation]=useState(true);
    const verrou=useRef(false);
    const verrouAction=useRef(false);
    const compteActif=useRef("");
    const [actionEnCours,setActionEnCours]=useState(false);
    const [messageAction,setMessageAction]=useState("");
    const [copieOuverte,setCopieOuverte]=useState<string|null>(null);
    const [copiesPreparees,setCopiesPreparees]=useState<string[]>([]);
    useEffect(()=>{const fermer=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenuOuvert(null);};window.addEventListener("keydown",fermer);return()=>window.removeEventListener("keydown",fermer);},[]);
    useEffect(() => {
        const CACHE_KEY = "tourneo_dashboard_cache";
        // Read cached tournaments only after identifying the current account.
        try {
            localStorage.removeItem(CACHE_KEY);
        }
        catch { }
        void charger();
        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === "SIGNED_OUT" || !session) {
                const precedent=compteActif.current;compteActif.current="";setBrouillonLocal("");
                try { localStorage.removeItem(CACHE_KEY);if(precedent)localStorage.removeItem(`tourneo_dashboard_cache:${precedent}`); } catch { }
                window.location.href = "/login";
            }
        });
        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);
    async function charger() {
        if(verrou.current||verrouAction.current)return;
        verrou.current=true;setActualisation(true);setErreurChargement("");setActualiseA(null);
        try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if(sessionError)throw sessionError;
        const user = sessionData.session?.user;
        if (!user) {
            setChargement(false);
            window.location.href = "/login";
            return;
        }
        if(compteActif.current!==user.id){
            setSeulementFavoris(false);setFavoris([]);
            try{setFavoris(normaliserFavorisDashboard(JSON.parse(localStorage.getItem(cleFavorisDashboard(user.id))||'[]')));}catch{}
        }
        compteActif.current=user.id;
        try{
            const d=JSON.parse(localStorage.getItem(cleCacheTournoi("nouveau",user.id))||"null");
            setBrouillonLocal(d?.proprietaireCache===user.id&&d.cree===false&&d.tournoiId===""&&Array.isArray(d.equipes)&&typeof d.nomTournoi==="string"&&(d.nomTournoi.trim()||d.sportChoisi||d.equipes.length)?d.nomTournoi.trim()||tr("Sans titre"):"");
        }catch{setBrouillonLocal("")}
        const cacheKey = `tourneo_dashboard_cache:${user.id}`;
        setCacheCompte(cacheKey);
        try {
            const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
            if (Array.isArray(cached)) {
                setTournois(cached);setListeConnue(true);
                setChargement(false);
            }
        }
        catch { }
        // A complete, account-scoped list; never present a partial page as the full archive.
        const nouveauxTournois:Tournoi[]=[];
        for(let debut=0;;debut+=500){
            const r=await supabase.from("tournois")
              .select("id, nom, sport, created_at, donnees")
              .eq("user_id",user.id)
              .order("created_at",{ascending:false}).order("id").range(debut,debut+499);
            if(r.error||!Array.isArray(r.data))throw r.error||new Error("liste");
            if(compteActif.current!==user.id)return;
            nouveauxTournois.push(...r.data as Tournoi[]);
            if(r.data.length<500)break;
        }
        setTournois(nouveauxTournois);setListeConnue(true);setActualiseA(Date.now());setMessageAction("");
        try {
            localStorage.setItem(cacheKey, JSON.stringify(nouveauxTournois));
        }
        catch { }
        } catch {
            setErreurChargement("Impossible d’actualiser les tournois. Si une ancienne liste apparaît, elle peut ne pas être à jour.");
        } finally {
            setChargement(false);setActualisation(false);verrou.current=false;
        }
    }
    function changerFavori(id:string){
        const compte=compteActif.current;if(!compte)return;
        const suivants=basculerFavoriDashboard(favoris,id);
        setFavoris(suivants);
        try{localStorage.setItem(cleFavorisDashboard(compte),JSON.stringify(suivants));}catch{}
    }
    function etat(t: Tournoi) {
        const matchs = t.donnees?.matchs ?? [];
        const joues = matchs.filter((m) => m.score1 != null && m.score1 !== "" && m.score2 != null && m.score2 !== "").length;
        const termine = tournoiEstTermine(t.donnees?.formatTournoi || "complet", t.donnees?.equipes || [], matchs, normaliserOptionsV2(t.donnees?.optionsV2), t.donnees?.matchsValides);
        const chrono=termine?normaliserOptionsV2(t.donnees?.optionsV2).chrono:undefined;
        const duree=chrono?.fin?horloge(chrono.fin-chrono.debut):"";
        return { matchs, joues, termine, duree, statut:statutTournoiDashboard({cree:t.donnees?.cree,matchs:matchs.length,termine}), progression: matchs.length ? Math.round((joues / matchs.length) * 100) : 0 };
    }
    async function supprimerTournoi(id: string) {
        if (!compteActif.current || verrou.current || actualisation || erreurChargement || messageAction) return;
        if (!confirm(trModele("Supprimer définitivement « {0} » ? Les résultats et les liens de partage de ce tournoi seront perdus.",tournois.find(t=>t.id===id)?.nom||"Tourneo")))
            return;
        if(verrouAction.current)return;
        verrouAction.current=true;setActionEnCours(true);setMessageAction("");
        try {
        const proprietaire=compteActif.current;
        const { data,error } = await supabase.from("tournois").delete().eq("id", id).eq("user_id",proprietaire).select("id").maybeSingle();
        if (error || data?.id!==id || compteActif.current!==proprietaire) throw error||new Error("suppression non confirmée");
        setTournois((list) => {
            const next = list.filter((t) => t.id !== id);
            try {
                cacheCompte && localStorage.setItem(cacheCompte, JSON.stringify(next));
            }
            catch { }
            return next;
        });
        setMenuOuvert(null);
        }catch{setMessageAction("Suppression non confirmée. Actualisez la liste avant de réessayer.");}
        finally{verrouAction.current=false;setActionEnCours(false);}
    }
    async function renommerTournoi(t: Tournoi) {
        if (!compteActif.current || verrou.current || actualisation || erreurChargement || messageAction) return;
        const brut = prompt(tr("Nouveau nom :"), t.nom)?.trim();
        if (!brut || brut === t.nom)
            return;
        const nom = brut.charAt(0).toUpperCase() + brut.slice(1);
        if(verrouAction.current)return;
        verrouAction.current=true;setActionEnCours(true);setMessageAction("");
        try {
        const proprietaire=compteActif.current;
        const { data,error } = await supabase.from("tournois").update({ nom }).eq("id", t.id).eq("user_id",proprietaire).select("id,nom").maybeSingle();
        if(error||data?.id!==t.id||data.nom!==nom||compteActif.current!==proprietaire)throw error||new Error("renommage non confirmé");
        setTournois((list) => {
            const next = list.map((x) => x.id === t.id ? { ...x, nom } : x);
            try {
                cacheCompte && localStorage.setItem(cacheCompte, JSON.stringify(next));
            }
            catch { }
            return next;
        });
        setMenuOuvert(null);
        }catch{setMessageAction("Renommage non confirmé. Actualisez la liste avant de réessayer.");}
        finally{verrouAction.current=false;setActionEnCours(false);}
    }
    async function logout() {
        try {
            localStorage.removeItem("tourneo_dashboard_cache");
            if (cacheCompte)
                localStorage.removeItem(cacheCompte);
        }
        catch { }
        await deconnecterTourneo();
        window.location.href = "/login";
    }
    const etats = useMemo(()=>new Map(tournois.map(t=>[t.id,etat(t)])),[tournois]);
    const stats = useMemo(() => {
        const statuts=Array.from(etats.values(),e=>e.statut);
        return {
            termines:statuts.filter(s=>s==='termine').length,
            encours:statuts.filter(s=>s==='en_cours').length,
            brouillons:statuts.filter(s=>s==='brouillon').length,
        };
    }, [etats]);
    const prochain=useMemo(()=>choisirTournoiAReprendre(tournois,t=>etats.get(t.id)!.statut),[tournois,etats]);
    const resumeProchain=prochain?etats.get(prochain.id):null;
    const normaliserRecherche=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
    const tournoisTries=useMemo(()=>trierTournoisDashboard(tournois,tri,localeFormat()),[tournois,tri,langue]);
    const indexRecherche=useMemo(()=>new Map(tournois.map(t=>[t.id,normaliserRecherche(`${t.nom} ${tr(SPORT[t.sport??"multisport"]??t.sport??"")} ${tr(FORMAT[t.donnees?.formatTournoi??"complet"]??"")}`)])),[tournois,langue]);
    const disciplines=useMemo(()=>[...new Set(tournois.map(t=>t.sport??"multisport"))].sort((a,b)=>tr(SPORT[a]??a).localeCompare(tr(SPORT[b]??b),localeFormat())),[tournois,langue]);
    const resultats = useMemo(() => {
        const mots=normaliserRecherche(recherche).split(/\s+/).filter(Boolean);
        return tournoisTries.filter((t) => {
            const e = etats.get(t.id)!;
            const index=indexRecherche.get(t.id)??"";
            const rechercheOk=mots.every(mot=>index.includes(mot));
            const filtreOk = correspondFiltreDashboard(e.statut,filtre);
            return rechercheOk && filtreOk && (!discipline||(t.sport??"multisport")===discipline) && (!seulementFavoris||favorisSet.has(t.id));
        });
    }, [tournoisTries, recherche, filtre, etats, indexRecherche, discipline,seulementFavoris,favorisSet]);
    useEffect(()=>{setLimite(TAILLE_PAGE_DASHBOARD);setMenuOuvert(null);},[recherche,filtre,tri,discipline,seulementFavoris]);
    const pageResultats=useMemo(()=>limiterTournoisDashboard(resultats,limite),[resultats,limite]);
    const idsVisibles=useMemo(()=>new Set(pageResultats.map(t=>t.id)),[pageResultats]);
    const premierTournoi=listeConnue&&!actualisation&&!erreurChargement&&tournois.length===0;
    if (chargement)
        return <main style={s.page}><div style={s.loader} role="status" className="tn-loading">{tr("Chargement de vos tournois\u2026")}</div></main>;
    return (<main className={ordinateur===false?"dashboard-compact":"dashboard-large"} style={s.page} onClick={() => menuOuvert && setMenuOuvert(null)}>
      <div style={s.shell}>
        <style jsx global>{`
          @media (max-width: 760px) {
            .dashboard-create-hero {
              grid-template-columns: 1fr !important;
              gap: 10px !important;
              padding: 16px !important;
              border-radius: 18px !important;
              text-align: left !important;
            }

            .dashboard-create-hero h1 {
              font-size: clamp(27px, 7.4vw, 34px) !important;
              line-height: 1.12 !important;
              margin: 6px 0 8px !important;
            }

            .dashboard-create-hero p {
              font-size: 14px !important;
              line-height: 1.45 !important;
              margin-bottom: 0 !important;
            }

            .dashboard-big-create {
              width: 100% !important;
              min-height: 50px !important;
              font-size: 16px !important;
              justify-self: stretch !important;
              white-space: normal !important;
            }

            .dashboard-metrics {
              grid-template-columns: repeat(2, minmax(0,1fr)) !important;
              gap: 8px !important;
              margin: 10px 0 !important;
            }

            .dashboard-metrics > button {
              padding: 13px 14px !important;
              border-radius: 16px !important;
              background: rgba(255,255,255,.035) !important;
              border: 1px solid rgba(148,163,184,.10) !important;
              display: flex !important;
              align-items: center !important;
              justify-content: space-between !important;
              gap: 8px !important;
            }

            .dashboard-metrics span {
              color: #91A2B8 !important;
              font-size: 12px !important;
            }

            .dashboard-metrics strong {
              font-size: 18px !important;
            }

            .dashboard-toolbar {
              display: grid !important;
              grid-template-columns: 1fr !important;
              gap: 10px !important;
            }

            .dashboard-toolbar input {
              width: 100% !important;
              box-sizing: border-box !important;
              font-size: 16px !important;
            }

            .dashboard-toolbar > div {
              width: 100% !important;
              display: grid !important;
              grid-template-columns: repeat(3, minmax(0,1fr)) !important;
              gap: 6px !important;
            }

            .dashboard-toolbar button {
              width: 100% !important;
              padding: 10px 6px !important;
            }

            .dashboard-hero-actions {
              width: 100% !important;
              display: grid !important;
              grid-template-columns: 1fr !important;
              gap: 5px !important;
              max-width: none !important;
              min-width: 0 !important;
            }
            .dashboard-hero-secondary {
              text-align: center;
              min-height: 44px;
              padding: 8px 10px !important;
              display: grid !important;
              place-items: center;
            }
            .dashboard-grid {
              grid-template-columns: 1fr !important;
            }

            .dashboard-grid article {
              padding: 17px !important;
              border-radius: 20px !important;
            }
          }
        `}</style>

        <TourneoNav active="dashboard" onLogout={logout} primaryLabel={tr("Créer un tournoi")} primaryHref="/tournoi/nouveau"/>

        {brouillonLocal&&<Link href="/tournoi/nouveau" className="tn-resume"><span><small>{tr("Brouillon sur cet appareil")}</small><strong>{brouillonLocal}</strong></span><b>{tr("Reprendre")} →</b></Link>}
        {(!brouillonLocal||prochain)&&<section style={s.createHero} className="dashboard-create-hero" aria-label={tr(prochain?"Continuer votre tournoi":premierTournoi?"Créer votre premier tournoi":"Créer un tournoi")}>
          <div>
            <span style={s.eyebrow}>{tr(prochain?"Votre prochaine étape":"Démarrer simplement")}</span>
            <h1 style={s.title}>{tr(prochain?"Reprenez là où vous en êtes.":premierTournoi?"Organisez votre premier tournoi.":"Organisez un nouveau tournoi.")}</h1>
            <p style={s.muted}>{prochain
              ? <>{tr(prochain.nom)} · {tr(resumeProchain?.statut==='brouillon'?"En préparation : ajoutez les participants, puis lancez votre tournoi.":"En cours : suivez les matchs, saisissez les scores et partagez les résultats.")}</>
              : tr("1. Choisissez votre sport. 2. Ajoutez les participants. 3. Lancez et partagez les matchs.")}</p>
          </div>
          <div style={s.heroActions} className="dashboard-hero-actions">
            <button className="dashboard-big-create" style={s.bigCreate} onClick={() => (window.location.href = prochain?`/tournoi/${prochain.id}`:"/tournoi/nouveau")}>
              {tr(prochain?actionTournoiDashboard(resumeProchain!.statut,resumeProchain!.joues,resumeProchain!.matchs.length):premierTournoi?"Créer mon premier tournoi":"Créer un tournoi")} →
            </button>
            {prochain&&!brouillonLocal&&<Link className="dashboard-hero-secondary" href="/tournoi/nouveau" style={s.heroSecondary}>{tr("Créer un autre tournoi")}</Link>}
            <Link className="dashboard-hero-secondary" href="/aide" style={s.heroHelp}>{tr("Comment ça marche ?")}</Link>
          </div>
        </section>}

        <nav className="tourneo-dashboard-shortcuts" aria-label={tr('Accès rapides')}>
          <Link href="/decouvrir" aria-label={tr('Découvrir les tournois')}><IconeDashboard nom="boussole"/><span className="dashboard-wide-label">{tr('Découvrir les tournois')}</span><span className="dashboard-compact-label" aria-hidden="true">{tr('Découvrir')}</span></Link>
          <Link href="/parrainage" aria-label={tr('Partager Tourneo')}><IconeDashboard nom="partager"/><span className="dashboard-wide-label">{tr('Partager Tourneo')}</span><span className="dashboard-compact-label" aria-hidden="true">{tr('Partager')}</span></Link>
          <Link href="/profil#experience-tourneo" aria-label={tr('Mon expérience Tourneo')}><IconeDashboard nom="reglages"/><span className="dashboard-wide-label">{tr('Mon expérience Tourneo')}</span><span className="dashboard-compact-label" aria-hidden="true">{tr('Options')}</span></Link>
        </nav>
        <DemandeAvisTourneo dashboardUsage={listeConnue&&!actualisation&&!erreurChargement?stats.termines>0:null}/>
        {ordinateur!==false&&listeConnue&&!actualisation&&!erreurChargement&&<DemarrageGrowth premier={premierTournoi}/>}
        {ordinateur!==false&&clubsExpert&&listeConnue&&!actualisation&&!erreurChargement&&tournois.length>0&&<AssociationClubGrowth tournois={tournois}/>}
        {actualisation&&!chargement&&<p role="status" style={s.muted}>{tr("Chargement de vos tournois\u2026")}</p>}
        {erreurChargement&&<div role="alert" style={s.loadWarning}><span>{tr(erreurChargement)}</span><button type="button" disabled={actualisation} onClick={()=>void charger()}>{tr("Réessayer")}</button></div>}

        {messageAction&&<div role="alert" style={s.loadWarning}><span>{tr(messageAction)}</span><button className="tourneo-explicit-action tourneo-action-secondary" disabled={actualisation||actionEnCours} onClick={()=>void charger()}>{tr("Actualiser")}</button></div>}
        <section style={s.metrics} className="dashboard-metrics" aria-label={tr("Filtrer mes tournois")}>
          {([["tous","Tous les tournois",tournois.length],["brouillons","À préparer",stats.brouillons],["encours","En cours",stats.encours],["termines","Terminés",stats.termines]] as const).map(([f,label,n])=><button type="button" key={f} aria-pressed={filtre===f} aria-label={tr(label)+" "+(listeConnue?n:"—")} onClick={()=>setFiltre(f)}><span className={f==="tous"?"dashboard-wide-label":undefined}>{tr(label)}</span>{f==="tous"&&<span className="dashboard-compact-label" aria-hidden="true">{tr('Tous')}</span>}<strong>{listeConnue?n:"—"}</strong></button>)}
        </section>

        <section style={s.toolbar} className="dashboard-toolbar">
          <div className="dashboard-search-actions">
            <input type="search" aria-label={tr("Rechercher un tournoi")} style={s.search} value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder={tr("Rechercher un tournoi")}/>
            <button type="button" aria-pressed={seulementFavoris} aria-label={tr("Mes favoris")+" ("+tournois.filter(t=>favorisSet.has(t.id)).length+")"} title={tr("Mes favoris")} className="dashboard-favoris tourneo-explicit-action tourneo-action-secondary" onClick={()=>setSeulementFavoris(v=>!v)}><IconeDashboard nom="favoris"/><span className="dashboard-wide-label">{tr("Mes favoris")} ({tournois.filter(t=>favorisSet.has(t.id)).length})</span></button>
            <button type="button" className="dashboard-filter-toggle" aria-label={tr("Filtres")} title={tr("Filtres")} aria-controls="dashboard-secondary-filters" aria-expanded={filtresOuverts} data-active={!!discipline||tri!=="recent"} onClick={()=>setFiltresOuverts(v=>!v)}><IconeDashboard nom="filtres"/></button>
            <button type="button" className="dashboard-refresh tourneo-explicit-action tourneo-action-secondary" aria-label={tr("Actualiser")} title={tr("Actualiser")} aria-busy={actualisation} disabled={actualisation||actionEnCours} onClick={()=>void charger()}><IconeDashboard nom="actualiser"/><span className="dashboard-wide-label">{tr("Actualiser")}</span></button>
          </div>
          <div id="dashboard-secondary-filters" className="dashboard-secondary-filters" data-open={filtresOuverts}>
          {disciplines.length>1&&<label className="dashboard-sort">{tr("Discipline")}<select aria-label={tr("Discipline")} value={discipline} onChange={e=>setDiscipline(e.target.value)}><option value="">{tr("Toutes les disciplines")}</option>{disciplines.map(s=><option key={s} value={s}>{tr(SPORT[s]??s)}</option>)}</select></label>}
          <label className="dashboard-sort">{tr("Trier les tournois")}<select value={tri} onChange={e=>setTri(e.target.value as TriDashboard)}><option value="recent">{tr("Les plus récents")}</option><option value="ancien">{tr("Les plus anciens")}</option><option value="nom">{tr("Nom A–Z")}</option></select></label>
          </div>
        </section>

        <div className="dashboard-results-summary"><p role="status">{listeConnue?(pageResultats.length<resultats.length?trModele("{0} sur {1} tournois affichés",pageResultats.length,resultats.length):trModele("{0} tournoi(s) affiché(s)",resultats.length)):tr("État non vérifié")}</p>{actualiseA!==null&&<small>{trModele("Dernière actualisation : {0}",new Date(actualiseA).toLocaleTimeString(localeFormat(),{hour:"2-digit",minute:"2-digit"}))}</small>}{(recherche||filtre!=="tous"||discipline||seulementFavoris)&&<button type="button" className="dashboard-reset-filter" onClick={()=>{setRecherche("");setFiltre("tous");setDiscipline("");setSeulementFavoris(false);}}>{tr("Effacer les filtres")}</button>}</div>
        <section style={s.grid} className="dashboard-grid">
          {tournoisTries.filter(t=>idsVisibles.has(t.id)||copiesPreparees.includes(t.id)).map((t) => {
            const e = etats.get(t.id)!;
            const format = t.donnees?.formatTournoi ?? "complet";
            return (<article key={t.id} hidden={!idsVisibles.has(t.id)} style={{ ...s.card, ...(e.termine ? s.cardFinished : {}) }}>
                <div style={s.cardTop}>
                  <div style={s.badges}>
                    <span style={e.statut==='termine'?s.finishedBadge:e.statut==='brouillon'?s.draftBadge:s.activeBadge}>{tr(e.statut==='termine'?"Terminé":e.statut==='brouillon'?"À préparer":"En cours")}</span>
                    <span style={s.badge}>{tr(FORMAT[format]||format)}</span>
                    <span style={s.badgeSoft}>{tr(SPORT[t.sport ?? "multisport"] ?? t.sport ?? "Autre")}</span>
                  </div>
                  <div style={{ position: "relative" }} onClick={(event) => event.stopPropagation()}>
                    <button type="button" disabled={actualisation||actionEnCours||!!erreurChargement||!!messageAction} className="dashboard-card-menu-trigger" style={s.menu} aria-label={tr("Options du tournoi")+" : "+t.nom} aria-expanded={menuOuvert===t.id} onClick={() => setMenuOuvert(menuOuvert === t.id ? null : t.id)}>•••</button>
                    {menuOuvert === t.id && (<div className="dashboard-card-menu" style={s.menuPanel}>
                        <button disabled={actualisation||actionEnCours||!!erreurChargement||!!messageAction} onClick={() => renommerTournoi(t)}>{tr("Renommer")}</button>
                        <button disabled={actualisation||actionEnCours||!!erreurChargement||!!messageAction} onClick={() => supprimerTournoi(t.id)}>{tr("Supprimer")}</button>
                      </div>)}
                  </div>
                </div>

                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,minWidth:0}}>
                  <h2 style={{...s.cardTitle,overflowWrap:"anywhere",minWidth:0}}>{t.nom}</h2>
                  <button type="button" aria-pressed={favorisSet.has(t.id)} aria-label={tr(favorisSet.has(t.id)?"Retirer des favoris":"Ajouter aux favoris")+" : "+t.nom} title={tr(favorisSet.has(t.id)?"Retirer des favoris":"Ajouter aux favoris")} onClick={()=>changerFavori(t.id)} style={{flexShrink:0,minWidth:44,minHeight:44,fontSize:23,color:"#F6CB68",border:"1px solid #64748b",borderRadius:10,background:"transparent"}}>{favorisSet.has(t.id)?"★":"☆"}</button>
                </div>
                <p style={s.date}>{tr("Cr\u00E9\u00E9 le ")}{new Date(t.created_at).toLocaleDateString(localeFormat())}{e.duree&&<> · Durée <b>{e.duree}</b></>}</p>

                <div style={s.cardStats}>
                  <span><b>{t.donnees?.equipes?.length ?? 0}</b>{tr(" participants")}</span>
                  <span><b>{e.joues}/{e.matchs.length}</b>{tr(" matchs")}</span>
                </div>

                <div style={s.progressLabel}><span>{tr("Scores saisis")}</span><strong>{e.joues}/{e.matchs.length}</strong></div>
                <div role="progressbar" aria-label={tr("Scores saisis")} aria-valuenow={e.progression} aria-valuemin={0} aria-valuemax={100} style={s.progress}><div style={{ ...s.progressFill, width: `${e.progression}%`, ...(e.termine ? s.progressFinished : {}) }}/></div>

                <button style={{ ...s.open, ...(e.termine ? s.openFinished : {}) }} onClick={() => (window.location.href = `/tournoi/${t.id}`)}>
                  {tr(actionTournoiDashboard(e.statut,e.joues,e.matchs.length))} →
                </button>
                <button type="button" className="dashboard-duplicate tourneo-explicit-action tourneo-action-secondary" aria-expanded={copieOuverte===t.id} disabled={actualisation||actionEnCours||!!erreurChargement||!!messageAction} onClick={()=>{setCopiesPreparees(v=>v.includes(t.id)?v:[...v,t.id]);setCopieOuverte(v=>v===t.id?null:t.id);}}>{tr("Réutiliser ce tournoi")} <span aria-hidden="true">{copieOuverte===t.id?"−":"＋"}</span></button>
                {copiesPreparees.includes(t.id)&&<div hidden={copieOuverte!==t.id} className="dashboard-edition-panel"><ProchaineEdition nom={t.nom} direct sourceId={t.id} source={{sport:t.sport??"multisport",formatTournoi:format,modePoules:t.donnees?.modePoules??"nombrePoules",nombrePoules:t.donnees?.nombrePoules??2,taillePoules:t.donnees?.taillePoules??4,qualifiesParPoule:t.donnees?.qualifiesParPoule??2,optionsV2:normaliserOptionsV2(t.donnees?.optionsV2),equipes:t.donnees?.equipes??[]}} /></div>}
              </article>);
        })}
        </section>

        {resultats.length>limite&&<div className="dashboard-pagination"><p role="status">{trModele("{0} sur {1} tournois affichés",pageResultats.length,resultats.length)}</p><button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>setLimite(v=>v+TAILLE_PAGE_DASHBOARD)}>{tr("Afficher plus de tournois")}</button></div>}
        {!actualisation&&!erreurChargement&&resultats.length===0&&<div style={s.empty}>
          {tournois.length===0
            ? <><p>{tr("Vous n’avez pas encore de tournoi. Commencez par choisir un sport, puis ajoutez les participants.")}</p><Link href="/tournoi/nouveau" style={s.emptyLink}>{tr("Créer mon premier tournoi")}</Link></>
            : <><p>{tr("Aucun tournoi dans cette sélection.")}</p><button type="button" onClick={()=>{setRecherche("");setFiltre("tous");setDiscipline("");setSeulementFavoris(false);}} style={s.emptyReset}>{tr("Voir tous mes tournois")}</button></>}
        </div>}
        {ordinateur===false&&listeConnue&&!actualisation&&!erreurChargement&&<div className="dashboard-mobile-invitation"><DemarrageGrowth premier={premierTournoi}/>{clubsExpert&&tournois.length>0&&<AssociationClubGrowth tournois={tournois}/>}</div>}
      </div>
    </main>);
}
const s: Record<string, CSSProperties> = {
    page: { minHeight: "100vh", padding: "22px 18px 90px", background: "radial-gradient(circle at 12% 6%,rgba(124,92,255,.17),transparent 26%),radial-gradient(circle at 87% 8%,rgba(34,211,238,.08),transparent 24%),linear-gradient(145deg,#050811,#0B1220)", color: "white", fontFamily: "Inter,system-ui,sans-serif" },
    shell: { maxWidth: 1120, margin: "0 auto" },
    loader: { minHeight: "70vh", display: "grid", placeItems: "center", color: "#8FA1B8" },
    createHero: { display: "grid", gridTemplateColumns: "1fr auto", gap: 20, alignItems: "center", padding: 26, borderRadius: 28, background: "linear-gradient(135deg,rgba(124,92,255,.20),rgba(59,130,246,.10),rgba(34,211,238,.06))", border: "1px solid rgba(114,231,255,.16)", marginBottom: 14 },
    eyebrow: { color: "#72E7FF", fontSize: 10, fontWeight: 900, letterSpacing: 1.5, textTransform: "uppercase" },
    title: { margin: "7px 0", fontSize: "clamp(34px,6vw,62px)", lineHeight: 1.02 },
    muted: { color: "#8799AF", lineHeight: 1.55 },
    bigCreate: { padding: "15px 19px", borderRadius: 16, border: 0, background: "linear-gradient(135deg,#7C5CFF,#3B82F6,#22D3EE)", color: "white", fontWeight: 900, fontSize: 16, cursor: "pointer", whiteSpace: "normal", minHeight: 48 },
    heroActions: { display:"flex", flexDirection:"column", alignItems:"stretch", gap:8, minWidth:220, maxWidth:320 },
    heroSecondary: {color:"#DDE8FF",border:"1px solid rgba(148,163,184,.28)",borderRadius:12,padding:"11px 14px",fontWeight:750,textAlign:"center",textDecoration:"none"},
    heroHelp: {color:"#9BDFFF",borderRadius:12,padding:"9px 12px",fontWeight:700,textAlign:"center",textDecoration:"underline"},
    loadWarning: {display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",padding:15,background:"rgba(245,158,11,.09)",border:"1px solid rgba(245,158,11,.4)",borderRadius:14,color:"#FDE68A",marginBottom:14},
    metrics: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 14 },
    cardStats: { display: "flex", justifyContent: "space-between", gap: 10, color: "#9CB0C7", fontSize: 13, flexWrap: "wrap" },
    toolbar: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, margin: "16px 0", flexWrap: "wrap" },
    search: { flex: "1 1 260px", padding: 13, borderRadius: 14, border: "1px solid rgba(148,163,184,.15)", background: "#07101E", color: "white" },
    filters: { display: "flex", gap: 6, flexWrap: "wrap" },
    filter: { padding: "10px 12px", borderRadius: 999, border: "1px solid rgba(148,163,184,.12)", background: "rgba(255,255,255,.025)", color: "#8294AA", cursor: "pointer", fontWeight: 800 },
    filterActive: { color: "white", background: "rgba(124,92,255,.18)", borderColor: "rgba(114,231,255,.22)" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(285px,1fr))", gap: 14 },
    card: { minWidth: 0, position: "relative", padding: 18, borderRadius: 24, background: "linear-gradient(160deg,rgba(28,47,78,.84),rgba(12,23,41,.96))", border: "1px solid rgba(91,132,190,.24)", boxShadow: "0 16px 44px rgba(0,0,0,.20)", overflow: "visible" },
    cardFinished: { background: "linear-gradient(160deg,rgba(50,42,73,.92),rgba(15,18,30,.98))", border: "1px solid rgba(217,180,94,.34)", boxShadow: "inset 0 0 0 1px rgba(217,180,94,.05),0 14px 40px rgba(0,0,0,.24)" },
    cardTop: { display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 },
    badges: { display: "flex", gap: 6, flexWrap: "wrap" },
    badge: { padding: "5px 8px", borderRadius: 999, background: "rgba(34,211,238,.10)", color: "#8DEBFF", fontSize: 10, fontWeight: 900 },
    badgeSoft: { padding: "5px 8px", borderRadius: 999, background: "rgba(255,255,255,.055)", color: "#A6B5C9", fontSize: 10, fontWeight: 800 },
    finishedBadge: { padding: "5px 8px", borderRadius: 999, background: "linear-gradient(135deg,#C89035,#E7C46D)", color: "#17120A", fontSize: 10, fontWeight: 900 },
    draftBadge: { padding: "5px 8px", borderRadius: 999, background: "rgba(191,219,254,.14)", border:"1px solid rgba(191,219,254,.28)", color:"#DBEAFE", fontSize:10, fontWeight:850 },
    activeBadge: { padding: "5px 8px", borderRadius: 999, background: "rgba(52,211,153,.13)", border:"1px solid rgba(52,211,153,.32)", color:"#A7F3D0",fontSize:10,fontWeight:850 },
    menu: { border: 0, borderRadius: 10, background: "rgba(255,255,255,.06)", color: "#C5D0DD", cursor: "pointer", padding: "6px 9px" },
    menuPanel: { position: "absolute", right: 0, top: 34, zIndex: 30, width: 130, display: "grid", gap: 4, padding: 6, borderRadius: 13, background: "#0B1424", border: "1px solid rgba(148,163,184,.16)" },
    cardTitle: { fontSize: 25, margin: "18px 0 3px", overflowWrap: "anywhere" },
    date: { color: "#7F91A8", fontSize: 12 },
    progressLabel: { display: "flex", justifyContent: "space-between", margin: "18px 0 7px", color: "#8396AD", fontSize: 11 },
    progress: { height: 8, borderRadius: 999, background: "#07101E", overflow: "hidden" },
    progressFill: { height: "100%", borderRadius: 999, background: "linear-gradient(90deg,#3B82F6,#22D3EE)", transition: "width .25s ease" },
    progressFinished: { background: "linear-gradient(90deg,#B47A25,#F0D48A)" },
    open: { width: "100%", marginTop: 16, padding: 13, border: 0, borderRadius: 14, background: "linear-gradient(135deg,#3B82F6,#22D3EE)", color: "white", fontWeight: 1000, cursor: "pointer" },
    openFinished: { background: "linear-gradient(135deg,#B47A25,#E8C56C)", color: "#18120A" },
    empty: { marginTop: 20, padding: 30, textAlign: "center", color: "#C3D3E5", border: "1px dashed rgba(148,163,184,.3)", borderRadius: 20 },
    emptyLink: {display:"inline-block",marginTop:8,padding:"12px 18px",borderRadius:12,background:"#3B82F6",color:"#fff",textDecoration:"none",fontWeight:800},
    emptyReset: {padding:"12px 18px",borderRadius:12,background:"#172D4A",border:"1px solid #6887B5",color:"#fff",fontWeight:800,cursor:"pointer"},
};
Object.assign(s.metrics, {});
