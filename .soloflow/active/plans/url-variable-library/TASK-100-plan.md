---
id: TASK-100
idea: IDEA-020
status: approved
created: 2026-11-13T00:00:00Z
files_owned:
  - index.html
  - css/styles.css
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/cases.js
  - scripts/golden/snapshots          # recapture of *--default/form.html and *--default/form-values.json only
  - README.md
  - ARCHITECTURE.md
  - CHANGELOG.md
  - js/url-variables.js                 # added at SPRINT-023 orchestration: FIND-SPRINT-023-18/25 store fix only
  - scripts/golden/url-variables.test.mjs  # added at SPRINT-023 orchestration: tests for the store fix
files_readonly:
  - js/url-variables-section.js     # URL_VARIABLES_SECTION_ID
  - js/settings-panel.js
  - js/helpers.js                   # normalizeLinkTarget / buildLinkHref from TASK-096
  - js/template-groups.js           # tenantOfTemplate
  - js/compile.js                   # buildCtaBlock: isPhone decides target/rel
  - scripts/golden/runner.js        # formValues() captures every select in .form-panel
  - .soloflow/active/plans/safe-template-output/TASK-096-plan.md
acceptance_criteria:
  - criterion: "The CTA seg-control has three types in order Phone, URL variable, Web address; #ctaDestination stays a text input shared by Phone and Web address; a new #ctaVariable select and #ctaVariableHelp (with #ctaManageVariables) sit in the same field"
    verification: "`grep -n 'data-cta-type=\"web\"' index.html` prints 1 line after the data-cta-type=\"variable\" button; `grep -n '<input type=\"text\" id=\"ctaDestination\"' index.html` prints 1 line; `grep -n 'id=\"ctaVariable\"\\|id=\"ctaVariableHelp\"\\|id=\"ctaManageVariables\"' index.html` prints 3 lines; harness row 'CTA types: three buttons in order' PASSES (Array.from(ctaTypeButtons).map(b=>b.dataset.ctaType) deepEqual ['phone','variable','web'])"
  - criterion: "Each type shows the right control: Phone and Web address show #ctaDestination; URL variable shows #ctaVariable and #ctaVariableHelp; the label's for attribute follows; field copy comes from one table"
    verification: "Harness row 'CTA types: visible control per type' PASSES (for each type: click its button, then getComputedStyle display of #ctaDestination / #ctaVariable / #ctaVariableHelp and els.ctaDestinationLabel.htmlFor match the type); `ctaFieldCopy('phone'|'variable'|'web')` returns the labels 'Phone number' / 'URL variable' / 'Web address'"
  - criterion: "URL variable: options come from the brand-filtered library, with a placeholder first"
    verification: "Harness rows PASS: on kellerPostman, #ctaVariable options are ['', 'eligibilityLink'] with option text 'Eligibility link — {{eligibilityLink}}'; with a custom entry tagged ['LR'] set through urlVariableStore.set, it is absent on kellerPostman and present on lernerRowe; template and storage restored in finally"
  - criterion: "URL variable: a value no longer in the brand's library is kept as a flagged option until changed, and does not block Copy"
    verification: "Harness row 'CTA URL variable: orphan kept and flagged' PASSES: choose eligibilityLink, hide it via urlVariableStore.set(removeEntry(...)) -> #ctaVariable.value === 'eligibilityLink', the selected option has data-orphan='true' and text containing 'not in the library for this brand', #ctaDestinationHint has .error, readCtaContent().href === '{{eligibilityLink}}', and runCopyAction() with valid body and CTA text returns 'copied' through the stubbed hooks.copyTextToClipboard; choosing another option removes the orphan option"
  - criterion: "URL variable output is byte-identical to the pre-change {{name}} wrapping"
    verification: "Harness row 'CTA URL variable keeps the {{name}} href' PASSES: selecting eligibilityLink gives readCtaContent().href === '{{eligibilityLink}}' and isPhone === false"
  - criterion: "Web address keeps TASK-096 behaviour for literal values and refuses a bare variable name with a redirect message"
    verification: "Harness rows PASS: web 'https://example.com/book?utm_source=golden' -> readCtaContent().href identical; web 'mailto:a@b.com' -> identical; web 'www.example.com' -> href '#' and Copy blocked with copyError === normalizeLinkTarget('www.example.com').message, #ctaDestination .invalid; web 'eligibilityLink' -> href '#' and copyError === 'That is a variable name. Choose URL variable and pick it from the list.'"
  - criterion: "Empty and invalid Copy gates per type"
    verification: "Harness rows PASS with hooks.copyTextToClipboard stubbed (never called on block): phone empty -> 'Add phone number' (unchanged); URL variable with no choice -> 'Add CTA variable', #ctaVariable .invalid; Web address empty -> 'Add CTA web address', #ctaDestination .invalid; URL variable crafted invalid value via setCtaVariableValue('www.example.com') -> copyError === normalizeLinkTarget('www.example.com').message and readCtaContent().href === '#'; existing phone-format rows still PASS"
  - criterion: "TASK-096's three CTA harness rows are split by type: https/www rows target Web address, variable rows target the dropdown"
    verification: "No harness row sets #ctaDestination to a braced or bare variable while the URL variable type is active (read the CTA section); `node scripts/golden/golden.mjs harness` fail 0"
  - criterion: "The Manage URL variables link opens Settings at the URL variables section"
    verification: "Harness row 'CTA: Manage URL variables opens Settings' PASSES (click #ctaManageVariables -> settingsPanel.isOpen() and document.activeElement.id === 'settingsSection-urlVariables-title'; closed in finally)"
  - criterion: "Golden recipe moves to Web address with the same value; compiled, preview and warn output stay byte-identical; only --default form.html and form-values.json change"
    verification: "`grep -n 'data-cta-type=\"web\"' scripts/golden/cases.js` prints 1 line and `grep -n \"setInput('ctaDestination', PLAIN.ctaUrl)\" scripts/golden/cases.js` prints 1 line; after `node scripts/golden/golden.mjs capture`, `git diff --stat -- scripts/golden/snapshots` lists only files ending in '--default/form.html' or '--default/form-values.json'; each form-values.json diff only adds the ctaVariable entry; then `node scripts/golden/golden.mjs check` exits 0"
  - criterion: "Docs ship with the change; README describes all three types"
    verification: "README.md workflow step 6 names Phone, URL variable and Web address, and step 7 explains each destination (read it); `grep -n \"Add CTA web address\\|Add CTA variable\" README.md` matches; `grep -n \"ctaVariable\" ARCHITECTURE.md` matches in the UI controls bullet; ARCHITECTURE.md 'Copy / output flow' names both new gates; top CHANGELOG.md heading is dated and lists the three CTA types"
  - criterion: "All suites green"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` exits 0 after the recapture is committed; `node scripts/golden/golden.mjs harness` fail 0 (if Edge cannot start, record the error and route to human testing)"
depends_on: [TASK-096, TASK-099]
estimated_complexity: high
epic: url-variable-library
test_strategy:
  needed: true
  justification: "UI control change on the main output path (new CTA type, input -> select for variables), new Copy gates per type, brand-filter and orphan behaviour, and golden recipe change that must keep compiled output byte-identical."
  targets:
    - behavior: "Three types and their visible controls; brand-filtered options; orphan kept and flagged without blocking Copy; {{name}} href identity; Web address literal passthrough and variable-name redirect; empty and invalid Copy gates per type; Manage link opens Settings; TASK-096 rows split by type"
      test_file: "js/dev/harness.js"
      type: integration
---

# CTA destination: Phone, URL variable (strict dropdown), Web address

## Objective

Split the CTA destination into three types:
- **Phone** (unchanged).
- **URL variable:** a strict dropdown filled from the URL variable library, filtered to entries that are untagged or tagged with the active template's tenant. Output stays `{{name}}`. A previously chosen value that is no longer in the brand's list is kept as a flagged "not in the library for this brand" option until changed, and it does not block Copy. A "Manage URL variables" link opens Settings at the URL variables section.
- **Web address:** free text for literal `https://…` URLs. It keeps TASK-096's `normalizeLinkTarget` / `buildLinkHref` behaviour for literal values, and refuses a bare variable name with a message pointing to URL variable.

