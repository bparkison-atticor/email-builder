---
id: TASK-099
idea: IDEA-020
status: approved
created: 2026-11-13T00:00:00Z
files_owned:
  - js/url-variables-section.js
  - scripts/golden/url-variables-section.test.mjs
  - js/editor.js
  - css/styles.css
  - js/dev/harness.js
  - README.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - js/url-variables.js
  - js/settings-panel.js
  - js/template-groups.js     # listTenants for brand checkboxes
  - js/templates.js
  - index.html                # #settingsModal markup from TASK-098; not edited here
acceptance_criteria:
  - criterion: "New module js/url-variables-section.js imports only ./url-variables.js and exports URL_VARIABLES_SECTION_ID ('urlVariables'), renderUrlVariablesSection, importUrlVariablesText and exportUrlVariablesText"
    verification: "`grep -c \"^import\" js/url-variables-section.js` prints 1 and that line ends with `from './url-variables.js';`; `node --input-type=module -e \"const m=await import('./js/url-variables-section.js'); if(m.URL_VARIABLES_SECTION_ID!=='urlVariables') process.exit(1); for (const k of ['renderUrlVariablesSection','importUrlVariablesText','exportUrlVariablesText']) if(typeof m[k]!=='function') process.exit(1)\"` exits 0"
  - criterion: "Import and export seams behave per the file format and confirm before replacing local changes"
    verification: "node --test scripts/golden/url-variables-section.test.mjs exits 0: export name matches /^url-variables-\\d{4}-\\d{2}-\\d{2}\\.json$/ and its text parses back to store.entries(); a valid import with no local overrides applies without calling confirm; with local overrides confirm is called once, false leaves the store unchanged ({ ok:false, cancelled:true }), true replaces it; an invalid file returns a message starting 'URL variables file: ' and leaves the store unchanged; a text over URL_VARIABLE_FILE_MAX_BYTES returns the too-large sentence"
  - criterion: "Exactly one settings section is registered: URL variables"
    verification: "`grep -c \"registerSection(\" js/editor.js` prints 1 and that call passes id URL_VARIABLES_SECTION_ID and title 'URL variables'; harness row 'URL variables: section is registered and lists the shipped entry' PASSES (opening settings renders #urlVarList with a row for eligibilityLink tagged 'Shipped')"
  - criterion: "Add validates names (plain-English hint, duplicate refused) and saves brand tags"
    verification: "Harness rows PASS: add 'customLink' / 'Custom link' with KP ticked -> urlVariableStore.entries() contains { name:'customLink', brands:['KP'], origin:'custom' } and JSON.parse(localStorage.getItem('emailBuilder.module.urlVariableLibrary')).entries contains customLink; add 'eligibilityLink' -> #urlVarAddHint has .error and contains 'already in the library', store unchanged; add 'www.example.com' -> #urlVarAddHint has .error, store unchanged"
  - criterion: "Edit changes label and brands; an edit back to the shipped values leaves no override"
    verification: "Harness row 'URL variables: edit and revert' PASSES: edit eligibilityLink label to 'Eligibility (edited)' -> origin 'edited'; edit it back to 'Eligibility link' with no brands -> urlVariableStore.overrides().entries is []"
  - criterion: "Hide on a shipped entry and Remove on a custom entry; Reset restores hidden shipped entries and removes custom ones after a confirm"
    verification: "Harness rows PASS with window.confirm stubbed and restored in finally: Hide eligibilityLink -> absent from entries, #urlVarHidden visible and contains '1 shipped variable'; Remove customLink -> absent; Reset (confirm true) -> overrides deepEqual emptyOverrides(), eligibilityLink back, #urlVarReset disabled; Reset with confirm false changes nothing"
  - criterion: "Corrupt saved data and blocked storage are explained in #urlVarStatus"
    verification: "Harness rows PASS: localStorage.setItem(key,'{oops') + urlVariableStore.reload() + open settings -> #urlVarStatus contains 'could not be read' and entries equal the shipped list; with a store built over a write that returns false (scratch store passed to renderUrlVariablesSection in a scratch container), an add shows 'not saving settings' in the status"
  - criterion: "Export and Import buttons are wired"
    verification: "Harness row 'URL variables: export and import buttons' PASSES: URL.createObjectURL stubbed to capture the Blob; clicking #urlVarExport produces text accepted by parseLibraryFile; #urlVarImport click calls #urlVarImportFile.click (stubbed); restored in finally"
  - criterion: "Docs ship with the change"
    verification: "`grep -n \"^### Settings\" README.md` prints 1 line and that section mentions Export, Import, Hide and Reset; `grep -n \"function renderUrlVariablesSection\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both; ARCHITECTURE.md Data Model says the URL variables section writes emailBuilder.module.urlVariableLibrary (read it); top CHANGELOG.md heading is dated and names the URL variables settings section"
  - criterion: "All suites green; no golden snapshot changes"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` exits 0 with no snapshot change; `node scripts/golden/golden.mjs harness` reports fail 0 (if Edge cannot start, record the error and route to human testing)"
depends_on: [TASK-097, TASK-098]
estimated_complexity: high
epic: url-variable-library
test_strategy:
  needed: true
  justification: "First production writer of the new localStorage key; add/edit/hide/reset/import/export state transitions with confirms and failure paths."
  targets:
    - behavior: "importUrlVariablesText / exportUrlVariablesText seams: round trip, confirm-before-replace, cancel, invalid and oversized files"
      test_file: "scripts/golden/url-variables-section.test.mjs"
      type: unit
    - behavior: "Section registration and rendering; add/duplicate/invalid; edit and revert; hide/remove/reset; corrupt and unsaved status; export/import button wiring"
      test_file: "js/dev/harness.js"
      type: integration
---

# URL variables settings section (manage the library)

## Objective

Register the only settings section, "URL variables". In it the marketer can:
- see the effective library;
- add entries (name, label, brand tags from the configured tenants);
- edit an entry's label and brands;
- hide shipped entries and remove custom ones;
- reset to the shipped list;
- export and import the library as JSON.

Every change goes through `urlVariableStore` (TASK-097), which writes `emailBuilder.module.urlVariableLibrary` through the safe storage helpers. Messages are plain English. Corrupt saved data and blocked storage are explained, not hidden.

**Working tree:** never touch or stage `EmailBuilder-Mac/`.

## Implementation Steps

1. **Create new file `js/url-variables-section.js`.**
   - Import only from `./url-variables.js`. The module touches `document`, `window`, `URL` and `FileReader` only inside functions, so it stays Node-importable.
   - `export const URL_VARIABLES_SECTION_ID = 'urlVariables';`
   - `export function exportUrlVariablesText(store, now = new Date())` returns `{ name: 'url-variables-YYYY-MM-DD.json', text: serializeLibraryFile(store.entries()) }`, using the local date.
   - `export function importUrlVariablesText(store, text, { confirm })` returns `{ ok, message, cancelled? }`:
     - oversized text (`URL_VARIABLE_FILE_MAX_BYTES`, measured with `new TextEncoder().encode(text).length`) → `humanizeLibraryFileError('too-large')`;
     - otherwise `parseLibraryFile`; failure → the humanized message;
     - if `store.overrides()` has entries or hidden names, call `confirm('Replace your URL variables with the N in this file? Export first if you want to keep the current list.')`; false → `{ ok: false, cancelled: true, message: '' }`;
     - else `store.set(overridesFromList(r.entries, URL_VARIABLE_DEFAULTS))`, with message `Imported N variable(s).`, plus " This browser is not saving settings, so they last until you reload." when `set` returns false.
   - `export function renderUrlVariablesSection(container, { store, brands })`. `brands` is `[{ id, name, abbr }]`. Build with `createElement` and `textContent` only. Ids:
     - **Intro** `p.hint#urlVarIntro`: "Variables marketers pick for the CTA's URL variable and in the link dialog. Each one is output as {{name}}. Changes are saved in this browser only; use Export to copy them to another browser."
     - **Status** `div.hint#urlVarStatus` with `role="status"`:
       - store status `'corrupt'` → "Your saved URL variables could not be read, so the shipped list is shown. Your next change replaces the saved copy." with `.error`;
       - `'unsaved'` → "This browser is not saving settings. Changes last until you reload; use Export to keep them." with `.error`;
       - otherwise empty.
       Successful actions write short confirmations here without `.error`.
     - **List** `ul#urlVarList`. One `li.urlvar-row[data-name]` per `store.entries()` entry holding:
       - a label `span`;
       - a `code` with `{{name}}`;
       - a brands `span` ("All brands" or the abbrs joined with ", "; an unknown id is shown as-is);
       - an origin tag ("Shipped", "Shipped, edited" or "Custom");
       - `button[data-action=edit]` "Edit";
       - `button[data-action=remove]` "Hide" for shipped or edited entries, "Remove" for custom ones.
       With no entries, show `li.hint` "No variables yet. Add one below."
     - **Edit** (one row at a time) replaces the row content with:
       - the name, read-only;
       - `input#urlVarEditLabel`;
       - a brand fieldset of checkboxes `#urlVarEditBrand-<id>`;
       - `button[data-action=save]` and `button[data-action=cancel]`.
       Escape inside the edit row cancels the edit and calls `stopPropagation()` so the drawer stays open. Unknown brand ids already on the entry are kept on save.
     - **Hidden line** `p.hint#urlVarHidden`: "N shipped variable(s) hidden. Reset to shipped list shows them again." Hidden when N is 0.
     - **Add form** `div#urlVarAdd`:
       - `input#urlVarAddName` (placeholder "e.g. eligibilityLink", `spellcheck=false`);
       - `input#urlVarAddLabel` (placeholder "e.g. Eligibility link");
       - a brand fieldset with legend "Brands" and hint "Leave all unticked to offer it for every brand.", checkboxes `#urlVarAddBrand-<id>`;
       - `button#urlVarAddBtn` "Add variable";
       - `div.hint#urlVarAddHint`.
     - **Actions** `div#urlVarActions`:
       - `button#urlVarExport` "Export…";
       - `button#urlVarImport` "Import…" plus a hidden `input#urlVarImportFile` (`type=file`, `accept=".json,application/json"`);
       - `button#urlVarReset` "Reset to shipped list", disabled when `store.overrides()` has no entries and no hidden names.
   - Behaviours:
     - **Add:** `validateVariableName(name, store.entries().map(e => e.name))`. On failure, show the message in `#urlVarAddHint` with `.error` and focus the name input. On success, `store.set(upsertEntry(store.overrides(), URL_VARIABLE_DEFAULTS, { name, label: label || name, brands }))`, clear the inputs, re-render the list, show "Added {{name}}." in the status, and focus `#urlVarAddName`. Typing in the name input clears `.error`.
     - **Save edit:** `upsertEntry` with the same name, then refocus that row's Edit button.
     - **Hide/Remove:** `confirm('Hide {{name}}? Reset to shipped list brings it back.')` for a shipped entry, or `confirm('Remove {{name}}? This cannot be undone.')` for a custom one. On true, `store.set(removeEntry(...))`. Focus the next row's remove button, else `#urlVarAddName`.
     - **Reset:** `confirm('Reset URL variables to the shipped list? This removes N custom variable(s) and your edits, and shows hidden ones again. Export first if you want to keep them.')`. On true, `store.reset()`.
     - **Export:** Blob plus a temporary `a[download]`, the same pattern as the newsletter Save draft handler in `js/editor.js` (grep `els.nlDraftSave.addEventListener`). Status "Exported N variable(s)."
     - **Import:** the button clicks the file input. On change, reject files over the size limit, read with `FileReader` (on error, the `'file-read-failed'` sentence), then `importUrlVariablesText(store, text, { confirm: (m) => window.confirm(m) })`. Show the message (`.error` when not ok and not cancelled) and reset the input value.
     - After any successful `store.set`, if it returned false, show the unsaved status sentence.
     - Subscribe to `store` only while rendered? No. The panel re-renders on every open, so re-render the list directly after each action and do not subscribe.
