"use client";
import {tr,trModele,useLangue} from "@/lib/langue";
import { useEffect, useRef, useState } from "react";
import { changerLangue, type Langue } from "@/lib/langue";
import { supabase } from "@/lib/supabase";
type Preferences = {
    langue: Langue;
    notifications_sportives: boolean;
    communications_tourneo: boolean;
    texte_agrandi: boolean;
    animations_reduites: boolean;
};
export default function PreferencesCompte() {
    const langueCourante=useLangue();
    const [user, setUser] = useState("");
    const [prefs, setPrefs] = useState<Preferences>({ langue: "fr", notifications_sportives: true, communications_tourneo: false, texte_agrandi: false, animations_reduites: false });
    const [message, setMessage] = useState("");
    const [pret, setPret] = useState(false), [occupe, setOccupe] = useState(false);
    const verrou=useRef(false);
    const [revision,setRevision]=useState(0),[chargement,setChargement]=useState(true);
    useEffect(() => {
        let actif = true;setPret(false);setChargement(true);setMessage("");
        void (async () => {
          try{
            const { data,error } = await supabase.auth.getUser();
            if (!actif)return;
            if (error||!data.user)throw error||new Error('session');
            const r = await supabase.from("tourneo_preferences").select("langue,notifications_sportives,communications_tourneo,texte_agrandi,animations_reduites").eq("user_id", data.user.id).maybeSingle();
            if (!actif)
                return;
            setUser(data.user.id);
            if (r.error)
                setMessage("Impossible de charger vos préférences. Réessayez.");
            else {
                if (r.data)
                    setPrefs(r.data);
                setPret(true);
            }
          }catch{if(actif)setMessage("Impossible de charger vos préférences. Réessayez.");}
          finally{if(actif)setChargement(false);}
        })();
        return () => { actif = false; };
    }, [revision]);
    useEffect(()=>setPrefs(p=>({...p,langue:langueCourante})),[langueCourante]);
    async function enregistrer() {
        if(verrou.current||!pret||!user)return;
        verrou.current=true;setOccupe(true);
        setMessage("");
        try {
        const r = await supabase.from("tourneo_preferences").upsert({ user_id: user, ...prefs }, { onConflict: "user_id" });
        if (r.error)
            setMessage("Enregistrement impossible. Réessayez.");
        else {
            changerLangue(prefs.langue);
            window.dispatchEvent(new Event("tourneo-preferences"));
            setMessage("Préférences enregistrées.");
        }
        }catch{setMessage("Enregistrement impossible. Réessayez.");}
        finally{verrou.current=false;setOccupe(false);}
    }
    return <section id="preferences-compte" className="v2-card tourneo-profile-settings" aria-busy={chargement||occupe}><h2>{tr("Mes pr\u00E9f\u00E9rences")}</h2><p>{tr('Choisissez vos informations sportives et vos alertes sur cette page.')}</p><div className="v2-form"><label>{tr("Langue de mon compte")}<select value={prefs.langue} disabled={!pret || occupe} onChange={e => setPrefs(p => ({ ...p, langue: e.target.value as Langue }))}><option value="fr">{tr("Fran\u00E7ais")}</option><option value="en">{tr("English")}</option><option value="nl">{tr("Nederlands")}</option><option value="de" lang="de">Deutsch</option></select></label>
    {([['notifications_sportives', 'Recevoir les informations de mes inscriptions et arbitrages'], ['communications_tourneo', 'J’accepte de recevoir des communications promotionnelles de Tourneo uniquement'], ['texte_agrandi', 'Agrandir les textes'], ['animations_reduites', 'Réduire les animations']] as const).map(([cle, label]) => <label className="v2-check" key={cle}><input type="checkbox" disabled={!pret || occupe} checked={prefs[cle]} onChange={e => setPrefs(p => ({ ...p, [cle]: e.target.checked }))}/>{tr(label)}</label>)}
    <p>{tr("Vous pouvez retirer votre consentement promotionnel \u00E0 tout moment. Ce choix est distinct des informations sportives.")}</p><button type="button" className="tourneo-explicit-action" disabled={!pret || occupe} onClick={enregistrer}>{tr("Enregistrer mes pr\u00E9f\u00E9rences")}</button>{chargement&&<p role="status">{tr('Chargement…')}</p>}{message&&<p role={!pret?'alert':'status'}>{tr(message)}</p>}{!pret&&!chargement&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>setRevision(v=>v+1)}>{tr('Réessayer')}</button>}<a className="tourneo-explicit-action tourneo-action-secondary" href="#alertes-appareils">{tr('Gérer les alertes sur mes appareils')}</a></div></section>;
}