Phone and Web address share the existing `#ctaDestination` input. The golden `--full` recipe moves to Web address with the same value, so compiled output is byte-identical.

**Preconditions:**
- `grep -n "export function normalizeLinkTarget" js/helpers.js` prints 1 line (TASK-096).
- `grep -n "export const urlVariableStore\|export const settingsPanel" js/editor.js` prints 2 lines (TASK-097, TASK-098).
- `grep -n "URL_VARIABLES_SECTION_ID" js/editor.js` matches (TASK-099).
- If any is missing, stop and report BLOCKED.
- Run `grep -n "ctaDestination" js/dev/harness.js` and record TASK-096's CTA rows. You split them in step 6.

**Working tree:** never touch or stage `EmailBuilder-Mac/`.

## Implementation Steps

1. **`index.html` (CTA segment only).**
   - After the `data-cta-type="variable"` button, add a third button `<button type="button" data-cta-type="web" aria-pressed="false">` containing a globe icon (an inline SVG with `class="ico"`, `aria-hidden="true"`, same stroke attributes as its siblings) and the text `Web address`. Leave the existing two buttons byte-identical.
   - In the destination field, keep the label and `#ctaDestination` input as they are. Add directly after the input:
     ```html
     <select id="ctaVariable" hidden aria-describedby="ctaDestinationHint"></select>
     ```
     Then, after `#ctaDestinationHint`, add:
     ```html
     <div class="hint" id="ctaVariableHelp" hidden>Missing a variable? <button type="button" class="link-button" id="ctaManageVariables">Manage URL variables</button></div>
     ```
