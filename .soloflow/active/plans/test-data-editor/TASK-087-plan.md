---
id: TASK-087
idea: IDEA-016
status: approved
created: 2026-11-09T00:00:00Z
files_owned:
  - index.html
  - css/styles.css
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/snapshots/
  - CHANGELOG.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - README.md
files_readonly:
  - js/testdata.js
  - js/helpers.js
  - js/preview.js
  - js/state.js
  - scripts/golden/runner.js
  - scripts/golden/cases.js
  - scripts/golden/golden.mjs
  - CLAUDE.md
acceptance_criteria:
  - criterion: "On every load the Test data card opens in the Fields view: #testDataFields visible, #testDataRawField hidden (computed display none), the Fields button has aria-pressed=true; the view is not persisted (no new localStorage key)"
    verification: "Harness row in section 'Test data fields (IDEA-016)'; scripts/golden/snapshots/kellerPostman--default/form.html contains id=\"testDataRawField\" hidden; git diff of js/editor.js adds no readStoredValue/writeStoredValue/localStorage call with a key other than TEST_DATA_STORAGE_KEY"
  - criterion: "#testDataRows holds one row per scanned path of the current email, in scan order, each labelled with its dotted key; Moosend templates do not scan and the card stays hidden for them"
    verification: "Harness row: row data-td-key list equals getTestDataFieldPaths() and equals scanTemplateDataPaths(state.lastHtml, s => Handlebars.parse(s)).paths; existing row 'Newsletter: DOM — #newsletterSeg holds…#testDataSeg visibility follows the selected template' passes"
  - criterion: "Editing a row writes String(value) at the nested path in state.testData, rewrites #testData as JSON.stringify(state.testData, null, 2), persists it under emailBuilder.testData and schedules a render; clearing a row removes the key (empty parents pruned) and gives the row the td-missing class"
    verification: "Harness rows (write + clear), each restoring textarea, storage and render in finally"
  - criterion: "Valid edits in the Raw JSON textarea update the row values; invalid JSON disables every row input, keeps the error in #testDataHint and shows the 'Fix the JSON in Raw JSON' fields hint"
    verification: "Harness rows (raw→rows sync, invalid freeze)"
  - criterion: "Rows whose value is an object or array, and conflict rows (a prefix holds a non-object value), have no text input and an 'Edit in Raw JSON' button that switches to the Raw JSON view; missing rows have the td-missing class and placeholder 'not set'"
    verification: "Harness row calling renderTestDataRows(fixturePaths, fixtureData) then renderTestDataRows() to restore"
  - criterion: "When Handlebars.parse fails, the last good path list is kept and #testDataFieldsHint shows 'Field list not updated — ' + humanizeTemplateError output, never raw parser text"
    verification: "Harness row: refreshTestDataFields('<p>{{Client.FirstName}}</p>') then refreshTestDataFields('<p>{{#if Client.Phone}}'); paths still ['Client.FirstName']; hint starts with 'Field list not updated' and does not match /Parse error|Expecting|line \\d/; restore with render()"
  - criterion: "Copied HTML and preview are unchanged: after recapture only form.html and form-values.json files differ"
    verification: "git diff --name-only <base> -- scripts/golden/snapshots | grep -v -E '/(form\\.html|form-values\\.json)$' prints nothing; node scripts/golden/golden.mjs check then reports 'Golden check clean.'"
  - criterion: "Every template's default email parses: no recaptured form.html carries the paused hint"
    verification: "grep -rl 'Field list not updated' scripts/golden/snapshots prints nothing"
  - criterion: "PRODUCTION_SOURCE_FLOOR raised from 13 to 14 for the new static import; harness green"
    verification: "grep -n 'PRODUCTION_SOURCE_FLOOR = 14' js/dev/harness.js; node scripts/golden/golden.mjs harness reports fail 0"
  - criterion: "Offline tests still pass"
    verification: "node --test scripts/golden/*.test.mjs"
  - criterion: "Docs updated in this task: dated CHANGELOG entry; ARCHITECTURE.md Test data substitution, UI controls and Data Model bullets describe the Fields view, the Raw JSON switch (not persisted), string writes, clear-removes, whitespace-normalized re-serialization; CODE-PATTERNS.md wireSegControl 'Use it for' list, Error surface routing (#testDataHint placement, #testDataFieldsHint role) and a new js/testdata.js Shared Utilities entry; README Test data panel and workflow step rewritten including the strings-only limitation"
    verification: "grep -n 'refreshTestDataFields\\|Raw JSON' ARCHITECTURE.md; grep -n 'testDataFieldsHint\\|data-td-view\\|scanTemplateDataPaths' CODE-PATTERNS.md; grep -n 'Raw JSON' README.md CHANGELOG.md; harness doc-anchor section green"
