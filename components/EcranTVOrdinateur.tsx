"use client";
import Link from 'next/link';
import {useParams} from 'next/navigation';
import {AccesOptionExpert} from '@/components/AccesOptionExpert';
import EcranTV from '@/components/EcranTV';
import TourneoNav from '@/components/TourneoNav';
import {useOrdinateur} from '@/lib/appareil';
import {tr,useLangue} from '@/lib/langue';
export default function EcranTVOrdinateur({ecran=false}:{ecran?:boolean}){
 useLangue();
 const ordinateur=useOrdinateur(),{id}=useParams<{id:string}>();
 const retour='/tournoi/'+encodeURIComponent(id);
 if(ordinateur===null)return <main className="v2-page"><div className="v2-shell"><p role="status">{tr('Chargement…')}</p></div></main>;
 if(ordinateur)return <AccesOptionExpert option="tv" retour={retour}><EcranTV ecran={ecran}/></AccesOptionExpert>;
 return <main className="v2-page"><div className="v2-shell"><TourneoNav active="tournoi" backHref={retour} backLabel="Retour au tournoi"/><section className="v2-card"><h1>{tr('Diffusion TV sur ordinateur')}</h1><p>{tr('La diffusion sur un deuxième écran est réservée à la version ordinateur. Sur votre téléphone, retrouvez directement les matchs et le classement dans votre tournoi.')}</p><Link className="tourneo-explicit-action" href={retour}>{tr('Retour au tournoi')}</Link></section></div></main>;
}
