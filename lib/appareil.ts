"use client";
import {useSyncExternalStore} from 'react';
export const MEDIA_ECRAN_COMPACT='(max-width: 899px)';
export const MEDIA_APPAREIL_TACTILE='(hover: none) and (pointer: coarse)';
export function appareilOrdinateur(largeurCompacte:boolean,tactile:boolean,userAgent:string,pointsTactiles=0){
 return !largeurCompacte&&!tactile&&!/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent)&&!(/Macintosh/i.test(userAgent)&&pointsTactiles>1);
}
export function estOrdinateur(){
 if(typeof window==='undefined')return false;
 return appareilOrdinateur(window.matchMedia(MEDIA_ECRAN_COMPACT).matches,window.matchMedia(MEDIA_APPAREIL_TACTILE).matches,navigator.userAgent,navigator.maxTouchPoints||0);
}
function abonner(actualiser:()=>void){
 const medias=[window.matchMedia(MEDIA_ECRAN_COMPACT),window.matchMedia(MEDIA_APPAREIL_TACTILE)];
 medias.forEach(m=>m.addEventListener('change',actualiser));
 window.addEventListener('resize',actualiser);
 return()=>{medias.forEach(m=>m.removeEventListener('change',actualiser));window.removeEventListener('resize',actualiser);};
}
export function useOrdinateur():boolean|null{return useSyncExternalStore<boolean|null>(abonner,estOrdinateur,()=>null);}
