---
id: TASK-091
idea: IDEA-017
status: approved
created: 2026-11-09T00:00:00Z
files_owned:
  - index.html
  - js/editor.js
  - css/styles.css
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - scripts/golden/snapshots/
files_readonly:
  - js/templates.js
  - js/template-groups.js
  - js/listbox-picker.js
  - js/helpers.js
  - js/state.js
  - js/dev/harness.js
  - scripts/golden/runner.js
  - scripts/golden/cases.js
  - scripts/golden/golden.mjs
  - CLAUDE.md
acceptance_criteria:
  - criterion: "index.html replaces the visible Template select with a Tenant field (#tenantField, label #tenantLabel) and a Template field (#templateField, label #templateLabel) in the same .seg-meta spot; <select id=\"template\" hidden> stays inside #templateField; label for=\"template\" is gone"
    verification: "grep -n 'id=\"tenantField\"' index.html, grep -n 'id=\"templateField\"' index.html and grep -n '<select id=\"template\" hidden>' index.html each print one line; grep -n 'for=\"template\"' index.html prints nothing"
  - criterion: "The hidden select is still populated with all templates, sorted by name, option text = full name and value = key (golden runner and harness depend on it)"
    verification: "node scripts/golden/golden.mjs harness reports fail 0 (the option-text rows pass); js/editor.js select population block is unchanged apart from its comment"
  - criterion: "First load with no stored tenant, an unknown stored id, or throwing storage opens with no tenant chosen: the tenant trigger reads 'Choose a tenant', the template trigger is disabled and reads 'Choose a tenant first', and #template stays on the first sorted option (kechesLead)"
    verification: "Served app, DevTools: localStorage.removeItem('emailBuilder.lastTenant'); reload; document.getElementById('tenantTrigger').textContent includes 'Choose a tenant'; document.getElementById('templateTrigger').disabled === true; document.getElementById('template').value === 'kechesLead'. Repeat with localStorage.setItem('emailBuilder.lastTenant','XX') and see the same result"
  - criterion: "A stored valid tenant is restored on load and its first template is selected before the first render"
    verification: "DevTools: localStorage.setItem('emailBuilder.lastTenant','LR'); reload; getSelectedTenant (via the tenant trigger text 'Lerner & Rowe') and document.getElementById('template').value === 'lernerRowe'; the preview shows the Lerner & Rowe banner"
  - criterion: "Choosing a tenant in the tenant picker writes emailBuilder.lastTenant (via writeStoredValue only) and, when the tenant changed, selects its first template (ENG Promotional) by setting #template.value and dispatching change"
    verification: "DevTools: open the tenant picker, choose Wettermark Keith; localStorage.getItem('emailBuilder.lastTenant') === 'WK'; #template.value === 'wettermarkKeith'; grep -n 'localStorage' js/editor.js shows no new direct localStorage call (only the existing documented migration shim)"
  - criterion: "Choosing a row in the template picker sets #template.value and dispatches change, so applyTemplateLayout and updateCtaPreview run as before and typed copy is kept"
    verification: "DevTools: with WK chosen, type text in the preheader, pick 'Turn Down' (ESP) in the template picker; #template.value === 'wettermarkKeithTurnDownEs', the turn-down form segments show, the preheader text is unchanged"
  - criterion: "Programmatic #template changes followed by a change event re-sync both triggers without writing storage (newsletter draft import, golden runner, harness)"
    verification: "DevTools: const s=document.getElementById('template'); s.value='ndcWkReferral'; s.dispatchEvent(new Event('change')); tenant trigger text includes 'Wettermark Keith', template trigger text includes 'ND WK - Referral'; localStorage 'emailBuilder.lastTenant' unchanged"
  - criterion: "Template picker lists only the chosen tenant's templates grouped by type, rows show the prefix-stripped label plus an ENG/ESP pill, the selected row is tinted with no checkmark; the tenant list shows monogram, name and count with the current tenant tinted and checked; search and the All/ENG/ESP filter reset on every open; 'No templates match' / 'No tenants match' empty rows"
    verification: "Manual check in the served app against this criterion; automated by TASK-092 harness rows"
  - criterion: "Partner newsletter mode hides both pickers exactly as it hid the select (the existing .seg-meta rule), with no new partner-mode code"
    verification: "DevTools: click Mode > Partner newsletter; getComputedStyle(document.getElementById('tenantField')).display === 'none' (via the hidden .seg-meta ancestor: getComputedStyle(document.querySelector('.seg-meta')).display === 'none'); switching back shows them"
  - criterion: "Golden: only the --default form.html and form-values.json snapshots change; every compiled.html, warn.txt, preview.html and linkreport.html is byte-identical"
    verification: "node scripts/golden/golden.mjs capture, then git status --porcelain scripts/golden/snapshots | grep -v -E -- '--default/(form\\.html|form-values\\.json)$' prints nothing; then node scripts/golden/golden.mjs check is clean after committing the recaptured files"
  - criterion: "Offline tests and harness pass"
    verification: "node --test scripts/golden/*.test.mjs exits 0; node scripts/golden/golden.mjs harness reports fail 0"
  - criterion: "Docs ship in the same task: dated CHANGELOG entry; ARCHITECTURE.md UI controls and Data Model bullets corrected (pickers, hidden #template, new emailBuilder.lastTenant key); README Workflow step 1, the Partner newsletter mode sentence and the Templates intro sentence about name updated; CODE-PATTERNS.md gains a createListboxPicker Shared Utilities entry and module-layering/test-colocation mentions of js/listbox-picker.js"
    verification: "grep -n 'emailBuilder.lastTenant' ARCHITECTURE.md, grep -n 'emailBuilder.lastTenant' CHANGELOG.md, grep -n 'function createListboxPicker' CODE-PATTERNS.md, grep -n 'function selectTenant' ARCHITECTURE.md and grep -n 'Tenant' README.md each print at least one line; the top CHANGELOG entry is dated today"
