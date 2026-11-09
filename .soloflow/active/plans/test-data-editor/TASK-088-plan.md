---
id: TASK-088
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
  - README.md
files_readonly:
  - js/testdata.js
  - js/helpers.js
  - js/preview.js
  - scripts/golden/runner.js
  - scripts/golden/golden.mjs
  - CODE-PATTERNS.md
acceptance_criteria:
  - criterion: "A collapsed <details id=\"testDataOther\"> 'Other saved values' group inside #testDataFields lists otherSavedKeys(state.testData, getTestDataFieldPaths()) as editable rows (same row shapes as the Fields list) each with a Remove button; the group is hidden when that list is empty and is not open by default"
    verification: "Harness row: with fixture data { Client: { FirstName: 'A', Phone: '1' }, Zed: 'z' } and paths ['Client.FirstName'] via renderTestDataRows, #testDataOtherRows keys are ['Client.Phone','Zed'], #testDataOther.open === false; with data containing only scanned keys, #testDataOther is hidden (computed display none)"
  - criterion: "Remove deletes the key (pruning empty parents) from state.testData, the #testData textarea and emailBuilder.testData, and the row disappears"
    verification: "Harness row with restore in finally"
  - criterion: "Add field writes a valid new dotted key with a non-empty value as a string, clears the add inputs, re-renders and opens the Other group when the key is not used by the email; it refuses (hint in #testDataAddHint, no data change) an invalid key, an empty value, a key that already has a value, a key whose prefix holds a value (conflict) and a key holding a group/list; '__proto__.x' is refused and ({}).x stays undefined"
    verification: "Harness rows for each refusal and the success path, each restoring textarea, storage and render"
  - criterion: "Enter in either add input triggers Add field"
    verification: "Harness row dispatching a keydown Enter on #testDataAddValue"
  - criterion: "Copied HTML and preview unchanged; only form.html and form-values.json snapshots change"
    verification: "git diff --name-only <base> -- scripts/golden/snapshots | grep -v -E '/(form\\.html|form-values\\.json)$' prints nothing; node scripts/golden/golden.mjs check then reports 'Golden check clean.'"
  - criterion: "Harness and offline tests green"
    verification: "node scripts/golden/golden.mjs harness reports fail 0; node --test scripts/golden/*.test.mjs passes"
  - criterion: "Docs updated in this task: dated CHANGELOG entry; ARCHITECTURE.md Test data substitution bullet covers the Other saved values group and Add field (no storage change); README Test data panel describes both"
    verification: "grep -n 'Other saved values' CHANGELOG.md ARCHITECTURE.md README.md; grep -n 'Add field' ARCHITECTURE.md README.md"
depends_on: [TASK-087]
estimated_complexity: medium
epic: test-data-editor
test_strategy:
  needed: true
  justification: "New UI controls with validation branches, removal and a conflict path that must not corrupt data."
  targets:
    - behavior: "Other group contents/visibility/collapsed default, Remove, Add field success and every refusal (invalid key, empty value, existing value, conflict, object, __proto__), Enter-to-add"
      test_file: "js/dev/harness.js"
      type: integration
---

# Test data: Other saved values group and Add field

## Objective

Keep saved test-data keys that the current email doesn't read visible and editable, so switching templates never hides or loses data. Let the marketer add a dotted key the email doesn't use yet, for keys that only SendGrid-side templates or later copy will read.

## Implementation Steps

1. **Markup (index.html)** inside `#testDataFields`, after `#testDataRows` and before the hints:
   - `<details class="td-other" id="testDataOther" hidden>` containing `<summary>Other saved values</summary>`, a `<div class="hint">Saved values this email doesn't use. They're kept for other templates.</div>` and `<div class="td-rows" id="testDataOtherRows"></div>`;
   - `<div class="td-add" id="testDataAdd">` containing `<input type="text" id="testDataAddKey" placeholder="Field, e.g. Client.FirstName" aria-label="New field name" spellcheck="false">`, `<input type="text" id="testDataAddValue" placeholder="Value" aria-label="New field value">` and `<button type="button" class="btn-secondary" id="testDataAddBtn">Add field</button>`;
   - `<div class="hint" id="testDataAddHint" hidden></div>`.
   No count or badge in the summary (answer 6 keeps the UI minimal).

2. **Styles (css/styles.css):**
   - `.td-other` gets a top margin; its `summary` is a pointer.
   - `.td-add` is a flex row with gap, and its inputs flex.
   - `.td-remove` is a small icon button.
   - Add `[hidden]` rules for any class that sets `display`.

3. **js/editor.js:**
   - Import `otherSavedKeys`, `isValidTestDataKey`, `getTestDataPath` and `setTestDataPath` from `./testdata.js` (some are already imported).
   - Add `testDataOther`, `testDataOtherRows`, `testDataAddKey`, `testDataAddValue`, `testDataAddBtn` and `testDataAddHint` to `els`.
   - Split TASK-087's per-row builder into module-private `buildTestDataRow(key, data, { removable })` and use it for both lists.
   - Extend `renderTestDataRows(paths, data)`:
     - After the main list, compute `others = otherSavedKeys(data, paths)` and rebuild `els.testDataOtherRows` with `removable: true`.
     - A removable row appends `<button type="button" class="td-remove" data-td-remove="<key>" aria-label="Remove <key>">×</button>`. Set `aria-label` through `setAttribute` and the key through `dataset`; never use innerHTML.
     - Set `els.testDataOther.hidden = others.length === 0`.
     - Never recreate the `<details>`, so its open state lasts for the session.
     - Row inputs stay disabled while `!state.testDataValid`, and so do the add inputs and button.
   - Move TASK-087's delegated `input` and `.td-raw-link` listeners from `els.testDataRows` to `els.testDataFields`, so both lists share them.
   - Add a delegated `click` for `[data-td-remove]` that calls `commitTestData(removeTestDataPath(state.testData, key))`, then `renderTestDataRows()`.

