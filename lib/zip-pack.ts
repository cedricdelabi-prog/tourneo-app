// A small ZIP32 writer (stored files). PNGs are already compressed.
export type FichierPack={nom:string;contenu:Blob};
const tableCRC=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
export function crc32(bytes:Uint8Array){let c=0xffffffff;for(const b of bytes)c=tableCRC[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
export async function zipPack(fichiers:readonly FichierPack[]):Promise<Blob>{
 if(!fichiers.length||fichiers.length>64)throw new Error('Invalid pack size');
 if(fichiers.reduce((n,f)=>n+f.contenu.size,0)>80*1024*1024)throw new Error('Pack too large');
 const parties:BlobPart[]=[],central:BlobPart[]=[],vus=new Set<string>();let offset=0,tailleCentral=0;
 for(const f of fichiers){
  if(!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,110}$/.test(f.nom)||vus.has(f.nom))throw new Error('Invalid or duplicate file name');
  vus.add(f.nom);const nom=new TextEncoder().encode(f.nom),taille=f.contenu.size,crc=crc32(new Uint8Array(await f.contenu.arrayBuffer()));
  const local=new Uint8Array(30+nom.length),l=new DataView(local.buffer);
  l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x0800,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,taille,true);l.setUint32(22,taille,true);l.setUint16(26,nom.length,true);local.set(nom,30);
  const c=new Uint8Array(46+nom.length),v=new DataView(c.buffer);
  v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x0800,true);v.setUint16(14,33,true);v.setUint32(16,crc,true);v.setUint32(20,taille,true);v.setUint32(24,taille,true);v.setUint16(28,nom.length,true);v.setUint32(42,offset,true);c.set(nom,46);
  parties.push(local,f.contenu);central.push(c);offset+=local.length+taille;tailleCentral+=c.length;
 }
 const fin=new Uint8Array(22),d=new DataView(fin.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,fichiers.length,true);d.setUint16(10,fichiers.length,true);d.setUint32(12,tailleCentral,true);d.setUint32(16,offset,true);
 return new Blob([...parties,...central,fin],{type:'application/zip'});
}