depends_on: [TASK-089, TASK-090]
estimated_complexity: high
epic: template-pickers
test_strategy:
  needed: true
  justification: "Wiring changes the main form control, adds a localStorage key and an external-sync path. The pure parts are covered by TASK-089/090 node tests; DOM wiring is covered by the golden form snapshots recaptured here and by harness rows in TASK-092. No new offline test file in this task."
  targets:
    - behavior: "Recaptured --default form.html / form-values.json reflect the pickers; compiled/preview snapshots unchanged"
      test_file: "scripts/golden/snapshots/"
      type: integration
---

# Wire the Tenant and Template pickers in place of the Template select

## Objective

Replace the visible 34-item `#template` select with two `createListboxPicker` controls in the same `.seg-meta` spot. A branded Tenant picker (monogram, name, template count, Spanish line) narrows a Template picker that lists only that tenant's templates, grouped by type, with ENG/ESP pills, search and an All/ENG/ESP filter. `#template` stays in the DOM as a hidden select that the pickers drive with `.value` and a `change` event, so `applyTemplateLayout`, `updateCtaPreview`, `render`, the golden runner and the harness keep working unchanged. The last chosen tenant (only the tenant) is remembered under one new key, `emailBuilder.lastTenant`.

## Implementation Steps

1. **`index.html` (current lines 55-59).** Inside `.seg.seg-meta`, replace the Template `.field` with:
   ```html
   <div class="field" id="tenantField">
     <label id="tenantLabel">Tenant</label>
     <!-- tenant picker appended here by JS -->
   </div>
   <div class="field" id="templateField">
     <label id="templateLabel">Template</label>
     <select id="template" hidden></select>
     <!-- template picker appended here by JS -->
   </div>
   ```
   Keep the Preheader field as it is. The labels have no `for`: the picker triggers take their names from `aria-labelledby` (label plus current value).
