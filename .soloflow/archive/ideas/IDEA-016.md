---
id: IDEA-016
type: FEATURE
status: answered
created: 2026-11-09T00:00:00Z
epics: [test-data-editor]
slices:
  - title: "Token scanner (Handlebars.parse AST walk)"
    description: "A pure function that takes the compiled email HTML, runs Handlebars.parse(), and returns the ordered, de-duplicated list of data paths read. It includes helper-argument paths ({{#equals Case.CaseType \"x\"}}, {{#if Client.Phone}}). It excludes helper names, `this`, block-local paths (inside #each/#with), and the pre-seeded `unsubscribe`. It returns an empty list instead of throwing when the source does not parse."
    value_statement: "It is the foundation for the form and is testable offline with node --test. It also makes missing data visible as a list before any UI exists."
  - title: "Token-driven rows (read/write flat string values)"
    description: "Replace the raw-JSON-first panel with one row per scanned token. Each row has a dotted-key label and a value input. Editing writes into the nested state.testData object (dotted key to nested path), persists to localStorage, and re-renders. The row list refreshes as the email copy changes. Empty rows match the yellow 'not set' chip in the preview."
    value_statement: "A marketer can fill every token without typing braces, quotes or commas. This is the core ask."
  - title: "Raw JSON toggle, synced both ways"
    description: "Keep the existing #testData textarea behind a 'Raw JSON' toggle. Row edits serialize into the textarea. Valid textarea edits re-populate the rows. Invalid JSON keeps the current invalid hint and leaves the rows frozen or disabled. Rows whose value is an object or array show 'edit in Raw JSON' instead of an input."
    value_statement: "It keeps the power-user path and #each array data working, and it avoids a destructive change to the existing storage format."
  - title: "Other saved values group and Add field"
    description: "Saved keys the current email does not use go in a collapsed 'Other saved values' group. They stay editable and removable, so switching templates does not lose data. An 'Add field' control lets the marketer add a dotted key the email does not use yet."
    value_statement: "It prevents data loss across template switches and covers keys that exist only in SendGrid-side templates or later copy."
  - title: "Docs, harness rows and golden coverage"
    description: "Add a dated CHANGELOG entry and correct the ARCHITECTURE.md bullets (UI control added, possibly what localStorage stores). Update README test-data wording. Update the harness rows that reference els.testData, loadTestData and parseTestData. Add offline unit tests for the scanner and the dotted-key to nested-path writer. Re-run the golden form-DOM snapshots."
    value_statement: "It satisfies the CLAUDE.md rule that behavior changes ship with their docs, and it protects against regressions."
open_questions:
  - question: "Which source does the scanner parse: the compiled MJML output (what applyTestData receives) or the raw template/form source?"
    context: "applyTestData(html) receives compiled HTML. Tokens typed into copy are preserved in it, but attribute-position tokens and MJML-to-HTML transforms may change shape. The scan must run on something Handlebars.parse can handle, and failures must be humanized per CLAUDE.md rather than showing raw parser errors. Tokens in attributes are currently neutralised by safeAttrHtml before compile, so the scan must happen on the pre-safeAttrHtml HTML."
    candidates:
      - "Scan the compiled HTML (result.html) before safeAttrHtml, inside render()"
      - "Scan the raw copy and CTA fields in the form"
    answer: "Compiled HTML: scan the compiled HTML (result.html) before safeAttrHtml, inside render()"
  - question: "When Handlebars.parse fails because the marketer is mid-typing an unclosed {{ or block, what should the row list show?"
    context: "Copy changes on every keystroke, so partial syntax is common. The panel should not flicker or wipe entered values."
    candidates:
      - "Keep the last good token list and show a humanized hint"
      - "Show only the saved values with a humanized hint"
      - "Fall back to the previous row list silently"
    answer: "Keep the last good token list and show a humanized hint"
  - question: "How should dotted keys be handled when a path collides with an existing non-object value (e.g. Case = 'x' and the marketer adds Case.CaseType)?"
    context: "Writing a dotted key into a nested object must either overwrite, refuse, or flag a conflict. The sample data already has both CaseType.FriendlyName and Case.CaseType, so collisions are plausible."
    candidates:
      - "Refuse and show an inline message"
      - "Overwrite the scalar with an object after confirmation"
      - "Treat as a conflict row pointing the marketer to Raw JSON"
    answer: "Treat as a conflict row pointing the marketer to Raw JSON"
  - question: "Is the default view GUI-first for existing users who already have saved JSON in localStorage?"
    context: "The synthesis makes the GUI the default view. The stored value is still the raw JSON string under TEST_DATA_STORAGE_KEY, so no migration should be needed, but the Raw toggle state may need its own persisted key via createModuleToggle or a plain localStorage key."
    candidates:
      - "GUI always default on load; no persisted view state"
      - "Persist the last-used view in a new localStorage key"
    answer: "GUI always default on load; no persisted view state"
  - question: "How are keys that Handlebars treats specially shown, e.g. numeric or boolean values, and keys with array index syntax (items.[0].name)?"
    context: "Rows edit flat string values only. A boolean used with {{#if}} or a number compared with #greaterThan would be coerced to string when written by a row, which may change #equals/#greaterThan behavior."
    candidates:
      - "Rows keep the existing value type when it is a number or boolean, and show text input only for strings"
      - "All row edits become strings; document the limitation"
      - "Rows for non-string scalars say 'edit in Raw JSON'"
    answer: "All row edits become strings; document the limitation"
  - question: "Should unfilled rows count as 'missing' anywhere beyond the row styling (e.g. a badge on the Test data toggle)?"
    context: "The synthesis mentions empty rows correspond to the preview chip but does not specify a count or badge."
    candidates:
      - "No badge; row styling only"
      - "Show a 'N missing' count in the panel header"
    answer: "No badge; row styling only"
