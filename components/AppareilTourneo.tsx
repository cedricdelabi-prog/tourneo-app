"use client";
import {useEffect} from 'react';
import {useOrdinateur} from '@/lib/appareil';
export default function AppareilTourneo(){
 const ordinateur=useOrdinateur();
 useEffect(()=>{if(ordinateur!==null)document.documentElement.dataset.tourneoAppareil=ordinateur?'ordinateur':'compact';},[ordinateur]);
 return null;
}