2. **`js/editor.js` imports.** Change to `import { templates, tenants } from './templates.js';`. Add `import { TENANT_STORAGE_KEY, listTenants, tenantTemplateGroups, firstTemplateKey, filterTemplateGroups, filterTenants, templateLabel, resolveStoredTenant } from './template-groups.js';` and `import { createListboxPicker } from './listbox-picker.js';`.
3. **Leave the `templateSelect` population block (lines 14-27) as it is**, with the same sort, option text and values. Only update its comment: the select is hidden and driven by the Tenant / Template pickers.
4. **Add a "Tenant and Template pickers" block** immediately after `els.template.addEventListener('change', applyTemplateLayout);`. All of the following are top-level exports, so the harness can reach them:
   - `const tenantList = listTenants(templates, tenants);` and a module-private `let selectedTenant = null;`. Export the accessor `getSelectedTenant()`. This follows the CODE-PATTERNS rule: a one-file value stays a module-private `let` with an exported accessor, not a `state` key.
   - **`tenantPicker`** = `createListboxPicker` with:
     - `idPrefix: 'tenant'`, `labelId: 'tenantLabel'`, `listLabel: 'Tenants'`, `searchPlaceholder: 'Search tenants'`, `emptyText: 'No tenants match'`
     - `getSections: (q) => [{ heading: null, options: filterTenants(tenantList, q).map(t => ({ value: t.id, selected: t.id === selectedTenant, data: t })) }]`
     - `renderOption: paintTenantRow`, `renderTrigger: paintTenantTrigger`, `onSelect: id => selectTenant(id)`
   - **`templatePicker`** = `createListboxPicker` with:
     - `idPrefix: 'template'`, `labelId: 'templateLabel'`, `listLabel: 'Templates'`, `searchPlaceholder: 'Search templates'`, `emptyText: 'No templates match'`
     - `filters: [{ value: 'all', label: 'All' }, { value: 'ENG', label: 'ENG' }, { value: 'ESP', label: 'ESP' }]`
     - `getSections: (q, lang) => selectedTenant ? filterTemplateGroups(tenantTemplateGroups(templates, tenants, selectedTenant), q, lang).map(g => ({ heading: g.type, options: g.rows.map(r => ({ value: r.key, selected: r.key === els.template.value, data: r })) })) : []`
     - `renderOption: paintTemplateRow`, `renderTrigger: paintTemplateTrigger`, `onSelect: key => pickTemplate(key)`
   - Insert the pickers: `document.getElementById('tenantField').appendChild(tenantPicker.element)`. For the template picker, call `document.getElementById('templateField').appendChild(templatePicker.element)`, after the hidden select.
   - `export function pickTemplate(key)`: return if `!Object.hasOwn(templates, key)`; otherwise `els.template.value = key; els.template.dispatchEvent(new Event('change'));`. This is the same event shape `applyNewsletterDraft` uses.
   - `export function setSelectedTenant(id)`: set `selectedTenant` to `id` when it is in `tenantList`, else null; then `refreshPickers()`. It never writes storage and never changes the template.
   - `export function selectTenant(id)`: return false if `id` is not in `tenantList`. Set `const changed = id !== selectedTenant;`, then `writeStoredValue(TENANT_STORAGE_KEY, id);` and `setSelectedTenant(id);`. If `changed`, call `pickTemplate(firstTemplateKey(templates, tenants, id))`. Return true.
   - `export function syncPickersFromTemplate()`: `const tpl = templates[els.template.value]; setSelectedTenant(tpl && tpl.tenant ? tpl.tenant : selectedTenant);`. Register it with `els.template.addEventListener('change', syncPickersFromTemplate);`. It does not write storage: harness and golden runs must not overwrite the user's remembered tenant.
   - `export function refreshPickers()`: `tenantPicker.refresh(); templatePicker.setDisabled(!selectedTenant); templatePicker.refresh();`.
   - `export function restoreStoredTenant()`: `const id = resolveStoredTenant(readStoredValue(TENANT_STORAGE_KEY), tenantList);`. If `id`, set `els.template.value = firstTemplateKey(templates, tenants, id)` with no event, because the init sequence that follows runs `updateCtaPreview`, `applyTemplateLayout` and `render` itself. Then `setSelectedTenant(id)` and return `id`.
   - **Painters** (createElement/textContent only; config strings contain `&`):
     - `paintTenantTrigger(btn)`: clear it.
       - No tenant: `span.tenant-mono.is-empty` with text `?`, plus `span.lb-trigger-main` "Choose a tenant".
       - With a tenant `t`: `span.tenant-mono` (text `t.abbr`, `style.backgroundColor = t.color`, `style.color = t.textColor`), then `span.lb-trigger-text` holding `span.lb-trigger-main` (`t.name`) and `span.lb-trigger-sub` (`` `${t.count} template${t.count === 1 ? '' : 's'}` ``, plus `` ` · Spanish line ${t.spanishLine}` `` when set).
     - `paintTenantRow(opt, row)`: mono, `span.lb-option-main` (name), `span.lb-meta` (count), and `span.lb-check[aria-hidden=true]` with text '✓' only when `opt.selected`.
     - `paintTemplateTrigger(btn)`:
       - No tenant: `span.lb-trigger-main` "Choose a tenant first".
       - Otherwise, for the current template `tpl`: if `tpl.tenant === selectedTenant`, show `templateLabel(tpl, tenants[tpl.tenant])` plus `span.tpl-pill.tpl-pill-<eng|esp>` (`tpl.lang`); otherwise show `tpl.name`.
     - `paintTemplateRow(opt, row)`: `span.lb-option-main` (`opt.data.label`) plus the pill. No checkmark; the tint comes from `aria-selected`.
