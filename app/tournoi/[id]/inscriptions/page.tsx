"use client";
import {CommandeAnnulation} from "@/components/AnnulationTournoi";
import {urlPubliqueTournoi} from '@/lib/url-publique';
import ChampEntier from '@/components/ChampEntier';
import ChampDate from '@/components/ChampDate';
import {tr,trModele,useLangue} from "@/lib/langue";
import {signerPublication} from "@/lib/marque-tourneo";
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from '@/lib/supabase';
import TourneoNav from '@/components/TourneoNav';
import PublicationAnnuaire from '@/components/PublicationAnnuaire';
import PointageQrInscription from '@/components/PointageQrInscription';
import { erreurInscriptions, STATUTS_INSCRIPTION, type Inscription, type StatutInscription } from '@/lib/inscriptions';
export default function GestionInscriptions() {
    useLangue();
    const { id } = useParams<{
        id: string;
    }>();
    const [nom, setNom] = useState('');
    const [demarre, setDemarre] = useState(false);
    const [lignes, setLignes] = useState<Inscription[]>([]);
    const [ouvert, setOuvert] = useState(false);
    const [capacite, setCapacite] = useState(32);
    const [echeance, setEcheance] = useState('');
    const [validation, setValidation] = useState(true);
    const [message, setMessage] = useState('');
    const [erreur, setErreur] = useState('');
    const [occupe, setOccupe] = useState(false);
    const [lien, setLien] = useState('');
    const [publication, setPublication] = useState<{ouvert:boolean;echeance:string|null}|null>(null);
    const [partageMessage,setPartageMessage]=useState('');
    const [filtre, setFiltre] = useState('tous');
    const verrouAction=useRef(false);
    const qrInscription=useRef<HTMLDivElement>(null);
    async function charger() {
      try{
        const { data: auth } = await supabase.auth.getUser();
        if (!auth.user) {
            window.location.href = '/login';
            return;
        }
        const tournoi = await supabase.from('tournois').select('nom,donnees').eq('id', id).eq('user_id', auth.user.id).single();
        if (tournoi.error) {
            setLien('');setPublication(null);
            setErreur('Tournoi introuvable ou accès organisateur requis.');
            return;
        }
        setNom(tournoi.data.nom);
        setDemarre(Boolean(tournoi.data.donnees?.cree));
        const [config, inscriptions] = await Promise.all([supabase.from('tourneo_inscriptions_config').select('*').eq('tournoi_id', id).maybeSingle(), supabase.from('tourneo_inscriptions').select('id,nom,statut,present,joueurs,type_participant,created_at').eq('tournoi_id', id).order('created_at')]);
        if (config.error || inscriptions.error) {
            setLien('');setPublication(null);
            setErreur(erreurInscriptions((config.error || inscriptions.error)!.message));
            return;
        }
        setPublication(config.data?{ouvert:config.data.ouvert,echeance:config.data.echeance}:null);
        setLien(urlPubliqueTournoi(id,'inscriptions'));
        if (config.data) {
            setOuvert(config.data.ouvert);
            setCapacite(config.data.capacite);
            setValidation(config.data.validation_manuelle);
            setEcheance(config.data.echeance ? new Date(new Date(config.data.echeance).getTime() - new Date(config.data.echeance).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
        } else {setOuvert(false);setCapacite(32);setValidation(true);setEcheance('');}
        setLignes(inscriptions.data || []);
        setErreur('');
      }catch{setLien('');setPublication(null);setErreur('Vérifiez votre connexion et réessayez.');}
    }
    useEffect(() => { setLien('');setPublication(null);setPartageMessage('');void charger(); }, [id]);
    async function copierInscription(){
      if(!lien)return;
      try{await navigator.clipboard.writeText(lien);setPartageMessage('Lien copié.');}
      catch{setPartageMessage('Copiez le lien ci-dessus.');}
    }
    function telechargerQr(){
      if(!lien)return;
      const svg=qrInscription.current?.querySelector('svg');
      if(!svg)return;
      try{
        const copie=svg.cloneNode(true) as SVGSVGElement;
        copie.setAttribute('xmlns','http://www.w3.org/2000/svg');
        copie.setAttribute('width','1024');copie.setAttribute('height','1024');
        copie.removeAttribute('style');
        const fichier=new Blob([new XMLSerializer().serializeToString(copie)],{type:'image/svg+xml;charset=utf-8'});
        const url=URL.createObjectURL(fichier),a=document.createElement('a');
        a.href=url;a.download='tourneo-qr-inscription.svg';document.body.appendChild(a);a.click();a.remove();
        window.setTimeout(()=>URL.revokeObjectURL(url),1000);
        setPartageMessage('QR code téléchargé.');
      }catch{setPartageMessage('Téléchargement impossible. Réessayez.');}
    }
    async function partagerInscription(){
      if(!lien)return;
      if(typeof navigator.share==='function'){
        try{await navigator.share({title:nom?nom+' · Tourneo':'Tourneo',text:signerPublication(tr('Inscriptions en ligne'),tr),url:lien});return;}
        catch(e){if(e instanceof Error&&e.name==='AbortError')return;}
      }
      await copierInscription();
    }
    const inscriptionsOuvertes=Boolean(!demarre&&publication?.ouvert&&(!publication.echeance||Date.parse(publication.echeance)>Date.now()));
    async function enregistrer(event: React.FormEvent) {
        event.preventDefault();
        if(verrouAction.current)return;
        verrouAction.current=true;setOccupe(true);
        setMessage('');setErreur('');
        try{
        const { error } = await supabase.rpc('tourneo_configurer_inscriptions', { p_tournoi: id, p_ouvert: ouvert, p_capacite: capacite, p_echeance: echeance ? new Date(echeance).toISOString() : null, p_validation: validation });
        if (error)
            setErreur(erreurInscriptions(error.message));
        else {
            setMessage('Paramètres enregistrés.');
            await charger();
        }
        }catch{setErreur('Vérifiez votre connexion et réessayez.');}
        finally{verrouAction.current=false;setOccupe(false);}
    }
    async function traiter(ligne: Inscription, statut: StatutInscription, present = ligne.present) {
        if(verrouAction.current)return;
        verrouAction.current=true;setOccupe(true);
        setErreur('');setMessage('');
        try{
        const { error } = await supabase.rpc('tourneo_traiter_inscription', { p_tournoi: id, p_id: ligne.id, p_statut: statut, p_present: present });
        if (error)
            setErreur(erreurInscriptions(error.message));
        else
            await charger();
        }catch{setErreur('Vérifiez votre connexion et réessayez.');}
        finally{verrouAction.current=false;setOccupe(false);}
    }
    async function confirmerPointage(inscriptionId:string):Promise<boolean>{
      if(verrouAction.current)throw Error('Action en cours');
      verrouAction.current=true;setOccupe(true);setErreur('');setMessage('');
      try{const r=await supabase.rpc('tourneo_accueil_pointage',{p_tournoi:id,p_inscription:inscriptionId});if(r.error||typeof r.data!=='boolean')throw r.error||Error('Pointage non confirmé');await charger();return r.data;}
      finally{verrouAction.current=false;setOccupe(false);}
    }
    const visibles = lignes.filter(l => filtre === 'tous' || l.statut === filtre);
    return <main className="v2-page"><div className="v2-shell"><TourneoNav active="tournoi" showBack backHref={`/tournoi/${id}?etape=participants`} backLabel={tr("Retour au tournoi")} contextLabel={tr("Inscriptions et pointage")}/><section className="v2-card"><h1>{tr("Inscriptions \u00B7 ")}{nom}</h1>
    {tr(erreur) && <p role="alert" className="v2-alert">{tr(erreur)}</p>}{tr(message) && <p role="status">{tr(message)}</p>}
    {demarre && <p>{tr("Tournoi d\u00E9marr\u00E9 : inscriptions closes. Le pointage reste disponible.")}</p>}
    {lien&&<section aria-labelledby="tourneo-registration-qr-title" className="tourneo-registration-qr" style={{border:'1px solid #405872',borderRadius:16,padding:14,margin:'14px 0',minWidth:0}}>
      <h2 id="tourneo-registration-qr-title">{tr('QR code d’inscription')}</h2>
      <p role="status" style={{fontWeight:700}}>{tr(inscriptionsOuvertes?'Inscriptions ouvertes':'Inscriptions fermées')}</p>
      {!inscriptionsOuvertes&&!demarre&&<p>{tr('Ouvrez les inscriptions dans les réglages ci-dessous et enregistrez avant de partager.')}</p>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:12,alignItems:'center'}}>
        <div ref={qrInscription} style={{background:'#fff',padding:8,borderRadius:12,width:'fit-content',maxWidth:'100%',margin:'0 auto'}}><QRCodeSVG value={lien} size={180} style={{display:'block',maxWidth:'100%',height:'auto'}} bgColor="#ffffff" fgColor="#000000" marginSize={4} title={tr('QR code d’inscription')}/></div>
        <div style={{minWidth:0,overflowWrap:'anywhere',display:'grid',gap:8}}><p>{tr('Ce QR ouvre les inscriptions ; il ne valide pas une présence.')}</p><p><a href={lien}>{lien}</a></p>
          <button type="button" style={{minHeight:44}} onClick={partagerInscription}>{tr('Partager le lien')}</button>
          <button type="button" style={{minHeight:44}} onClick={copierInscription}>{tr('Copier le lien')}</button>
          <button type="button" style={{minHeight:44}} onClick={telechargerQr}>{tr('Télécharger le QR code')}</button>
          <button type="button" style={{minHeight:44}} onClick={()=>window.location.assign(`/tournoi/${id}/affiche?modele=inscriptions&format=A4`)}>{tr('Imprimer l’affiche QR')}</button>
          <p role="status" aria-live="polite">{tr(partageMessage)}</p>
        </div>
      </div>
    </section>}
    {lien&&<PublicationAnnuaire key={id} id={id} ouvert={inscriptionsOuvertes}/>}
    <details className="tourneo-optional-panel"><summary>{tr("Réglages et ouverture des inscriptions")}</summary><form onSubmit={enregistrer} className="v2-form"><label className="v2-check"><input type="checkbox" checked={ouvert} disabled={demarre} onChange={e => setOuvert(e.target.checked)}/>{tr("Ouvrir les inscriptions")}</label>
      <label>{tr("Nombre de places")}<ChampEntier min={2} max={256} required value={capacite} onValue={setCapacite}/></label>
      <label>{tr("Date et heure de clôture (facultatives)")}<ChampDate type="datetime-local" value={echeance} onChange={e => setEcheance(e.target.value)}/></label>
      <label className="v2-check"><input type="checkbox" checked={validation} onChange={e => setValidation(e.target.checked)}/>{tr("Valider manuellement les demandes")}</label><button disabled={occupe}>{tr("Enregistrer")}</button>
    </form></details>
  </section><section className="v2-card"><h2>{tr("Demandes et pointage")}</h2>{lien&&<PointageQrInscription key={id} tournoiId={id} inscriptions={lignes} occupe={occupe} confirmer={confirmerPointage}/>}<div className="v2-row"><select aria-label={tr("Filtrer les inscriptions")} value={filtre} onChange={e => setFiltre(e.target.value)}><option value="tous">{tr("Toutes (")}{lignes.length})</option>{Object.entries(STATUTS_INSCRIPTION).map(([s, libelle]) => <option key={s} value={s}>{tr(libelle)} ({lignes.filter(l => l.statut === s).length})</option>)}</select><button disabled={occupe} onClick={charger}>{tr("Actualiser")}</button></div>
    <p>{tr("Les participants accept\u00E9s seront ajout\u00E9s au d\u00E9marrage. Les places lib\u00E9r\u00E9es sont attribu\u00E9es par l\u2019organisateur depuis la liste d\u2019attente.")}</p>
    {visibles.length === 0 && <p>{tr("Aucune demande dans cette cat\u00E9gorie.")}</p>}
    {visibles.map(l => <article key={l.id} className="v2-entry"><h3>{l.nom}</h3><p>{tr(STATUTS_INSCRIPTION[l.statut])} · {l.type_participant === 'equipe' ? tr('Équipe') : tr('Individuel')}</p>{!!l.joueurs?.length && <p>{l.joueurs.join(', ')}</p>}<div className="v2-row">
      {!demarre && l.statut !== 'annule' && <><button disabled={occupe || l.statut === 'accepte'} onClick={() => traiter(l, 'accepte')}>{tr("Accepter")}</button><button disabled={occupe || l.statut === 'en_attente'} onClick={() => traiter(l, 'en_attente', false)}>{tr("Liste d\u2019attente")}</button><button disabled={occupe || l.statut === 'refuse'} onClick={() => traiter(l, 'refuse', false)}>{tr("Refuser")}</button></>}
      {l.statut === 'accepte' && <label className="v2-check"><input type="checkbox" checked={l.present} disabled={occupe} onChange={e => traiter(l, l.statut, e.target.checked)}/>{tr("Pr\u00E9sent")}</label>}
    </div></article>)}
  </section>{nom&&<CommandeAnnulation id={id} nom={nom}/>}</div></main>;
}
