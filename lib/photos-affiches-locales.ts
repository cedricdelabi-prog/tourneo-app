import {lireVisuelAffiche} from '@/lib/visuel-affiche';
const BASE='tourneo-photos-affiches',TABLE='photos';
export function clePhotoAffiche(compte:string,tournoi:string){return 'tourneo-affiche:'+compte+':'+tournoi;}
function cleValide(portee:string,support:string){return portee.startsWith('tourneo-affiche:')&&portee.length<=400&&support.startsWith('equipe:')&&support.length>7&&support.length<=300;}
async function ouvrir():Promise<IDBDatabase>{
 return new Promise((ok,ko)=>{const r=indexedDB.open(BASE,1);r.onupgradeneeded=()=>{const table=r.result.createObjectStore(TABLE,{keyPath:['portee','support']});table.createIndex('portee','portee');};r.onerror=()=>ko(r.error);r.onblocked=()=>ko(new Error('Stockage local bloqué'));r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result);};});
}
type Photo={portee:string;support:string;data:string};
async function transaction<T>(mode:IDBTransactionMode,faire:(table:IDBObjectStore,done:(v:T)=>void)=>void):Promise<T>{
 const db=await ouvrir();try{return await new Promise<T>((ok,ko)=>{const tx=db.transaction(TABLE,mode);let valeur:T;tx.oncomplete=()=>ok(valeur);tx.onerror=()=>ko(tx.error);tx.onabort=()=>ko(tx.error||new Error('Stockage interrompu'));try{faire(tx.objectStore(TABLE),v=>{valeur=v;});}catch(e){try{tx.abort();}catch{}ko(e);}});}finally{db.close();}
}
export async function lirePhotoEquipe(portee:string,support:string):Promise<string>{
 if(!cleValide(portee,support))return '';
 return transaction<string>('readonly',(table,done)=>{const r=table.get([portee,support]);r.onsuccess=()=>done(lireVisuelAffiche((r.result as Photo|undefined)?.data));});
}
export async function enregistrerPhotoEquipe(portee:string,support:string,data:string):Promise<void>{
 if(!cleValide(portee,support)||!lireVisuelAffiche(data))throw new Error('Photo invalide');
 return transaction<void>('readwrite',(table,done)=>{table.put({portee,support,data});done(undefined);});
}
export async function retirerPhotoEquipe(portee:string,support:string):Promise<void>{
 if(!cleValide(portee,support))throw new Error('Photo invalide');
 return transaction<void>('readwrite',(table,done)=>{table.delete([portee,support]);done(undefined);});
}
export async function retirerPhotosTournoi(portee:string):Promise<void>{
 if(!portee.startsWith('tourneo-affiche:')||portee.length>400)throw new Error('Tournoi invalide');
 return transaction<void>('readwrite',(table,done)=>{const r=table.index('portee').openCursor(IDBKeyRange.only(portee));r.onsuccess=()=>{const c=r.result;if(c){c.delete();c.continue();}else done(undefined);};});
}