5. **Init sequence (current lines 2034-2041).** Insert `restoreStoredTenant();` as the first line, before `loadTestData();`. Leave the rest of the sequence unchanged.
6. **Partner mode.** Make no code change. `.form-panel.partner-mode > .seg:not(.seg-mode):not(.seg-partner):not(.seg-test)` already hides `.seg-meta`, and both pickers live inside it. Clicking the Mode button is an outside click, so any open popover closes.
7. **`css/styles.css`: add tenant/template content rules** next to TASK-090's `.lb-*` block:
   - `.tenant-mono`: 24px square, 4px radius, 11px bold, centred, no shrink; `.tenant-mono.is-empty` uses `background: var(--border); color: var(--muted)`.
   - `.lb-trigger-text`: flex column. `.lb-trigger-main`: 13px, weight 500. `.lb-trigger-sub` and `.lb-meta`: 12px, muted. `.lb-meta`: `margin-left: auto`.
   - `.lb-check`: `color: var(--accent)`, weight 600.
   - `.tpl-pill`: 10px bold, uppercase, `padding: 1px 6px`, `border-radius: 999px`, `border: 1px solid var(--border)`, `margin-left: auto`.
   - `.tpl-pill-esp`: an accent-tinted border and text.
8. **Docs, in this same task (CLAUDE.md rule):**
   - **CHANGELOG.md.** New top entry `## <today> — Changed: Tenant and Template pickers replace the Template dropdown`. Bullets:
     - The two pickers.
     - Search, the filter and the empty rows; filter and search reset on every open.
     - Keyboard: Up/Down, Enter, Esc returns focus.
     - Switching tenant selects its first template (ENG Promotional).
     - The new key `emailBuilder.lastTenant` (tenant only). No key, an unknown key or blocked storage means no tenant is chosen and a prompt shows, with the template underneath unchanged.
     - Partner mode hides the pickers as before.
     - `#template` is a hidden select.
     - Copied HTML and preview unchanged; golden `form.html` and `form-values.json` recaptured, no compiled or preview snapshot moved.
   - **ARCHITECTURE.md.**
     - UI controls bullet: describe the pickers with anchors (grep `function createListboxPicker`, grep `function selectTenant`, grep `function syncPickersFromTemplate`, grep `id="tenantField"`). Cover the hidden `#template` contract (pickers set `.value` and dispatch `change`; a `change` listener re-syncs the triggers for programmatic changes; setting `.value` without `change` does not re-sync) and the grouping in `js/template-groups.js` (grep `function tenantTemplateGroups`).
     - Data Model first bullet: "template select" becomes "the hidden `#template` select (driven by the pickers; the template itself is not persisted)".
     - `localStorage` bullet: add `emailBuilder.lastTenant` (tenant id only, written by `selectTenant()` through `writeStoredValue`, read once at load by `restoreStoredTenant()` via `resolveStoredTenant`; absent, unknown or unreadable means no tenant).
     - Top-Level Layout `js/` list and the Major Components pure-code list: add `js/listbox-picker.js`, and replace TASK-089's prose mention of `template-groups.js` with anchored text now that it is statically imported.
   - **README.md.**
     - Workflow step 1: "Pick the tenant, then the template". Describe search, the All/ENG/ESP filter, the remembered tenant, and that the first visit opens with no tenant chosen.
     - Partner newsletter mode sentence: "above the Template picker" becomes "above the Tenant and Template pickers".
     - Templates intro: `name` is the full label kept as the hidden select's option text; the Template picker shows it without the tenant prefix and language, grouped by `type`.
   - **CODE-PATTERNS.md.**
     - New Shared Utilities entry `createListboxPicker`:
       - Location: `js/listbox-picker.js`, grep `function createListboxPicker`.
       - Use it for any searchable popover list; the caller inserts `element`.
       - Canonical example: the tenant and template pickers in js/editor.js.
       - Gotchas: rows exist only while open (keeps form snapshots small); Esc stops propagation; ids are `${idPrefix}Trigger` / `Search` / `Listbox` / `Option-<value>`; never put caller strings in `innerHTML`.
     - Add `js/listbox-picker.js` to Module layering (imports nothing local) and Test colocation.
   - Do not write any doc needle into production comments.
