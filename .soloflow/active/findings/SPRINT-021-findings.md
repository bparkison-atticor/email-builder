---
sprint: SPRINT-021
pending_count: 11
last_updated: "2026-11-09T23:55:00.000Z"
---
# Findings Queue

SPRINT-021 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-021-1
- **source:** TASK-089 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:9
- **description:** The Test colocation bullet lists the modules a node test may import ("`js/helpers.js`, `js/template-groups.js` and `js/testdata.js` qualify"), but `scripts/golden/template-groups.test.mjs` (TASK-089) also imports `js/templates.js`, which has no imports and touches no browser global on evaluation. The list now understates what node tests may import, so a future executor reading it could wrongly avoid importing the templates map in a test. The plan's step 7 only asked for `js/template-groups.js` to be added, so this is a plan gap, not an executor deviation.
- **suggested_action:** Add `js/templates.js` to the qualifying list in the Test colocation bullet of CODE-PATTERNS.md (and keep the Module layering sentence's "imports nothing local" list in sync, since templates.js also imports nothing).
- **resolved_by:** 

## FIND-SPRINT-021-2
- **source:** TASK-089 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/templates.js:86-95 (tenants.*.spanishLine); scripts/golden/template-groups.test.mjs (tenants table test)
- **description:** Each Spanish line now exists in three places that nothing ties together: `tenants.<ID>.spanishLine`, the README "Spanish phone lines" table, and the phone literals in the ESP entries (`parrishDevaughnTurnDownEs`/`kechesLeadEsV2`/`kechesTurnDownEs`/`lernerRoweTurnDownEs` phone + turndownConfigEs phone; LR also uses the `520-357-9776` format there). The test pins `spanishLine` to hard-coded expected strings, which is a fourth copy, so it does not detect drift between the tenant table and the numbers the templates actually send. TASK-091 shows `spanishLine` to marketers in the Tenant trigger ("Spanish line ..."), so a future phone change made only in the template entries would show a stale number in the picker.
- **suggested_action:** Add a test in template-groups.test.mjs: for each ESP entry whose tenant has a non-null `spanishLine`, assert that its `turndown.phone` (and any top-level phone field) has the same digits as `spanishLine` (digits-only compare). Optionally parse the README "Spanish phone lines" table and assert it equals the non-null `spanishLine` set.
- **resolved_by:** 

## FIND-SPRINT-021-3
- **source:** TASK-089 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/template-groups.js:102
- **description:** `filterTemplateGroups` hard-codes `lang === 'ENG' || lang === 'ESP'` even though the module exports `TEMPLATE_LANGS` for exactly this set. If a language were added to TEMPLATE_LANGS, the filter would silently treat it as 'all'.
- **suggested_action:** Replace the literal check with `TEMPLATE_LANGS.includes(lang) ? row.lang === lang : true`.
- **resolved_by:** 

## FIND-SPRINT-021-4
- **source:** TASK-090 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** css/styles.css:488-490
- **description:** The comment above `.lb-popover[hidden]` says the author rules on `.lb-popover` and `.lb-empty` "set display or positioning and would otherwise override the UA [hidden] style". Neither rule sets `display`, and `position: absolute` does not override `[hidden] { display: none }`, so the two `[hidden]` rules are defensive, not required. The comment misstates the CODE-PATTERNS `[hidden]` rule, which is about author `display` values only. The opposite case also exists: `.lb-trigger` and `.lb-option` do set `display: flex` and have no `[hidden]` pair. That is harmless today because the factory never hides them, but it contradicts the literal wording of TASK-090 AC4 ("[hidden] rules for every .lb-* class that sets display"). The plan's step 9 named only popover/empty, so the executor followed the plan.
- **suggested_action:** Reword the comment to "defensive: keeps `hidden` working if a display value is added to these rules later". If TASK-091/092 ever hides a trigger or option row directly, add `.lb-trigger[hidden]` / `.lb-option[hidden]`.
- **resolved_by:** 2670d75

## FIND-SPRINT-021-5
- **source:** TASK-090 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/active/plans/template-pickers/TASK-090-plan.md:27 (AC5 verification)
- **description:** The plan says `node scripts/golden/golden.mjs check` "prints nothing" on a clean run. The script always prints `Listed N cases.`, `Captured k/N` progress lines and then `Golden check clean.` (scripts/golden/golden.mjs:137,154,166), and exits 0. Plans that copy this wording ask for an outcome that can never happen, which leaves executors and verifiers to guess what counts as a pass.
- **suggested_action:** In CLAUDE.md Stack & Tooling (or the planner template), state the pass signal for the golden check as "exit 0 and last line `Golden check clean.`", and for the harness as "`fail 0` in the totals line".
- **resolved_by:** 

## FIND-SPRINT-021-6
- **source:** TASK-090 (code-reviewer)
- **type:** bug
- **severity:** medium
- **status:** resolved
- **location:** js/listbox-picker.js:161-163,176,186 (onDocPointerDown registration)
- **description:** Outside dismissal relies only on a capture-phase `pointerdown` on the parent `document`. Pointer events inside an iframe do not reach the parent document, and index.html:373 has the `#preview` iframe beside the form panel. Once TASK-091 wires the pickers, clicking into the email preview while a picker is open leaves the popover open over the form, and focus moves into the iframe, so the search input's Escape/Tab handling no longer applies. The same happens when the window loses focus (alt-tab). A `focusout` handler on root is not a safe substitute, because clicking non-focusable popover chrome (padding, group label) blurs the search input with `relatedTarget === null`.
- **suggested_action:** In `open()`, also add `window.addEventListener('blur', onWindowBlur)` with `onWindowBlur = () => close({ returnFocus: false })`, and remove it in `close()`. Add a TASK-092 harness row: open the template picker, dispatch `blur` on `window`, assert `aria-expanded="false"` and the popover is computed `display: none`.
- **resolved_by:** verifier — b56091c: window blur listener added in open(), removed in close(); lifecycle verified with fake DOM (70/70 add/remove balanced)

## FIND-SPRINT-021-7
- **source:** TASK-090 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/listbox-picker.js:224-226 (Tab branch of the search keydown handler)
- **description:** Tab from the search input closes the popover synchronously, before the browser moves focus. Focus then skips past the hidden popover, so the All/ENG/ESP filter buttons can never be reached with the keyboard. Keyboard users have a workaround, because `filterTemplateGroups` (js/template-groups.js:101) matches the typed query against `row.lang`, so typing "esp" narrows the list. Even so, the role=group "Language" control is mouse-only and the workaround is undiscoverable. This follows plan step 7 exactly, so it is a design gap, not an executor deviation.
- **suggested_action:** Decide in TASK-091/092 whether the filter row should take part in the Tab order. One option: on Tab without Shift, when `filterRow` exists, do not close (let focus move to the filter buttons), and add a `keydown` Tab/Escape handler on `filterRow` that closes on Tab out of the last button and closes with focus returned to the trigger on Escape. Alternatively, document the "type the language" path in the empty-state or placeholder text ("Search templates or ENG/ESP").
- **resolved_by:** 

## FIND-SPRINT-021-8
- **source:** TASK-090 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/listbox-picker.js:63 (filter row aria-label); js/listbox-picker.js:157-158,172-177,208-210,235-237 (applyActive call sequence)
- **description:** Two small issues in the reusable factory. (1) The filter group's accessible name is hard-coded to `'Language'`, which ties a generic factory to its one current consumer. Any second picker with filters would announce the wrong group name. (2) `renderList()` ends with `applyActive()` using the stale or clamped previous index, and each caller (`open`, the `input` handler, the filter click handler) then sets `active` and calls `applyActive()` again. So every re-render toggles classes and calls `scrollIntoView` twice, the first time on a row that is about to lose the active state.
- **suggested_action:** (1) Add an optional `filtersLabel` option (default `'Filter'`), and pass `'Language'` from the TASK-091 template picker. (2) Give `renderList(nextActive)` a parameter: it sets `active = nextActive` (clamped) before its single `applyActive()`, and the callers pass `initialActiveIndex(options)`-style or `0`/`-1` values instead of reassigning afterwards. For `open()`, compute the initial index inside `renderList` via a flag, or keep the second call only there.
- **resolved_by:** 

## FIND-SPRINT-021-9
- **source:** TASK-091 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md:55-57,63 (Data Model)
- **description:** Plan step 8 asked for the Data Model first bullet's "template select" to become "the hidden `#template` select (driven by the pickers; the template itself is not persisted)". The executor added a new first bullet with that content instead, so the old "DOM form values" bullet (line 57) still lists "template select" as a not-persisted DOM value, and the template is now described twice. Separately, the `localStorage` bullet (line 63) now opens with the new `emailBuilder.lastTenant` key but still contains the older test-data clause "...are not persisted, and no key was added", which reads as if it contradicts the key just listed. Neither is wrong, but both make the prose harder to follow.
- **suggested_action:** Drop "template select," from the DOM form values bullet (the new first bullet covers it), and reword the test-data clause in the `localStorage` bullet to "the Fields / Raw JSON view ... are not persisted (that feature added no key)", or split `emailBuilder.lastTenant` into its own sub-sentence.
- **resolved_by:** 952295e

## FIND-SPRINT-021-10
- **source:** TASK-091 (verifier)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** js/dev/harness.js:1710 (PRODUCTION_SOURCE_FLOOR = 14)
- **description:** TASK-091 makes `js/template-groups.js` and `js/listbox-picker.js` statically imported from `js/editor.js`, so the anchor-drift guard's static-import crawl finds two more production files. The harness says to "Raise PRODUCTION_SOURCE_FLOOR when a task adds a statically imported file", but harness.js was read-only for TASK-091, so the floor stays at 14 and will not catch a crawl regression that drops these two files. The harness grew from 601 to 607 rows only because of the six new unique doc grep needles (`function createListboxPicker`, `createListboxPicker(`, `function tenantTemplateGroups`, `id="tenantField"`, `function syncPickersFromTemplate`, `function selectTenant`). There is no new behaviour row yet.
- **suggested_action:** In TASK-092 (which owns harness rows for the pickers), raise PRODUCTION_SOURCE_FLOOR by 2, and consider raising the ANCHOR_FLOORS for ARCHITECTURE.md and CODE-PATTERNS.md to their new counts.
- **resolved_by:** TASK-092

## FIND-SPRINT-021-11
- **source:** TASK-091 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/editor.js:1480-1505 (setSelectedTenant, selectTenant, syncPickersFromTemplate, restoreStoredTenant)
- **description:** The picker wiring re-implements two helpers that js/template-groups.js already exports and tests. `syncPickersFromTemplate()` reads `templates[els.template.value]` and then `tpl && tpl.tenant`, which is exactly `tenantOfTemplate(templates, key)`. That export (prototype-key safe, covered in template-groups.test.mjs) now has no production caller. `setSelectedTenant()` and `selectTenant()` each repeat the membership test `tenantList.some(t => t.id === id)`, which is the body of `resolveStoredTenant(id, tenantList)`. Separately, `restoreStoredTenant()` has an if/else whose `else refreshPickers()` branch is what `setSelectedTenant(null)` already does.
- **suggested_action:** Import `tenantOfTemplate` and write `setSelectedTenant(tenantOfTemplate(templates, els.template.value) ?? selectedTenant)` in syncPickersFromTemplate. Replace both `tenantList.some(...)` checks with `resolveStoredTenant(id, tenantList)` (or a local `isKnownTenant` built on it). In restoreStoredTenant, use `if (id) els.template.value = firstTemplateKey(...); setSelectedTenant(id); return id;`. TASK-092 harness rows cover any behavior change.
- **resolved_by:** 

## FIND-SPRINT-021-12
- **source:** TASK-092 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js (sections before line 4615 that restore #template by dispatching `change`); js/editor.js:1492-1496 (syncPickersFromTemplate listener)
- **description:** A full Ctrl+Shift+T run leaves the picker state different from the pre-run state when the page started with no tenant chosen. Measured in headless Edge from a fresh load (no emailBuilder.lastTenant): before the run the tenant trigger reads "Choose a tenant" and the template trigger is disabled; after it, Keches Law Group is selected and the template trigger is enabled. The drift happens before the new IDEA-017 section, which saw `KLG|kechesLead|null` on entry and restored the same values on exit. The older rows restore `#template` by dispatching `change`, and the `syncPickersFromTemplate` listener added in TASK-091 now also selects that template's tenant. No older row snapshots or restores the selected tenant.
- **suggested_action:** Save `getSelectedTenant()` once when renderTestHarness() starts and call `setSelectedTenant(saved)` after the last section. Another option is to have the shared restore helpers (withTestDataRestore etc.) restore the tenant as well.
- **resolved_by:** 

## FIND-SPRINT-021-13
- **source:** TASK-092 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:4521 ('A template switch moves a saved key between the Fields list and the Other group without changing the data')
- **description:** This older IDEA-016 row fails when the harness is opened with ndcWkReferral selected. Measured by presetting `#template = ndcWkReferral` (plus `change`) before Ctrl+Shift+T: 617/619, and this row is one of the two FAILs. From the golden runner's fresh state it passes, so CI never sees the problem. golden.mjs harness always starts from `localStorage.clear()` and the default template, so no harness row is exercised from a user-like starting state.
- **suggested_action:** Make the row pick a fixed standard-layout template before it reads `getTestDataFieldPaths()[0]`. Separately, consider an optional `--preset-template <key>` flag for `golden.mjs harness` so verifiers can check that rows do not depend on the starting state.
- **resolved_by:** 

## FIND-SPRINT-021-14
- **source:** TASK-092 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs:170-179 (harness()); scripts/golden/runner.js:154
- **description:** Plans keep using "harnessPreloaded false" as an acceptance criterion (TASK-092 AC5). runner.js computes it, but `golden.mjs harness` never prints it. The executor could not confirm it, and the verifier needed a patched scratch copy of golden.mjs to read the value.
- **suggested_action:** Print `harnessPreloaded <bool>` on the summary line in golden.mjs harness() and exit non-zero when it is true. Alternatively, have CLAUDE.md's Test line say how to read the value.
- **resolved_by:** 

## FIND-SPRINT-021-15
- **source:** TASK-092 (code-reviewer)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:4630-4633 (withPickerRestore) and js/dev/harness.js:4148-4149 (newsletter draft row)
- **description:** Harness rows that restore the template by setting `#template` and dispatching `change` re-run `applyTemplateLayout` for the marketer's own template. The seeders fill any empty field: `seedReferralDefaults` (callout headline/body/note, steps), `seedTurndownDefaults` (the three Quill editors, sign-off, preheader) and `seedLetterheadDefaults` (sign-off). So if the marketer is on a referral, turn-down or letterhead template and has deliberately emptied one of those fields, running Ctrl+Shift+T writes the default copy back into it, and nothing reverts it. Quill history is restored, but the editor content is not. Starting from the golden runner's fresh state, those fields are already seeded, so CI never sees this.
- **suggested_action:** Add one shared harness helper (e.g. `snapshotSeedableFields()`) that captures signoff, preheader, the callout and step inputs, and the bodyAbove/bodyBelow/turndownScope HTML, and returns a restore function. Call it after the restoring `change` dispatch in withPickerRestore and in the row at ~4148, in the same way as snapshotEditorHistory.
- **resolved_by:**
