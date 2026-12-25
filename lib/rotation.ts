import type { Equipe,Match } from '@/types';
/** Round-robin partner rotation. Four players per match; any idle players rotate. */
export function genererPartenairesTournants(equipes:Equipe[],rondes:number):Match[]{
 if(equipes.length<4||!Number.isInteger(rondes)||rondes<1||rondes>32)throw new Error('Prévoyez au moins quatre joueurs et entre 1 et 32 rondes');
 const ids=equipes.map(e=>e.id),repos=new Map(ids.map(id=>[id,0])),partenaires=new Map<string,number>();const resultat:Match[]=[];
 const cle=(a:string,b:string)=>[a,b].sort().join('|');
 const cercle=ids.length%4===1?[...ids,'']:ids.slice();
 const precedents=new Set<string>();
 for(let ronde=1;ronde<=rondes;ronde++){
   const duos:string[][]=[];
   if(ids.length%4<=1){
     // One complete cycle pairs everyone once. An empty slot gives one rotating bye.
     for(let i=0;i<cercle.length/2;i++){
       const a=cercle[i],b=cercle[cercle.length-1-i];
       if(a&&b)duos.push([a,b]);
     }
     cercle.splice(1,0,cercle.pop()!);
   }else{
     const decalage=(ronde-1)%ids.length;
     const ordre=[...ids.slice(decalage),...ids.slice(0,decalage)].sort((a,b)=>repos.get(a)!-repos.get(b)!);
     for(const id of ordre.splice(0,ids.length%4))repos.set(id,repos.get(id)!+1);
     const cout=(a:string,b:string)=>precedents.has(cle(a,b))?Infinity:partenaires.get(cle(a,b))??0;
     while(ordre.length){
       const a=ordre.shift()!;
       let choix=0;
       for(let i=1;i<ordre.length;i++)if(cout(a,ordre[i])<cout(a,ordre[choix]))choix=i;
       const b=ordre.splice(choix,1)[0];
       if(precedents.has(cle(a,b))){
         // The last two were partners. Both can safely swap with any other pair.
         let index=0,prix=Infinity;
         duos.forEach(([x,y],i)=>{
           const valeur=cout(a,x)+cout(b,y)-cout(x,y);
           if(valeur<prix){index=i;prix=valeur}
         });
         const [x,y]=duos[index];
         duos[index]=[a,x];duos.push([b,y]);
       }else duos.push([a,b]);
     }
     precedents.clear();
     for(const [a,b] of duos){
       const k=cle(a,b);
       precedents.add(k);
       partenaires.set(k,(partenaires.get(k)??0)+1);
     }
   }
   for(let i=0;i<duos.length;i+=2){const a=duos[i],b=duos[i+1];resultat.push({id:ronde*1000+i/2+1,journee:ronde,equipe1Id:'duo:'+a.join('|'),equipe2Id:'duo:'+b.join('|'),joueurs1Ids:a,joueurs2Ids:b,score1:'',score2:''});}
 }
 return resultat;
}
export function nomParticipant(id:string,equipes:Pick<Equipe,'id'|'nom'>[]){
 const direct=equipes.find(e=>e.id===id);if(direct)return direct.nom;
 if(id.startsWith('duo:'))return id.slice(4).split('|').map(j=>equipes.find(e=>e.id===j)?.nom??'Joueur').join(' / ');
 return 'Participant';
}