9. **Golden.** Run `node scripts/golden/golden.mjs capture` (needs Edge and internet). Then `git status --porcelain scripts/golden/snapshots | grep -v -E -- '--default/(form\.html|form-values\.json)$'` must print nothing; if it prints anything, fix the code, not the snapshot. Commit the recaptured form files with the change. Then `node scripts/golden/golden.mjs check` must be clean. If a diff also shows up when capturing the base commit in a worktree, it is CDN drift: follow the CODE-PATTERNS re-baseline rule.
10. Run `node --test scripts/golden/*.test.mjs` and `node scripts/golden/golden.mjs harness` (fail 0). Atomic commits: feat (index.html, editor.js, styles.css), test (snapshots), docs.

## Acceptance Criteria

1. The markup swap is done; the hidden select keeps its id, sits inside `#templateField`, and no `label for="template"` remains.
2. The hidden select keeps its full, sorted option list (harness option-text rows still pass).
3. A missing, unknown or unreadable stored tenant opens with no tenant chosen, the prompts showing, and `#template` = kechesLead.
4. A valid stored tenant is restored with its first template before the first render.
5. A tenant pick writes `emailBuilder.lastTenant` through `writeStoredValue` and auto-selects the first template when the tenant changed.
6. A template pick sets the value and dispatches `change`; typed copy is kept.
7. Programmatic `change` re-syncs both triggers without writing storage.
8. Lists, grouping, pills, tint and check, reset-on-open and empty rows behave as described.
9. Partner mode hides the pickers through the existing rule.
10. Only `--default` form snapshots change.
11. Offline tests and harness are green.
12. All four docs are updated with today's date.

## Test Strategy

This task recaptures the golden `--default` `form.html` / `form-values.json` for all 34 templates and proves every compiled, warn, preview and link-report snapshot is byte-identical (step 9). Pure logic is already covered by `template-groups.test.mjs` and `listbox-picker.test.mjs`. The live DOM behaviour (boot fallback, tenant switch, external sync, keyboard, ARIA, reset-on-open, empty rows, partner mode) is the scope of TASK-092's harness section. No new offline test file here.

## Hardest Decision

What counts as "choosing" a tenant. Storage is written only from an explicit tenant-picker choice (`selectTenant`). Every `change` on `#template`, whether from the pickers, a draft import, the golden runner or the harness, updates the displayed tenant through `syncPickersFromTemplate` without writing storage. This keeps the triggers from ever disagreeing with the real template, and stops harness runs from overwriting the user's remembered tenant. The cost: after loading a newsletter draft for another tenant, the next reload reopens on the remembered tenant, not the draft's.

## Rejected Alternatives

- **Writing storage on every sync.** Rejected for the harness/golden side effects above. I would switch if you want a draft import to change the remembered tenant.
- **Rendering all 34 rows into the DOM permanently.** That inflates every `form.html` snapshot and duplicates hidden content. Rows are built on open instead.
- **Restoring the tenant by dispatching `change` at boot.** The init sequence already runs `updateCtaPreview` / `applyTemplateLayout` / `render`, so setting `.value` before it avoids a double apply.
- **Hiding the pickers in partner mode with new code.** Unneeded, because the existing `.seg-meta` rule covers it, as your answer intends.

## Lowest Confidence Area

The visual details (monogram size, trigger two-line layout, pill styling, tint strength) are built from the brief text because the mocks are not in the repo, so expect a design pass. Also check that `form-values.json` gains the two `tenantSearch` / `templateSearch` entries (empty, `inHidden: true`) and that the `template` entry flips to `inHidden: true`. Both are expected and deterministic.
