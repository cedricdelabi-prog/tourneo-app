const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('app/tournoi/[id]/page.tsx','utf8');
const begin=source.indexOf('aria-label={tr("Étapes de création")}');
const end=source.indexOf('{creationEtape === "configuration" ?',begin);
assert.ok(begin>=0&&end>begin,'Creation steps are rendered');
const stages=source.slice(begin,end);
for(const label of ['1 · Sport','2 · Participants','3 · Partager','Étape 1 sur 3','Étape 2 sur 3','Étape 3 sur 3'])assert.ok(stages.includes(label),label);
assert.ok(stages.includes('aria-current={creationEtape==="configuration"?"step":undefined}'),'Current stage accessible');
const posNom=source.indexOf('htmlFor="tournoi-nom"'),posFormat=source.indexOf('id="tournoi-format"'),posHelp=source.indexOf('className="tourneo-creation-assistant"');
assert.ok(posNom>=0&&posFormat>posNom&&posHelp>posFormat,'Name and sport before format advice');
assert.match(source,/className="tourneo-creation-assistant"/,'Formula advisor is visible without another disclosure');
assert.doesNotMatch(source,/<details className="tourneo-optional-panel"><summary>\{tr\("Besoin d’aide pour choisir le format \?"\)\}/,'No nested formula-help disclosure');
const p=source.indexOf('Personnaliser la date, le lieu, le planning et les règles');
const options=source.indexOf('<OptionsTournoiV2',p),last=source.indexOf('</details>',p);
assert.ok(p>=0&&options>p&&last>options,'Advanced rules are optional and collapsible');
assert.match(source,/Vous n’avez pas besoin de remplir tous les réglages/);
assert.match(stages,/disabled=\{!configurationComplete\}/,'Cannot skip mandatory setup');
console.log('Création V2 : étapes Sport / Participants / Partager, conseils à la demande et réglages facultatifs : OK');

const assistant=fs.readFileSync('components/ConseillerTournoi.tsx','utf8');
assert.match(assistant,/tourneo-assistant-presets/,'Quick time choices are available');
assert.match(assistant,/Comparer les formules/,'One explicit simulation action');
assert.match(assistant,/disabled=\{!propositionValide\|\|calculEnCours\}/,'Invalid values cannot trigger formula comparison');

// Fast time presets cannot sit inside the input's label: taps should never refocus/edit the input.
assert.match(assistant,/tourneo-assistant-time/,'Time input and preset controls share a structured group');
assert.match(assistant,/role="group" aria-label=\{tr\('Durées rapides'\)\}/,'Time presets are explicitly named for assistive technology');
assert.doesNotMatch(assistant,/tourneo-assistant-presets[^]*?<\/span><\/label>/,'Preset buttons are not nested in the numeric input label');
assert.match(assistant,/effectifCalcule=etapeParticipants\?effectif:b\.participants/,'The advisor checks the real participant count when available');

const guidage=fs.readFileSync('lib/traductions-guidage.ts','utf8');
for(const mot of ['Comparer les formules →','Durées rapides','✨ Trouver automatiquement ma formule'])assert.ok(guidage.includes(mot),'Translations for the creation assistant: '+mot);

assert.match(assistant,/inputMode="numeric"/,'Numeric keyboard is requested on mobile');
assert.match(assistant,/aria-invalid=/,'Out of range fields are announced accessibly');
assert.match(assistant,/erreursSaisie\.length>0/,'The advisor explains why the comparison action is disabled');

// Stage transitions must reset the document scroll after the new form is rendered.
assert.match(source,/ref=\{repereEtapeCreation\} tabIndex=\{-1\}/,'The stage guidance is a focus target without adding a tab stop');
assert.match(source,/requestAnimationFrame\(\(\)=>\{\s*repereEtapeCreation\.current\?\.focus\(\{preventScroll:true\}\);\s*window\.scrollTo\(\{top:0,left:0,behavior:"instant"\}\);/,'Scroll resets after render and without animation');
assert.match(source,/\[pret,cree,params\.id,creationEtape\]/,'All three creation stages share the same scroll reset');
assert.match(source,/if\(derniereEtapeAffichee\.current===cle\)return/,'Ordinary edits do not move the page');

const css=fs.readFileSync('app/globals.css','utf8');
assert.match(source,/tourneo-creation-format-note/);
assert.match(source,/tourneo-creation-check-icon/);
assert.match(source,/tourneo-creation-next" style=\{styles.primaryButton\} disabled=\{!configurationComplete\}/);
assert.match(source,/tourneo-creation-registration-actions/);
assert.match(css,/tourneo-creation-format-note>strong\{display:none!important\}/);
assert.match(css,/tourneo-creation-flow-nav\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
console.log('Création mobile : format sans doublon, contrôles obligatoires compacts, partage conservé.');
