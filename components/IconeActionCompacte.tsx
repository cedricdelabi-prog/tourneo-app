import type {ReactNode} from 'react';
export default function IconeActionCompacte({nom}:{nom:'qr'|'participants'|'reglages'|'partager'|'telecharger'|'copier'|'image'|'accueil'|'ajouter'|'tournoi'|'profil'|'plus'|'outils'|'activite'}){
 const formes:Record<typeof nom,ReactNode>={
 qr:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h4v4h-7v-4h3"/></>,
 participants:<><circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M18 13a5 5 0 0 1 3 5v2"/></>,
 reglages:<><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></>,
 partager:<><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></>,
 telecharger:<><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></>,
 copier:<><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></>,
 image:<><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-5 4 4 4-6 4 4"/></>,
 accueil:<><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/></>,
 ajouter:<path d="M12 5v14M5 12h14"/>,
 tournoi:<><path d="M7 3h10v5a5 5 0 0 1-10 0V3ZM7 5H3v2a4 4 0 0 0 5 4M17 5h4v2a4 4 0 0 1-5 4M12 13v5M7 21h10M9 18h6"/></>,
 profil:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
 plus:<><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>,
 outils:<><path d="m14 6 4-4a6 6 0 0 1 4 8l-4 4-4-1-8 8-3-3 8-8-1-4a6 6 0 0 1 4-4z"/></>,
 activite:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></>
 };
 return <svg className="tourneo-compact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{formes[nom]}</svg>;
}
