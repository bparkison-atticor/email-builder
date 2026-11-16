---
id: TASK-101
idea: IDEA-020
status: approved
created: 2026-11-13T00:00:00Z
files_owned:
  - index.html
  - js/editor.js
  - js/dev/harness.js
  - README.md
  - ARCHITECTURE.md
  - CHANGELOG.md
files_readonly:
  - js/url-variables.js
  - js/helpers.js                   # normalizeLinkTarget / buildLinkHref (TASK-096)
  - js/template-groups.js
  - .soloflow/active/plans/safe-template-output/TASK-096-plan.md
acceptance_criteria:
  - criterion: "The link dialog has a datalist #linkVariableOptions attached to #linkDestination only in URL / variable mode"
    verification: "`grep -n 'id=\"linkVariableOptions\"' index.html` prints 1 line inside the #linkModal block; harness row 'Link dialog: suggestions only in URL / variable mode' PASSES (url mode: linkDestination.getAttribute('list') === 'linkVariableOptions'; phone mode: null)"
  - criterion: "Suggestions are the brand-filtered library, refreshed each time the dialog opens"
    verification: "Harness row 'Link dialog: suggestions follow the brand filter' PASSES: on kellerPostman, after openLinkModal(bodyAboveQuill) the datalist option values include 'eligibilityLink'; a custom entry tagged ['LR'] is absent on kellerPostman and present after switching to lernerRowe and reopening; storage and template restored in finally"
  - criterion: "Pick-or-type: literal addresses still apply, and a picked library name applies as {{name}} through TASK-096 normalization"
    verification: "Harness rows PASS: url mode value 'https://example.com/x' + applyLink() -> bodyAboveQuill.root contains href=\"https://example.com/x\"; a custom library entry 'customLink' picked (value set to 'customLink') + applyLink() -> href=\"{{customLink}}\"; editor content and history restored in finally"
  - criterion: "URL hint mentions the suggestions and keeps TASK-096's wording"
    verification: "`grep -n \"Saved variables appear as you type.\" js/editor.js` prints 1 line inside updateLinkFields and that hint still contains 'or a variable name'"
  - criterion: "Human check: the suggestion list appears in Edge"
    verification: "Manual (route to human testing): serve the app, open the link dialog in Edge, choose URL / variable, press ArrowDown in the empty field; the list shows 'eligibilityLink' with its label; typing 'https://' still allows free text"
  - criterion: "Docs ship with the change"
    verification: "README.md 'Body copy editor notes' link bullet mentions the saved-variable suggestions (`grep -n \"suggest\" README.md` matches in that bullet); `grep -n \"linkVariableOptions\" ARCHITECTURE.md` matches in the Quill editors bullet; top CHANGELOG.md heading is dated and names the link dialog suggestions"
  - criterion: "All suites green; no golden snapshot changes"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` exits 0 with no snapshot change (the link modal is outside .form-panel); `node scripts/golden/golden.mjs harness` fail 0 (if Edge cannot start, record the error and route to human testing)"
depends_on: [TASK-096, TASK-100]
estimated_complexity: low
epic: url-variable-library
test_strategy:
  needed: true
  justification: "New suggestion source attached conditionally to an existing input; brand filtering and pick-or-type apply paths must be pinned."
  targets:
    - behavior: "list attribute per link type; brand-filtered options refreshed on open; literal URL and picked library name apply correctly"
      test_file: "js/dev/harness.js"
      type: integration
---

# Link dialog: suggest library variables in URL / variable mode (pick-or-type)

## Objective

Offer the URL variable library in the link dialog's "URL / variable" mode as suggestions on the existing `#linkDestination` input, using a native `<datalist>`. Typed literal addresses stay allowed, as decided.
- Suggestions are filtered to the active template's tenant, the same way as the CTA dropdown.
- Picking one fills the bare name, which TASK-096's `normalizeLinkTarget` turns into `{{name}}` on Apply.
- Phone mode gets no suggestions.

The Web address CTA decision does not change this task. The link dialog keeps one combined pick-or-type field, while the CTA separates the two types.

**Preconditions:** TASK-096 has landed (`grep -n "normalizeLinkTarget" js/editor.js` matches inside `applyLink`), and TASK-097 has landed (`grep -n "export const urlVariableStore" js/editor.js` prints 1 line). If either is missing, stop and report BLOCKED.

