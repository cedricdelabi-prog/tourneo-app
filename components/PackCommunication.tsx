"use client";
import {useEffect,useRef,useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {supabase} from '@/lib/supabase';
import {urlPubliqueTournoi} from '@/lib/url-publique';
import {verifierPartageAffiche} from '@/lib/partage-affiche';
import {dessinerAffiche,dateAffiche,texteDepuisTournoi,type TexteAffiche,type ContexteAffiche} from '@/lib/affiche';
import {planifierCarrousel} from '@/lib/carrousel-communication';
import {signerPublication,LIEN_TOURNEO,LIEN_ANDROID_TOURNEO} from '@/lib/marque-tourneo';
import {planifierPack,type ChoixPack,type DonneesPack} from '@/lib/pack-communication';
import {TAILLE_LOT_EQUIPE} from '@/lib/affiche-animation';
import {clePhotoAffiche,lirePhotoEquipe} from '@/lib/photos-affiches-locales';
import {zipPack,type FichierPack} from '@/lib/zip-pack';
import {tr,trModele,useLangue,localeFormat} from '@/lib/langue';
import {libelleSport} from '@/lib/libelles-sports';
type Props={id:string;texte:TexteAffiche;modifications:Partial<TexteAffiche>;contexte:ContexteAffiche;modeLiens:'qr'|'texte';supportId?:string;effectif:number;effectifDiplomes:number;revisionPhotos:number;photosEnCours:boolean};
const initial:ChoixPack={annonces:true,animation:true,resultats:true,pronostics:true,partenaires:true,impression:true,surPlace:false,carre:false,lotEquipe:0,diplomes:false,photos:false};
const champs:[Exclude<keyof ChoixPack,'lotEquipe'>,string][]=[['annonces','Inscriptions et campagnes'],['animation','Participants et prochaines rencontres'],['resultats','Résultats et célébrations'],['pronostics','Pronostics spectateurs'],['partenaires','Affiche partenaires'],['diplomes','Diplômes de participation'],['impression','Inclure les versions imprimables A4'],['surPlace','Confirmer les inscriptions sur place'],['carre','Inclure le format carré'],['photos','Inclure les photos d’équipes enregistrées']];
function png(c:HTMLCanvasElement){return new Promise<Blob>((ok,ko)=>c.toBlob(b=>b?ok(b):ko(new Error('PNG')),'image/png'));}
export default function PackCommunication({id,texte,modifications,contexte,modeLiens,supportId,effectif,effectifDiplomes,revisionPhotos,photosEnCours}:Props){
 const langue=useLangue(),[choix,setChoix]=useState(initial),[occupe,setOccupe]=useState(false),[progression,setProgression]=useState(''),[erreur,setErreur]=useState(''),[resultat,setResultat]=useState<{url:string;fichiers:string[];date:string;taille:number;carrousel:boolean}|null>(null);
 const annule=useRef(false),verrou=useRef(false),vivant=useRef(true),urlRef=useRef(''),qrRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{vivant.current=true;return()=>{vivant.current=false;if(urlRef.current)URL.revokeObjectURL(urlRef.current);};},[]);
 const liens={inscriptions:urlPubliqueTournoi(id,'t'),resultats:urlPubliqueTournoi(id,'partage'),pronostics:urlPubliqueTournoi(id,'partage')+'/pronostics'};
 const nombreLots=Math.ceil(Math.max(choix.animation?effectif:0,choix.diplomes?effectifDiplomes:0)/TAILLE_LOT_EQUIPE);
 const configuration=JSON.stringify([id,texte,modifications,contexte,modeLiens,supportId,effectif,effectifDiplomes,revisionPhotos,photosEnCours,choix,langue]),configurationRef=useRef(configuration);
 useEffect(()=>{configurationRef.current=configuration;},[configuration]);
 useEffect(()=>{if(window.location.hash==='#pack-communication'){const frame=requestAnimationFrame(()=>document.getElementById('pack-communication')?.scrollIntoView({block:'start'}));return()=>cancelAnimationFrame(frame);}},[]);
 useEffect(()=>{if(urlRef.current){URL.revokeObjectURL(urlRef.current);urlRef.current='';}setResultat(null);},[configuration]);
 async function preparer(carrousel=false){
  if(verrou.current||photosEnCours)return;verrou.current=true;annule.current=false;setOccupe(true);setErreur('');setProgression(tr('Vérification du tournoi…'));setResultat(null);if(urlRef.current){URL.revokeObjectURL(urlRef.current);urlRef.current='';}
  try{
   const auth=await supabase.auth.getUser();if(!auth.data.user)throw new Error('Accès organisateur requis');
   const [r,c,o,p,pr]=await Promise.all([
    supabase.from('tournois').select('nom,sport,donnees').eq('id',id).eq('user_id',auth.data.user.id).single(),
    supabase.from('tourneo_inscriptions_config').select('ouvert,echeance,capacite').eq('tournoi_id',id).maybeSingle(),
    supabase.from('tourneo_inscriptions').select('id',{count:'exact',head:true}).eq('tournoi_id',id).in('statut',['accepte','a_valider']),
    verifierPartageAffiche(id),supabase.rpc('tourneo_pronostics_lecture',{p_id:id})
   ]);
   if(annule.current||!vivant.current||configurationRef.current!==configuration)return;
   if(r.error||!r.data)throw new Error('Accès organisateur requis');
   const brut=r.data.donnees||{},d:DonneesPack={...brut,equipes:brut.equipes||[],matchs:brut.matchs||[],matchsValides:brut.matchsValides||[],formatTournoi:brut.formatTournoi||'complet'};
   const maintenant=new Date(),dateReelle=texteDepuisTournoi(r.data.nom,brut,texte.organisateur).date,t={...texteDepuisTournoi(r.data.nom,brut,texte.organisateur),...modifications};
   const etat=!c.error&&c.data&&!o.error&&typeof o.count==='number'?{ouvert:c.data.ouvert===true,capacite:c.data.capacite,occupees:o.count,echeance:c.data.echeance,demarre:!!d.cree,verifieA:maintenant.getTime()}:null;
   const publicOK=p;
   const disponibles=planifierPack({donnees:d,texte:t,dateReelle,maintenant,inscriptions:etat,pronostics:pr.error?null:pr.data,liens:{...liens,resultats:publicOK?liens.resultats:'',pronostics:publicOK?liens.pronostics:''},choix,sponsors:contexte.sponsors||[],sport:tr(libelleSport(r.data.sport||contexte.sport)),supportId,tr,trNombre:(s,n)=>trModele(s,n),dateFormatee:dateAffiche(t.date,localeFormat()),locale:localeFormat()});
   const plans=carrousel?planifierCarrousel(disponibles):disponibles;
   if(carrousel&&plans.length<2){setErreur('Deux supports différents sont nécessaires pour créer un carrousel.');return;}
   if(!plans.length){setErreur('Aucun support ne correspond aux choix et à l’état actuel du tournoi.');return;}
   const qrs=new Map<string,string>();
   for(const div of Array.from(qrRef.current?.querySelectorAll('[data-lien]')||[])){const svg=div.querySelector('svg'),lien=div.getAttribute('data-lien');if(svg&&lien)qrs.set(lien,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)));}
   const fichiers:FichierPack[]=[],textes:string[]=[];let octets=0;
   for(let i=0;i<plans.length;i++){
    if(annule.current||!vivant.current||configurationRef.current!==configuration)return;
    const plan=plans[i],lienTexte=modeLiens==='texte'&&plan.modele!=='pronostics',qr=plan.lien&&!lienTexte?qrs.get(plan.lien):'';
    if(plan.lien&&!lienTexte&&!qr)throw new Error('QR');
    setProgression(trModele('Création de l’affiche {0} / {1}',i+1,plans.length));
    const canvas=document.createElement('canvas');
    try{const photo=choix.photos&&plan.contexte.animation?.type==='equipe'?await lirePhotoEquipe(clePhotoAffiche(auth.data.user.id,id),plan.contexte.animation.id):'';await dessinerAffiche(canvas,plan.texte,plan.modele,plan.format,plan.classement,plan.officiel,qr||'',tr,{...contexte,sport:r.data.sport||contexte.sport,libelleSport:tr(libelleSport(r.data.sport||contexte.sport)),...plan.contexte,imageParticipant:photo,illustration:photo?true:contexte.illustration,liens:lienTexte&&plan.lien?{principal:plan.lien}:undefined});const contenu=await png(canvas);octets+=contenu.size;if(octets>70*1048576)throw new Error('Pack too large');fichiers.push({nom:plan.nom+'.png',contenu});}finally{canvas.width=1;canvas.height=1;}
    textes.push(plan.nom+'.png\n'+plan.legende);
   }
   fichiers.push({nom:'textes-publication.txt',contenu:new Blob(['\uFEFF'+tr('Pack Communication Tourneo')+'\n'+maintenant.toLocaleString(localeFormat())+'\n'+tr('Les dates et disponibilités sont vérifiées à la création. Une image partagée ne se met pas à jour automatiquement.')+'\n\n'+textes.join('\n\n--------------------\n\n')],{type:'text/plain;charset=utf-8'})});
   if(carrousel)fichiers.push({nom:'ordre-carrousel.txt',contenu:new Blob(['\uFEFF'+signerPublication([t.titre,tr('Publiez les images dans l’ordre des numéros, dans une seule publication.'),...plans.map(p=>p.nom+'.png')].join('\n'),tr)],{type:'text/plain;charset=utf-8'})});
   const archive=await zipPack(fichiers);
   if(annule.current||!vivant.current||configurationRef.current!==configuration)return;const url=URL.createObjectURL(archive);urlRef.current=url;setResultat({url,fichiers:plans.map(p=>p.nom+'.png'),date:maintenant.toLocaleString(localeFormat()),taille:archive.size,carrousel});
  }catch{if(vivant.current&&!annule.current&&configurationRef.current===configuration)setErreur('Le pack n’a pas pu être préparé. Vérifiez la connexion et les logos, puis réessayez.');}
  finally{verrou.current=false;if(vivant.current){setOccupe(false);setProgression('');}}
 }
 return <section className="tourneo-poster-step" id="pack-communication" style={{scrollMarginTop:100}}><h2><span>4</span>{tr('Pack Communication Tourneo')}</h2><p>{tr('Réunissez les supports disponibles dans un ZIP, avec les textes de publication. Les informations sont relues à la création.')}</p><fieldset disabled={occupe} style={{border:0,padding:0,margin:0,minWidth:0}}><legend>{tr('Supports à inclure')}</legend>{champs.map(([k,label])=><label key={k} style={{display:'flex',alignItems:'center',gap:10,minHeight:44}}><input type="checkbox" checked={!!choix[k]} onChange={e=>setChoix(v=>({...v,[k]:e.target.checked}))}/><span>{tr(label)}</span></label>)}{nombreLots>0&&<label style={{display:'block',margin:'8px 0'}}>{tr('Affiches individuelles par lot')}<select value={choix.lotEquipe||0} onChange={e=>setChoix(v=>({...v,lotEquipe:Number(e.target.value)}))}><option value={0}>{tr(choix.diplomes?'Premier lot de diplômes / un participant':'Un seul participant')}</option>{Array.from({length:nombreLots},(_,i)=><option key={i} value={i+1}>{tr('Lot')} {i+1} · {i*TAILLE_LOT_EQUIPE+1}–{Math.min(Math.max(choix.animation?effectif:0,choix.diplomes?effectifDiplomes:0),(i+1)*TAILLE_LOT_EQUIPE)}</option>)}</select><small>{tr('12 participants maximum par lot pour préserver la mémoire du téléphone.')}</small></label>}</fieldset><p className="tourneo-tool-note">{tr('Les inscriptions fermées et les récompenses non confirmées sont exclues. Seuls les scores validés sont publiables. Vérifiez les noms avant de publier.')}</p><button type="button" className="tourneo-nav-primary" disabled={occupe||photosEnCours||!champs.slice(0,6).some(([k])=>choix[k])} onClick={()=>void preparer()}>{tr(occupe?'Préparation du pack…':'Préparer mon pack')}</button><button type="button" className="tourneo-nav-primary" style={{marginTop:8}} disabled={occupe||photosEnCours||!champs.slice(0,6).some(([k])=>choix[k])} onClick={()=>void preparer(true)}>{tr('Préparer mon carrousel')}</button><p className="tourneo-tool-note">{tr('Carrousel : 2 à 8 images au même format 1080 × 1350, numérotées pour une publication multiple.')}</p>{choix.photos&&<p className="tourneo-tool-note">{tr('Les photos sont reprises uniquement pour les affiches des équipes correspondantes. Vérifiez les autorisations avant de partager le ZIP.')}</p>}{progression&&<p role="status">{progression}</p>}{occupe&&<button type="button" className="tourneo-explicit-action tourneo-action-secondary" onClick={()=>{annule.current=true;setProgression(tr('Annulation du pack en cours…'));}}>{tr('Annuler la préparation')}</button>}{erreur&&<p role="alert">{tr(erreur)}</p>}{resultat&&<div><p role="status">{trModele('{0} affiches prêtes',resultat.fichiers.length)} · {(resultat.taille/1048576).toFixed(1)} Mo</p><p className="tourneo-tool-note">{resultat.date}</p><a className="tourneo-nav-primary" href={resultat.url} download={resultat.carrousel?"tourneo-carrousel.zip":"tourneo-pack-communication.zip"}>{tr('Télécharger le ZIP')}</a><details><summary>{tr('Voir les fichiers du pack')}</summary><ul>{resultat.fichiers.map(f=><li key={f}>{f}</li>)}<li>textes-publication.txt</li>{resultat.carrousel&&<li>ordre-carrousel.txt</li>}</ul></details></div>}<p className="tourneo-tool-note"><a href={LIEN_TOURNEO}>tourneo.org</a> · <a href={LIEN_ANDROID_TOURNEO}>Android · Google Play</a></p><div hidden ref={qrRef}>{Object.values(liens).map(lien=><div key={lien} data-lien={lien}><QRCodeSVG value={lien} size={480} marginSize={4}/></div>)}</div></section>;
}
