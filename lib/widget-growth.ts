import {SITE_TOURNEO,LIEN_TOURNEO,LOGO_OFFICIEL_TOURNEO} from "@/lib/marque-tourneo";
import {ORIGINE_PUBLIQUE_V2} from "@/lib/url-publique";
export type TypeLienClub="resultats"|"inscriptions"|"club";
export function lienWidgetTourneo(type:TypeLienClub,id:string){
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))return null;
 const route=type==="resultats"?"partage":type==="inscriptions"?"inscriptions":type==="club"?"clubs":null;
 return route?ORIGINE_PUBLIQUE_V2+"/"+route+"/"+encodeURIComponent(id):null;
}
function html(s:string){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
export function construireWidgetTourneo(type:TypeLienClub,id:string,label:string){
 const lien=lienWidgetTourneo(type,id);if(!lien)return null;
 return '<a href="'+html(lien)+'" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:12px;padding:12px 18px;max-width:100%;box-sizing:border-box;border:1px solid #536a88;border-radius:14px;background:#101b30;color:#fff;text-decoration:none;font:600 16px system-ui,sans-serif"><img src="'+html(LIEN_TOURNEO+LOGO_OFFICIEL_TOURNEO)+'" width="48" height="48" style="object-fit:contain" alt="Tourneo"><span>'+html(label)+'<br><small style="font-weight:400;color:#82e9ff">'+html(SITE_TOURNEO)+' · Android</small></span></a>';
}
