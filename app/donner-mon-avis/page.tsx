"use client";
import {useEffect,useState} from 'react';
import {LIEN_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
import FormulaireAvisTourneo from '@/components/FormulaireAvisTourneo';
import TourneoNav from '@/components/TourneoNav';
import {tr,useLangue} from '@/lib/langue';
export default function DonnerMonAvis(){
 useLangue();
 const [google,setGoogle]=useState(false);
 useEffect(()=>{setGoogle(window.location.hostname==='www.tourneo.org'&&/Android/i.test(navigator.userAgent));},[]);
 return <main className="v2-page"><div className="v2-shell"><TourneoNav/><section className="v2-card"><h1>{tr('Donner mon avis sur Tourneo')}</h1><FormulaireAvisTourneo manuel/></section>{google&&<section className="v2-card"><h2>Google Play</h2><p>{tr('Vous pouvez aussi laisser un avis public directement sur Google Play.')}</p><a href={LIEN_ANDROID_TOURNEO} target="_blank" rel="noopener noreferrer">{tr('Ouvrir Google Play')}</a></section>}</div></main>;
}