assumptions:
  - assumption: "Handlebars.parse is available on the CDN-loaded window.Handlebars build (full, not runtime-only) in the same way Handlebars.compile is."
    confidence: high
    validation: "applyTestData already calls Handlebars.compile at js/editor.js:608, which needs the full build; confirm parse is exported and works on the compiled HTML in the harness."
  - assumption: "The compiled email HTML contains Handlebars tokens only in places Handlebars.parse can parse (no unbalanced mustaches in MJML/CSS output)."
    confidence: medium
    validation: "Run the scanner over every golden snapshot and the partner fixtures under fixtures/, and check for parse errors."
  - assumption: "Storing test data as a raw JSON string under emailBuilder.testData stays the source of truth, so no localStorage migration is required."
    confidence: medium
    validation: "Confirm during refinement that the rows serialize back to JSON.stringify(state.testData, null, 2), and check whether the stored format changes whitespace or key order relative to the user's hand-edited JSON."
  - assumption: "Newsletter/Moosend templates continue to hide #testDataSeg via the existing hideTest logic (js/editor.js ~1073), so the new UI inherits that with no extra work."
    confidence: high
    validation: "Check that the new rows container sits inside #testDataSeg."
  - assumption: "Scanning on every render is fast enough, given that Handlebars.parse on one email's HTML is cheap."
    confidence: medium
    validation: "Measure parse time on the largest golden snapshot; debounce if needed since render is already scheduled via scheduleRender()."
  - assumption: "The pre-seeded `unsubscribe` key is the only root key injected by the preview and must be excluded from rows. Other preview-only seeds do not exist."
    confidence: medium
    validation: "Grep for other Object.assign seeding in applyTestData/safeAttrHtml; the only one found is at js/editor.js:604."
  - assumption: "Adding a row/panel UI changes the form DOM and will require regenerating golden form-DOM snapshots."
    confidence: medium
    validation: "Run node scripts/golden/golden.mjs check after the change."
research_recommendation: not_needed
research_rationale: "Everything needed (Handlebars AST shape, existing preview/test-data code, toggle factory) is in the codebase or already-loaded library; the open questions are design choices for the refiner, not ecosystem unknowns."
---

# Token-driven Test Data editor

## Raw Input

"making test data variables a bit easier to interface with. kind of a pain to write in the raw JSON right now. can't we just have it be a wrapper with a GUI for adding the two sides of the JSON key and value?"

Clarified synthesis (canonical): Replace the raw-JSON-first Test data editor with a token-driven form so marketers never have to hand-write JSON. Scan the current email's Handlebars source with `Handlebars.parse()` (not a regex) for every data path it reads (including helper arguments), excluding helper names, `this`, block-local paths and `unsubscribe`. Show one row per token with the dotted key and a value input; editing writes the nested object and re-renders. Saved keys not used by the current email go in a collapsed "Other saved values" group. An "Add field" control handles unused keys. A Raw JSON toggle keeps the textarea synced both ways; array/object values show "edit in Raw JSON". Preview-only behavior is unchanged, copied HTML is unaffected, and Moosend/newsletter templates still hide the panel. Success: a marketer can fill every token without typing braces, quotes or commas, and the list updates as copy changes.

## Grounding

- `index.html` ~lines 291-298: `#testDataSeg` containing `<textarea id="testData" class="mono-textarea">` and `#testDataHint`. The toggle is created in the preview header by `createModuleToggle('testData', 'Test data', true, onTestDataToggle)` (js/editor.js:917-919).
- `js/editor.js`:
  - `els.testData`, `els.testDataHint`, `els.testDataSeg` (lines 48-59).
  - `applyTestData(html)` (589): seeds `unsubscribe`, runs `safeAttrHtml`, `Handlebars.compile`, then renders against `buildTestDataContext(state.testData)`. Template errors go through `humanizeTemplateError`.
  - `setTestDataHint` (649), `loadTestData` (655, reads `readStoredValue(TEST_DATA_STORAGE_KEY)` or seeds `SAMPLE_TEST_DATA`), `parseTestData` (665), `autoSizeTestData` (690).
  - The input listener (695) writes the raw textarea string to localStorage.
  - Newsletter hide logic at ~1073 (`els.testDataSeg.hidden`, `testDataToggle.element.hidden`).
  - Initial `loadTestData(); autoSizeTestData();` at ~1787.
  - `render()` calls `applyTestData(result.html)` at ~725 and ~787.
