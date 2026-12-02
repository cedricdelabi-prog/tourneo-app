const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function codePointage(tournoiId:string,inscriptionId:string){return UUID.test(tournoiId)&&UUID.test(inscriptionId)?'TRN-CHECKIN:v1:'+tournoiId.toLowerCase()+':'+inscriptionId.toLowerCase():'';}
export function lireCodePointage(code:string,tournoiId:string):string|null{
 if(typeof code!=='string'||code.length>160||!UUID.test(tournoiId))return null;
 const [prefix,version,tournoi,inscription,...suite]=code.trim().split(':');
 return prefix==='TRN-CHECKIN'&&version==='v1'&&!suite.length&&tournoi?.toLowerCase()===tournoiId.toLowerCase()&&UUID.test(inscription||'')?inscription.toLowerCase():null;
}
