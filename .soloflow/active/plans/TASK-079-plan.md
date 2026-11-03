---
id: TASK-079
title: "Newsletter form: keyboard-reachable Load draft, focus after Remove/Duplicate, in-place select changes, plain draft errors"
idea: SPRINT-011-019-proposal (B5)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - index.html
  - js/editor.js
  - js/layouts/newsletter.js
  - js/dev/harness.js
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CHANGELOG.md
  - scripts/golden/snapshots/kechesLead--default/form.html
  - scripts/golden/snapshots/kechesTurnDown--default/form.html
  - scripts/golden/snapshots/kechesLeadEs--default/form.html
  - scripts/golden/snapshots/kechesLeadEsV2--default/form.html
  - scripts/golden/snapshots/kechesTurnDownEs--default/form.html
  - scripts/golden/snapshots/kellerPostmanLead--default/form.html
  - scripts/golden/snapshots/kpSweetJamesReferral--default/form.html
  - scripts/golden/snapshots/kellerPostman--default/form.html
  - scripts/golden/snapshots/kellerPostmanTurnDown--default/form.html
  - scripts/golden/snapshots/lernerRoweNewsletter--default/form.html
  - scripts/golden/snapshots/lernerRowe--default/form.html
  - scripts/golden/snapshots/lernerRoweV2--default/form.html
  - scripts/golden/snapshots/lernerRoweTurnDown--default/form.html
  - scripts/golden/snapshots/lernerRoweEs--default/form.html
  - scripts/golden/snapshots/lernerRoweTurnDownEs--default/form.html
  - scripts/golden/snapshots/nationalDisabilityCenter--default/form.html
  - scripts/golden/snapshots/nationalDisabilityCenterTurnDown--default/form.html
  - scripts/golden/snapshots/nationalDisabilityCenterTurnDownEs--default/form.html
  - scripts/golden/snapshots/nationalJusticeCenter--default/form.html
  - scripts/golden/snapshots/ndcWkReferral--default/form.html
  - scripts/golden/snapshots/parrishDevaughn--default/form.html
  - scripts/golden/snapshots/parrishDevaughnTurnDown--default/form.html
  - scripts/golden/snapshots/parrishDevaughnEs--default/form.html
  - scripts/golden/snapshots/parrishDevaughnTurnDownEs--default/form.html
  - scripts/golden/snapshots/postmanLaw--default/form.html
  - scripts/golden/snapshots/sweeneyMerrigan--default/form.html
  - scripts/golden/snapshots/sweeneyMerriganTurnDown--default/form.html
  - scripts/golden/snapshots/sweeneyMerriganEs--default/form.html
  - scripts/golden/snapshots/sweeneyMerriganTurnDownEs--default/form.html
  - scripts/golden/snapshots/wettermarkKeith--default/form.html
  - scripts/golden/snapshots/wettermarkKeithTurnDown--default/form.html
  - scripts/golden/snapshots/wettermarkKeithTurnDownEs--default/form.html
files_readonly:
  - CLAUDE.md
  - README.md
  - css/styles.css
  - js/state.js
  - scripts/golden/cases.js
  - scripts/golden/runner.js
  - scripts/golden/golden.mjs
  - .soloflow/active/findings/SPRINT-016-findings.md
