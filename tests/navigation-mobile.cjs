const assert=require('node:assert/strict'),fs=require('node:fs');
const nav=fs.readFileSync('components/TourneoNav.tsx','utf8');
assert.match(nav,/tournoiCourant !== 'nouveau'/,'Creating a draft is not an active tournament');
assert.match(nav,/lienTournoi \|\| '\/tournoi\/nouveau'/,'Current tournament is the shortcut');
assert.match(nav,/aria-current=\{selected\(actionMobile\)/,'Navigation exposes selected section');
assert.match(nav,/setMoreOpen\(false\); \}, \[pathname, espace\]/,'Menu closes after navigation');
for(const label of ['Organiser','Outils','Aide'])assert.ok(nav.includes('tourneo-mobile-more-heading">{tr("'+label+'")}'),label);
assert.match(nav,/href="\/tournoi\/nouveau" onClick=/,'Create remains available inside More');
assert.match(nav,/href="\/aide" onClick=/,'Help remains available');
const css=fs.readFileSync('app/globals.css','utf8');
assert.match(css,/\.tourneo-mobile-more-heading\{/,'Menu headings are distinct');
console.log('Navigation V2 mobile : tournoi courant, regroupements, création, aide et fermeture automatique : OK');

assert.match(css,/mobile header: logo \+ actions in a single row/,'Mobile header has a compact, dedicated layout');
assert.match(css,/body\.tourneo-arena \.tourneo-nav-heading/,'Header grid overrides old wrap rules');
assert.match(css,/flex-wrap:nowrap!important/,'Header actions stay on one line');
assert.match(css,/body\.tourneo-arena \.tourneo-navigation-row>\.tourneo-espace-select/,'Space selector stays compact and visible');
assert.match(css,/width:44px!important/,'Primary header icons retain 44px touch targets');
const compte=fs.readFileSync('components/MenuCompteTourneo.tsx','utf8');
assert.match(compte,/summary aria-label=\{tr\('Mon compte'\)\}/,'Icon-only account entry retains its accessible label');

const dashboard=fs.readFileSync('app/dashboard/page.tsx','utf8');
assert.match(dashboard,/font-size: clamp\(27px, 7\.4vw, 34px\)/,"The create headline stays readable without consuming the entire screen");
assert.match(dashboard,/padding: 16px !important/,"The mobile hero uses compact padding");
assert.match(css,/dashboard-create-hero \.[^\n]*dashboard-big-create/,"The main create button retains priority");
assert.match(css,/safe-area-inset-bottom/,"iPhone safe areas remain supported");

assert.match(css,/max-height:min\(65dvh,480px\)/,"Account menu must stay scrollable on an iPhone");
assert.match(css,/tourneo-top-nav \.tourneo-account-panel/,"The mobile account panel is explicitly constrained");
assert.match(css,/overflow-y:auto!important/,"Long account menus do not cover an entire mobile screen");

assert.match(compte,/tourneo-account-secondary/,'Secondary account links are collapsed by default');
assert.match(compte,/Informations et contact/,'The secondary menu has a clear label');
assert.match(compte,/Accessibilité et affichage/,'Accessibility is easy to find inside account settings');
assert.match(css,/tourneo-account-secondary>div>a/,'Nested account links keep comfortable touch targets');

const profil=fs.readFileSync('app/profil/page.tsx','utf8');
assert.ok(profil.indexOf('id="carte-joueur"')>=0&&profil.indexOf('id="carte-joueur"')<profil.indexOf('<CompteUsage />'),'Player QR precedes account settings');
assert.match(nav,/href="\/profil#carte-joueur" className="tourneo-qr-shortcut"/,'Direct QR entry from the header');
assert.match(profil,/Partager mon code/,'Player code can be shared');
const alertes=fs.readFileSync('components/AlertesExternes.tsx','utf8');
assert.match(alertes,/tourneo-alert-settings/);
assert.match(alertes,/tourneo-explicit-action/);
assert.match(css,/\.tourneo-explicit-action:disabled/,'Unavailable actions are visibly different');

assert.match(nav,/className="tourneo-qr-mobile"/,'The QR stays accessible in mobile bottom navigation');
assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/,'Five responsive mobile shortcuts');
assert.match(profil,/Télécharger mon QR code/,'QR image export is available');

