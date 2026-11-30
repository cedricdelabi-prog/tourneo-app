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
