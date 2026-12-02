"use client";
import ChampDate from '@/components/ChampDate';
import {tr,trModele,useLangue,localeFormat} from "@/lib/langue";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { libelleSport } from "@/lib/libelles-sports";
import TourneoNav from "@/components/TourneoNav";
import Link from "next/link";
import { statistiquesTournois, bornesStatistiques, csvStatistiques, avisStatistiques, type TournoiStat } from "@/lib/statistiques";
type Evaluation = {
    tournoi_id: string;
    note: number;
    commentaire: string;
};

export default function Statistiques() {
    useLangue();
    const [tournois, setTournois] = useState<TournoiStat[]>([]), [avis, setAvis] = useState<Evaluation[]>([]);
    const [du, setDu] = useState(""), [au, setAu] = useState(""), [sport, setSport] = useState("");
    const [erreur, setErreur] = useState(""), [pret, setPret] = useState(false);
    const [chargement, setChargement] = useState(true), [revision, setRevision] = useState(0);
    const [avisDisponibles,setAvisDisponibles]=useState(false);
    const [actualiseA,setActualiseA]=useState<number|null>(null);
    const [limiteAvis,setLimiteAvis]=useState(12);
    const [editionA,setEditionA]=useState("");
    const [suiviComplet,setSuiviComplet]=useState(false);
    const [editionB,setEditionB]=useState("");
    const verrou=useRef(false);
    useEffect(() => {
        let actif = true;verrou.current=true;
        setChargement(true);setPret(false);setAvisDisponibles(false);setActualiseA(null);setTournois([]);setAvis([]);
        setErreur("");
        void (async () => {
            try {
                const { data,error } = await supabase.auth.getUser();
                if(!actif)return;
                if(error&&error.name!=='AuthSessionMissingError'&&error.status!==401)throw error;
                if (!data.user) {
                    window.location.href = '/login';
                    return;
                }
                // Paginate rather than silently truncating organizers with >1,000 tournaments.
                const ts: TournoiStat[] = [];
                for (let debut = 0;; debut += 500) {
                    const r = await supabase.from('tournois').select('id,nom,sport,created_at,donnees').eq('user_id', data.user.id).order('id').range(debut, debut + 499);
                    if (!actif)
                        return;
                    if (r.error) {
                        setErreur('Impossible de charger vos statistiques.');
                        return;
                    }
                    ts.push(...r.data);
                    if (r.data.length < 500)
                        break;
                }
                const evaluations: Evaluation[] = [];
                let avisComplets=true;
                for (let debut = 0;; debut += 500) {
                    const r = await supabase.from('tourneo_evaluations').select('tournoi_id,note,commentaire').order('tournoi_id').order('user_id').range(debut, debut + 499);
                    if (!actif)
                        return;
                    if (r.error) {
                        avisComplets=false;
                        setErreur('Statistiques chargées ; les évaluations sont momentanément indisponibles.');
                        break;
                    }
                    evaluations.push(...r.data);
                    if (r.data.length < 500)
                        break;
                }
                if (actif) {
                    setTournois(ts);
                    setAvis(avisComplets?evaluations:[]);
                    setAvisDisponibles(avisComplets);setActualiseA(Date.now());
                    setPret(true);
                }
            }
            catch {
                if (actif)
                    setErreur('Chargement impossible. Vérifiez votre connexion et réessayez.');
            }
            finally {
                if (actif){verrou.current=false;setChargement(false);}
            }
        })();
        return () => { actif = false; };
    }, [revision]);
    const periodeInvalide = Boolean(du && au && du > au);
    const retenus = useMemo(() => tournois.filter(t => !periodeInvalide && (!sport || t.sport === sport) && (!du || Date.parse(t.created_at) >= Date.parse(`${du}T00:00:00`)) && (!au || Date.parse(t.created_at) <= Date.parse(`${au}T23:59:59.999`))), [tournois, sport, du, au, periodeInvalide]);
    const stats = useMemo(() => statistiquesTournois(retenus), [retenus]);
    const editions=useMemo(()=>[...retenus].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||a.id.localeCompare(b.id)),[retenus]);
    const comparaison=useMemo(()=>{
      if(!editionA||!editionB||editionA===editionB)return null;
      const a=editions.find(t=>t.id===editionA),b=editions.find(t=>t.id===editionB);
      return a&&b?[statistiquesTournois([a]),statistiquesTournois([b])]:null;
    },[editions,editionA,editionB]);
    const nomsTournois=useMemo(()=>new Map(retenus.map(t=>[t.id,t.nom])),[retenus]);
    const evaluations=useMemo(()=>avisStatistiques(avis,new Set(nomsTournois.keys())),[avis,nomsTournois]);
    useEffect(()=>{setLimiteAvis(12);setSuiviComplet(false);},[du,au,sport,revision]);
    const donneesDisponibles=pret&&!chargement&&!periodeInvalide;
    function actualiser(){if(verrou.current)return;verrou.current=true;setPret(false);setChargement(true);setRevision(v=>v+1);}
    function choisirPeriode(periode:'mois'|'annee'){const b=bornesStatistiques(periode);setDu(b.du);setAu(b.au);}
    const mois=bornesStatistiques('mois'),annee=bornesStatistiques('annee');
    const periodeActive=du===mois.du&&au===mois.au?'mois':du===annee.du&&au===annee.au?'annee':!du&&!au?'toutes':'personnalisee';
    const [exportMessage,setExportMessage]=useState('');
    const [triAvis,setTriAvis]=useState<'tous'|'positifs'|'ameliorer'>('tous');
    const avisFiltres=useMemo(()=>evaluations.filter(a=>triAvis==='tous'||(triAvis==='positifs'?a.note>=4:a.note<=3)),[evaluations,triAvis]);
    useEffect(()=>setLimiteAvis(12),[triAvis]);
    const moyenne = evaluations.length ? (evaluations.reduce((s, a) => s + a.note, 0) / evaluations.length).toFixed(1) : '—';
    function exporter() {
        if(!donneesDisponibles||!retenus.length)return;
        const lignes = [[tr('Discipline'),tr('Tournois'),tr('Participations'),tr('Matchs programmés'),tr('Matchs validés')], ...stats.sports.map(s => [tr(libelleSport(s.sport)), s.tournois, s.participations, s.matchs, s.valides]),[tr('Total'),stats.tournois,stats.participations,stats.matchs,stats.valides]];
        const rapport=[...lignes,[],[tr('Créés à partir du'),du||tr('Toutes les dates')],[tr('Jusqu’au'),au||tr('Toutes les dates')],[tr('Discipline'),sport?tr(libelleSport(sport)):tr('Toutes les disciplines')],[tr('Terminés'),stats.termines],[tr('Brouillons'),stats.brouillons],[tr('En cours'),stats.enCours],[tr('Résultats à valider'),stats.aValider],[tr('Scores incomplets'),stats.incomplets],[tr('Matchs à jouer'),stats.aJouer],[tr('Avis participants'),avisDisponibles?evaluations.length:tr('État non vérifié')],[tr('Note moyenne'),avisDisponibles&&evaluations.length?moyenne:'—']];
        setExportMessage("");
        try{
        const url = URL.createObjectURL(new Blob([csvStatistiques(rapport)], { type: 'text/csv;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tourneo-statistiques'+(du?'_'+du:'')+(au?'_'+au:'')+'.csv';
        document.body.appendChild(a);a.click();a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        }catch{setExportMessage("Export indisponible. Réessayez.");}
    }
    const indicateurs = [
        { label: 'Tournois', valeur: stats.tournois, detail: 'sur la période', accent: 'blue' },
        { label: 'Terminés', valeur: stats.termines, detail: 'résultats validés', accent: 'teal' },
        { label: 'Brouillons', valeur: stats.brouillons, detail: 'à préparer', accent: 'purple' },
        { label: 'En cours', valeur: stats.enCours, detail: 'tournois non terminés', accent: 'blue' },
        { label: 'Participations', valeur: stats.participations, detail: 'places dans vos tournois', accent: 'blue' },
        { label: 'Matchs validés', valeur: `${stats.valides} / ${stats.matchs}`, detail: 'rencontres programmées', accent: 'teal' },
        { label: 'Progression', valeur: `${stats.tauxValidation} %`, detail: 'de matchs validés', accent: 'purple' },
        { label: 'Avis participants', valeur: avisDisponibles&&evaluations.length ? `${moyenne} / 5` : '—', detail: !avisDisponibles?'État non vérifié':evaluations.length ? trModele('{0} avis reçu(s)',evaluations.length) : 'Pas encore d’avis', accent: 'amber' },
    ];
    return <main className="v2-page tournoi-statistiques"><div className="v2-shell"><TourneoNav />
    <header className="stats-page-heading"><div><span className="v2-eyebrow">{tr("Votre activit\u00E9 en chiffres")}</span><h1>{tr("Mes statistiques")}</h1><p>{tr("Un aper\u00E7u de vos tournois et des retours de vos participants.")}</p></div><div className="stats-actions"><button type="button" className="tourneo-explicit-action tourneo-action-secondary" disabled={chargement} onClick={actualiser}>{tr("Actualiser")}</button><button type="button" className="tourneo-explicit-action" disabled={!donneesDisponibles || !retenus.length} onClick={exporter}>{tr("Exporter CSV")}</button><button type="button" className="tourneo-explicit-action tourneo-action-secondary" disabled={!donneesDisponibles} onClick={() => window.print()}>{tr("Imprimer")}</button></div></header>
    <section className="v2-card stats-filter-card" aria-label={tr("Filtrer les statistiques")}><div className="stats-period-shortcuts" role="group" aria-label={tr("Période des statistiques")}><button type="button" aria-pressed={periodeActive==="mois"} onClick={()=>choisirPeriode("mois")}>{tr("Ce mois-ci")}</button><button type="button" aria-pressed={periodeActive==="annee"} onClick={()=>choisirPeriode("annee")}>{tr("Cette année")}</button><button type="button" aria-pressed={periodeActive==="toutes"} onClick={()=>{setDu("");setAu("");}}>{tr("Toutes les dates")}</button></div><div className="stats-filters">
      <label htmlFor="stats-du">{tr("Cr\u00E9\u00E9s \u00E0 partir du")}<ChampDate id="stats-du" type="date" value={du} max={au || undefined} onChange={e => setDu(e.target.value)}/></label>
      <label htmlFor="stats-au">{tr("Jusqu\u2019au")}<ChampDate id="stats-au" type="date" min={du || undefined} value={au} onChange={e => setAu(e.target.value)}/></label>
      <label htmlFor="stats-sport">{tr("Discipline")}<select id="stats-sport" value={sport} onChange={e => setSport(e.target.value)}><option value="">{tr("Toutes les disciplines")}</option>{[...new Set(tournois.map(t => t.sport))].sort((a, b) => libelleSport(a).localeCompare(libelleSport(b))).map(s => <option key={s} value={s}>{tr(libelleSport(s))}</option>)}</select></label>
      <button type="button" className="stats-reset" disabled={!du && !au && !sport} onClick={() => { setDu(''); setAu(''); setSport(''); }}>{tr("R\u00E9initialiser")}</button>
    </div>{periodeInvalide && <p role="alert" className="v2-alert">{tr("La date de fin doit suivre la date de d\u00E9but.")}</p>}</section>
    {exportMessage&&<p role="alert">{tr(exportMessage)}</p>}
    {tr(erreur) && <div role="alert" className="stats-error">{tr(erreur)}<button type="button" disabled={chargement} onClick={actualiser}>{tr("R\u00E9essayer")}</button></div>}
    {chargement && <p role="status" className="stats-loading">{tr("Chargement de vos statistiques\u2026")}</p>}
    {actualiseA!==null&&<p className="stats-freshness">{trModele("Dernière actualisation : {0}",new Date(actualiseA).toLocaleTimeString(localeFormat(),{hour:"2-digit",minute:"2-digit"}))}</p>}
    {donneesDisponibles&&<p role="status" className="stats-freshness">{trModele("{0} tournoi(s) affiché(s)",retenus.length)}</p>}
    <section className="stats-metrics" aria-label={tr("Indicateurs de vos tournois")} aria-busy={chargement}>
      {indicateurs.map(i => <article key={i.label} className={`stats-metric stats-accent-${i.accent}`}><span className="stats-metric-label">{tr(i.label)}</span><strong className="stats-metric-value">{donneesDisponibles ? i.valeur : '—'}</strong><span className="stats-metric-detail">{tr(i.detail)}</span>{donneesDisponibles&&i.label === 'Progression' && <div className="stats-progress" role="progressbar" aria-label={tr("Matchs validés")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats.tauxValidation}><span style={{ width: `${stats.tauxValidation}%` }}/></div>}</article>)}
    </section>
    <p className="stats-explanation">{tr("Une participation correspond \u00E0 une place dans un tournoi. Une \u00E9quipe compte pour une place.")}</p>
    {donneesDisponibles&&stats.aSuivre.length>0&&<section className="v2-card" aria-labelledby="stats-suivi">
      <div className="stats-section-heading"><div><h2 id="stats-suivi">{tr("Tournois à suivre")}</h2><p>{tr("Retrouvez les rencontres restantes et les scores à vérifier.")}</p></div></div>
      <div className="stats-metrics" aria-label={tr("Rencontres à traiter")}>
        {([{label:"Résultats à valider",valeur:stats.aValider},{label:"Scores incomplets",valeur:stats.incomplets},{label:"Matchs à jouer",valeur:stats.aJouer}]).map(i=><article key={i.label} className="stats-metric"><span className="stats-metric-label">{tr(i.label)}</span><strong className="stats-metric-value">{i.valeur}</strong></article>)}
      </div>
      <details className="tourneo-optional-panel"><summary>{trModele("Voir les {0} tournoi(s) à suivre",stats.aSuivre.length)}</summary>
        <div style={{display:"grid",gap:12}}>{(suiviComplet?stats.aSuivre:stats.aSuivre.slice(0,5)).map(t=><article key={t.id} style={{padding:"12px 0",borderBottom:"1px solid currentColor"}}>
          <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:8}}><strong style={{overflowWrap:"anywhere",minWidth:0}}>{t.nom}</strong><Link className="tourneo-explicit-action tourneo-action-secondary" href={`/tournoi/${encodeURIComponent(t.id)}`}>{tr("Ouvrir le tournoi")}</Link></div>
          <p>{trModele("{0} à valider · {1} incomplet(s) · {2} à jouer",t.aValider,t.incomplets,t.aJouer)}</p>
        </article>)}</div>
        {stats.aSuivre.length>5&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" aria-expanded={suiviComplet} onClick={()=>setSuiviComplet(v=>!v)}>{tr(suiviComplet?"Afficher moins":"Afficher tous les tournois")}</button>}
      </details>
    </section>}
    {donneesDisponibles&&editions.length>=2&&<section className="v2-card" aria-labelledby="stats-comparaison"><h2 id="stats-comparaison">{tr("Comparer deux éditions")}</h2><p>{tr("Choisissez deux tournois de la sélection pour comparer leurs chiffres.")}</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:12}}>
      <label>{tr("Première édition")}<select value={editions.some(t=>t.id===editionA)?editionA:""} onChange={e=>setEditionA(e.target.value)}><option value="">{tr("Choisir un tournoi")}</option>{editions.map(t=><option disabled={t.id===editionB} key={t.id} value={t.id}>{t.nom} · {new Date(t.created_at).toLocaleDateString(localeFormat())}</option>)}</select></label>
      <label>{tr("Deuxième édition")}<select value={editions.some(t=>t.id===editionB)?editionB:""} onChange={e=>setEditionB(e.target.value)}><option value="">{tr("Choisir un tournoi")}</option>{editions.map(t=><option disabled={t.id===editionA} key={t.id} value={t.id}>{t.nom} · {new Date(t.created_at).toLocaleDateString(localeFormat())}</option>)}</select></label>
      </div>{comparaison&&<div style={{overflowX:"auto"}}><table className="stats-table"><thead><tr><th scope="col">{tr("Indicateurs")}</th><th scope="col">{tr("Première édition")}</th><th scope="col">{tr("Deuxième édition")}</th></tr></thead><tbody>{([["Participations","participations"],["Matchs programmés","matchs"],["Matchs validés","valides"],["Progression","tauxValidation"]] as const).map(([label,cle])=><tr key={cle}><th scope="row">{tr(label)}</th>{comparaison.map((v,i)=><td key={i}>{v[cle]}{cle==="tauxValidation"?" %":""}</td>)}</tr>)}</tbody></table></div>}</section>}
    <section className="v2-card stats-discipline"><div className="stats-section-heading"><div><h2>{tr("Par discipline")}</h2><p>{tr("Comparez l\u2019activit\u00E9 de vos diff\u00E9rents sports.")}</p></div><span className="stats-count">{donneesDisponibles?stats.sports.length:'—'}{tr(" discipline(s)")}</span></div>
      {!donneesDisponibles||!stats.sports.length ? <div className="stats-empty">{donneesDisponibles ? tr('Aucun tournoi pour ces filtres.') : tr('Vos disciplines apparaîtront ici.')}</div> : <><div className="stats-sport-cards">{stats.sports.map(s=><article key={s.sport} className="stats-sport-card"><h3>{tr(libelleSport(s.sport))}</h3><dl><div><dt>{tr("Tournois")}</dt><dd>{s.tournois}</dd></div><div><dt>{tr("Participations")}</dt><dd>{s.participations}</dd></div><div><dt>{tr("Matchs validés")}</dt><dd>{s.valides} / {s.matchs}</dd></div></dl><div className="stats-sport-progress"><span>{tr("Avancement")}</span><strong>{s.matchs?Math.round(s.valides/s.matchs*100):0} %</strong></div><progress max={Math.max(1,s.matchs)} value={s.valides} aria-label={tr("Matchs validés")}/></article>)}</div><div className="stats-table-scroll"><table className="stats-table"><caption className="stats-sr-only">{tr("Tournois, participations et matchs valid\u00E9s par discipline")}</caption><thead><tr><th scope="col">{tr("Discipline")}</th><th scope="col">{tr("Tournois")}</th><th scope="col">{tr("Participations")}</th><th scope="col">{tr("Matchs valid\u00E9s")}</th><th scope="col">{tr("Avancement")}</th></tr></thead><tbody>{stats.sports.map(s => <tr key={s.sport}><th scope="row"><span className="stats-sport-dot"/>{tr(libelleSport(s.sport))}</th><td>{s.tournois}</td><td>{s.participations}</td><td><strong>{s.valides}</strong><span className="stats-table-muted"> / {s.matchs}</span></td><td><div className="stats-table-progress"><span style={{ width: `${s.matchs ? Math.round(s.valides / s.matchs * 100) : 0}%` }}/></div><small>{s.matchs ? Math.round(s.valides / s.matchs * 100) : 0} %</small></td></tr>)}</tbody></table></div></>}
    </section>
    <section className="v2-card"><div className="stats-section-heading"><div><h2>{tr("Retours des participants")}</h2><p>{tr("Les avis re\u00E7us sur vos tournois de la p\u00E9riode.")}</p></div>{donneesDisponibles&&avisDisponibles&&evaluations.length > 0 && <span className="stats-rating">{moyenne}<small> / 5</small></span>}</div>
      {donneesDisponibles&&avisDisponibles&&evaluations.length>0&&<div className="stats-period-shortcuts" role="group" aria-label={tr("Filtrer les avis")}>{([["tous","Tous les avis"],["positifs","4–5 étoiles"],["ameliorer","1–3 étoiles"]] as const).map(([filtre,label])=><button type="button" key={filtre} aria-pressed={triAvis===filtre} onClick={()=>setTriAvis(filtre)}>{tr(label)}</button>)}</div>}
      <div className="stats-reviews">{donneesDisponibles&&avisDisponibles&&avisFiltres.slice(0,limiteAvis).map((a, i) => <article className="stats-review" key={`${a.tournoi_id}:${i}`}><div><strong>{nomsTournois.get(a.tournoi_id)}</strong><span className="stats-review-score">{a.note} / 5</span></div><p>{a.commentaire || tr('Sans commentaire')}</p></article>)}</div>
      {donneesDisponibles&&avisDisponibles&&avisFiltres.length>limiteAvis&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>setLimiteAvis(v=>v+12)}>{tr("Voir plus d’avis")}</button>}
      {donneesDisponibles&&avisDisponibles&&evaluations.length>0&&!avisFiltres.length&&<p role="status">{tr("Aucun avis pour ce filtre.")}</p>}
      {donneesDisponibles&&!avisDisponibles&&<p role="status">{tr("Les avis ne sont pas disponibles actuellement.")}</p>}
      {donneesDisponibles&&avisDisponibles&&!evaluations.length && <div className="stats-empty"><strong>{tr("Pas encore de retour")}</strong><p>{tr("Les avis des participants appara\u00EEtront ici apr\u00E8s vos tournois.")}</p></div>}
    </section>
  </div></main>;
}
