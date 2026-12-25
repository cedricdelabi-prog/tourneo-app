"use client";
import {tr,trModele,useLangue} from "@/lib/langue";
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Equipe, Match } from '@/types';
import type { OptionsV2 } from '@/lib/options-v2';
import { nomParticipant } from '@/lib/rotation';
import { planifierMatchs, heureCreneau, affecterTerrain, terrainDisponible } from '@/lib/planning';
import { reperesAppel, type RepereAppel } from '@/lib/reperes-appel';
import AttenteParticipants from "@/components/AttenteParticipants";
import AppelTournoi from "@/components/AppelTournoi";
import { supabase } from '@/lib/supabase';
import {filtrerMatchsCockpit,statutMatchCockpit,prochainMatchPrioritaire,type FiltreMatchsCockpit} from '@/lib/cockpit-tournoi';
export default function PlanningTournoi({ simple=false, arbre=false, equipes, matchs, options, onChange, tournoiId, renderMatch, titreTour, detailsTour, valides = [] }: {
    simple?: boolean;
    arbre?: boolean;
    tournoiId?: string;
    equipes: Equipe[];
    matchs: Match[];
    options: OptionsV2;
    onChange: (m: Match[]) => void;
    renderMatch?: (match: Match, reperes: RepereAppel[]) => ReactNode;
    titreTour?: (tour: number) => string;
    detailsTour?: (tour: number) => ReactNode;
    valides?: readonly number[];
}) {
    useLangue();
    const [glisse, setGlisse] = useState<number | null>(null);
    const [rechercheMatch,setRechercheMatch]=useState('');
    const [statutChoisi,setStatutChoisi]=useState<FiltreMatchsCockpit>('tous');
    const [terrainChoisi,setTerrainChoisi]=useState<number|null>(null);
    const [matchCible,setMatchCible]=useState<number|null>(null);
    const [navigationRevision,setNavigationRevision]=useState(0);
    const [annonceId, setAnnonceId] = useState<number | null>(null), [copie, setCopie] = useState('');
    const [verification, setVerification] = useState<{
        cle: string;
        ids: string[] | null;
    }>({ cle: '', ids: null });
    const [revisionProfils, setRevisionProfils] = useState(0);
    const [verificationEnCours, setVerificationEnCours] = useState(false);
    const panneau = useRef<HTMLDivElement>(null);
    const boutonAnnonce = useRef<HTMLButtonElement>(null);
    const cleProfils = [...new Set(equipes.map(e => e.profilId || e.id).filter(id => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)))].sort().join(',');
    useEffect(() => {
        let actif = true;
        if (!cleProfils) {
            setVerification({ cle: cleProfils, ids: [] });
            setVerificationEnCours(false);
            return;
        }
        setVerificationEnCours(true);
        setVerification({ cle: cleProfils, ids: null });
        void (async () => {
            try {
                const r = await supabase.rpc('tourneo_profils_publics', { p_ids: cleProfils.split(',') }).select('id');
                if (actif)
                    setVerification({ cle: cleProfils, ids: r.error || !Array.isArray(r.data) ? null : r.data.map((p: {
                            id: string;
                        }) => p.id) });
            }
            catch {
                if (actif)
                    setVerification({ cle: cleProfils, ids: null });
            }
            finally {
                if (actif)
                    setVerificationEnCours(false);
            }
        })();
        return () => { actif = false; };
    }, [cleProfils, revisionProfils]);
    useEffect(() => {
        if (annonceId !== null)
            panneau.current?.focus();
    }, [annonceId]);
    // A reused planner must never keep filters from another tournament.
    useEffect(()=>{
        setRechercheMatch('');
        setStatutChoisi('tous');
        setTerrainChoisi(null);
        setMatchCible(null);
        setAnnonceId(null);
        setCopie('');
    },[tournoiId]);
    useEffect(()=>{
        const aller=(event:Event)=>{
            const id=(event as CustomEvent<{id:number}>).detail?.id;
            if(!Number.isSafeInteger(id)||!matchs.some(m=>m.id===id))return;
            setRechercheMatch('');setStatutChoisi('tous');setTerrainChoisi(null);
            setMatchCible(id);
            setNavigationRevision(revision=>revision+1);
        };
        window.addEventListener('tourneo:voir-match',aller);
        return()=>window.removeEventListener('tourneo:voir-match',aller);
    },[matchs]);
    useEffect(()=>{
        if(arbre||matchCible===null)return;
        const timer=window.setTimeout(()=>setMatchCible(null),4000);
        return()=>window.clearTimeout(timer);
    },[matchCible,arbre]);
    const profils = verification.cle === cleProfils && verification.ids !== null ? new Set(verification.ids) : null;
    const planning=useMemo(()=>planifierMatchs(matchs,options),[matchs,options]);
    const parId = new Map(matchs.map(m => [m.id, m]));
    const validesSet=useMemo(()=>new Set(valides),[valides]);
    const lignes=useMemo(()=>planning.flatMap(creneau=>{
        const match=parId.get(creneau.matchId);
        return match?[{match,creneau,statut:statutMatchCockpit(match,validesSet)}]:[];
    }),[planning,matchs,validesSet]);
    const filtresActifs=Boolean(rechercheMatch.trim())||statutChoisi!=='tous'||terrainChoisi!==null;
    const aTraiter=lignes.filter(ligne=>ligne.statut!=='valide').length;
    const comptes={
      aValider:lignes.filter(ligne=>ligne.statut==='aValider').length,
      saisieIncomplet:lignes.filter(ligne=>ligne.statut==='saisieIncomplet').length,
      aJouer:lignes.filter(ligne=>ligne.statut==='aJouer').length,
      valide:lignes.filter(ligne=>ligne.statut==='valide').length
    };
    const progression=matchs.length?Math.round(100*comptes.valide/matchs.length):0;
    function filtrerRapide(statut:FiltreMatchsCockpit){
      setRechercheMatch('');
      setTerrainChoisi(null);
      setStatutChoisi(actuel=>actuel===statut?'tous':statut);
    }
    function basculerMatchsATraiter(){
      if(statutChoisi==='aTraiter'){
        reinitialiserFiltres();
      }else{
        setRechercheMatch('');
        setTerrainChoisi(null);
        setStatutChoisi('aTraiter');
      }
    }
    const visibles=useMemo(()=>filtrerMatchsCockpit(lignes,statutChoisi,rechercheMatch,terrainChoisi,equipes),[lignes,statutChoisi,rechercheMatch,terrainChoisi,equipes]);
    function allerAuPremierMatchATraiter(){
      const premier=prochainMatchPrioritaire(lignes);
      if(!premier)return;
      setRechercheMatch('');
      setTerrainChoisi(null);
      setStatutChoisi('aTraiter');
      setMatchCible(premier.match.id);
      setNavigationRevision(revision=>revision+1);
    }
    const idsVisibles=new Set(visibles.map(ligne=>ligne.match.id));
    const cibleVisible=matchCible!==null&&idsVisibles.has(matchCible);
    // Run once per explicit navigation, not whenever scores or status counters rerender.
    useEffect(()=>{
      if(matchCible===null||!cibleVisible)return;
      const frame=window.requestAnimationFrame(()=>{
        const fiche=document.getElementById(`organisateur-match-${matchCible}`);
        if(!fiche)return;
        const reduireMouvement=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        fiche.scrollIntoView({behavior:arbre||reduireMouvement?'instant':'smooth',block:'center'});
        fiche.focus({preventScroll:true});
      });
      return()=>window.cancelAnimationFrame(frame);
    },[matchCible,cibleVisible,navigationRevision,arbre]);
    function reinitialiserFiltres(){setRechercheMatch('');setStatutChoisi('tous');setTerrainChoisi(null);}
    const etiquettes={tous:tr('Tous les matchs'),aTraiter:tr('Matchs à traiter'),aValider:tr('Scores à valider'),saisieIncomplet:tr('Scores incomplets'),aJouer:tr('À jouer'),valide:tr('Validés')};
    const etiquetteStatut=(statut:FiltreMatchsCockpit)=>etiquettes[statut];
    const nom = (id: string) => nomParticipant(id, equipes);
    function deplacer(id: number, cible: number) {
        const a = parId.get(id), b = parId.get(cible);
        if (filtresActifs || !a || !b || a.journee !== b.journee || id === cible || valides.includes(id) || valides.includes(cible))
            return;
        const tour = matchs.filter(m => m.journee === a.journee).sort((a, b) => (a.ordre ?? a.id) - (b.ordre ?? b.id));
        const destination = tour.findIndex(m => m.id === cible);
        tour.splice(tour.findIndex(m => m.id === id), 1);
        tour.splice(destination, 0, a);
        const ordre = new Map(tour.map((m, i) => [m.id, i]));
        onChange(matchs.map(m => ordre.has(m.id) ? { ...m, ordre: ordre.get(m.id) } : m));
    }
    function choisirTerrain(id: number, terrain?: number) {
        if (valides.includes(id))
            return;
        onChange(affecterTerrain(matchs, id, terrain));
    }
    const indexParId = new Map(planning.map((c, i) => [c.matchId, i]));
    const parTour = new Map<number, typeof planning>();
    for (const c of planning) {
        if (!parTour.has(c.journee))
            parTour.set(c.journee, []);
        parTour.get(c.journee)!.push(c);
    }
    const tours = [...parTour.keys()].filter(tour=>parTour.get(tour)!.some(c=>idsVisibles.has(c.matchId)));
    function retourArbre(){
        setMatchCible(null);
        setAnnonceId(null);
        window.requestAnimationFrame(()=>{
            const bouton=document.querySelector<HTMLElement>(`.tn-leaf button[data-match="${matchCible}"],.tn-node[data-match="${matchCible}"]`)
              ?? document.querySelector<HTMLElement>('.tn-switch button[aria-pressed=true]');
            bouton?.focus({preventScroll:true});
            bouton?.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});
        });
    }
    if(arbre&&!cibleVisible)return null;
    const aides=<>
    <details className="tourneo-workspace-help"><summary>{tr("Rep\u00E8res joueurs et fonctionnement des appels")}</summary><p>{tr("Un profil li\u00E9 ne garantit pas l\u2019installation de l\u2019application ni la r\u00E9ception d\u2019une alerte. \u00AB Annonce sur place \u00BB pr\u00E9pare un texte et permet un envoi distinct dans l\u2019activit\u00E9 Tourneo des profils \u00E9ligibles.")}</p><p>{tr("D\u00E9placez les rencontres dans un m\u00EAme tour avec les fl\u00E8ches ou la poign\u00E9e. Les temps de repos sont conserv\u00E9s. Le terrain se choisit dans la fiche ou en d\u00E9posant la poign\u00E9e sur une zone de terrain. Les matchs valid\u00E9s sont prot\u00E9g\u00E9s.")}</p><button type="button" disabled={verificationEnCours} onClick={() => setRevisionProfils(v => v + 1)}>{verificationEnCours ? tr('Vérification…') : tr('Vérifier les profils liés')}</button></details>
    <AttenteParticipants equipes={equipes} matchs={matchs} options={options} valides={valides}/>
    </>;
    return <section className="v2-planning tourneo-match-workspace">
    {arbre?<button type="button" className="tn-back" onClick={retourArbre}>{tr("Retour à l’arbre")}</button>:<>
    {simple?<div className="tn-simple-summary"><h2>{tr("Matchs et planning")}</h2>
      {aTraiter>0?<button type="button" onClick={allerAuPremierMatchATraiter}>{tr("Prochain match")}</button>:matchs.length>0&&<span>{tr("Tous les matchs sont validés.")}</span>}</div>:<>
    <header className="tourneo-match-summary"><div><span className="v2-eyebrow">{tr("Vue compl\u00E8te")}</span><h2>{tr("Matchs et planning")}</h2><p>{tr("Scores, terrains et appels r\u00E9unis au m\u00EAme endroit.")}</p></div><div className="tourneo-workspace-totals"><span>{matchs.length}{tr(" rencontres")}</span><span>{options.terrains}{tr(" terrain(s)")}</span><span>{planning.reduce((fin, c) => Math.max(fin, c.fin), 0)}{tr(" min estim\u00E9es")}</span></div></header>
    </>}
    {simple?<details className="tourneo-workspace-help"><summary>{tr("Participants et appels")}</summary>{aides}</details>:aides}
    {matchs.length>0&&<>
      {!simple&&<>
      <div className="tourneo-match-quickbar" aria-label={tr('Affichage rapide des matchs')}>
        <div className="tourneo-match-progress">
          <span role="status" aria-live="polite">{tr('Matchs à traiter')} : <strong>{aTraiter} / {matchs.length}</strong></span>
          <label htmlFor="tourneo-planning-progress">{trModele('{0}% des matchs validés',progression)}</label>
          <progress id="tourneo-planning-progress" max={matchs.length} value={comptes.valide}>{progression}%</progress>
          {aTraiter===0&&<p className="tourneo-planning-complete" role="status">{tr('Tous les matchs sont validés.')}</p>}
        </div>
        <div className="tourneo-match-quick-actions">
          {aTraiter>0&&<button type="button" onClick={allerAuPremierMatchATraiter}>{tr('Traiter le prochain match')}</button>}
          <button type="button" aria-pressed={statutChoisi==='aTraiter'} onClick={basculerMatchsATraiter}>
            {tr(statutChoisi==='aTraiter'?'Afficher tous les matchs':'Voir les matchs à traiter')}
          </button>
        </div>
      </div>
      <div className="tourneo-match-status-shortcuts" aria-label={tr('Filtres rapides des matchs')}>
        {([
          ['aValider',tr('Scores à valider'),comptes.aValider],
          ['saisieIncomplet',tr('Scores incomplets'),comptes.saisieIncomplet],
          ['aJouer',tr('À jouer'),comptes.aJouer]
        ] as const).map(([statut,libelle,nombre])=>
          <button key={statut} type="button" aria-pressed={statutChoisi===statut}
            onClick={()=>filtrerRapide(statut)} disabled={nombre===0&&statutChoisi!==statut}>
            <strong>{nombre}</strong><span>{libelle}</span>
          </button>)}
      </div>
      </>}
      {filtresActifs&&<div className="tourneo-filter-activebar">
        <span role="status" aria-live="polite">{trModele('{0} sur {1} rencontres affichées',visibles.length,matchs.length)}</span>
        <button type="button" onClick={reinitialiserFiltres}>{tr('Effacer les filtres')}</button>
      </div>}
      <details className="tourneo-match-filter-panel">
        <summary>{tr('Rechercher ou filtrer les matchs')}{filtresActifs&&<span> · {tr('Filtres actifs')}</span>}</summary>
        <div className="tourneo-match-filters" role="search" aria-label={tr('Filtres des rencontres')}>
          <label>{tr('Rechercher un match')}<input type="search" value={rechercheMatch} placeholder={tr('Nom du joueur, équipe ou numéro')} onChange={e=>setRechercheMatch(e.target.value)}/></label>
          <label>{tr('Statut des matchs')}<select value={statutChoisi} onChange={e=>setStatutChoisi(e.target.value as FiltreMatchsCockpit)}>
            <option value="tous">{tr('Tous les matchs')}</option>
            <option value="aTraiter">{tr('Matchs à traiter')}</option>
            <option value="aValider">{tr('Scores à valider')}</option>
            <option value="saisieIncomplet">{tr('Scores incomplets')}</option>
            <option value="aJouer">{tr('À jouer')}</option>
            <option value="valide">{tr('Validés')}</option>
          </select></label>
          <label>{tr('Filtrer par terrain')}<select value={terrainChoisi??'tous'} onChange={e=>setTerrainChoisi(e.target.value==='tous'?null:Number(e.target.value))}>
            <option value="tous">{tr('Tous les terrains')}</option>
            {Array.from({length:options.terrains},(_,i)=>i+1).map(n=><option value={n} key={n}>{trModele('Terrain {0}',n)}</option>)}
          </select></label>
          <div className="tourneo-match-filter-result"><span role="status" aria-live="polite">{trModele('{0} sur {1} rencontres affichées',visibles.length,matchs.length)}</span>
            {filtresActifs&&<button type="button" onClick={reinitialiserFiltres}>{tr('Effacer les filtres')}</button>}
          </div>
        </div>
      </details>
    </>}
    {filtresActifs&&<p className="tourneo-filter-reorder-hint">{tr('Réinitialisez les filtres pour modifier l’ordre des rencontres.')}</p>}
    {matchs.length>0&&!visibles.length&&<div className="tourneo-match-empty" role="status"><p>{statutChoisi==='aTraiter'&&aTraiter===0?tr('Tous les matchs sont validés.'):tr('Aucun match ne correspond aux filtres sélectionnés.')}</p><button type="button" onClick={reinitialiserFiltres}>{tr('Afficher tous les matchs')}</button></div>}
    {!matchs.length && <p>{tr("Aucune rencontre g\u00E9n\u00E9r\u00E9e pour le moment.")}</p>}
    </>}
    {tours.filter(tour=>!arbre||parId.get(matchCible!)?.journee===tour).map(tour => <section className="tourneo-unified-round" key={tour}><header className="tourneo-unified-round-heading"><div><span className="v2-eyebrow">{tr("Calendrier")}</span><h2>{titreTour?.(tour) || trModele("Tour {0}", tour)}</h2>{detailsTour?.(tour)}</div><span>{parTour.get(tour)!.filter(c=>idsVisibles.has(c.matchId)).length}{tr(" match(s)")}</span></header>
      {!arbre && options.terrains > 1 && <div className={`tourneo-court-lanes${glisse !== null ? ' is-active' : ''}`} role="group" aria-label={tr("Affecter un terrain par glisser-déposer")}>{Array.from({ length: options.terrains }, (_, i) => i + 1).map(terrain => <div key={terrain} onDragOver={e => { if (glisse !== null) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        } }} onDrop={e => { e.preventDefault(); e.stopPropagation(); if (glisse !== null)
            choisirTerrain(glisse, terrain); setGlisse(null); }}><strong>{tr("Terrain ")}{terrain}</strong><small>{tr("D\u00E9poser un match")}</small></div>)}</div>}
      <div className="tourneo-unified-match-list">{parTour.get(tour)!.filter(c=>arbre?c.matchId===matchCible:idsVisibles.has(c.matchId)).map(c => {
                const m = parId.get(c.matchId)!;
                const index = indexParId.get(m.id)!;
                const avant = planning[index - 1], apres = planning[index + 1];
                const reperes = reperesAppel(m, equipes, profils);
                const texte = `Match sur le terrain ${c.terrain} : ${nom(m.equipe1Id)} contre ${nom(m.equipe2Id)}.`;
                return <article id={`organisateur-match-${m.id}`} tabIndex={-1} data-cible={matchCible===m.id?'true':undefined} className={`tourneo-unified-match${statutMatchCockpit(m,validesSet)==='valide' ? ' is-validated' : ''}${glisse === m.id ? ' is-dragging' : ''}`} key={m.id} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (glisse !== null)
                    deplacer(glisse, m.id); setGlisse(null); }}>
          <div className="tourneo-unified-match-toolbar">
            <span className="tourneo-match-status" data-statut={statutMatchCockpit(m,validesSet)}>{etiquetteStatut(statutMatchCockpit(m,validesSet))}</span>
            <div className="tourneo-match-schedule"><span>{trModele('Terrain {0}',c.terrain)} · {heureCreneau(c.debut,options.depart)} <small>{tr('estimé')}</small></span></div>
            <details className="tourneo-match-advanced">
              <summary>{tr("Options du match")}</summary>
              <div className="tourneo-match-advanced-content">
                <label className="tourneo-terrain-select"><span>{tr("Terrain")}</span>
                  <select aria-label={trModele("Terrain du match {0}",m.id)} value={terrainDisponible(m.terrain,options.terrains)?String(m.terrain):'auto'} disabled={valides.includes(m.id)} onChange={e=>choisirTerrain(m.id,e.target.value==='auto'?undefined:Number(e.target.value))}>
                    <option value="auto">{tr("Auto · ")}{c.terrain}</option>
                    {Array.from({length:options.terrains},(_,i)=>i+1).map(n=><option key={n} value={n}>{tr("Terrain ")}{n}</option>)}
                  </select>
                </label>
                {m.terrain!==undefined&&!terrainDisponible(m.terrain,options.terrains)&&<small>{tr("Ancien terrain indisponible · calcul automatique")}</small>}
                <div className="tourneo-unified-match-controls">
                  <span className="tourneo-drag-handle" draggable={!filtresActifs&&!valides.includes(m.id)}
                    onDragStart={e=>{if(valides.includes(m.id))e.preventDefault();else setGlisse(m.id);}}
                    onDragEnd={()=>setGlisse(null)} title={tr("Glisser pour réorganiser les matchs du tour")}>
                    <svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor" aria-hidden="true">{[4,10,16].flatMap(y=>[4,10].map(x=><circle key={`${x}:${y}`} cx={x} cy={y} r="1.3"/>))}</svg>
                  </span>
                  <button type="button" aria-label={tr("Avancer le match")} disabled={filtresActifs||valides.includes(m.id)||!avant||avant.journee!==m.journee||valides.includes(avant.matchId)} onClick={()=>deplacer(m.id,avant.matchId)}>↑</button>
                  <button type="button" aria-label={tr("Reculer le match")} disabled={filtresActifs||valides.includes(m.id)||!apres||apres.journee!==m.journee||valides.includes(apres.matchId)} onClick={()=>deplacer(m.id,apres.matchId)}>↓</button>
                  <button type="button" className="tourneo-open-call" aria-expanded={annonceId===m.id}
                    aria-controls={annonceId===m.id?`annonce-${m.id}`:undefined}
                    onClick={e=>{boutonAnnonce.current=e.currentTarget;setAnnonceId(annonceId===m.id?null:m.id);setCopie('');}}>
                    {tr("Annonce sur place")}
                  </button>
                </div>
              </div>
            </details>
          </div>
          <div className="tourneo-unified-match-content">{renderMatch ? renderMatch(m, reperes) : <><h3>{nom(m.equipe1Id)} — {nom(m.equipe2Id)}</h3><div className="tourneo-player-markers">{reperes.map(r => <span key={r.id} className={`tourneo-player-marker is-${r.statut}`}>{r.nom} · {r.statut === 'profil' ? tr('Profil lié') : r.statut === 'sur_place' ? tr('Sans profil lié') : tr('Profil non vérifié')}</span>)}</div></>}</div>
          {annonceId === m.id && <div id={`annonce-${m.id}`} ref={panneau} tabIndex={-1} className="tourneo-announcement v2-no-print"><strong>{tr("Annonce \u00E0 faire sur place")}</strong><p>{tr(texte)}</p><p className="tourneo-announcement-warning">{tr("Cette annonce et sa copie n\u2019envoient aucune notification. L\u2019envoi dans Tourneo se fait s\u00E9par\u00E9ment ci-dessous.")}</p><button type="button" onClick={async () => { try {
                    await navigator.clipboard.writeText(texte);
                    setCopie('Texte copié uniquement : cette copie n’a envoyé aucune notification.');
                }
                catch {
                    setCopie('Copie indisponible : sélectionnez le texte pour le copier.');
                } }}>{tr("Copier l\u2019annonce")}</button><button type="button" onClick={() => { setAnnonceId(null); boutonAnnonce.current?.focus(); }}>{tr("Fermer")}</button>{copie && <p role="status">{copie}</p>}{tournoiId && <AppelTournoi key={`${tournoiId}:${m.id}`} tournoiId={tournoiId} matchId={m.id}/>}</div>}
        </article>;
            })}</div>
    </section>)}
    {arbre?<button type="button" className="tn-back" onClick={retourArbre}>{tr("Retour à l’arbre")}</button>:<p className="tourneo-planning-footnote">{tr("Horaires estim\u00E9s : attendez l\u2019appel de l\u2019organisateur pour rejoindre le terrain.")}</p>}
  </section>;
}