2. **`js/editor.js`.** Import `URL_VARIABLES_SECTION_ID` and `renderUrlVariablesSection`. Directly after `export const settingsPanel = …`, add:
   ```js
   settingsPanel.registerSection({
     id: URL_VARIABLES_SECTION_ID,
     title: 'URL variables',
     render: (container) => renderUrlVariablesSection(container, { store: urlVariableStore, brands: listTenants(templates, tenants) }),
   });
   ```
   `listTenants`, `templates` and `tenants` are already imported.
3. **`css/styles.css`.** Add compact rules for:
   - `#urlVarList` (no bullets, rows separated by `var(--border)`);
   - `.urlvar-row` (flex, wraps, `gap: 6px 10px`);
   - `.urlvar-row code` (monospace, 12px);
   - `.urlvar-tag` (pill like `.lr-pill`);
   - `.urlvar-brands` (a checkbox grid with 2 columns);
   - `#urlVarActions` (flex, gap 8px);
   - `#settingsModal .btn-secondary` (same look as `#linkReportModal .btn-secondary`);
   - `#urlVarImportFile[hidden] { display: none; }`.
4. **Create new file `scripts/golden/url-variables-section.test.mjs`** for the import/export seam AC. Build the store with `createUrlVariableStore` over a fake read/write, and pass a fake `confirm` that records its calls.
5. **Harness (`js/dev/harness.js`).**
   - Add `harnessSection(body, 'Settings — URL variables (IDEA-020)')` directly after the 'Settings shell (IDEA-020)' section, with `renderPredicateFixtures` rows for each harness AC.
   - Every row:
     - saves `const raw = localStorage.getItem('emailBuilder.module.urlVariableLibrary')`. Read localStorage directly, as the harness persistence probes deliberately do;
     - in `finally`, restores it (`removeItem` when `raw` is null, else `setItem`), calls `urlVariableStore.reload()`, `settingsPanel.close()`, and restores any stubbed `window.confirm`, `URL.createObjectURL` or `HTMLInputElement.prototype.click`.
   - Rows drive the UI by setting input values and calling `.click()` on the buttons, after `settingsPanel.open(URL_VARIABLES_SECTION_ID)`.
