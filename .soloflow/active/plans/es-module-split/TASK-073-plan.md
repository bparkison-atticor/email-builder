---
id: TASK-073
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - index.html
  - js/state.js
  - js/editor.js
  - CODE-PATTERNS.md
  - ARCHITECTURE.md
  - CHANGELOG.md
files_readonly:
  - js/helpers.js
  - js/compile.js
  - js/preview.js
  - js/partner.js
  - js/templates.js
  - js/layouts/referral.js
  - js/layouts/letterhead.js
  - js/layouts/turndown.js
  - js/layouts/newsletter.js
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/
acceptance_criteria:
  - criterion: "Output, preview, warnings and form DOM unchanged"
    verification: "`node scripts/golden/golden.mjs check` exits 0 and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "Harness fully green"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; crawl row lists 13 files with PRODUCTION_SOURCE_FLOOR = 13; total quoted in the CHANGELOG entry"
  - criterion: "Cross-file mutable state lives in one object"
    verification: "js/state.js is `export const state = { ... }` with exactly these keys and the original initial values: lastHtml '', partnerMode false, partnerLoadNote '', partnerFileName '', lastPartnerResult null, promoJsonError '', testData {}, testDataValid true, testDataEnabled true, templateError '', darkModeEnabled false, darkModeClient 'gmail', darkModeError '', newsletterBlocks [], nlIdSeq 0, calloutEnabled true, stepsEnabled true, turndownOnBehalf false; `grep -cE '^let (lastHtml|partnerMode|partnerLoadNote|partnerFileName|lastPartnerResult|promoJsonError|testData|testDataValid|testDataEnabled|templateError|darkModeEnabled|darkModeClient|darkModeError|newsletterBlocks|nlIdSeq|calloutEnabled|stepsEnabled|turndownOnBehalf)\\b' index.html js/editor.js` returns 0 for both files"
  - criterion: "Production UI code lives in js/editor.js; index.html keeps only imports, the harness and the keydown listener"
    verification: "`grep -nE '^(async )?function |^(const|let) ' index.html` lists only HUMANIZE_FIXTURES, SAFE_ATTR_FIXTURES, LINK_SANITIZE_FIXTURES and renderTestHarness; js/editor.js exports every top-level binding; the only other statements left in index.html's module script are import declarations and the single document keydown listener (Ctrl+Shift+T and the Escape chain)"
  - criterion: "The harness writes state through the state object"
    verification: "`grep -nE '^\\s+(darkModeEnabled|darkModeClient|newsletterBlocks|nlIdSeq|testData|turndownOnBehalf) =' index.html js/editor.js` returns nothing"
  - criterion: "localStorage behavior unchanged"
    verification: "`grep -c 'emailBuilder.' js/editor.js js/helpers.js js/preview.js` shows the same key strings as before the task (emailBuilder.module.<id>, emailBuilder.testData, emailBuilder.testDataEnabled shim) and no new key"
  - criterion: "Docs"
    verification: "ARCHITECTURE.md Data Model says cross-module state lives in the `state` object (grep `export const state`) and its newsletterBlocks anchor no longer uses grep `let newsletterBlocks`; CODE-PATTERNS.md has a 'Shared mutable state' entry: Location js/state.js (grep `export const state`); rule: a value written in one module and read in another, or written by the harness, is a `state` key, never an exported `let`; CHANGELOG.md top entry dated the commit day"
depends_on: [TASK-072]
estimated_complexity: high
epic: es-module-split
test_strategy:
  needed: true
  justification: "Harness rows that assign darkModeEnabled, darkModeClient, newsletterBlocks and nlIdSeq (and any read of the moved lets) must be rewritten to state.*; PRODUCTION_SOURCE_FLOOR rises to 13."
  targets:
    - behavior: "Dark-mode rows (save/restore of darkModeEnabled/darkModeClient) and newsletter rows (save/restore of newsletterBlocks/nlIdSeq) use state.* and still PASS"
      test_file: "index.html"
      type: integration
    - behavior: "Crawl row lists 13 files"
      test_file: "index.html"
      type: integration
prerequisites:
  - check: "test -f \"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe\" || test -f \"/c/Program Files/Microsoft/Edge/Application/msedge.exe\" || test -n \"$EDGE_PATH\""
    fix: "Install Microsoft Edge, or set EDGE_PATH"
    description: "The golden check and harness run in headless Edge."
    blocking: true
  - check: "curl -sfI https://esm.sh/mjml-browser@4.15.3 >/dev/null"
    fix: "Restore internet access"
    description: "The app compiles with CDN-loaded MJML."
    blocking: true
---

# Pass 2b-2: shared state module and the editor module

## Objective

Move the remaining production code (DOM wiring, Quill editors, form readers, `buildMjml`, render, toggles, newsletter forms, copy and modals, init) out of `index.html` into `js/editor.js`. Replace the cross-file module-scope `let`s with one exported `state` object in `js/state.js`, because ES modules cannot assign imported bindings and the harness writes several of them. Afterwards the inline script holds only imports, the harness block and the keydown listener. Zero behavior change.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. Create `js/state.js` (new file): `export const state = { â€¦ }` with the 18 keys and initial values from the AC, each with a one-line comment carried over from its original declaration.