2. **`css/styles.css`.**
   - Add `select.invalid, select.invalid:focus` next to the `input[type="text"].invalid` rule, with the same danger border and shadow.
   - The seg-control must fit three buttons in the 420px column. Check visually, and if the labels wrap, reduce the padding for `.seg-cta .seg-control button` only.
3. **`js/editor.js`.**
   - Imports: `filterLibraryForBrand` and `removeEntry` (removeEntry is for the harness only, so import it there instead if unused here) from `./url-variables.js`; `tenantOfTemplate` from `./template-groups.js`; `normalizeLinkTarget` (already imported by TASK-096); `URL_VARIABLES_SECTION_ID` (already imported by TASK-099).
   - `els`: add `ctaVariable`, `ctaVariableHelp`, `ctaManageVariables`.
   - Add `export function ctaFieldCopy(type)`, returning:
     - phone: `{ label: 'Phone number', placeholder: '555-123-4567', hint: 'Any format — non-digits stripped for tel: link.' }`;
     - variable: `{ label: 'URL variable', placeholder: '', hint: 'Output as {{name}} for SendGrid. The list shows this brand\'s URL variables.' }`;
     - web: `{ label: 'Web address', placeholder: 'https://example.com/page', hint: 'A full https://… address. For a SendGrid variable, choose URL variable.' }`.
     This replaces TASK-096's variable-branch label, placeholder and hint.
   - **`updateCtaFields()`:**
     - Immediately (outside the fade timer), set:
       - `els.ctaDestination.hidden = type === 'variable'`;
       - `els.ctaVariable.hidden = type !== 'variable'`;
       - `els.ctaVariableHelp.hidden = type !== 'variable'`;
       - `els.ctaDestinationLabel.htmlFor = type === 'variable' ? 'ctaVariable' : 'ctaDestination'`.
     - Inside the existing fade timer, apply `ctaFieldCopy(type)`. Set the placeholder only for phone and web. For variable, set the hint through `syncCtaVariableHint()` so an orphan warning is not overwritten.
     - For phone and web, remove `.error` from `#ctaDestinationHint`.
   - **Variable state:**
     - `let ctaVariableValue = '';`
     - `export function getCtaVariableValue()`;
     - `export function setCtaVariableValue(v)`: sets the value, calls `renderCtaVariableOptions()`, then `scheduleRender()`.
   - **`export function ctaVariableEntries()`** returns `filterLibraryForBrand(urlVariableStore.entries(), tenantOfTemplate(templates, els.template.value))`.
   - **`export function renderCtaVariableOptions()`** rebuilds `#ctaVariable` with `createElement` and `textContent`:
     - first, a placeholder option with value `''` and text "Choose a variable…";
     - then, if `ctaVariableValue` is non-empty and not in the entries, an orphan option with `value = ctaVariableValue`, `dataset.orphan = 'true'` and text `` `{{${v}}} — not in the library for this brand` ``;
     - then one option per entry with text `` `${label} — {{${name}}}` `` (just `{{name}}` when label === name).
     - Then set `select.value = ctaVariableValue` and call `syncCtaVariableHint()`.
   - **`syncCtaVariableHint()`:** when the type is variable, show the orphan sentence `` `{{${v}}} isn't in the URL variable library for this brand. Pick another, or add it in Settings.` `` with `.error`, or else `ctaFieldCopy('variable').hint` without `.error`.
   - **Listeners and init:**
     - `#ctaVariable` `change` → `ctaVariableValue = select.value`, `renderCtaVariableOptions()`, remove `.invalid` and delete from `invalidEls`, `scheduleRender()`;
     - `els.template.addEventListener('change', renderCtaVariableOptions)`;
     - `urlVariableStore.subscribe(renderCtaVariableOptions)`, placed after the store's declaration;
     - `#ctaManageVariables` click → `settingsPanel.open(URL_VARIABLES_SECTION_ID)`;
     - call `renderCtaVariableOptions()` in the init sequence after `applyTemplateLayout()` and before `render()`.
   - **`buildCtaHref()`:**
     - phone: unchanged;
     - variable: `const v = ctaVariableValue.trim(); if (!v) return '#'; return buildLinkHref('variable', v) ?? '#';`;
     - web: `const v = els.ctaDestination.value.trim(); if (!v) return '#'; const r = normalizeLinkTarget(v); return r.ok && r.kind !== 'variable' ? r.href : '#';`.
     For a library name this gives `{{name}}`, and for `https://…` the value unchanged, exactly as before.
   - **`TEMPLATE_ERROR_SOURCES` 'CTA destination':** `text: () => getCtaType() === 'variable' ? ctaVariableValue : els.ctaDestination.value`.
   - **`runCopyAction()` `ctaOn` block:** keep the phone branch. Replace TASK-096's non-phone branch:
     - **variable:**
       - empty → `missing.push('CTA variable'); markInvalid(els.ctaVariable);`;
       - else if `!normalizeLinkTarget(v).ok` → `ctaLinkFormatMessage = that message; markInvalid(els.ctaVariable);`.
       - An orphan that passes the normalizer is not blocked.
     - **web:**
       - empty → `missing.push('CTA web address'); markInvalid(els.ctaDestination);`;
       - else `r = normalizeLinkTarget(v)`:
         - `!r.ok` → `ctaLinkFormatMessage = r.message`;
         - `r.kind === 'variable'` → `ctaLinkFormatMessage = 'That is a variable name. Choose URL variable and pick it from the list.'`;
         - in both cases `markInvalid(els.ctaDestination)`.
     - Keep TASK-096's `if (ctaLinkFormatMessage) { showCopyError(ctaLinkFormatMessage); return 'validation-failed'; }`.