**Working tree:** never touch or stage `EmailBuilder-Mac/`.

## Implementation Steps

1. **`index.html`.** Inside `#linkModal`, directly after `<input type="text" id="linkDestination" … />`, add `<datalist id="linkVariableOptions"></datalist>`. Leave the rest of the modal unchanged.
2. **`js/editor.js`.**
   - Add `export const linkVariableOptions = document.getElementById('linkVariableOptions');` next to the other link-modal constants.
   - Add `export function renderLinkVariableOptions()`. It clears the datalist, then for each entry of `filterLibraryForBrand(urlVariableStore.entries(), tenantOfTemplate(templates, els.template.value))` appends an `option` with `value = name` and, when `label !== name`, `label = label`. Use `createElement` only. Import `filterLibraryForBrand` and `tenantOfTemplate` if TASK-100 did not.
   - In `updateLinkFields()`:
     - url branch: `linkDestination.setAttribute('list', 'linkVariableOptions')`, and set the hint to TASK-096's hint followed by `' Saved variables appear as you type.'`;
     - phone branch: `linkDestination.removeAttribute('list')`.
     - Keep TASK-096's label, placeholder and error-reset logic.
   - In `openLinkModal(quill)`, call `renderLinkVariableOptions()` before `updateLinkFields()`.
   - Do not subscribe to the store. The dialog and the settings drawer never stack, and options are rebuilt on every open.
3. **Harness (`js/dev/harness.js`).**
   - Add `harnessSection(body, 'Link dialog — URL variable suggestions (IDEA-020)')` directly after the TASK-100 CTA section, with `renderPredicateFixtures` rows for the harness ACs.
   - Follow the save and restore discipline of TASK-096's link-dialog rows: `linkDestination.value`, the active link-type button, `closeLinkModal()`, `updateLinkFields()`, editor HTML plus `snapshotEditorHistory`, the template value (dispatch `change`), and the storage key (raw `localStorage`, then `urlVariableStore.reload()`).
4. **Docs.**
   - **README.md**, "Body copy editor notes" link bullet: the URL segment suggests the brand's saved URL variables as you type, from Settings → URL variables. Picking one inserts `{{name}}`, and full addresses can still be typed.
   - **ARCHITECTURE.md**, Quill editors bullet: the link dialog's URL / variable mode attaches the `#linkVariableOptions` datalist (grep `id="linkVariableOptions"`), rebuilt on open by `renderLinkVariableOptions()` from the brand-filtered library. Normalization is unchanged.
   - **CHANGELOG.md:** dated `Added: URL variable suggestions in the link dialog` entry.
5. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`. Then do the manual Edge check, or route it to human testing.

## Acceptance Criteria

- The datalist is attached only in URL / variable mode.
- Options follow the brand filter and are rebuilt on every open.
- Literal addresses still apply, and a picked library name applies as `{{name}}`.
- The hint mentions the suggestions.
- A human confirms the list appears in Edge.
- Docs are updated, suites are green, and no snapshot changes.

## Test Strategy

- Integration: harness rows check the `list` attribute per type, the brand-filtered options and the two apply paths.
- Manual: the native datalist popup cannot be observed headlessly. A human checks it in Edge.
- Regression: golden `check` shows no change.

## Hardest Decision

Native `<datalist>` versus a custom suggestion list. The datalist is the HTML combobox: it is keyboard-accessible and screen-reader-labelled, needs no CSS, and leaves free typing untouched, which is exactly pick-or-type. A custom list would need its own focus, keyboard and Escape handling inside a modal that already shares the document Escape chain.

## Rejected Alternatives

- **Custom chip or listbox suggestion row** (or `createListboxPicker`). Revisit if the datalist popup is unreliable in Edge or Safari (Mac bundle), or once libraries grow past roughly 30 entries.
- **Splitting the dialog into URL and Variable types like the CTA.** Rejected by your pick-or-type decision.
- **A "Manage URL variables" link in the dialog.** It would stack the settings drawer over the link modal. The CTA link and the footer already provide the route.

## Lowest Confidence Area

- Chromium and `autocomplete="off"`: datalist suggestions should still show, but if the manual check finds none, remove `autocomplete` in URL mode and restore it in Phone mode.
- Escape while the datalist popup is open may also reach the document listener and close the link dialog. Check this during the manual test. If it does, accept it or add a guard on `e.target === linkDestination`.
