"use client";
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { tr, useLangue } from '@/lib/langue';
import { activerAndroid, configAndroid, desactiverAndroid, installationAndroid } from '@/lib/android-push';

export default function AlertesAndroid() {
  useLangue();
  const [etat, setEtat] = useState({ user: '', actif: false, pret: false, disponible: false, sport: true });
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');
  const verrou = useRef(false);
  const enCours=useRef(false),actualisationDemandee=useRef(false);
  const actualiserRef=useRef<()=>void>(()=>{});
  const [chargement,setChargement]=useState(true);
  useEffect(() => {
    let present = true, generation = 0;
    async function charger() {
      if(!present)return;
      if(verrou.current||enCours.current){actualisationDemandee.current=true;return;}
      const version = ++generation;enCours.current=true;
      setChargement(true);setEtat(e=>({...e,pret:false}));setMessage('');
      try {
        const { data } = await supabase.auth.getUser();
        if (!data.user) throw new Error('session');
        const [native, cfg, p, d] = await Promise.all([
          configAndroid(), supabase.rpc('tourneo_config_alertes'),
          supabase.from('tourneo_preferences').select('notifications_android,notifications_sportives').eq('user_id', data.user.id).maybeSingle(),
          supabase.from('tourneo_android_appareils').select('id').eq('user_id', data.user.id).eq('installation_id', installationAndroid()).maybeSingle(),
        ]);
        if (!present || version !== generation) return;
        if (cfg.error || p.error || d.error) throw new Error();
        setEtat({ user: data.user.id, actif: Boolean(d.data) && p.data?.notifications_android === true, pret: true, disponible: Boolean(native?.configured && cfg.data?.android && native.project === cfg.data.android_projet), sport: p.data?.notifications_sportives !== false });
      } catch { if (present && version === generation) setMessage('Impossible de charger vos alertes. Vérifiez la connexion et réessayez.'); }
      finally{if(present&&version===generation){enCours.current=false;setChargement(false);if(actualisationDemandee.current){actualisationDemandee.current=false;void charger();}}}
    }
    actualiserRef.current=()=>{if(present)void charger();};
    void charger(); window.addEventListener('tourneo-preferences', charger);
    return () => { present = false; generation++;enCours.current=false;actualisationDemandee.current=false;actualiserRef.current=()=>{};window.removeEventListener('tourneo-preferences', charger); };
  }, []);
  async function changer() {
    if (verrou.current || enCours.current || !etat.pret) return;
    verrou.current = true; setOccupe(true);
    try {
      if (etat.actif) await desactiverAndroid(); else await activerAndroid(etat.user);
      setEtat(e => ({ ...e, actif: !e.actif }));
      setMessage(etat.actif ? 'Alertes désactivées sur cet appareil.' : 'Appareil enregistré. Vérifiez aussi les réglages de votre téléphone.');
    } catch { setEtat(e=>({...e,pret:false}));setMessage(etat.actif?'Désactivation non confirmée. Revérifiez cet appareil.':'Activation impossible. Vérifiez la connexion et réessayez.'); }
    finally { verrou.current = false; setOccupe(false);if(actualisationDemandee.current){actualisationDemandee.current=false;actualiserRef.current();} }
  }
  return <div className="v2-entry">
    <h3>{tr('Notifications Android')}</h3>
    <p>{tr(chargement?'Chargement des alertes en cours…':!etat.pret?'État non vérifié':etat.actif?'Cet appareil est enregistré.':'Cet appareil n’est pas encore enregistré.')}</p>
    <button type="button" className="tourneo-explicit-action" aria-pressed={etat.pret?etat.actif:undefined} disabled={!etat.pret || occupe || (!etat.actif && (!etat.disponible || !etat.sport))} onClick={() => void changer()}>{tr(etat.actif ? 'Désactiver cet appareil' : 'Activer sur cet appareil')}</button>
    {etat.pret && !etat.disponible && <p>{tr('Les notifications Android ne sont pas encore configurées.')}</p>}
    {etat.pret && !etat.sport && <p>{tr('Activez d’abord les informations sportives dans vos préférences.')}</p>}
    {message && <p role={!etat.pret?'alert':'status'} className={!etat.pret?'tourneo-alert-error':'tourneo-alert-status'}>{tr(message)}</p>}
    {!etat.pret&&!chargement&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" disabled={occupe} onClick={()=>actualiserRef.current()}>{tr('Revérifier cet appareil')}</button>}
  </div>;
}
