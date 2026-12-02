"use client";
import {useEffect,useState} from 'react';
import {Capacitor} from '@capacitor/core';
import {LIEN_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
import {tr} from '@/lib/langue';
import styles from './DecouvrirTourneo.module.css';
export const CLE_CHOIX_WEB='tourneo-android-web-session-v1';
export function proposeAndroid(ua:string,natif:boolean,standalone:boolean,refus:boolean){return /Android/i.test(ua)&&!natif&&!standalone&&!refus;}
export default function InstallerTourneo(){
 const [afficher,setAfficher]=useState(false);
 useEffect(()=>{let refus=false;try{refus=sessionStorage.getItem(CLE_CHOIX_WEB)==='1';}catch{}const autonome=window.matchMedia('(display-mode: standalone)').matches;setAfficher(proposeAndroid(navigator.userAgent,Capacitor.isNativePlatform(),autonome,refus));},[]);
 function web(){try{sessionStorage.setItem(CLE_CHOIX_WEB,'1');}catch{}setAfficher(false);}
 if(!afficher)return null;
 return <aside className={styles.install} aria-label={tr('Application Android')}><div><strong>{tr('Tourneo sur Android')}</strong><small>{tr('Installez l’application ou continuez sur le web.')}</small></div><div className={styles.installActions}><a href={LIEN_ANDROID_TOURNEO} className={styles.store}>{tr('Google Play')} <span aria-hidden="true">↗</span></a><button type="button" onClick={web}>{tr('Continuer sur le web')}</button></div></aside>;
}