acceptance_criteria:
  - criterion: "Load draft is a real button that Tab reaches and that opens the hidden file input"
    verification: "grep -c 'for=\"nlDraftFile\"' index.html returns 0; grep -c '<button type=\"button\" class=\"btn-secondary\" id=\"nlDraftLoad\">Load draft</button>' index.html returns 1; harness row 'Newsletter drafts: Load draft is a focusable button that opens the file picker' passes"
  - criterion: "After Remove, focus lands on the Remove button of the card now at that index (or the previous card, or #nlAddType when the list is empty); after Duplicate, on the new card's first visible field"
    verification: "Harness row 'Newsletter blocks: Remove and Duplicate keep keyboard focus in the section list' passes"
  - criterion: "Changing a block select no longer rebuilds the cards: the card node and its Quill editors survive and only its showWhen fields toggle"
    verification: "Harness row 'Newsletter blocks: a select change keeps the card and its editors and toggles showWhen fields in place' passes; in js/editor.js the select 'change' listener inside buildNewsletterBlockCard contains no renderNewsletterBlockForms call (git diff shows it removed)"
  - criterion: "Draft error sentences never show camelCase keys or 'undefined' and end with an action"
    verification: "Extended row 'Newsletter drafts: humanizeDraftError maps every code…' passes, including its new assertions: no message matches /[a-z][A-Z]/, none contains 'undefined', and field-invalid, blocks-invalid and block-props-invalid messages end with 'Re-save the draft or pick a different file.'"
  - criterion: "Golden diff is limited to the Load draft markup in form.html"
    verification: "Before recapture, node scripts/golden/golden.mjs check lists only */form.html files, and git diff -- scripts/golden/snapshots shows only the nl-draft label-to-button change; after recapture the snapshots are committed with the code and check is clean"
  - criterion: "Harness green with three new rows"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0, total = T0 + 3"
  - criterion: "Docs and changelog updated"
    verification: "grep -c 'nlDraftLoad' ARCHITECTURE.md returns at least 1; grep -c 'a change re-renders the form' CODE-PATTERNS.md returns 0; the first '## ' entry of CHANGELOG.md names TASK-079"
depends_on: []
estimated_complexity: medium
epic: null
test_strategy:
  needed: true
  justification: "Adds a UI control, changes focus and re-render behaviour and changes humanizeDraftError's output for the same inputs."
  targets:
    - behavior: "#nlDraftLoad is a type=button BUTTON with tabIndex >= 0 whose click calls the file input's click()"
      test_file: "js/dev/harness.js"
      type: component
    - behavior: "Remove focuses the Remove button of the card now at that index / previous / #nlAddType; Duplicate focuses the new card's first visible field"
      test_file: "js/dev/harness.js"
      type: component
    - behavior: "Article layout select change keeps the same card node and nlEditors entry and hides imageUrl/imageAlt for compact"
      test_file: "js/dev/harness.js"
      type: component
    - behavior: "Parser-produced details humanize to display labels with an action sentence; non-object block entries report block-props-invalid"
      test_file: "js/dev/harness.js"
      type: unit
---

# Newsletter form: keyboard-reachable Load draft, focus after Remove/Duplicate, in-place select changes, plain draft errors

## Objective

There are four defects in the newsletter editor (FIND-SPRINT-016-31, 016-9, 016-32, 016-35, 016-17):
- Load draft is a `<label>` for a hidden file input (`index.html`, grep `class="nl-draft"`), so Tab skips it and screen readers announce a label.
- Remove and Duplicate rebuild the cards and leave focus on BODY.
- Any block `<select>` change calls `renderNewsletterBlockForms()`, which remounts every Quill editor and drops their undo history.
- `humanizeDraftError` prints raw keys (`issueLabel`, `bodyHtml`) or `"undefined"` and ends with "Nothing was loaded." instead of telling the marketer what to do, which breaks the CLAUDE.md humanize rule.

## Implementation Steps

1. **Baseline.** Run `node scripts/golden/golden.mjs harness` (record T0, fail 0, skip 0) and `node scripts/golden/golden.mjs check` (clean). Record the base commit.

2. **Load draft button.**
   - In `index.html`, replace `<label class="btn-secondary nl-draft-load" for="nlDraftFile">Load draft</label>` with `<button type="button" class="btn-secondary" id="nlDraftLoad">Load draft</button>`. Keep the `<input type="file" id="nlDraftFile" … hidden />` unchanged and right after it.
   - In `js/editor.js`, add `nlDraftLoad: document.getElementById('nlDraftLoad'),` to `els` beside `nlDraftSave`. Add `els.nlDraftLoad.addEventListener('click', () => els.nlDraftFile.click());` beside the `nlDraftSave` listener; it must read `els.nlDraftFile.click` at click time.
   - The `.nl-draft .btn-secondary` rule in `css/styles.css` already styles the button, so CSS is unchanged.

