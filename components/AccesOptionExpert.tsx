"use client";
import type {ReactNode} from 'react';
import {usePathname,useParams} from 'next/navigation';
import Link from 'next/link';
import {useExperienceTourneo} from '@/components/ExperienceTourneo';
import {optionActive,optionSupport,type OptionExpert} from '@/lib/experience-tourneo';
import {tr,useLangue} from '@/lib/langue';
export function AccesOptionExpert({option,retour,children}:{option:OptionExpert;retour:string;children:ReactNode}){
 useLangue();
 const {experience,pret}=useExperienceTourneo();
 if(!pret)return <main className="v2-page"><p role="status">{tr('Chargement…')}</p></main>;
 if(optionActive(experience,option))return children;
 return <main className="v2-page"><div className="v2-shell"><section className="v2-card"><h1>{tr('Option Expert désactivée')}</h1><p>{tr('Activez cette option dans les paramètres de votre compte. Vos données et les liens publics restent conservés.')}</p><Link className="tourneo-explicit-action" href="/profil#experience-tourneo">{tr('Mon expérience Tourneo')}</Link><p><Link href={retour}>{tr('Retour au tournoi')}</Link></p></section></div></main>;
}
export default function AccesOutilsTournoi({children}:{children:ReactNode}){
 const path=usePathname(),{id}=useParams<{id:string}>();
 const base='/tournoi/'+encodeURIComponent(id);
 const destination=path.slice(base.length+1);
 const option=destination==='imprimer'?'exports':destination==='tv'?undefined:optionSupport(destination);
 return option?<AccesOptionExpert option={option} retour={base}>{children}</AccesOptionExpert>:children;
}