assert.match(css,/tourneo-language-flags>button svg\{flex:none!important/,'Flags cannot shrink or extend past their control');
assert.match(css,/grid-template-columns:repeat\(4,minmax\(44px,1fr\)\)/,'Four equally sized language buttons');
assert.match(compte,/className="tourneo-account-close"/,'Account menu has an explicit close action');
assert.match(css,/max-height:min\(58dvh,410px\)/,'Account menu stays compact on small screens');

assert.match(profil,/QRCodeCanvas.*size=\{512\}/,'High resolution QR canvas');
assert.match(profil,/navigator\.canShare\(\{files:\[image\]\}\)/,'Native file sharing is checked');
assert.match(profil,/tourneo-qr-joueur\.png/,'QR export is a mobile-friendly PNG');
assert.match(profil,/navigator\.share\(\{title:"Tourneo",text:texte,url\}\)/,'Fallback shares the actual player URL');

const joueur=fs.readFileSync('app/joueur/[code]/page.tsx','utf8');
assert.match(joueur,/tourneo_profils_publics/,'Scanned profiles use the existing protected lookup');
assert.match(joueur,/PhotoPrivee src=\{profil.avatar_url\}/,'Private avatar references are resolved securely');
assert.match(joueur,/if\(!actif\)return/,'Previous QR requests cannot overwrite the current player');
assert.match(joueur,/erreurResultats/,'Unconfirmed history is not reported as zero results');
assert.match(joueur,/range\(debut,debut\+499\)/,'Long histories are paginated');
assert.match(joueur,/encodeURIComponent\("\/joueur\/"\+identifiant\)/,'Sign-in returns to the scanned code');
assert.match(css,/tourneo-scanned-result\{display:grid;grid-template-columns:minmax\(0,1fr\)/,'Long tournament names cannot expand the mobile grid');

const tournoiScan=fs.readFileSync('app/tournoi/[id]/page.tsx','utf8');
assert.match(tournoiScan,/scannerTimerRef\.current!==null/,'Closing scanner cancels pending frame');
assert.match(tournoiScan,/if\(session!==sessionScan\.current\)\{stream\.getTracks\(\)\.forEach/,'Late permission stream is stopped');
assert.match(tournoiScan,/document\.addEventListener\("visibilitychange",masquer\)/,'Camera closes when tab becomes hidden');
assert.match(tournoiScan,/role="dialog" aria-modal="true" aria-label=\{tr\("Scanner le QR joueur"\)\}/,'Scanner is an accessible dialog');
assert.match(tournoiScan,/Saisir le code sans caméra/,'Manual entry is available inside scanner');
assert.match(tournoiScan,/contexte\.matchsValides\.length\|\|contexte\.matchs\.some/,'A late lookup cannot clear entered or validated scores');
assert.match(tournoiScan,/let decodeur:typeof import\("jsqr"\)\.default\|null=null/,'Fallback decoder is loaded once per scan');

assert.ok(profil.indexOf('className="tourneo-profile-identity"')<profil.indexOf('<PreferencesCompte />'),'Identity is available before lengthy settings');
for(const anchor of ['identite-profil','preferences-compte','alertes-appareils','securite-compte','compte-usage','modeles-affiche'])assert.ok(profil.includes('href="#'+anchor+'"'),'Shortcut '+anchor);
assert.match(profil,/ignoreDuplicates: true/,'Concurrent profile creation cannot replace the existing identity');
assert.match(profil,/finally\{verrouChargement.current=false;setChargement\(false\);\}/,'Profile loading cannot remain stuck after a rejected request');
assert.match(profil,/htmlFor="profil-pseudo"/,'Identity field has a real accessible label');
assert.match(css,/tourneo-profile-shortcuts\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/,'Profile shortcuts fit mobile screens');

const menuOrganisateur=fs.readFileSync('app/tournoi/[id]/page.tsx','utf8');
const inscriptionQr=fs.readFileSync('app/tournoi/[id]/inscriptions/page.tsx','utf8');
assert.ok(inscriptionQr.indexOf('className="tourneo-registration-qr"')<inscriptionQr.indexOf('Réglages et ouverture des inscriptions'),'Registration QR is visible before settings');
assert.match(inscriptionQr,/publication\?\.ouvert/,'Published registration state is distinct from unsaved form edits');
assert.match(inscriptionQr,/navigator\.share\(\{title:nom\?nom\+' · Tourneo':'Tourneo',text:signerPublication\(tr\('Inscriptions en ligne'\),tr\),url:lien\}\)/,'Native sharing sends the registration link and brand signature');
assert.match(inscriptionQr,/await copierInscription\(\)/,'Clipboard fallback');
assert.ok(menuOrganisateur.indexOf('QR des résultats')<menuOrganisateur.indexOf('className="tourneo-tournament-more"'),'Results QR available outside the management menu');
assert.ok(menuOrganisateur.indexOf('Inscriptions / pointage')<menuOrganisateur.indexOf('className="tourneo-tournament-more"'),'Attendance shortcut outside management menu');
for(const nom of ['Organisation','Communication et partage','Exports et sauvegardes','Prochaine édition'])assert.ok(menuOrganisateur.includes('className="tourneo-management-group"><h3>{tr("'+nom+'")}'),'Organized menu: '+nom);
assert.match(menuOrganisateur,/tourneo-organizer-actions/,'Organizer header is independently responsive');

assert.match(inscriptionQr,/if\(verrouAction\.current\)return/,'Double taps cannot duplicate registration updates');
for(const [action,suivante] of [['enregistrer','traiter'],['traiter','confirmerPointage'],['confirmerPointage',null]]){
 const debut=inscriptionQr.indexOf('async function '+action+'(');
 const fin=suivante?inscriptionQr.indexOf('async function '+suivante+'(',debut+1):inscriptionQr.indexOf('const visibles',debut+1);
 assert.ok(debut>=0&&fin>debut,'Action exists: '+action);
 const corps=inscriptionQr.slice(debut,fin);
 assert.match(corps,/if\(verrouAction\.current\)/,'Double tap protected: '+action);
 assert.match(corps,/finally\{verrouAction\.current=false;setOccupe\(false\);\}/,'Pending state released: '+action);
}

const ts=require('typescript');
const appareilSource=fs.readFileSync('lib/appareil.ts','utf8');
const appareilModule={exports:{}};
new Function('require','module','exports',ts.transpileModule(appareilSource,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(require,appareilModule,appareilModule.exports);
const {appareilOrdinateur}=appareilModule.exports;
for(const args of [[true,false,'Desktop',0],[false,true,'Desktop',0],[false,false,'iPhone',5],[false,false,'Android',5],[false,false,'Macintosh',5]])assert.equal(appareilOrdinateur(...args),false,'Compact/touch device even in landscape');
assert.equal(appareilOrdinateur(false,false,'Windows NT',0),true);
assert.equal(appareilOrdinateur(false,false,'Macintosh',0),true);
assert.match(css,/html\[data-tourneo-appareil="compact"\] \.tourneo-desktop-only/);
const tvGate=fs.readFileSync('components/EcranTVOrdinateur.tsx','utf8');
assert.match(tvGate,/if\(ordinateur\)return <AccesOptionExpert option="tv"[^>]*><EcranTV/);
assert.match(tvGate,/Retour au tournoi/);
assert.match(menuOrganisateur,/tourneo-tv-shortcut tourneo-desktop-only/);
assert.match(menuOrganisateur,/destination==='tv'\|\|pack/);
console.log('Version ordinateur : TV, impression, exports CSV et génération en lot réservés aux grands écrans non mobiles.');

assert.match(menuOrganisateur,/tourneo-desktop-only" style=\{styles.secondaryButton\} onClick=\{partagerTournoi\}/,'Direct sharing shortcut consolidated on mobile');
assert.match(menuOrganisateur,/tourneo-compact-only" style=\{styles.secondaryButton\} onClick=\{\(\)=>void partagerTournoi\(\)\}/,'Sharing remains inside results QR dialog');
const cockpitMobile=fs.readFileSync('components/ProchaineActionTournoi.tsx','utf8');
assert.ok(cockpitMobile.indexOf('className="tourneo-cockpit-next"')<cockpitMobile.indexOf('className="tourneo-cockpit-metrics"'),'Next action comes before secondary counters in keyboard and visual order');
assert.match(menuOrganisateur,/onglet==="matchs"&&cree&&tournoiId&&matchs.length>0\?" tourneo-desktop-only"/,'Only hide duplicate progress when the match cockpit exists');

assert.match(menuOrganisateur,/if\(partageEnCours.current\)return/,'Repeated taps cannot launch multiple share sheets');
assert.match(menuOrganisateur,/error\.name==='AbortError'\)return/,'Cancelled native share never opens a fallback prompt');
assert.match(menuOrganisateur,/finally\{partageEnCours.current=false;\}/,'Sharing lock is always released');

assert.match(dashboard,/aria-controls="dashboard-secondary-filters"/);
assert.match(dashboard,/aria-busy=\{actualisation\}/);
assert.match(css,/dashboard-refresh\[aria-busy=true\] \.dashboard-action-icon\{animation:/);
assert.match(css,/dashboard-compact \.dashboard-toolbar \.dashboard-secondary-filters\[data-open=true\]/);
console.log('Tableau de bord : actions compactes, favoris, filtres dépliables et actualisation accessibles.');

assert.match(css,/data-tourneo-appareil="compact"[^\n]*\.tourneo-organizer-actions>\.tourneo-organizer-quick/);
assert.match(css,/data-tourneo-appareil="compact"[^\n]*\.tourneo-tabs\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
assert.match(css,/data-tourneo-appareil="compact"[^\n]*\.tourneo-communication-compact \.tourneo-affiches-hub/);

const studio=fs.readFileSync('app/tourneo-studio.css','utf8');
assert.match(studio,/--tn-primary: #45d6cf/);
assert.match(studio,/@media screen/);
assert.match(studio,/html:not\(\[data-tourneo-access-contrast="true"\]\)/);
assert.match(nav,/<IconeActionCompacte nom="profil"\/>/);
assert.match(fs.readFileSync('app/layout.tsx','utf8'),/import "\.\/tourneo-studio.css"/);
console.log('Tourneo Studio : système visuel partagé, icônes SVG et contraste accessible.');