3. **Focus after Remove / Duplicate (`js/editor.js`).**
   - Extract `export function nlFocusFirstField(card)` from `addNewsletterBlock`. It focuses `card.querySelector('.field:not([hidden]) > input, .field:not([hidden]) > select, .field:not([hidden]) .ql-editor')` when present. Use it in `addNewsletterBlock`.
   - `removeNewsletterBlock`: after `renderNewsletterBlockForms(); scheduleRender();`, take `const cards = els.nlBlocks.querySelectorAll('.nl-block-card'); const card = cards[Math.min(i, cards.length - 1)];` and focus `card.querySelector('[data-nl-action="remove"]')` when there is a card, else `els.nlAddType`.
   - `duplicateNewsletterBlock`: generate `const newId = nlNextId();`, pass it to `nlDuplicateBlock`, and after re-rendering call `nlFocusFirstField(els.nlBlocks.querySelector(\`[data-block-id="${newId}"]\`))` when the card exists.

4. **Select change without rebuilding (`js/editor.js`, `buildNewsletterBlockCard`).**
   - Render every field, including those whose `showWhen` is false. Set `field.hidden = !!(f.showWhen && !f.showWhen(block.props))` and `field.dataset.nlField = f.key`. `.field` has no `display` rule, so `hidden` works (the CODE-PATTERNS `[hidden]` rule).
   - Replace the select `change` listener body with: `block.props[f.key] = sel.value; def.fields.forEach(g => { if (!g.showWhen) return; const el = card.querySelector(\`[data-nl-field="${g.key}"]\`); if (el) el.hidden = !g.showWhen(block.props); }); scheduleRender();`. No `renderNewsletterBlockForms()` and no refocus (focus never leaves the select).
   - Update the block comment above `nlEditors` ("structural changes rebuild every card") to say that structural changes (add, move, duplicate, remove, draft load) rebuild every card, while a select change only toggles that card's dependent fields.

