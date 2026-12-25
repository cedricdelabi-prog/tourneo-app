"use client";

import AlertesAndroid from '@/components/AlertesAndroid';
import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { supabase } from '@/lib/supabase';
import { clePush } from '@/lib/push-client';
import { tr, useLangue } from '@/lib/langue';
import { HOTE_PUBLIC_V2, ORIGINE_PUBLIQUE_V2 } from '@/lib/url-publique';

type Config = { push?: boolean; cle?: string; email?: boolean };

export default function AlertesExternes() {
  useLangue();
  const [user, setUser] = useState('');
  const [android, setAndroid] = useState(false);
  const [config, setConfig] = useState<Config>({});
  const [actif, setActif] = useState(false);
  const [email, setEmail] = useState(false);
  const [sport, setSport] = useState(true);
  const [compatible, setCompatible] = useState(false);
  const [pret, setPret] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');
  const [chargement, setChargement] = useState(true);
  const [detailCompatibilite, setDetailCompatibilite] = useState('');
  const [iphone, setIphone] = useState({ detecte: false, installe: false, autorisation: 'unknown' });
  const verrou = useRef(false);
  const actualisationDemandee=useRef(false);
  const actualiserRef=useRef<()=>void>(()=>{});
  const enCours=useRef(false);

  useEffect(() => {
    let present = true;
    let generation = 0;
    async function charger() {
      if(!present)return;
      if(verrou.current||enCours.current){actualisationDemandee.current=true;return;}
      const version = ++generation;
      enCours.current=true;
      setChargement(true);
      setPret(false);
      const natifAndroid=Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
      const iphone = /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (/Macintosh/i.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
      const installe = (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) || (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setAndroid(natifAndroid);
      setIphone({detecte:iphone,installe,autorisation:typeof Notification === 'undefined'?'unknown':(Notification.permission||'unknown')});
      setDetailCompatibilite(iphone&&!installe?'Sur iPhone, ouvrez Tourneo depuis l’icône ajoutée à l’écran d’accueil avec Safari.':'');
      setMessage('Chargement des alertes en cours…');
      try {
        const a = await supabase.auth.getUser();
        if(a.error&&a.error.name!=='AuthSessionMissingError'&&a.error.status!==401)throw a.error;
        if (!a.data.user) {
          if (present && version === generation) {
            setPret(false);
            setChargement(false);
            setMessage('Connexion au compte expirée. Reconnectez-vous à Tourneo.');
          }
          return;
        }
        const [cfg, prefs] = await Promise.all([
          supabase.rpc('tourneo_config_alertes'),
          supabase.from('tourneo_preferences').select('notifications_push,notifications_email,notifications_sportives').eq('user_id', a.data.user.id).maybeSingle(),
        ]);
        if (!present || version !== generation) return;
        if(cfg.error?.code==='42501'||prefs.error?.code==='42501')throw new Error('Droits alertes');
        if (cfg.error) throw new Error('Configuration des alertes inaccessible (code ' + (cfg.error.code || 'réseau') + ').');
        if (prefs.error) throw new Error('Préférences des alertes inaccessibles (code ' + (prefs.error.code || 'réseau') + ').');

        // Safari can expose PushManager without allowing push in an ordinary tab.
        // On iOS, Web Push must be used from the installed home-screen web app.
        let support = !Capacitor.isNativePlatform() && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
          && (!iphone || installe);
        let inscrit = false;
        let raison = '';
        if (support) {
          try {
            const reg = await navigator.serviceWorker.getRegistration('/');
            const subscription = await reg?.pushManager.getSubscription();
            if (subscription) {
              const r = await supabase.from('tourneo_push_abonnements').select('id').eq('user_id', a.data.user.id).eq('endpoint', subscription.endpoint).maybeSingle();
              if (r.error) throw r.error;
              inscrit = Boolean(r.data);
            }
          } catch {
            // Une erreur du service worker ne doit pas bloquer les préférences e-mail.
            support = false;
            raison = 'Vérification des notifications du téléphone impossible. Réessayez le chargement.';
          }
        }
        if (!support && !raison) {
          raison = iphone
            ? installe
              ? 'Notifications web indisponibles sur cet appareil. Vérifiez que votre iPhone utilise iOS 16.4 ou une version plus récente.'
              : 'Sur iPhone, ouvrez Tourneo depuis l’icône ajoutée à l’écran d’accueil avec Safari.'
            : 'Les notifications web ne sont pas compatibles avec ce navigateur.';
        }
        if (!present || version !== generation) return;
        setUser(a.data.user.id);
        setConfig(cfg.data || {});
        setEmail(prefs.data?.notifications_email === true);
        setSport(prefs.data?.notifications_sportives !== false);
        setCompatible(support);
        setDetailCompatibilite(raison);
        setIphone({
          detecte: iphone,
          installe,
          autorisation: typeof Notification === 'undefined' ? 'unknown' : (Notification.permission || 'unknown'),
        });
        setActif(inscrit && prefs.data?.notifications_push === true);
        setPret(true);
        setChargement(false);
        setMessage('');
      } catch (erreur) {
        if (present && version === generation) {
          const detail = erreur instanceof Error ? erreur.message : '';
          setPret(false);
          setChargement(false);
          setMessage(detail==='Droits alertes'?'Impossible de vérifier vos alertes pour le moment. Vos préférences sont conservées.':detail.startsWith('Configuration des alertes inaccessible') || detail.startsWith('Préférences des alertes inaccessibles')
            ? detail + ' Réessayez le chargement.'
            : 'Impossible de charger vos alertes. Vérifiez la connexion et réessayez.');
        }
      }finally{
        if(present&&version===generation){enCours.current=false;if(actualisationDemandee.current){actualisationDemandee.current=false;void charger();}}
      }
    }
    actualiserRef.current=()=>{if(present)void charger();};
    void charger();
    window.addEventListener('tourneo-preferences', charger);
    return () => { present = false; generation++; enCours.current=false;actualisationDemandee.current=false;actualiserRef.current=()=>{};window.removeEventListener('tourneo-preferences', charger); };
  }, []);

  async function appareil() {
    if (verrou.current || enCours.current || !pret) return;
    verrou.current = true;
    setOccupe(true);
    let nouvelle: PushSubscription | null = null;
    const desactivation=actif;
    try {
      if (actif) {
        const reg = await navigator.serviceWorker.getRegistration('/');
        const subscription = await reg?.pushManager.getSubscription();
        if (subscription) {
          const r = await supabase.from('tourneo_push_abonnements').delete().eq('user_id', user).eq('endpoint', subscription.endpoint);
          if (r.error) throw r.error;
          await subscription.unsubscribe();
        }
        // This switch targets one device. Other subscribed devices must keep
        // their global opt-in, otherwise they silently stop receiving alerts.
        const reste = await supabase.from('tourneo_push_abonnements').select('id').eq('user_id', user).limit(1);
        if (reste.error) throw reste.error;
        if (!reste.data?.length) {
          const r = await supabase.from('tourneo_preferences').upsert({ user_id: user, notifications_push: false }, { onConflict: 'user_id' });
          if (r.error) throw r.error;
        }
        setActif(false);
        setMessage('Alertes désactivées sur cet appareil.');
        return;
      }
      if (!compatible || !config.cle || !sport) throw new Error();
      // iOS accepts the permission prompt only after a direct user gesture:
      // keep this request before any awaited service-worker or network call.
      const decision = await Notification.requestPermission();
      setIphone(v => ({ ...v, autorisation: decision }));
      if (decision !== 'granted') {
        setMessage('Autorisation non accordée. Sur iPhone, vérifiez Réglages → Notifications → Tourneo V2.');
        return;
      }
      await navigator.serviceWorker.register('/sw-v2.js', { scope: '/' });
      const reg = await navigator.serviceWorker.ready;
      const ancienne = await reg.pushManager.getSubscription();
      const subscription = ancienne || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clePush(config.cle) });
      if (!ancienne) nouvelle = subscription;
      const json = subscription.toJSON();
      if (!json.keys?.p256dh || !json.keys?.auth) throw new Error();
      const existe = await supabase.from('tourneo_push_abonnements').select('id').eq('endpoint', subscription.endpoint).maybeSingle();
      if (existe.error) throw existe.error;
      if (!existe.data) {
        const r = await supabase.from('tourneo_push_abonnements').insert({ user_id: user, endpoint: subscription.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth });
        if (r.error) throw r.error;
      }
      const r = await supabase.from('tourneo_preferences').upsert({ user_id: user, notifications_push: true }, { onConflict: 'user_id' });
      if (r.error) throw r.error;
      setActif(true);
      setMessage('Appareil enregistré. Vérifiez aussi les réglages de votre téléphone.');
    } catch {
      if (nouvelle) {
        try{await nouvelle.unsubscribe();}catch{}
        try{await supabase.from('tourneo_push_abonnements').delete().eq('user_id', user).eq('endpoint', nouvelle.endpoint);}catch{}
      }
      setMessage(desactivation?'Désactivation non confirmée. Revérifiez cet appareil.':'Activation impossible. Vérifiez la connexion et réessayez.');
      if(desactivation){setPret(false);}
    } finally { verrou.current = false; setOccupe(false); if(actualisationDemandee.current){actualisationDemandee.current=false;actualiserRef.current();} }
  }

  async function changerEmail() {
    if (verrou.current || enCours.current || !pret) return;
    verrou.current = true;
    setOccupe(true);
    try {
      const r = await supabase.from('tourneo_preferences').upsert({ user_id: user, notifications_email: !email }, { onConflict: 'user_id' });
      if (r.error) throw r.error;
      setEmail(v => !v);
      setMessage('Préférence enregistrée.');
    } catch { setMessage('Préférence non enregistrée. Réessayez.'); }
    finally { verrou.current = false; setOccupe(false); if(actualisationDemandee.current){actualisationDemandee.current=false;actualiserRef.current();} }
  }

  return <section id="alertes-appareils" className="v2-card tourneo-alert-settings" aria-busy={chargement||occupe}>
    <h2>{tr('Alertes sur mes appareils')}</h2>
    <p>{tr('Recevez les informations de vos tournois. Ces choix sont distincts des communications promotionnelles.')}</p>
    {android ? <AlertesAndroid /> : <div className="v2-entry">
      <h3>{tr('Notifications du téléphone')}</h3>
      <p>{tr(chargement?'Chargement des alertes en cours…':!pret?(detailCompatibilite||'État non vérifié'):actif ? 'Cet appareil est enregistré.' : compatible ? 'Cet appareil n’est pas encore enregistré.' : detailCompatibilite || 'Notifications web indisponibles sur cet appareil.')}</p>
      <button type="button" aria-pressed={pret?actif:undefined} className="tourneo-explicit-action" disabled={!pret || occupe || (!actif && (!compatible || !config.push || !sport))} onClick={() => void appareil()}>{tr(actif ? 'Désactiver cet appareil' : 'Activer sur cet appareil')}</button>
      {iphone.detecte && <details className="tourneo-ios-push-guide"><summary>{tr("Aide pour les notifications iPhone")}</summary>
        <strong>{tr(process.env.NEXT_PUBLIC_TOURNEO_V2_PRODUCTION_APPROVED==='true'?'Tourneo · notifications iPhone':'Tourneo V2 (test) · notifications iPhone')}</strong>
        <p>{tr(iphone.installe
          ? 'Application installée détectée. Pour recevoir les alertes, touchez « Activer sur cet appareil » et acceptez la demande iOS.'
          : 'Tourneo est ouvert comme un site web. Ouvrez le lien ci-dessous dans Safari, ajoutez le site à l’écran d’accueil, puis ouvrez l’icône Tourneo V2.')}</p>
        {!iphone.installe&&<p><a href={ORIGINE_PUBLIQUE_V2}>{HOTE_PUBLIC_V2}</a></p>}
        <p>{tr('Autorisation iPhone : ')}<strong>{tr(iphone.autorisation === 'granted' ? 'accordée' : iphone.autorisation === 'denied' ? 'refusée' : iphone.autorisation === 'default' ? 'pas encore demandée' : 'non vérifiée')}</strong>.</p>
        {iphone.autorisation === 'denied' && <p>{tr('Dans les Réglages de l’iPhone → Notifications → Tourneo V2, autorisez les notifications. Revenez ensuite dans Tourneo V2.')}</p>}
        {pret && iphone.installe && !actif && iphone.autorisation === 'granted' && <p>{tr('Les notifications sont autorisées, mais cet iPhone n’est pas encore enregistré dans Tourneo V2. Touchez « Activer sur cet appareil ».')}</p>}
        {pret && iphone.installe && actif && <p>{tr('Cet iPhone est inscrit. Pour entendre les alertes : Réglages de l’iPhone → Notifications → Tourneo V2 → Sons et Bannières. Vérifiez aussi le mode Concentration.')}</p>}
        <button type="button" className="tourneo-explicit-action tourneo-action-secondary" disabled={chargement || occupe} onClick={() => window.dispatchEvent(new Event('tourneo-preferences'))}>{tr('Revérifier cet iPhone')}</button>
      </details>}
      {pret && !config.push && <p>{tr('Les notifications du téléphone ne sont pas disponibles actuellement.')}</p>}
      {pret && !sport && <p>{tr('Activez d’abord les informations sportives dans vos préférences.')}</p>}
    </div>}
    <div className="v2-entry">
      <h3>{tr('Alertes sportives par e-mail')}</h3>
      <p>{tr(!pret?'État non vérifié':email?'Activé':'Désactivé')}</p>
      <button type="button" aria-pressed={pret?email:undefined} className="tourneo-explicit-action" disabled={!pret || occupe || (!email && (!config.email || !sport))} onClick={() => void changerEmail()}>{tr(email ? 'Désactiver les e-mails sportifs' : 'Activer les e-mails sportifs')}</button>
      {pret && !config.email && <p>{tr('L’envoi par e-mail n’est pas disponible actuellement.')}</p>}
    </div>
    {message && <p role={!pret&&!chargement?"alert":"status"} className={!pret&&!chargement?"tourneo-alert-error":"tourneo-alert-status"}>{tr(message)}</p>}
    {!pret && <button type="button" className="tourneo-explicit-action tourneo-action-secondary" disabled={chargement} onClick={() => window.dispatchEvent(new Event('tourneo-preferences'))}>{tr(chargement ? 'Vérification en cours…' : 'Réessayer le chargement des alertes')}</button>}
    <p>{tr('Une transmission ne confirme pas la réception ni la lecture.')}</p>
  </section>;
}
