"use client";
import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {supabase} from '@/lib/supabase';
import {CLE_EXPERIENCE,EXPERIENCE_SIMPLE,normaliserExperience,optionActive,type ExperienceTourneo,type OptionExpert} from '@/lib/experience-tourneo';
type Etat={experience:ExperienceTourneo;pret:boolean;connecte:boolean;erreur:boolean;enregistrer:(v:ExperienceTourneo)=>Promise<void>;recharger:()=>Promise<void>};
const Contexte=createContext<Etat>({experience:EXPERIENCE_SIMPLE,pret:false,connecte:false,erreur:false,enregistrer:async()=>{throw Error('Compte indisponible');},recharger:async()=>{}});
export function FournisseurExperience({children}:{children:ReactNode}){
 const [experience,setExperience]=useState<ExperienceTourneo>(EXPERIENCE_SIMPLE),[pret,setPret]=useState(false),[connecte,setConnecte]=useState(false),[erreur,setErreur]=useState(false);
 const compte=useRef(''),generation=useRef(0),actif=useRef(true),ecriture=useRef(false);
 const recharger=useCallback(async()=>{
  if(ecriture.current)return;
  const version=++generation.current;
  try{
   const {data,error}=await supabase.auth.getUser();
   if(!actif.current||version!==generation.current)return;
   if(error&&error.name!=='AuthSessionMissingError')throw error;
   const user=data.user;compte.current=user?.id||'';setConnecte(!!user);
   setExperience(normaliserExperience(user?.user_metadata?.[CLE_EXPERIENCE]));setErreur(false);setPret(true);
  }catch{if(actif.current&&version===generation.current){setErreur(true);setPret(true);}}
 },[]);
 useEffect(()=>{
  actif.current=true;void recharger();
  const {data}=supabase.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'||!session&&event==='INITIAL_SESSION'){
    generation.current++;compte.current='';setExperience(EXPERIENCE_SIMPLE);setConnecte(false);setErreur(false);setPret(true);
   }else if(session?.user){
    if(compte.current&&compte.current!==session.user.id){generation.current++;setExperience(EXPERIENCE_SIMPLE);setConnecte(false);setPret(false);}
    setTimeout(()=>{if(actif.current)void recharger();},0);
   }
  });
  const retour=()=>void recharger();window.addEventListener('focus',retour);window.addEventListener('online',retour);
  return()=>{actif.current=false;generation.current++;data.subscription.unsubscribe();window.removeEventListener('focus',retour);window.removeEventListener('online',retour);};
 },[recharger]);
 const enregistrer=useCallback(async(v:ExperienceTourneo)=>{
  if(ecriture.current||!compte.current)throw Error('Compte indisponible');
  ecriture.current=true;const id=compte.current;generation.current++;
  try{
   const {data:auth,error:authError}=await supabase.auth.getUser();
   if(authError||auth.user?.id!==id||compte.current!==id)throw Error('Compte modifié');
   const choix=normaliserExperience(v);
   const {data,error}=await supabase.auth.updateUser({data:{[CLE_EXPERIENCE]:choix}});
   if(error||data.user?.id!==id||compte.current!==id)throw Error('Enregistrement impossible');
   if(actif.current){setExperience(normaliserExperience(data.user.user_metadata?.[CLE_EXPERIENCE]));setErreur(false);}
  }finally{ecriture.current=false;}
 },[]);
 return <Contexte.Provider value={{experience,pret,connecte,erreur,enregistrer,recharger}}>{children}</Contexte.Provider>;
}
export function useExperienceTourneo(){return useContext(Contexte);}
export function useOptionExpert(id:OptionExpert){const {experience}=useExperienceTourneo();return optionActive(experience,id);}
