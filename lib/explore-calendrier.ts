import {urlPubliqueTournoi} from "@/lib/url-publique";
type TournoiCalendrier={id:string;nom:string;sport:string;ville:string;code_postal:string;date_tournoi:string};
function dateValide(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
function echapperICS(s:string){return s.replace(/\\/g,"\\\\").replace(/\r\n|\n|\r/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g,"");}
function plierICS(s:string){const encodeur=new TextEncoder();let ligne="",n=0;const lignes:string[]=[];for(const c of s){const taille=encodeur.encode(c).length;if(n+taille>75){lignes.push(ligne);ligne=" ";n=1;}ligne+=c;n+=taille;}lignes.push(ligne);return lignes.join("\r\n");}
export function construireCalendrierTournoi(t:TournoiCalendrier,maintenant:Date=new Date()){
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(t.id)||!dateValide(t.date_tournoi))return null;
 const debut=t.date_tournoi.replace(/-/g,""),finDate=new Date(t.date_tournoi+"T00:00:00Z");finDate.setUTCDate(finDate.getUTCDate()+1);const fin=finDate.toISOString().slice(0,10).replace(/-/g,"");
 const url=urlPubliqueTournoi(t.id,"inscriptions");
 const lignes=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Tourneo//Explore//FR","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+t.id+"@tourneo.org","DTSTAMP:"+maintenant.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),"DTSTART;VALUE=DATE:"+debut,"DTEND;VALUE=DATE:"+fin,"SUMMARY:"+echapperICS(t.nom),"LOCATION:"+echapperICS([t.code_postal,t.ville].filter(Boolean).join(" ")),"URL:"+url,"DESCRIPTION:"+echapperICS("Consultez les horaires et les conditions d’inscription sur Tourneo : "+url),"END:VEVENT","END:VCALENDAR"];
 return lignes.map(plierICS).join("\r\n")+"\r\n";
}
export function exporterCalendrierTournoi(t:TournoiCalendrier){
 const texte=construireCalendrierTournoi(t);if(!texte)return false;
 const url=URL.createObjectURL(new Blob([texte],{type:"text/calendar;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="tourneo-"+t.id+".ics";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;
}