4. **`scripts/golden/cases.js`.** At line 55 (the non-phone branch of `fillFull`), change the click target to `.seg-control button[data-cta-type="web"]`. Leave `h.setInput('ctaDestination', PLAIN.ctaUrl)` and `PLAIN.ctaUrl` unchanged.
5. **Golden recapture.**
   - Run `node scripts/golden/golden.mjs capture`.
   - The only allowed changes are `*--default/form.html` (the third button, the select with its two options, and the help line) and `*--default/form-values.json` (one added `ctaVariable` entry with value `''`, because runner.js `formValues()` records every select in `.form-panel`).
   - Any change to `compiled.html`, `preview.html`, `warn.txt` or `linkreport.html` is a regression. Fix the code, never the snapshot.
   - Commit the recapture with the change, then run `check`.
6. **Harness (`js/dev/harness.js`).**
   - Add `harnessSection(body, 'CTA destination — Phone, URL variable, Web address (IDEA-020)')` directly after the 'Settings — URL variables (IDEA-020)' section, with `renderPredicateFixtures` rows for every harness AC.
   - Split TASK-096's three CTA rows by type:
     - "empty blocks Copy" becomes one Web address row (empty → 'Add CTA web address') and one URL variable row (no choice → 'Add CTA variable');
     - "www.example.com blocks Copy" moves to Web address;
     - "keeps braced token" becomes the URL variable `{{eligibilityLink}}` href row plus the Web address https passthrough row.
     Delete the originals, or rewrite them in place.
   - Each row saves and restores in `finally`:
     - template value (dispatch `change`);
     - CTA type button (click the prior one);
     - CTA toggle, text and `#ctaDestination` value;
     - `setCtaVariableValue(prior)`;
     - `bodyAboveQuill` HTML plus `snapshotEditorHistory`;
     - the storage key (raw `localStorage`, then `urlVariableStore.reload()`);
     - `hooks.copyTextToClipboard`;
     - `#copyError` via `clearCopyErrorTimer()` and `clearAllInvalid()`;
     - `settingsPanel.close()`.
   - Use template `kellerPostman` (and `lernerRowe` for the LR filter row). Fill body copy and CTA text so the CTA gate is the one that fires.
