"use client";
import {tr,trModele,useLangue} from "@/lib/langue";
import { useEffect, useRef, useState } from 'react';
export default function OfflineV2() {
    useLangue();
    const [horsLigne, setHorsLigne] = useState(false);
    const [reconnecte, setReconnecte] = useState(false);
    const etaitHorsLigne = useRef(false);
    const delai = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => {
        etaitHorsLigne.current = !navigator.onLine;
        setHorsLigne(etaitHorsLigne.current);
        const deconnexion = () => {
            etaitHorsLigne.current = true;
            if (delai.current) clearTimeout(delai.current);
            setReconnecte(false);
            setHorsLigne(true);
        };
        const connexion = () => {
            if (etaitHorsLigne.current) {
                setReconnecte(true);
                if (delai.current) clearTimeout(delai.current);
                delai.current = setTimeout(() => setReconnecte(false), 12000);
            }
            etaitHorsLigne.current = false;
            setHorsLigne(false);
        };
        window.addEventListener('online', connexion);
        window.addEventListener('offline', deconnexion);
        if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production')
            navigator.serviceWorker.register('/sw-v2.js', { scope: '/' }).then(() => navigator.serviceWorker.ready).then(registration => {
                const ressources = performance.getEntriesByType('resource').map(r => r.name).filter(url => { const u = new URL(url); return u.origin === location.origin && u.pathname.startsWith('/_next/static/'); });
                registration.active?.postMessage({ type: 'CACHE_VISITED_PAGE', urls: [...new Set([location.href, ...ressources])] });
            }).catch(() => { });
        return () => {
            window.removeEventListener('online', connexion);
            window.removeEventListener('offline', deconnexion);
            if (delai.current) clearTimeout(delai.current);
        };
    }, []);
    return horsLigne
        ? <div role="status" aria-live="polite" className="v2-offline">{tr("Hors connexion · Certaines actions peuvent rester en attente sur cet appareil. Gardez cet onglet ouvert et vérifiez la synchronisation après reconnexion.")}</div>
        : reconnecte
            ? <div role="status" aria-live="polite" className="v2-offline">{tr("Connexion rétablie · Ouvrez votre tournoi et vérifiez que vos modifications ont bien été synchronisées avant de fermer l’onglet.")}</div>
            : null;
}