depends_on: [TASK-086]
estimated_complexity: high
epic: test-data-editor
test_strategy:
  needed: true
  justification: "New DOM wiring with state sync in two directions, error paths (invalid JSON, parse failure) and a render() integration point."
  targets:
    - behavior: "Default Fields view, rows match the scan, row write/clear round-trips to state, textarea and storage, raw→rows sync, invalid-JSON freeze, object/array/conflict/missing rendering, parse-failure keeps last list with a humanized hint, setTestDataView toggles visibility and aria-pressed"
      test_file: "js/dev/harness.js"
      type: integration
---

# Test data Fields view with a synced Raw JSON switch

## Objective

Replace the JSON-first Test data card with a token-driven Fields view. `render()` scans the compiled email with `Handlebars.parse()` (via TASK-086's `scanTemplateDataPaths`). The card shows one labelled input per data path the email reads. Edits are written as strings into the nested `state.testData`, which keeps the existing `emailBuilder.testData` JSON text as the stored source of truth. The existing textarea moves behind a Fields / Raw JSON switch and stays synced both ways. This is preview-only: copied HTML is unchanged, and Moosend templates still hide the card.

## Implementation Steps

1. **Markup (index.html).** Replace the inner content of `#testDataSeg` (keep the `.seg-head` as is) with:
   - a `<div class="seg-control td-view" role="group" aria-label="Test data view">` holding `<button type="button" class="active" data-td-view="fields" aria-pressed="true">Fields</button>` and `<button type="button" data-td-view="raw" aria-pressed="false">Raw JSON</button>`;
   - `<div class="field" id="testDataFields">` containing `<div class="td-rows" id="testDataRows"></div>`, `<div class="hint" id="testDataFieldsHint" hidden></div>` and a static `<div class="hint">Values are saved as text. For numbers, true/false or lists, use Raw JSON.</div>`;
   - `<div class="field" id="testDataRawField" hidden>` containing the existing `<textarea id="testData" …>` unchanged;
   - the existing `<div class="hint" id="testDataHint">…</div>`, moved out of the field so it sits below both views (still the JSON-parse surface).

2. **Styles (css/styles.css)**, next to `.seg.seg-test`:
   - `.td-view` gets a bottom margin.
   - `.td-rows` is a vertical list.
   - `.td-row` is a two-column grid (`minmax(0,1fr) minmax(0,1.3fr)`, gap ~8px, align center).
   - `.td-key` uses the monospace stack, 12px, `overflow-wrap:anywhere`.
   - `.td-row.td-missing .td-input` gets `background:#fef08a` (the preview chip colour).
   - `.td-note` is a muted 12px span.
   - `.td-raw-link` is a link-styled `<button>`.
   - Add a `[hidden]` rule for any new class that sets `display` (CODE-PATTERNS "hidden needs a [hidden] rule").

3. **Wiring (js/editor.js).**
   - Import `{ scanTemplateDataPaths, getTestDataPath, setTestDataPath, removeTestDataPath }` from `./testdata.js`.
   - Add `testDataFields`, `testDataRawField`, `testDataRows` and `testDataFieldsHint` to `els`.
   - Add module-private `let testDataFieldPaths = []; let testDataScanError = '';` and `export function getTestDataFieldPaths() { return testDataFieldPaths.slice(); }` (state rule: one-file values stay module `let`s with an accessor).

4. `export function renderTestDataRows(paths = testDataFieldPaths, data = state.testData)`:
   - Remember the focused `.td-input`'s key and selection, then clear `els.testDataRows`.
   - For each path, build the row with `document.createElement` and `textContent` only. Keys come from marketer copy, so never use innerHTML with them. Branch on `getTestDataPath(data, path)`:
     - **`value` / `missing`:** a `<label class="td-row" data-td-key>` containing `<span class="td-key">` and `<input type="text" class="td-input" name="td:<key>" data-td-key spellcheck="false" placeholder="not set">`. The input's `value` is the status value or `''`, and `disabled = !state.testDataValid`. Add `td-missing` when the status is `missing`.
     - **`object`:** a `<div class="td-row" data-td-key>` containing the key span, a `.td-note` "Holds a group or list." and a `<button type="button" class="td-raw-link">Edit in Raw JSON</button>`.
     - **`conflict`:** the same as `object`, with the note "`<at>` already holds a value, so this field can't be filled here."
   - Restore focus and selection to the row with the same key if one existed.
   - Call `syncTestDataFieldsHint()`.

5. Module-private `syncTestDataFieldsHint()`. Pick the first rule that applies:
   1. If `!state.testDataValid`: "Fix the JSON in Raw JSON to edit these fields."
   2. Else if `testDataScanError`: `'Field list not updated — ' + testDataScanError`.
   3. Else if there are no paths: "This email has no {{tokens}} to fill."
   4. Else hide the hint (empty text, `hidden = true`).

6. `export function refreshTestDataFields(html)`:
   - Call `scanTemplateDataPaths(html, src => Handlebars.parse(src))`.
   - On `ok`: clear `testDataScanError`. If `paths.join('\n') !== testDataFieldPaths.join('\n')`, assign the new paths and call `renderTestDataRows()`; else call `syncTestDataFieldsHint()`. Never rebuild when the list is unchanged, so a focused row keeps its caret.
   - On failure: keep `testDataFieldPaths` and set `testDataScanError = humanizeTemplateError(scan.message, attributeTemplateError(scan.message))`, then call `syncTestDataFieldsHint()` (IDEA-016 answer 2; CLAUDE.md humanize rule).

7. In `render()`, immediately before `const previewBase = …`, add `if (!moosend) refreshTestDataFields(result.html);`. The scan sees the compiled HTML before `safeAttrHtml` (answer 1). In `renderPartnerNewsletter()`'s success branch, call `refreshTestDataFields(result.html)` before the `applyTestData` line; the partner card keeps Test data visible.

8. Row edits:
   - `export function commitTestData(data)`:
     - Set `state.testData = data` and `state.testDataValid = true`.
     - Set `els.testData.value = JSON.stringify(data, null, 2)` and remove the textarea's `invalid` class.
     - Call `setTestDataHint('JSON parsed · preview substitution active.', 'success')`.
     - Call `writeStoredValue(TEST_DATA_STORAGE_KEY, els.testData.value)`, then `autoSizeTestData()`, then `scheduleRender()`.
   - `export function onTestDataRowInput(key, value)`:
     - For `value === ''`, call `commitTestData(removeTestDataPath(state.testData, key))`.
     - Otherwise call `setTestDataPath`. On `!ok`, call `renderTestDataRows()` and return `false`; else `commitTestData(r.data)`.
     - Return `true`.
   - Add a delegated `input` listener on `els.testDataRows` for `input.td-input`. It calls `onTestDataRowInput(input.dataset.tdKey, input.value)` and toggles `td-missing` on the row when the value is `''`.
   - Add a delegated `click` listener for `.td-raw-link` that calls `setTestDataView('raw')`.

9. View switch:
   - `export const testDataViewButtons = document.querySelectorAll('.seg-control button[data-td-view]');`
   - `export function setTestDataView(view)`:
     - Set `els.testDataFields.hidden = view === 'raw'` and `els.testDataRawField.hidden = view !== 'raw'`.
     - Set `active` and `aria-pressed` on both buttons, so it can also be called from code.
     - For `raw`, call `autoSizeTestData()`; otherwise call `renderTestDataRows()`.
   - Wire it with `wireSegControl(testDataViewButtons, btn => setTestDataView(btn.dataset.tdView))`.
   - Do not store the view anywhere (answer 4).

10. Existing functions:
    - `parseTestData()`: call `renderTestDataRows()` at the end of every branch (empty, valid, invalid). Raw edits and `loadTestData()` then refresh the rows; invalid JSON disables them and keeps the last valid `state.testData` values on screen.
    - `autoSizeTestData()`: return early when `els.testDataRawField.hidden`, so the hidden textarea is not set to height 0 and form.html carries no stale height.
    - Keep the textarea `input` listener as is.

11. **Harness (js/dev/harness.js).**
    - Raise `PRODUCTION_SOURCE_FLOOR` from 13 to 14 (js/testdata.js joins the static-import closure).
    - Add `renderTestDataRows, refreshTestDataFields, getTestDataFieldPaths, setTestDataView, onTestDataRowInput` to the `../editor.js` import.
    - Add section `harnessSection(body, 'Test data fields (IDEA-016)')` directly after TASK-086's scanner section, with `renderPredicateFixtures` rows for:
      - (a) the default view: after `setTestDataView('fields')`, check `#testDataFields` and `#testDataRawField` with `getComputedStyle(...).display`, and the Fields button's `aria-pressed`;
      - (b) `[data-td-key]` order equals `getTestDataFieldPaths()` and equals a fresh scan of `state.lastHtml`;
      - (c) a write;
      - (d) a clear that removes the key and adds `td-missing`;
      - (e) raw→rows sync: set `els.testData.value`, dispatch `input`, and read the row value;
      - (f) the invalid-JSON freeze: every `.td-input` is disabled and `#testDataHint` has class `error`;
      - (g) `renderTestDataRows(['Grp','Case.CaseType','Miss.Key','Val'], { Grp: { a: '1' }, Case: 'x', Val: 'v' })` gives object, conflict, missing and value shapes, then `renderTestDataRows()`;
      - (h) parse failure keeps the list and gives a humanized hint (see AC);
      - (i) `setTestDataView('raw')` shows the textarea, then `setTestDataView('fields')`.
    - Every row that writes snapshots `els.testData.value` and the stored `emailBuilder.testData` value before writing. In `finally` it restores the textarea, calls `parseTestData()`, restores storage (removing the key if it was absent) and calls `render()`.
    - Confirm the existing rows that use `els.testData`, `loadTestData` and `parseTestData` (Storage hardening; Newsletter DOM visibility) still pass unchanged.

12. **Golden.**
    - Run `node scripts/golden/golden.mjs capture`, then confirm with `git status scripts/golden/snapshots` that only `*/form.html` and `*/form-values.json` changed. Every `--default` case changes because the card's DOM changed and its row inputs are now form values.
    - `compiled.html`, `preview.html`, `warn.txt` and `linkreport.html` must be byte-identical. If one differs, fix the code, not the snapshot.
    - Check that no `form.html` contains "Field list not updated".
    - Commit the recaptured files with the change.

13. **Docs.** Use doc anchors only for production identifiers, and write no needle into code comments.
    - **CHANGELOG.md:** add a new top entry `## <date> — Changed: Test data is a list of fields`, with these points:
      - One field per `{{token}}` the email reads (helper arguments included; `unsubscribe`, helper names and `#each`/`#with` locals excluded).
      - Values are saved as text.
      - Clearing a field removes the key.
      - Group or list values and conflicts send you to Raw JSON.
      - The Raw JSON view is synced both ways and is not remembered between loads.
      - Editing a field rewrites the stored JSON with 2-space indentation.
      - Copied HTML is unchanged.
      - Golden `form.html`/`form-values.json` were recaptured.
    - **ARCHITECTURE.md:**
      - Rewrite the "Test data substitution" bullet: `refreshTestDataFields()` (grep `function refreshTestDataFields`) runs `scanTemplateDataPaths()` (grep `function scanTemplateDataPaths`) in `render()` and the partner branch, and is skipped for Moosend. Also cover the rows from `renderTestDataRows()` (grep `function renderTestDataRows`) with `setTestDataPath` / `removeTestDataPath`, the parse-failure rule, the invalid-JSON freeze and the Raw JSON switch.
      - UI controls bullet: add the Fields / Raw JSON `wireSegControl` pair (no storage).
      - Data Model: row edits re-serialize `emailBuilder.testData`; the view and `testDataFieldPaths` (module-private in js/editor.js) are not persisted; no new key.
      - Top-Level Layout `js/testdata.js` entry: say it is imported by `js/editor.js`.
    - **CODE-PATTERNS.md:**
      - `wireSegControl` "Use it for": add the Test data view.
      - Error surface routing: `#testDataHint` now sits below both views and is still JSON-parse only. `#testDataFieldsHint` is the Fields-view status line, not a compile-error surface; template errors still go to `#warn`.
      - Add a Shared Utilities entry for `js/testdata.js` (grep `function setTestDataPath`): the status contract, string writes, refusal reasons, forbidden segments, and that `parse` is injected.
    - **README.md:**
      - Workflow step 10: "fill in the Test data fields".
      - Rewrite the Test data panel section: Fields view, Raw JSON switch, strings-only limitation, clear = not set, invalid JSON freezes fields.

14. Verify: `node --test scripts/golden/*.test.mjs`; `node scripts/golden/golden.mjs check` (clean after commit); `node scripts/golden/golden.mjs harness` (fail 0). Commits: `feat(TASK-087)` markup/CSS/editor, `test(TASK-087)` harness + snapshots, `docs(TASK-087)`.

## Acceptance Criteria

1. Fields view is the default on every load; no stored view state.
2. Rows match the scan, in order; Moosend still hides the card.
3. Row write/clear round-trips to state, textarea, storage and preview.
4. Raw edits update rows; invalid JSON freezes rows.
5. Object, array, conflict and missing rows render as specified.
6. Parse failure keeps the last list with a humanized hint only.
7. Only `form.html` / `form-values.json` snapshots change.
8. No default snapshot shows the paused hint.
9. `PRODUCTION_SOURCE_FLOOR` is 14; harness fail 0.
10. `node --test` green.
11. CHANGELOG, ARCHITECTURE, CODE-PATTERNS and README updated; anchor guard green.

## Test Strategy

Integration rows in `js/dev/harness.js` (step 11) cover each AC. The test-writer may add rows for:
- focus preservation across a rebuild caused by a path-list change;
- partner-mode refresh (stub `hooks.buildPartnerNewsletter` and restore it in `finally`);
- `autoSizeTestData` being a no-op while the raw view is hidden.

Every row restores the textarea, storage and render state in `finally`. The pure helpers are already covered offline by TASK-086.

## Hardest Decision

What clearing a field should do. Writing `''` would leave the preview blank, while the row looks "not set" and the yellow chip disappears. That breaks the idea's "empty rows match the 'not set' chip" rule. So clearing removes the key, and empty parents are pruned. The cost is that a cleared and re-typed key can move position in the Raw JSON. To store an empty string, use Raw JSON. The second choice was the view switch: a `wireSegControl` pair rather than `createModuleToggle(…, persist=false)`. It is a two-way view picker, not an on/off module, and a `module-toggle` span with the label "Raw JSON" would also be matched by the golden runner's label-based `setToggle`.

## Rejected Alternatives

- **Rebuilding the rows on every render.** This would steal focus and the caret while the marketer types; rows are rebuilt only when the path list or the data source changes.
- **Scanning the form fields instead of the compiled HTML.** Rejected by answer 1.
- **Showing the fields hint in `#testDataHint`.** That element is reserved for JSON parse errors (CODE-PATTERNS Error surface routing).
- **Persisting the view.** Rejected by answer 4.
- **Typed rows for numbers and booleans.** Rejected by answer 5.

## Lowest Confidence Area

1. **Golden recapture size.** Every `--default` `form.html` and `form-values.json` changes. A reviewer must rely on the `--name-only` filter AC to confirm no compiled or preview output moved.
2. **Lists used by `#each`/`#with`.** A path used only as a `#each`/`#with` argument (e.g. `Items`) shows a text input while missing. Typing text there does nothing useful, since `#each` over a string renders the else branch. It becomes "Edit in Raw JSON" only once it holds an array or object.
3. **Parse cost.** `Handlebars.parse` runs on each render. Renders are already batched with a 150ms delay, but nothing measures this on the largest (newsletter or partner) HTML. If it is slow, cache the scan by input HTML.
