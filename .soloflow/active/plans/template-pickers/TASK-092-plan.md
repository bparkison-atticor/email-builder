---
id: TASK-092
idea: IDEA-017
status: approved
created: 2026-11-09T00:00:00Z
files_owned:
  - js/dev/harness.js
files_readonly:
  - js/editor.js
  - js/templates.js
  - js/template-groups.js
  - js/listbox-picker.js
  - js/helpers.js
  - index.html
  - css/styles.css
  - CODE-PATTERNS.md
  - scripts/golden/runner.js
acceptance_criteria:
  - criterion: "A new harness section 'Tenant and Template pickers (IDEA-017)' is placed after the 'Test data fields (IDEA-016)' section and before the first 'Partner newsletter' section, built only with harnessSection / renderPredicateFixtures / renderHarnessRows"
    verification: "grep -n \"harnessSection(body, 'Tenant and Template pickers\" js/dev/harness.js prints one line whose line number is greater than the 'Test data fields (IDEA-016)' line and less than the 'Partner newsletter — ingest and unwrap' line"
  - criterion: "Rows cover: grouping over live templates (10 tenants, every key once, ndcWkReferral under WK); hidden select contract (computed display none, option count = Object.keys(templates).length, text = name); template pick sets value + change; tenant switch auto-selects the first template and writes emailBuilder.lastTenant; external sync via change; stored-tenant fallback for unknown id and for throwing storage; no-tenant prompt with disabled template trigger; keyboard (ArrowDown moves aria-activedescendant, Enter selects, Escape closes with focus on the trigger and aria-expanded false); search and filter reset on reopen; 'No templates match' empty row with no role=option rows; outside pointerdown closes; partner mode hides #tenantField"
    verification: "Read the new section; node scripts/golden/golden.mjs harness reports fail 0 and the new rows appear in the pass count"
  - criterion: "Every row restores what it touched in finally: #template value (re-synced), selected tenant via setSelectedTenant, the emailBuilder.lastTenant value (removed if it was absent, written directly with localStorage per the harness convention), partner mode, open popovers, any Storage.prototype stub, and Quill undo history via snapshotEditorHistory around any change dispatch"
    verification: "Read the section: each row that mutates state has a try/finally that restores it; grep -n 'snapshotEditorHistory' js/dev/harness.js shows a call inside the new section"
  - criterion: "PRODUCTION_SOURCE_FLOOR raised from 14 to 16 for js/template-groups.js and js/listbox-picker.js"
    verification: "grep -n 'const PRODUCTION_SOURCE_FLOOR = 16' js/dev/harness.js prints one line; the 'Production sources discovered' row lists both files and passes"
  - criterion: "Full suites green"
    verification: "node scripts/golden/golden.mjs harness reports fail 0 and harnessPreloaded false; node --test scripts/golden/*.test.mjs exits 0; node scripts/golden/golden.mjs check is clean"
depends_on: [TASK-091]
estimated_complexity: medium
epic: template-pickers
test_strategy:
  needed: true
  justification: "This task is the browser-level test coverage for the pickers' DOM wiring, which node tests cannot reach."
  targets:
    - behavior: "All rows listed in acceptance criterion 2"
      test_file: "js/dev/harness.js"
      type: integration
---

# Harness rows for the Tenant and Template pickers

## Objective

Add Ctrl+Shift+T harness coverage for the picker wiring from TASK-091: grouping over the live templates, the hidden-select contract, tenant switching and the remembered key, external sync, the stored-tenant fallback, keyboard and ARIA, reset-on-open, empty rows, outside-click close and partner-mode hiding. Also raise the anchor guard's production-file floor for the two new statically imported modules.

## Implementation Steps

1. **Imports at the top of `js/dev/harness.js`.**
   - From `../editor.js`, add `tenantPicker`, `templatePicker`, `getSelectedTenant`, `setSelectedTenant`, `selectTenant`, `pickTemplate`, `syncPickersFromTemplate`, `restoreStoredTenant` and `setPartnerMode` (if not already imported).
   - From `../templates.js`, add `tenants`.
   - Add `listTenants, tenantTemplateGroups, resolveStoredTenant, TENANT_STORAGE_KEY` from `../template-groups.js`.