3. Move these 18 `let` declarations out of the inline script and delete them there:
   - `lastHtml`, `partnerMode`, `partnerLoadNote`, `partnerFileName`, `lastPartnerResult`
   - `promoJsonError`, `testData`, `testDataValid`, `testDataEnabled`, `templateError`
   - `darkModeEnabled`, `darkModeClient`, `darkModeError`
   - `newsletterBlocks`, `nlIdSeq`
   - `calloutEnabled`, `stepsEnabled`, `turndownOnBehalf`

   Rewrite every reference that resolves to one of these module-scope bindings as `state.<name>`, in both production code and the harness.
   - Before renaming a name, search for inner declarations of it (parameters, `const` / `let` in nested scopes, destructuring) and leave those alone. Rewrite only references that resolve to the module binding.
   - Leave single-file locals as plain `let`s: `renderTimer`, `ctaFieldFadeTimer`, `copyErrorTimer`, `linkFocusTimer`, `ownerEditor`, `ownerRange`.

4. Create `js/editor.js` (new file) and move into it, in the original source order, every production statement and declaration left in the inline script except the keydown listener. This includes:
   - the Quill `PassthroughLink` registration and toolbar override, which must stay before the Quill constructors
   - `els`, the four Quill instances, the link modal
   - the readers (including `readStandardContent`, `readNewsletterContent`, `readTurndownContent`)
   - `buildMjml`, `buildPromoJsonLd`, `applyTestData`, `applyDarkMode`, `TEMPLATE_ERROR_SOURCES`, `quillSearchText`, `attributeTemplateError`
   - `render`, the partner render and mode switch, the toggles, form layout and seeding, `turndownSeededHtml` and the variant helpers
   - newsletter forms and draft wiring, copy actions, both modals, the `#testHarness` close and backdrop listeners
   - the init calls (`loadTestData()` â€¦ `render()`)

   Add `import { state } from './state.js';` and imports from the other modules and the esm.sh MJML URL as needed, and `export` every top-level binding (the harness needs them). Keep the "onChange fires during construction" orderings exactly; they are commented in place.

5. Reduce the inline script in `index.html` to:
   - the `mjml2html` import
   - imports from `./js/editor.js`, `./js/state.js` and every other module, covering every name the harness block and keydown listener use (same whole-word method as TASK-072, via a throwaway scratchpad script)
   - the harness block
   - the existing keydown listener, moved unchanged to after the harness block

   Registration order does not matter: this is the only document-level keydown listener, and Ctrl+Shift+T and Escape are disjoint.

6. **Section 16:** set `PRODUCTION_SOURCE_FLOOR = 13`. Confirm the crawl lists `js/state.js` and `js/editor.js`.

7. **Docs:**
   - **ARCHITECTURE.md:** in Data Model, cross-module state is `state.*`. Change the `newsletterBlocks` anchor from grep `let newsletterBlocks` (which would now fail) to grep `newsletterBlocks: [`, and mention `js/state.js`. In Major Components, the UI, render and copy code is in `js/editor.js`. Fix any other anchor that names a moved `let` by running the harness and reading the Section 16 failures.
   - **CODE-PATTERNS.md:** add the "Shared mutable state" entry from the AC. Move Location lines for `readStoredValue` call sites, `createModuleToggle` callers, `createRichEditor` and the other editor symbols to `js/editor.js`. In the Error surface routing bullet, `templateError` becomes `state.templateError`.
   - **CHANGELOG.md:** add `## <date> â€” Refactor: js/state.js and js/editor.js`.

8. Run the golden check (exit 0) and the harness (fail 0, skip 0). Commit as `refactor(TASK-073): state module and editor module`.

## Acceptance Criteria

- PASS when the golden check is clean and the harness is green with 13 crawled files.
- PASS when the 18 `let`s are replaced by `state` keys with identical initial values.
- PASS when `index.html` holds only imports, the harness and the keydown listener.
- PASS when the harness writes go through `state`.
- PASS when the `localStorage` keys are unchanged.
- PASS when the docs are updated.

## Test Strategy

Rewrite the harness rows that read or assign the moved `let`s to use `state.*` (`index.html`: the dark-mode Section 10/11 rows that save and restore `darkModeEnabled` / `darkModeClient`, and the newsletter rows that save and restore `newsletterBlocks` / `nlIdSeq`). Run `node scripts/golden/golden.mjs harness` and confirm exit 0. Run `node scripts/golden/golden.mjs check` and confirm exit 0; the default-case `form.html` and `form-values.json` prove the init order and toggle construction are unchanged.

## Hardest Decision

One `state` object versus exported setters per variable. Setters would keep bare names in reads but need about 18 functions, and the harness's save/restore code would become setter calls. `state.x` is a mechanical rename with live reads and writes from any module, and one place to see all shared mutable state.

## Rejected Alternatives

- **`export let` with setter functions:** more API for the same result.
- **Moving the harness out at the same time:** TASK-074's guard redesign and lazy loading are a separate risk.
- **Splitting `js/editor.js` further now:** the UI code shares `els` and the Quill instances heavily, and each extra boundary is another import list to get exactly right. Leave a later split to a future idea.

## Lowest Confidence Area

Shadowed names during the `state.` rename. For example, a harness row with its own local `testData` or `lastHtml` variable would be wrongly rewritten, or a missed reference would throw `ReferenceError` only on the path that uses it. Rare paths (partner file read errors, draft load errors, the copy fallback) are not in the golden matrix. Grep each of the 18 names after the rename and review every remaining bare occurrence.