7. **Docs.**
   - **README.md:**
     - Workflow step 6: "Pick CTA type — **Phone** (becomes a `tel:` link), **URL variable** (pick a SendGrid variable from the list; output as `{{name}}`) or **Web address** (a full `https://…` address)."
     - Step 7: per-type destination rules. Phone: any format. URL variable: the list shows the brand's variables; a choice no longer in the list is marked "not in the library for this brand"; "Manage URL variables" opens Settings. Web address: `https://…` (also `http://`, `mailto:`, `sms:`); bare addresses like `www.example.com` and variable names are refused at Copy.
     - Validation paragraph: "Add CTA variable" and "Add CTA web address".
     - Output format bullet (TASK-096's wording near the old line 273): URL variables output as `{{name}}`; web addresses are kept as typed.
   - **ARCHITECTURE.md:**
     - UI controls bullet: the three CTA types; the `#ctaVariable` select (grep `id="ctaVariable"`) filled by `renderCtaVariableOptions()` from `filterLibraryForBrand` and `tenantOfTemplate`; the orphan option; `#ctaManageVariables` opens Settings; `#ctaDestination` is shared by Phone and Web address.
     - Copy / output flow: the per-type CTA gates.
     - Data Model DOM values: the CTA type, destination text and variable choice are not persisted.
   - **CHANGELOG.md:** dated `Changed: CTA destination types` entry. Say the golden form snapshots were recaptured and the compiled output is unchanged.
8. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`.

## Acceptance Criteria

- The CTA has three types in order, each showing the right control.
- URL variable is a brand-filtered strict dropdown with a flagged, non-blocking orphan option and the `{{name}}` href.
- Web address keeps TASK-096's literal-URL behaviour and redirects a variable name to URL variable.
- Each type has its own empty and invalid Copy gates.
- TASK-096's CTA harness rows are split by type.
- The Manage link opens Settings at the URL variables section.
- The golden recipe uses Web address with the same value, compiled output is byte-identical, and only `--default` form.html and form-values.json are recaptured.
- Docs, including README for all three types, are updated, and all suites are green.

## Test Strategy

- Integration: harness rows cover every behaviour listed in the frontmatter target. `hooks.copyTextToClipboard` is stubbed, and template, type, values, storage and editor history are restored in `finally`.
- Regression: the golden recapture is limited to two `--default` file types, and the compiled, preview and warn bytes are proven unchanged by `check` after capture. The existing phone rows and the `kellerPostman--cta-phone` case must stay green with no snapshot diff.
- No new Node test is needed. The filter, validation and href logic are already unit-tested in TASK-096 and TASK-097.

## Hardest Decision

Whether Web address gets its own input or shares `#ctaDestination` with Phone. Sharing keeps:
- the golden recipe's `setInput('ctaDestination', …)` line;
- the `ctaDestination` key in form-values.json;
- every phone-path harness row and `markInvalid` target unchanged.

That is what makes byte-identical compiled output and a minimal recapture possible. The cost is the current behaviour that text typed under one of the two types stays when switching to the other. That already happens today between Phone and URL variable, and the Copy gates catch a mismatched value.

## Rejected Alternatives

- **Separate `#ctaWebAddress` input.** Cleaner per-type memory, but it adds a third form-values entry and a new recipe target for no output benefit. Revisit if marketers complain that switching types carries text over.
- **Let Web address accept variable names (as TASK-096 did for the combined mode).** Rejected: it would bypass the strict library the URL variable type exists to enforce.
- **Block Copy on an orphan URL variable.** Rejected per your decision: keep it and flag it until changed.
- **Use `createListboxPicker` for the variable list.** Rejected: a native select is the strict dropdown asked for, works with the golden `setInput` helper and is captured by form-values.

## Lowest Confidence Area

- Fitting three seg-control buttons with icons into the 420px column. A CSS tweak may be needed, and any CSS-only change does not touch snapshots.
- The fade timer and the immediate visibility toggles running out of step: a harness row that reads label text synchronously would see the old label. Rows assert `ctaFieldCopy()` and visibility instead.
- TASK-096's final gate variable names (`ctaLinkFormatMessage`) may differ in the shipped code. Adapt to what landed.

## Orchestrator amendment (SPRINT-023)

This task adds the first store subscriber (`urlVariableStore.subscribe(renderCtaVariableOptions)`). FIND-SPRINT-023-18 and FIND-SPRINT-023-25 found that `createUrlVariableStore` in `js/url-variables.js` does not protect callers from a subscriber that throws. A throw would abort the TASK-099 section handlers after the write has saved, so no redraw and no status would appear. The same findings found that `set()` with a malformed argument silently saves empty overrides. Before wiring the subscriber:

1. In `createUrlVariableStore`, wrap each subscriber call in try/catch and send the error to `console.warn`. One failing subscriber must not stop the others or escape `set()`/`reset()`/`reload()`.
2. Make `set(next)` return `false` without writing or notifying when sanitising returns null.
3. Add node tests in `scripts/golden/url-variables.test.mjs`:
   - a throwing subscriber does not stop a second subscriber;
   - `set()` still returns true and the write happened;
   - `set(malformed)` returns false and leaves storage and overrides unchanged.
4. Mention both fixes in this task's CHANGELOG entry. Mark FIND-SPRINT-023-18 and FIND-SPRINT-023-25 resolved with `findings.js set-status ... --resolved-by TASK-100`.
