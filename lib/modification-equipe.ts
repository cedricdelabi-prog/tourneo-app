import {capitaineEquipe} from '@/lib/equipe-capitaine';
import type {Equipe} from '@/types';
export function modifierEquipeEnCours(ancienne:Equipe,modification:Equipe,maintenant=new Date().toISOString()):Equipe{
 const nom=modification.nom.trim();
 if(!nom||nom.length>100)throw new Error('Nom de participant invalide.');
 const joueurs=(modification.joueurs||[]).map(j=>j.trim()).filter(Boolean);
 if(joueurs.length>12||joueurs.some(j=>j.length>100))throw new Error('Liste des membres invalide.');
 const capitaine=capitaineEquipe(modification.capitaine,joueurs);
 const historique=ancienne.historique||[];
 const change=capitaine!==ancienne.capitaine||nom!==ancienne.nom||JSON.stringify(joueurs)!==JSON.stringify(ancienne.joueurs||[]);
 return {...ancienne,nom,joueurs,capitaine,emoji:modification.emoji,couleur:modification.couleur,photo:modification.photo,
  historique:change?[...historique.slice(-19),{date:maintenant,nom:ancienne.nom,joueurs:[...(ancienne.joueurs||[])],capitaine:ancienne.capitaine}]:historique};
}

/** A correction of the name, avatar or team members must never rerun the draw. */
export function modificationAffecteTirage(ancienne:Equipe,modification:Equipe):boolean{
 return (ancienne.niveau??1)!==(modification.niveau??1)
  ||(ancienne.position??1)!==(modification.position??1)
  ||(ancienne.poule??0)!==(modification.poule??0);
}
export function actualiserEquipesPoules<T extends {equipes:Equipe[]}>(poules:T[],equipes:Equipe[]):T[]{
 const parId=new Map(equipes.map(e=>[e.id,e]));
 return poules.map(p=>({...p,equipes:p.equipes.map(e=>parId.get(e.id)??e)}));
}