6. **Docs.**
   - **README.md:** new `### Settings` subsection after "Workflow". It covers:
     - the Settings link at the bottom of the form;
     - the URL variables list;
     - add (name rules with examples, labels, brand tags: none = every brand);
     - edit;
     - Hide for shipped entries and Remove for custom ones;
     - Reset to shipped list (removes custom entries; export first);
     - Export and Import (JSON file; import replaces the list after a confirm);
     - that settings live in this browser only.
   - **ARCHITECTURE.md:**
     - Settings drawer bullet: the URL variables section (grep `function renderUrlVariablesSection`) is the only section.
     - Module lists: add `url-variables-section.js`.
     - Data Model: the key is written by the URL variables section (add, edit, hide or remove, reset, import), read at load by the store, and kept in memory only when storage is blocked.
   - **CODE-PATTERNS.md:**
     - `createSettingsPanel` entry: the canonical section is `renderUrlVariablesSection`.
     - Test colocation and Module layering: `js/url-variables-section.js` imports only `./url-variables.js`.
   - **CHANGELOG.md:** dated `Added: URL variables settings section` entry.
7. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`.

## Acceptance Criteria

- The module exists with a single import and the four exports.
- The import and export seams round-trip and confirm before replacing local changes.
- Exactly one section, "URL variables", is registered.
- Add validates names with a plain-English hint, refuses duplicates and saves brand tags.
- Edit changes label and brands, and an edit back to the shipped values leaves no override.
- Hide, Remove and Reset work behind confirms, and Reset restores hidden shipped entries.
- Corrupt saved data and blocked storage are explained in the status line.
- Export and Import are wired.
- Docs are updated, all suites are green, and no snapshot changes.

## Test Strategy

- Unit: `scripts/golden/url-variables-section.test.mjs` covers the import and export seams with a fake store and a fake confirm.
- Integration: harness rows drive the live section, with localStorage and stubs restored in `finally`. The unsaved path uses a scratch store and a scratch container so the live store is never set to fail.
- Regression: golden `check` shows no change, because the section renders only inside the drawer, outside `.form-panel`.

## Hardest Decision

What Reset means. You decided that shipped entries can be hidden and that reset restores them. "Reset to shipped list" is implemented literally: it also removes custom entries. It sits behind a confirm that counts what will be lost and recommends Export. The alternative, "restore hidden only", needs a second button and a second mental model.

## Rejected Alternatives

- **Restore-hidden-only reset.** Revisit if users lose custom lists by mistake.
- **Merge on import.** Rejected: "make my library equal to this file" is predictable and pairs with Export for moving machines. Revisit if users want to combine lists.
- **Renaming in place.** Rejected to keep identity stable (TASK-097 decision): remove and re-add instead.
- **Subscribing the section to the store.** Unnecessary, because the drawer re-renders on every open.

## Lowest Confidence Area

- The headless harness and file inputs. Import is tested through the `importUrlVariablesText` seam and a stubbed click, not a real file picker. The FileReader path gets a human spot-check.
- The amount of CSS needed for a readable list at 520px. Expect small visual follow-ups.