4. `export function addTestDataField(rawKey, rawValue)` returns `{ ok, message }` and sets `#testDataAddHint`.
   - Trim the key into `key`. Do not trim the value.
   - Refuse in this order:
     1. If `!isValidTestDataKey(key)`: "Use a field name like Client.FirstName — letters, numbers and dots, no empty parts."
     2. If `rawValue === ''`: "Type a value for the field." (Empty means "not set" in this card; use Raw JSON for an empty string.)
     3. Otherwise read `getTestDataPath(state.testData, key)`:
        - `value`: "`<key>` already has a value — change it in its field."
        - `object`: "`<key>` holds a group or list — use Raw JSON."
        - `conflict`: "`<at>` already holds a value, so `<key>` can't be added here — use Raw JSON."
   - Otherwise call `setTestDataPath`. On `!ok`, refuse with the same messages mapped from `reason`. On success:
     - call `commitTestData(r.data)` and `renderTestDataRows()`;
     - clear both add inputs and hide the hint;
     - if `key` is not in `getTestDataFieldPaths()`, set `els.testDataOther.open = true`;
     - return `{ ok: true }`.
   - Wire `#testDataAddBtn` click, and `keydown` Enter on either add input (with `preventDefault`), to `addTestDataField(els.testDataAddKey.value, els.testDataAddValue.value)`.
   - Hide `#testDataAddHint` again on the next `input` in either add field.

5. **Harness (js/dev/harness.js).**
   - Add `addTestDataField` to the editor import.
   - In the 'Test data fields (IDEA-016)' section, add predicate rows for each AC:
     - Other group contents and visibility, using fixture data through `renderTestDataRows(paths, data)`;
     - collapsed by default;
     - Remove;
     - Add success, which opens the group;
     - each refusal;
     - the `__proto__` refusal, also asserting `({}).x === undefined`;
     - Enter-to-add.
   - Rows that commit data snapshot the textarea value and the stored `emailBuilder.testData` first. In `finally` they restore the textarea, call `parseTestData()`, restore or remove the stored key, clear the add inputs, set `els.testDataOther.open = false` and call `render()`.

6. **Golden.**
   - Run `node scripts/golden/golden.mjs capture`. Every `--default` `form.html` and `form-values.json` changes: on a fresh load, SAMPLE_TEST_DATA keys the default email doesn't read (e.g. `Client.LastName`, `Client.ClientID`, `CaseType.CaseName`) now render in the collapsed group, and the add inputs are form values.
   - Confirm nothing else changed (AC filter), and commit with the change.

7. **Docs.**
   - **CHANGELOG.md:** a new top entry `## <date> — Added: Other saved values and Add field in Test data`, covering:
     - the collapsed group and that it keeps data across template switches;
     - Remove;
     - Add field rules (value required; existing, conflicting and group keys refused);
     - no new storage;
     - form snapshots recaptured.
   - **ARCHITECTURE.md:** extend the Test data substitution bullet with `addTestDataField()` (grep `function addTestDataField`) and the `otherSavedKeys` rule (grep `function otherSavedKeys`). The UI controls bullet lists the Add field control. Data Model: still only `emailBuilder.testData`; the group's open state is session-only DOM state.
   - **README.md:** in the Test data panel section, add bullets for Other saved values and Add field.

8. Verify: `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` (clean after commit), `node scripts/golden/golden.mjs harness` (fail 0). Commits: `feat(TASK-088)`, `test(TASK-088)`, `docs(TASK-088)`.

## Acceptance Criteria

1. The Other group lists exactly the unused saved leaf keys. It is collapsed by default and hidden when empty.
2. Remove deletes the key everywhere and prunes empty parents.
3. Add field succeeds for a valid new key with a value, and refuses every listed case without changing data.
4. Enter adds.
5. Only `form.html` / `form-values.json` snapshots change.
6. Harness fail 0; `node --test` green.
7. CHANGELOG, ARCHITECTURE and README updated.

## Test Strategy

Harness integration rows in `js/dev/harness.js` (step 5) cover every AC, and each restores the textarea, storage, the details open state and render in `finally`. The filtering and path logic is already covered offline by TASK-086's `otherSavedKeys` / `setTestDataPath` tests. The test-writer may add:
- a row showing that a template switch moves a key between the Fields list and the Other group, with no data change (select a template, then restore the original selection);
- a row confirming add inputs are disabled while the JSON is invalid.

## Hardest Decision

Whether Add field should allow an empty value. In this card an empty field means "not set" (TASK-087 removes a key when its field is cleared). Storing `''` through Add would create a row that looks empty but shows a blank instead of the yellow chip in the preview. So Add requires a value, and an empty string is a Raw JSON-only case.

## Rejected Alternatives

- **A Remove button on the Fields-list rows.** Clearing a field already removes the key there; a second control would be redundant.
- **A count in the summary.** Left out to keep the card minimal (answer 6 rejected badges for missing values; the same restraint applies here). Easy to add if marketers ask.
- **Remembering whether the group is open.** That would need a new localStorage key, which conflicts with the no-persisted-view-state decision.

## Lowest Confidence Area

How the Other group behaves while the marketer types: clearing an Other row's value removes the key, but the empty row stays until the next rebuild. Typing again re-adds the key at the end of its parent object. This is harmless but may look odd in the Raw JSON. If it confuses users, rebuild the Other list on blur.