5. **Draft errors (`js/layouts/newsletter.js`).**
   - In `parseNewsletterDraft`:
     - a non-object block entry (`!nlIsPlainObject(b)`) returns `{ ok: false, code: 'block-props-invalid', detail: { index: i, key: '', label: '' } }` before the type check;
     - a plain object whose `type` is not a string returns `block-type-unknown` with `type: ''`;
     - both `block-props-invalid` returns for a known key add `label: field ? field.label : ''` to `detail`, keeping `key`.
   - Add `const NL_DRAFT_FIELD_LABELS = { preheader: 'Preheader', wrapper: 'Issue label and Ver en Español link', issueLabel: 'Issue label', spanishUrl: 'Ver en Español link' };` above `humanizeDraftError`.
   - Rewrite these returns (keep every other code's sentence as is):
     - `field-invalid`: `Newsletter draft: a setting in this file${label ? ' (' + label + ')' : ''} is damaged, so nothing was loaded. Re-save the draft or pick a different file.`, where `label = NL_DRAFT_FIELD_LABELS[d.field] || ''`.
     - `blocks-invalid`: `Newsletter draft: the section list in this file is damaged, so nothing was loaded. Re-save the draft or pick a different file.`
     - `block-type-unknown`: when `d.type` is non-empty, `Newsletter draft: section ${n} is a "${type}" section, which this version doesn't have, so nothing was loaded. Update this copy of Email Builder or pick a different file.`; otherwise `Newsletter draft: section ${n} has no section type, so nothing was loaded. Re-save the draft or pick a different file.`
     - `block-props-invalid`: when `d.label` is set, `Newsletter draft: the ${label} field in section ${n} is damaged, so nothing was loaded. Re-save the draft or pick a different file.`; otherwise `Newsletter draft: section ${n} is damaged, so nothing was loaded. Re-save the draft or pick a different file.`
   - Keep `.slice(0, 40)` on interpolated values. Never interpolate `d.key` or `d.field` raw.

6. **Harness (`js/dev/harness.js`, Section "Newsletter layout — draft save and load" and the block-engine section).** Import any new or now-needed editor exports (`nlFocusFirstField`, `removeNewsletterBlock`, `duplicateNewsletterBlock`, `addNewsletterBlock`) on the `../editor.js` import line.
   - **Edit the row** "an unknown block type is rejected with its 1-based position": `none` (`blocks: ['x']`) now expects `block-props-invalid` with `detail.index === 0`. Update its description ("a non-object entry is a damaged section").
   - **Extend the row** "humanizeDraftError maps every code…". Also humanize the real `detail` from `nldFail` for:
     - `nldBase({ preheader: 3 })` → contains `Preheader`;
     - `{ wrapper: { issueLabel: 3 } }` → `Issue label`;
     - `{ blocks: ['x'] }`;
     - `{ blocks: [{ props: {} }] }` → `has no section type`;
     - article `{ headline: 5 }` → `Headline`;
     - article `{ layout: 'diagonal' }` → `Layout`.
     
     Assert every message has `!/[a-z][A-Z]/.test(m)` and `!m.includes('undefined')`. Assert that the field-invalid, blocks-invalid and block-props-invalid messages end with `Re-save the draft or pick a different file.`. Keep the existing 12-distinct check.
   - **New row 1:** `Newsletter drafts: Load draft is a focusable button that opens the file picker`. Assert `els.nlDraftLoad.tagName === 'BUTTON' && els.nlDraftLoad.type === 'button' && els.nlDraftLoad.tabIndex >= 0 && !els.nlDraftLoad.hidden`. Then stub `els.nlDraftFile.click = () => { called = true; }`, call `els.nlDraftLoad.click()`, assert `called`, and in `finally` `delete els.nlDraftFile.click`.
   - **New row 2:** `Newsletter blocks: Remove and Duplicate keep keyboard focus in the section list`. Save `state.newsletterBlocks`, `state.nlIdSeq`, `els.newsletterSeg.hidden` and `document.activeElement`. Set `els.newsletterSeg.hidden = false`. Set three `sectionHeader` blocks (ids `f1`, `f2`, `f3`) and `renderNewsletterBlockForms()`. Then:
     - `removeNewsletterBlock('f2')` → `document.activeElement` is the Remove button of the card whose `dataset.blockId === 'f3'`;
     - `removeNewsletterBlock('f3')` → the Remove button of `f1`;
     - `duplicateNewsletterBlock('f1')` → the active element is inside the new second card and is its first visible input;
     - remove both → `document.activeElement === els.nlAddType`.
     
     In `finally`, restore everything, call `renderNewsletterBlockForms()` and `render()`, and refocus the saved element.
   - **New row 3:** `Newsletter blocks: a select change keeps the card and its editors and toggles showWhen fields in place`. Use the same save/restore pattern. Set one `article` block (`imageTop`) and render. Keep `card`, `ed = nlEditors.get(id)[0]` and the `imageUrl` field element. Set the layout select to `compact` and dispatch `change`. Assert the same `card` is still connected, `nlEditors.get(id)[0] === ed`, the imageUrl and imageAlt fields are `hidden`, and `block.props.layout === 'compact'`. Set it back to `imageTop`, dispatch, and assert the fields are visible again.

7. **Golden.** Run `node scripts/golden/golden.mjs check`. It must list only `*--default/form.html` files, and `git diff -- scripts/golden/snapshots` must show only the Load draft markup change. If anything else differs, fix the code. Then run `node scripts/golden/golden.mjs capture` and commit the recaptured `form.html` files with the code. Re-run `check`: it must be clean. Then run `harness`: T0 + 3, fail 0, skip 0.

8. **Docs, same task.**
   - **`ARCHITECTURE.md`, Newsletter layout bullet:** replace "Load draft (`#nlDraftFile`)" with "Load draft (`#nlDraftLoad`, a button that opens the hidden `#nlDraftFile` picker)". In the block-card sentence ("each card has Move up, Move down, Duplicate and Remove buttons…"), add: after Remove, focus moves to the Remove button now at that position (or the Add section picker when empty); after Duplicate, to the copy's first field; a select change shows or hides that card's dependent fields in place without rebuilding the cards.
   - **`CODE-PATTERNS.md`:**
     - `NEWSLETTER_BLOCK_TYPES` "Field kinds" bullet: replace "a change re-renders the form" with "a change toggles the card's `showWhen` fields in place; the cards are not rebuilt".
     - `parseNewsletterDraft` "Gotcha: restored rich HTML" bullet: reword the reason. Every field, including a `showWhen`-hidden one, is now mounted. Keep the rule that a `rich` field never carries `showWhen` (still harness-guarded) so a rich editor is never hidden.
     - Result-shape bullet: add that `detail.label` carries the field's display label and that sentences end with an action.
   - **`CHANGELOG.md`:** new top entry `## <execution date> — Changed: newsletter form keyboard access, focus and draft messages` covering the four changes, the three new rows and new total, and that the golden `form.html` snapshots were recaptured for the Load draft markup only.

## Acceptance Criteria

1. Load draft is a `type="button"` element reachable by Tab, and it opens the file picker.
2. Focus after Remove/Duplicate lands as specified.
3. A select change keeps the card, its editors and their undo history.
4. Draft messages carry display labels and an action, with no camelCase or `undefined`.
5. The golden diff is only the Load draft markup and is recaptured with the code.
6. The harness shows T0 + 3, fail 0, skip 0.
7. ARCHITECTURE, CODE-PATTERNS and CHANGELOG are updated.

## Test Strategy

Three new predicate rows plus two edited rows in the newsletter harness sections, as in Step 6. The focus rows must unhide `#newsletterSeg` for their duration, because `focus()` is ignored on elements inside a hidden ancestor. Restore it and the previous `activeElement` in `finally`. No row writes to the fixed Quill editors, so `snapshotEditorHistory` is not needed. The per-block editors are rebuilt by the restore `renderNewsletterBlockForms()`.

## Hardest Decision

How to stop the select change from remounting editors. The proposal suggested re-rendering only the changed card. That still remounts that card's own `bodyHtml` editor, so changing an article's layout would still lose its undo history. Rendering every field and toggling `hidden` keeps all editors alive and needs no refocus. Its cost is that hidden `showWhen` inputs now sit in the DOM. Nothing reads newsletter inputs from the DOM (props are written on `input`), and the default newsletter `form.html` has no blocks, so no snapshot changes because of it.

## Rejected Alternatives

- **Re-render only the changed card:** it loses that card's undo history (see above).
- **Make the `<label>` focusable with `tabindex="0"` and `role="button"`:** it still needs Enter and Space handlers and still differs from the Save draft button.
- **Drop "Nothing was loaded." entirely:** it is useful reassurance. It is kept inside the sentence ("so nothing was loaded") and the action follows.
- The three minor items in the B5 block are left out: the cramped card header, the `#preheaderDestHint` duplicated text, and `render()` reading the newsletter DOM twice. They are cosmetic, and the user scoped the task to the four named defects.

## Lowest Confidence Area

- **The size of the `form.html` diff.** The `.form-panel` outerHTML may be serialized on one line, so the 32-file diff is one changed line each. Confirm that is the only change before recapturing.
- **Focus assertions under headless Edge.** `document.activeElement` can behave differently when the page itself is not focused. If row 2 is flaky headless but passes in a real browser, compare `card.contains(document.activeElement)` against the intended element instead, and record that in the done report.