- `js/preview.js`: `TEST_DATA_STORAGE_KEY` (126), `SAMPLE_TEST_DATA` (128, nested Client/Request/CaseType/Case/InjuredParty/Matter), `buildTestDataContext` (172, Proxy emitting yellow "not set" chips), `helperMissing`/`blockHelperMissing` fallbacks (108-119), and the block helpers #equals/#notEquals/#greaterThan/#lessThan plus insert/formatDate.
- `js/state.js`: `state.testData`, `state.testDataValid`, `state.testDataEnabled`.
- `js/helpers.js`: `humanizeTemplateError` (the convention for humanizing Handlebars errors).
- `js/dev/harness.js`: imports `SAMPLE_TEST_DATA`; rows (~1133-1144) reference `els.testData`, `loadTestData`, `state.testDataValid`.
- No existing use of `Handlebars.parse`; only `Handlebars.compile` at js/editor.js:608.
- CLAUDE.md conventions: behavior changes ship with a dated CHANGELOG.md entry and an ARCHITECTURE.md fix; library errors must be humanized; offline tests live in `scripts/golden/*.test.mjs`; golden form-DOM snapshots via `scripts/golden/golden.mjs check`.

## Slices

1. **Token scanner.** A pure module (likely alongside `js/preview.js` or `js/helpers.js`) walks the `Handlebars.parse()` AST: MustacheStatement, BlockStatement, SubExpression (path, params, hash). It collects PathExpressions that are not helper names, not `this`/data (`@`) variables, not scoped inside #each/#with, and not `unsubscribe`. Returns an ordered de-duplicated list of dotted keys. Offline-testable.
2. **Token-driven rows.** Dotted-key label plus a value input per token. Writes through a dotted-key to nested-path setter into `state.testData`, persists, and schedules a render. Rebuilds the row list when the email changes.
3. **Raw JSON toggle.** The existing textarea moves behind a toggle. Both views stay in sync; invalid JSON freezes the rows with the existing error hint. Object/array-valued paths show "edit in Raw JSON".
4. **Other saved values and Add field.** A collapsed group for saved leaf keys not in the scanned list (editable/removable), and an Add field control for new dotted keys.
5. **Docs, harness and tests.** CHANGELOG entry, ARCHITECTURE.md bullet corrections, README wording, harness row updates, offline scanner/setter tests, golden snapshot refresh.

## Open Questions

1. Which source does the scanner parse (compiled HTML before `safeAttrHtml`, or the raw form copy)? Attribute-position tokens are neutralised before compile today, so the scan must precede that step.
   **Answer:** Compiled HTML: scan the compiled HTML (result.html) before safeAttrHtml, inside render()
2. What does the row list show when `Handlebars.parse` fails mid-typing? It needs a humanized hint and should not wipe entered values.
   **Answer:** Keep the last good token list and show a humanized hint
3. How are dotted-key collisions handled (e.g. `Case` as a scalar vs `Case.CaseType`)? The sample data already has both `CaseType.*` and `Case.CaseType`.
   **Answer:** Treat as a conflict row pointing the marketer to Raw JSON
4. Is the GUI view default on every load, or is the last-used view persisted (new localStorage key)?
   **Answer:** GUI always default on load; no persisted view state
5. How are number/boolean values handled by flat-string rows, given #greaterThan/#lessThan and {{#if}} semantics?
   **Answer:** All row edits become strings; document the limitation
6. Should unfilled rows surface a "N missing" count or badge beyond row styling?
   **Answer:** No badge; row styling only

## Assumptions

- `Handlebars.parse` is available in the CDN build (high); `compile` is already used at js/editor.js:608.
- Compiled email HTML parses cleanly in all golden/fixture cases (medium); validate by running the scanner over snapshots and `fixtures/`.
- The raw JSON string stays the stored source of truth, so no localStorage migration is needed (medium); confirm that serialization changes at most whitespace/key order.
- Newsletter/Moosend hiding is inherited if the new UI sits inside `#testDataSeg` (high).
- Scanning per render is cheap enough, with a debounce if needed (medium); measure on the largest snapshot.
- `unsubscribe` is the only preview-seeded root key (medium); only js/editor.js:604 seeds it.
- Golden form-DOM snapshots will need regeneration because the panel DOM changes (medium).
