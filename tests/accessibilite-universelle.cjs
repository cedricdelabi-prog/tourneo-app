const assert=require("node:assert/strict");
const fs=require("node:fs");
const code=fs.readFileSync("components/AccessibiliteUniverselle.tsx","utf8");
const styles=fs.readFileSync("app/globals.css","utf8");
const layout=fs.readFileSync("app/layout.tsx","utf8");
assert.match(layout,/<AccessibiliteUniverselle \/>/);
assert.match(code,/showModal\(\)/,"Native modal gives Escape and focus containment");
assert.match(code,/aria-labelledby="tourneo-access-title"/,"Dialog has an accessible title");
assert.match(code,/aria-expanded=\{ouvert\}/,"Accessibility launcher reports open state");
assert.match(code,/window\.speechSynthesis\.speak\(parole\)/,"Reading is explicitly user-triggered");
assert.match(code,/window\.speechSynthesis\.cancel\(\)/,"Speech can be stopped");
assert.match(code,/localStorage\.setItem\(cle/,"Preferences can persist for signed-out visitors");
assert.match(code,/["']tourneo-accessibilite-v1["']/,"Accessibility prefs have a separate key");
assert.match(code,/setChoix\(\{\.\.\.defaut\}\)/,"All options can be reset");
assert.match(styles,/data-tourneo-access-size="large"/);
assert.match(styles,/data-tourneo-access-contrast="true"/);
assert.match(styles,/data-tourneo-access-reading="true"/);
assert.match(styles,/data-tourneo-access-targets="true"/);
assert.match(styles,/data-tourneo-access-motion="true"/);
assert.match(styles,/prefers-reduced-motion: reduce/,"System motion preference remains respected");
console.log("Tourneo accessibility UI controls and safe preferences: structural checks OK");
assert.match(code,/function preset\(nom:/,"One-click profiles must exist");
assert.match(code,/mots\.rapide/,"Accessibility presets are visible");
assert.match(code,/usePathname/,"Speech must stop on page navigation");
assert.match(code,/sequenceVocale\.current/,"Canceled speech callbacks cannot overwrite state");
assert.match(code,/if\(!charge\)return/,"Persisted accessibility choices are not overwritten during hydration");
assert.match(code,/onKeyDown=\{appuiClavier\}/,"Dialog keyboard handling is present");
assert.match(styles,/body:has\(\.tourneo-tv\)/,"Accessibility launcher must not overlap live TV signage");

assert.match(styles,/tourneo-access-trigger\{position:relative/,"Accessibility is in the top header, not a floating bottom control");
assert.match(styles,/tourneo-header-access/,"A direct header entry is available");
assert.match(styles,/tourneo-contact-bubble\{position:fixed/,"Support remains within reach");
assert.match(styles,/tourneo-access-trigger span:last-child/,"Accessibility control uses a compact icon while retaining its spoken label");

const menu=fs.readFileSync('components/MenuCompteTourneo.tsx','utf8');
assert.match(menu,/tourneo:ouvrir-accessibilite/,'The account menu offers an alternate accessibility entry');
assert.match(code,/addEventListener\('tourneo:ouvrir-accessibilite'/,'The account menu opens the same dialog');

assert.match(code,/retourFocus\.current=document\.activeElement/,'Dialog restores focus to its actual entry point');
assert.match(code,/cible\?\.isConnected/,'Removed triggers have a safe fallback');

require("./contact-tourneo.cjs");