2. **Raise the floor.** In Section 16, change `const PRODUCTION_SOURCE_FLOOR = 14;` to `16`.
3. **Add the section.** Directly before `harnessSection(body, 'Partner newsletter — ingest and unwrap');` (the Partner newsletter sections must stay last), add `harnessSection(body, 'Tenant and Template pickers (IDEA-017)');` and route the no-arg checks through `renderPredicateFixtures`. Shared helpers inside the section:
   - `const savedTenantKey = () => localStorage.getItem(TENANT_STORAGE_KEY)`, plus a restore helper that calls `removeItem` when the saved value was null, else `setItem`. Use direct `localStorage`; the harness convention bypasses readStoredValue/writeStoredValue on purpose.
   - `withPickerRestore(fn)`. Save `els.template.value`, `getSelectedTenant()`, the stored key and `state.partnerMode`, and take `const restoreHistory = snapshotEditorHistory([bodyAboveQuill, bodyBelowQuill, turndownScopeQuill])` (the editors' existing harness import names). Run `fn` in try. In finally:
     - close both pickers (`tenantPicker.close({ returnFocus: false })`, same for `templatePicker`);
     - if partner mode changed, call `setPartnerMode(saved)`;
     - if the template changed, restore `els.template.value` and dispatch `change`;
     - call `setSelectedTenant(savedTenant)`;
     - restore the stored key;
     - call `restoreHistory()`.
4. **Rows (labels in plain English; each has a description saying what a FAIL means):**
   1. **Grouping.** `listTenants(templates, tenants).length === 10`. The keys across `tenantTemplateGroups` for every tenant equal `Object.keys(templates)`, each once. `templates.ndcWkReferral.tenant === 'WK'`.
   2. **Hidden select.** `getComputedStyle(templateSelect).display === 'none'`. `templateSelect.options.length === Object.keys(templates).length`. Every option's `textContent === templates[o.value].name`. `templateSelect.closest('#templateField')` is not null.
   3. **Template pick.** With `selectTenant`-free setup (`setSelectedTenant('LR')`), call `pickTemplate('lernerRoweV2')`; `els.template.value === 'lernerRoweV2'`, `#ctaPreviewBtn` background matches `templates.lernerRoweV2.ctaBackgroundColor` (proves the `change` listeners ran), and the template trigger text includes 'Promotional v2' and 'ENG'.
   4. **Tenant switch.** `selectTenant('WK')`: `els.template.value === 'wettermarkKeith'`, `localStorage.getItem(TENANT_STORAGE_KEY) === 'WK'`, and the tenant trigger text includes 'Wettermark Keith' and '4 templates'. Then `selectTenant('LR')`: the trigger includes 'Spanish line (520) 357-9776'.
   5. **External sync.** Set `els.template.value = 'ndcWkReferral'` and call `syncPickersFromTemplate()` directly. Use no `change` event, so referral defaults are not seeded into the user's inputs. Check `getSelectedTenant() === 'WK'`, that the template trigger text includes 'ND WK - Referral', and that the stored key is unchanged.
   6. **Fallback, unknown id.** `localStorage.setItem(TENANT_STORAGE_KEY, 'XX')`; `restoreStoredTenant()` returns null, `getSelectedTenant() === null`, the template value is unchanged, the tenant trigger text includes 'Choose a tenant', `templatePicker.trigger.disabled === true`, and the template trigger text includes 'Choose a tenant first'. Also assert `resolveStoredTenant('__proto__', listTenants(templates, tenants)) === null`.
   7. **Fallback, blocked storage.** Temporarily replace `Storage.prototype.getItem` with a throwing function. `restoreStoredTenant()` returns null without throwing. Restore the original in finally.
   8. **Keyboard.** `setSelectedTenant('LR')`; `tenantPicker.trigger.click()`. Then:
      - `document.activeElement.id === 'tenantSearch'` and `aria-expanded === 'true'`;
      - after dispatching `keydown` ArrowDown on the input, `aria-activedescendant` names an element with `role="option"` and class `is-active`;
      - Enter on an option for a different tenant makes `getSelectedTenant()` that tenant;
      - reopen, then Escape: `aria-expanded === 'false'`, `document.activeElement === tenantPicker.trigger`, and the popover is hidden (computed display none).
   9. **Reset on reopen.** Open the template picker, type 'turn' into `#templateSearch` (`input` event), click the ESP filter button, close, reopen: the search value is `''`, the All button has `aria-pressed="true"`, and the option count equals the tenant's template count.
   10. **Empty row.** Open the template picker and type 'zzzz': `#templateListbox` has zero `[role=option]` children, and `.lb-empty` is visible with text 'No templates match'.
   11. **Outside click.** Open the tenant picker, then dispatch a `pointerdown` (bubbling) on `document.body`: `tenantPicker.isOpen() === false`.
   12. **Partner mode.** `setPartnerMode(true)`; `getComputedStyle(document.getElementById('tenantField')).display === 'none'` checked through its `.seg-meta` ancestor (`getComputedStyle(document.querySelector('.seg-meta')).display === 'none'`); restore with `setPartnerMode(false)` in finally.
5. Do not write any doc anchor needle as a literal intended to satisfy Section 16; harness literals are inert by design. Do not use `innerHTML` writes into live editors.
6. Run `node scripts/golden/golden.mjs harness` (fail 0, harnessPreloaded false), `node --test scripts/golden/*.test.mjs` and `node scripts/golden/golden.mjs check` (clean). Commit as `test:`.

## Acceptance Criteria

1. The section exists in the required position and uses only the shared renderers.
2. All 12 rows exist and pass.
3. Every mutating row restores its state in finally, including storage, partner mode, Quill history and the Storage stub.
4. `PRODUCTION_SOURCE_FLOOR` is 16 and its row passes.
5. Harness, node tests and golden check are green.

## Test Strategy

This task is test-only: the new rows in `js/dev/harness.js` listed above. No mocking beyond the temporary `Storage.prototype.getItem` stub in row 7, restored in finally.

## Hardest Decision

Making rows safe to run in the user's real browser session. Template changes fire `applyTemplateLayout`, which can seed turn-down Quill editors and referral inputs, and tenant picks write the real remembered key. The rows therefore prefer standard-layout targets (lernerRoweV2, wettermarkKeith), call `syncPickersFromTemplate()` directly for the referral sync check instead of firing `change`, wrap everything in a restore helper that resets the template, tenant, stored key and partner mode, and snapshot Quill history per CODE-PATTERNS.

## Rejected Alternatives

- **Covering the pickers only through golden snapshots.** Snapshots capture closed-state DOM only; keyboard, reset and storage behaviour need live rows.
- **Asserting exact per-tenant counts for every tenant.** Too brittle when templates are added. Only the WK count (the binding ndcWkReferral decision) and the 10-tenant total are asserted.

## Lowest Confidence Area

Row 8's keyboard simulation relies on synthetic `KeyboardEvent`s reaching the input's `keydown` handler. Focus assertions can be flaky in headless Edge if the harness overlay holds focus. If they flake, assert `aria-expanded` and popover visibility, and check focus return through `tenantPicker.trigger === document.activeElement` only after an explicit `trigger.focus()` baseline.
