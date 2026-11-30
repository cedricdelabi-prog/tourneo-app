"use client";
import { useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { preparerEdition, type ModeleEdition } from '@/lib/prochaine-edition';
import { tr, useLangue } from '@/lib/langue';

export default function ProchaineEdition({ nom, source, sourceId, direct=false }: { nom: string; source: ModeleEdition; sourceId:string; direct?:boolean }) {
  useLangue();
  const [nomCopie, setNomCopie] = useState('');
  const [participants, setParticipants] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState('');
  const verrou = useRef(false);
  const tentative = useRef<{id:string;nom:string;sport:string;user_id:string;donnees:ReturnType<typeof preparerEdition>}|null>(null);
  const [aConfirmer,setAConfirmer]=useState(false);
  // Keep the id after a failed request: retrying cannot create another draft.
  const id = useRef('');
  async function creer() {
    if (verrou.current) return;
    verrou.current = true;
    setOccupe(true);
    setErreur('');
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw new Error('session');
      if(tentative.current&&tentative.current.user_id!==data.user.id)throw new Error('session');
      const cle=`tourneo-edition-attente:${data.user.id}:${sourceId}`;
      function terminer(){try{sessionStorage.removeItem(cle);}catch{}window.location.assign(`/tournoi/${id.current}`);}
      if(!tentative.current){
        let attente='';try{attente=sessionStorage.getItem(cle)||'';}catch{}
        if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(attente)){
          id.current=attente;
          const existe=await supabase.from('tournois').select('id').eq('id',attente).eq('user_id',data.user.id).maybeSingle();
          if(existe.error)throw existe.error;
          if(existe.data?.id===attente){terminer();return;}
        }
        id.current ||= crypto.randomUUID();
        try{sessionStorage.setItem(cle,id.current);}catch{}
        tentative.current={id:id.current,nom:(nomCopie.trim()||nom).slice(0,150),sport:source.sport,user_id:data.user.id,donnees:preparerEdition(source,participants,()=>crypto.randomUUID())};
        setAConfirmer(true);
      }
      const r = await supabase.from('tournois').insert(tentative.current);
      if (r.error) {
        // An interrupted response may hide a successful insert. Read only our id.
        const existant = await supabase.from('tournois').select('id').eq('id', id.current).eq('user_id', data.user.id).maybeSingle();
        if (existant.error || !existant.data) throw r.error;
      }
      terminer();
    } catch {
      setErreur('Création non confirmée. Vérifiez votre connexion puis réessayez.');
      verrou.current = false;
      setOccupe(false);
    }
  }
  const contenu=<>
    <h3 className="tourneo-edition-title">{tr("Créer la prochaine édition")}</h3>
    <p>{tr('Reprenez le sport, la formule, les terrains et les règles. La nouvelle date sera à choisir.')}</p>
    <label>{tr('Nom de la prochaine édition')}<input maxLength={150} value={nomCopie} placeholder={nom} disabled={occupe||aConfirmer} onChange={e => setNomCopie(e.target.value)} /></label>
    <label className="v2-check"><input type="checkbox" checked={participants} disabled={occupe||aConfirmer} onChange={e => setParticipants(e.target.checked)} />{tr('Reprendre aussi les participants')}</label>
    <p>{tr('Un nouveau brouillon privé sera créé. Les scores, photos, inscriptions et liens partagés restent dans le tournoi précédent.')}</p>
    <p className="tourneo-edition-recovery">{tr('Si une copie est déjà en attente dans cet onglet, Tourneo vérifie son existence avant de créer un brouillon.')}</p>
    {erreur && <p role="alert" className="tourneo-edition-warning">{tr(erreur)}{aConfirmer&&<> {tr('Les réglages sont conservés pour éviter une seconde copie.')}</>}</p>}
    <button type="button" className="tourneo-explicit-action" disabled={occupe} onClick={() => void creer()}>{tr(occupe ? 'Création du brouillon…' : 'Préparer cette édition')}</button>
    <style>{`.tourneo-next-edition{flex-basis:100%;min-width:0;padding:12px;border:1px solid #475569;border-radius:12px}.tourneo-next-edition summary{cursor:pointer;font-weight:700}.tourneo-next-edition p{max-width:65ch;font-size:14px}.tourneo-next-edition label{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.tourneo-next-edition input:not([type=checkbox]){width:100%;max-width:420px;min-width:0;padding:10px;border:1px solid #64748b;border-radius:8px;background:#0f172a;color:#fff}`}</style>
  </>;
  return direct?<section className="tourneo-next-edition tourneo-edition-direct">{contenu}</section>:<details className="tourneo-next-edition"><summary>{tr("Créer la prochaine édition")}</summary>{contenu}</details>;
}
