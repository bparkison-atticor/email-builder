---
id: TASK-089
idea: IDEA-017
status: approved
created: 2026-11-09T00:00:00Z
files_owned:
  - js/templates.js
  - js/template-groups.js
  - scripts/golden/template-groups.test.mjs
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
files_readonly:
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/testdata.test.mjs
  - scripts/golden/golden.mjs
  - scripts/golden/cases.js
  - CLAUDE.md
acceptance_criteria:
  - criterion: "Every one of the 34 entries in the templates map carries tenant, lang and type keys with the exact values in the plan's mapping table, and no entry's name string changed"
    verification: "node --test scripts/golden/template-groups.test.mjs passes (validateTemplateMeta(templates, tenants) returns [] and the mapping-table assertions pass); git diff -U0 js/templates.js | grep -E '^-\\s+name:' prints nothing"
  - criterion: "ndcWkReferral belongs to the WK tenant and is absent from ND's groups"
    verification: "template-groups.test.mjs asserts templates.ndcWkReferral.tenant === 'WK', the WK groups contain ndcWkReferral, and no ND group contains it"
  - criterion: "templates.js exports a tenants table with exactly the 10 tenants KLG, KP, LR, ND, NJC, PDV, PL, SJ, SM, WK, each with name, abbr, color, textColor (optional) and spanishLine; spanishLine is '(520) 357-9776' for LR, '(508) 715-8819' for KLG, '(405) 877-5533' for PDV and null for every other tenant"
    verification: "template-groups.test.mjs asserts the key set, the three spanishLine strings and null for the other seven; grep -n 'export const tenants' js/templates.js prints one line"
  - criterion: "js/template-groups.js is a pure module with no imports that exports TEMPLATE_TYPES, TEMPLATE_LANGS, TENANT_STORAGE_KEY ('emailBuilder.lastTenant'), validateTemplateMeta, templateLabel, listTenants, tenantTemplateGroups, firstTemplateKey, filterTemplateGroups, filterTenants, resolveStoredTenant and tenantOfTemplate, with the behaviour in the plan"
    verification: "grep -n '^import' js/template-groups.js prints nothing; node --test scripts/golden/template-groups.test.mjs passes"
  - criterion: "The union of every tenant's groups covers each templates key exactly once"
    verification: "template-groups.test.mjs asserts the flattened keys from tenantTemplateGroups over listTenants equal Object.keys(templates) as a set, with no duplicates"
  - criterion: "All offline tests pass"
    verification: "node --test scripts/golden/*.test.mjs exits 0"
  - criterion: "Compiled output and form snapshots are unchanged (this task changes no DOM and no builder input that builders read)"
    verification: "node scripts/golden/golden.mjs check prints nothing and exits 0"
  - criterion: "Harness is green, including the README 'documents every key used by the templates map' row"
    verification: "node scripts/golden/golden.mjs harness reports fail 0"
  - criterion: "Docs updated in the same task"
    verification: "grep -n '`tenant`' README.md, grep -n '`lang`' README.md, grep -n '`type`' README.md and grep -n 'export const tenants' README.md each print at least one line inside the ## Templates section; grep -n 'tenants' ARCHITECTURE.md shows the Template configs bullet and the js/templates.js entry-point bullet mention the tenants table; grep -n 'template-groups.js' ARCHITECTURE.md and grep -n 'template-groups.js' CODE-PATTERNS.md each print at least one line; the top entry of CHANGELOG.md is dated today and mentions tenant, lang and type"
depends_on: []
estimated_complexity: medium
epic: template-pickers
test_strategy:
  needed: true
  justification: "New pure classification and filtering logic that both pickers and the stored-tenant fallback depend on; the 34-key coverage and the WK/ND decision must be enforced by a test so a mis-keyed or newly added template fails loudly instead of silently dropping out of a list."
  targets:
    - behavior: "validateTemplateMeta returns [] for the live templates/tenants; each entry's name contains ' - <lang> - <type>'; each name starts with '<tenant.name> (<tenant.abbr>) - ' except the exemption list ['ndcWkReferral']; the per-key mapping table matches"
      test_file: "scripts/golden/template-groups.test.mjs"
      type: unit
    - behavior: "listTenants: 10 tenants sorted by name, counts sum to Object.keys(templates).length, WK count 4 and ND count 3; every key appears exactly once across tenantTemplateGroups"
      test_file: "scripts/golden/template-groups.test.mjs"
      type: unit
    - behavior: "firstTemplateKey returns the ENG Promotional entry for every tenant (expected table in the plan); tenantTemplateGroups orders groups by TEMPLATE_TYPES and rows ENG before ESP then by label"
      test_file: "scripts/golden/template-groups.test.mjs"
      type: unit
    - behavior: "templateLabel, filterTemplateGroups (query + lang, empty result), filterTenants (name and abbr, case-insensitive), resolveStoredTenant (valid id, null, '', unknown id, '__proto__')"
      test_file: "scripts/golden/template-groups.test.mjs"
      type: unit
    - behavior: "tenants table: color and textColor are #RRGGBB, and the WCAG contrast between color and (textColor || '#ffffff') is at least 3:1; spanishLine values as specified"
      test_file: "scripts/golden/template-groups.test.mjs"
      type: unit
---

# Tenant metadata on every template, and a pure grouping module

## Objective

Give every brand entry explicit `tenant`, `lang` and `type` keys, add a small `tenants` table next to the `templates` map (colour, optional monogram text colour and optional Spanish line per tenant), and add a pure module, `js/template-groups.js`, that turns those into the tenant list and per-tenant type groups the Tenant and Template pickers (TASK-091) render. Nothing in the UI or the compiled output changes in this task. The `name` strings stay exactly as they are, because the hidden `#template` select's option text and many harness rows assert them.

## Implementation Steps

1. **`js/templates.js`: add the `tenants` table** directly above `export const templates = {` (below `turndownConfigEs`). Write a short comment above it: one entry per tenant (firm); keys are the ids used by each entry's `tenant` key; `color` is the monogram background, `textColor` the monogram letter colour (defaults to white when omitted), `spanishLine` the tenant's Spanish phone line or null when Spanish templates use the main line (see README "Spanish phone lines"); ND is a WK subsidiary, so the ND WK referral is filed under WK. Do not write any grep needle such as a `function <name>` phrase in the comment. Values, exactly:
   ```
   export const tenants = {
     KLG: { name: "Keches Law Group",        abbr: "KLG", color: "#245280", spanishLine: "(508) 715-8819" },
     KP:  { name: "Keller Postman",          abbr: "KP",  color: "#0A1D40", spanishLine: null },
     LR:  { name: "Lerner & Rowe",           abbr: "LR",  color: "#FFF200", textColor: "#000000", spanishLine: "(520) 357-9776" },
     ND:  { name: "National Disability",     abbr: "ND",  color: "#1B2A47", spanishLine: null },
     NJC: { name: "National Justice Center", abbr: "NJC", color: "#61203e", spanishLine: null },
     PDV: { name: "Parrish DeVaughn",        abbr: "PDV", color: "#ED1C24", spanishLine: "(405) 877-5533" },
     PL:  { name: "Postman Law",             abbr: "PL",  color: "#000000", spanishLine: null },
     SJ:  { name: "Sweet James",             abbr: "SJ",  color: "#0A1254", textColor: "#F9E800", spanishLine: null },
     SM:  { name: "Sweeney Merrigan",        abbr: "SM",  color: "#1A1818", spanishLine: null },
     WK:  { name: "Wettermark Keith",        abbr: "WK",  color: "#040707", textColor: "#DDC35E", spanishLine: null }
   };
   ```
2. **`js/templates.js`: add one line directly under each entry's `name:` line**, in the file's double-quote style: `tenant: "<ID>", lang: "<ENG|ESP>", type: "<Type>",`. Mapping (key → tenant, lang, type):
   - postmanLaw → PL, ENG, Promotional
   - nationalDisabilityCenter → ND, ENG, Promotional
   - ndcWkReferral → WK, ENG, Referral
   - nationalDisabilityCenterTurnDown → ND, ENG, Turn Down
   - nationalDisabilityCenterTurnDownEs → ND, ESP, Turn Down
   - kellerPostman → KP, ENG, Transactional
   - kellerPostmanLead → KP, ENG, Promotional
   - kpSweetJamesReferral → KP, ENG, Referral
   - kellerPostmanTurnDown → KP, ENG, Turn Down
   - wettermarkKeith → WK, ENG, Promotional
   - wettermarkKeithTurnDown → WK, ENG, Turn Down
   - wettermarkKeithTurnDownEs → WK, ESP, Turn Down
   - nationalJusticeCenter → NJC, ENG, Promotional
   - parrishDevaughn → PDV, ENG, Promotional
   - parrishDevaughnEs → PDV, ESP, Promotional
   - parrishDevaughnTurnDown → PDV, ENG, Turn Down
   - parrishDevaughnTurnDownEs → PDV, ESP, Turn Down
   - kechesLead → KLG, ENG, Promotional
   - kechesLeadEs → KLG, ESP, Promotional
   - kechesLeadEsV2 → KLG, ESP, Promotional
   - kechesTurnDown → KLG, ENG, Turn Down
   - kechesTurnDownEs → KLG, ESP, Turn Down
   - lernerRowe → LR, ENG, Promotional
   - lernerRoweEs → LR, ESP, Promotional
   - lernerRoweV2 → LR, ENG, Promotional
   - lernerRoweTurnDown → LR, ENG, Turn Down
   - lernerRoweTurnDownEs → LR, ESP, Turn Down
   - lernerRoweNewsletter → LR, ENG, Newsletter
   - sweeneyMerrigan → SM, ENG, Promotional
   - sweeneyMerriganEs → SM, ESP, Promotional
   - sweeneyMerriganTurnDown → SM, ENG, Turn Down
   - sweeneyMerriganTurnDownEs → SM, ESP, Turn Down
   - sweetJames → SJ, ENG, Promotional
   - sweetJamesEs → SJ, ESP, Promotional
   Add a one-line comment on `ndcWkReferral`'s new line: filed under WK because ND is a WK subsidiary. Do not touch any `name` value or any other key.
3. **Create this file: `js/template-groups.js`.** It is a pure module with **no imports**: the templates map and the tenants table are passed in as arguments, so node tests can import it and it sits at the bottom of the module layering. Header comment: what the module does and that the Tenant / Template pickers in js/editor.js are its only production caller (no grep needles in comments). Exports:
   - `TEMPLATE_TYPES = ['Promotional', 'Turn Down', 'Referral', 'Newsletter', 'Transactional']` (this order is the group order).
   - `TEMPLATE_LANGS = ['ENG', 'ESP']`.
   - `TENANT_STORAGE_KEY = 'emailBuilder.lastTenant'`.
   - `validateTemplateMeta(templates, tenants)` → an array of `{ key, problem }` (empty when valid). Problems: missing or unknown `tenant` (use `Object.hasOwn(tenants, id)`), `lang` not in TEMPLATE_LANGS, `type` not in TEMPLATE_TYPES, and one `{ key: <tenantId>, problem: 'tenant has no templates' }` for any tenant with zero entries.
   - `templateLabel(tpl, tenant)` → split `tpl.name` on `' - '`, drop the segment equal to `` `${tenant.name} (${tenant.abbr})` `` and the segment equal to `tpl.lang`, then join the rest with `' - '`. Expected: lernerRoweV2 → `Promotional v2`, wettermarkKeithTurnDownEs → `Turn Down`, ndcWkReferral → `ND WK - Referral`. If the result is empty, return `tpl.name`.
   - `listTenants(templates, tenants)` → `[{ id, name, abbr, color, textColor, spanishLine, count }]` for tenants with at least one valid entry, sorted by `name.localeCompare`. `textColor` defaults to `'#ffffff'`.
   - `tenantTemplateGroups(templates, tenants, tenantId)` → `[{ type, rows: [{ key, name, label, lang }] }]`. One group per TEMPLATE_TYPES value that has rows, in TEMPLATE_TYPES order. Rows are sorted ENG before ESP, then by `label.localeCompare`. Entries that fail validation are skipped; the test catches them.
   - `firstTemplateKey(templates, tenants, tenantId)` → the first row of the first group, or null.
   - `filterTemplateGroups(groups, query, lang)` → `lang` is `'all'`, `'ENG'` or `'ESP'`; `query` is trimmed and lower-cased; a row matches when its lang passes and `` `${row.label} ${row.lang}`.toLowerCase() `` includes the query (an empty query matches all). Groups left with no rows are dropped. Never mutate the input.
   - `filterTenants(list, query)` → case-insensitive substring match on `name` or `abbr`; an empty or whitespace query returns the whole list.
   - `resolveStoredTenant(stored, list)` → `stored` if it is a non-empty string equal to some `list[i].id`, else null. Note that readStoredValue returns null on failure, which lands in the null path.
   - `tenantOfTemplate(templates, key)` → `templates[key]?.tenant ?? null`, guarded with `Object.hasOwn`.
4. **Create this file: `scripts/golden/template-groups.test.mjs`**, following the `node:test` + `node:assert/strict` style of `scripts/golden/testdata.test.mjs`. Import `{ templates, tenants }` from `../../js/templates.js` (it has no imports and touches no browser global) and the module from `../../js/template-groups.js`. Write the tests listed under Test Strategy. Expected `firstTemplateKey` table: KLG kechesLead, KP kellerPostmanLead, LR lernerRowe, ND nationalDisabilityCenter, NJC nationalJusticeCenter, PDV parrishDevaughn, PL postmanLaw, SJ sweetJames, SM sweeneyMerrigan, WK wettermarkKeith. Expected KP group order: `['Promotional', 'Turn Down', 'Referral', 'Transactional']`. Expected LR Promotional rows: `['lernerRowe', 'lernerRoweV2', 'lernerRoweEs']`. Expected KLG Promotional rows: `['kechesLead', 'kechesLeadEs', 'kechesLeadEsV2']`. For the contrast check, write a small WCAG relative-luminance helper inside the test file; do not import js/preview.js, which registers Handlebars helpers when it is evaluated.
5. **README.md, `## Templates` section.** Directly after the `name` bullet, add bullets for `` `tenant` `` (a key of the `tenants` map, grep `export const tenants`; ndcWkReferral is WK because ND is a WK subsidiary), `` `lang` `` (`"ENG"` or `"ESP"`) and `` `type` `` (one of Promotional, Turn Down, Referral, Newsletter, Transactional; the Template picker groups by it). After the schema list, add a short paragraph on the `tenants` table: `name`, `abbr`, `color`, optional `textColor` and `spanishLine`, which must agree with the Spanish phone lines table. A new brand needs all three keys and, for a new firm, a `tenants` row. Do NOT add grep anchors that point into `js/template-groups.js`. Nothing imports it until TASK-091, so the Section 16 guard would fail such an anchor.
6. **ARCHITECTURE.md.** In the `js/templates.js` Entry Points bullet, add `tenants` to the list of exports. In the Template configs bullet, add one sentence: every entry carries `tenant` / `lang` / `type`, and the `tenants` table (grep `export const tenants`) holds each tenant's display name, monogram colours and optional Spanish line. Name `js/template-groups.js` in prose in the Top-Level Layout `js/` list and in the pure-code list at the top of Major Components ("pure tenant / type grouping, no imports; used by the pickers from TASK-091 on"). No grep anchors into that file yet.
7. **CODE-PATTERNS.md.** Add `js/template-groups.js` to the Test colocation list of node-importable modules, and to the Module layering sentence as importing nothing local.
8. **CHANGELOG.md.** Add a new top entry `## <today, YYYY-MM-DD> — Added: tenant, language and type on every template`. Bullets: the three keys, the `tenants` table (with the three Spanish lines), the new pure `js/template-groups.js` and its node tests, ndcWkReferral filed under WK, and that copied HTML, the preview and the form are unchanged.
9. Run `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` (expect no output) and `node scripts/golden/golden.mjs harness` (expect fail 0). Make atomic commits: feat (templates.js + template-groups.js), test (test file), docs.

## Acceptance Criteria

1. All 34 entries carry the mapped tenant / lang / type values, and no `name` changed (pass: test green and the diff shows no removed `name:` lines).
2. ndcWkReferral is WK and appears in no ND group.
3. The `tenants` table has the 10 ids with the specified Spanish lines (three set, seven null).
4. `js/template-groups.js` has no imports and its functions behave as specified (pass: unit tests green).
5. Every key is classified exactly once.
6. `node --test scripts/golden/*.test.mjs` exits 0.
7. `golden.mjs check` is clean (no snapshot moves).
8. Harness fail 0, including the README key-documentation row.
9. README, ARCHITECTURE, CODE-PATTERNS and CHANGELOG updated as listed.

## Test Strategy

Create `scripts/golden/template-groups.test.mjs` (offline, no Edge). Tests:
- **Metadata:** `validateTemplateMeta` returns `[]`. A per-key table assertion covers all 34 mapping rows. Every `name` includes `` ` - ${lang} - ${type}` ``. Every `name` starts with the tenant's canonical prefix, with `['ndcWkReferral']` exempt.
- **Coverage:** keys across all tenants' groups equal `Object.keys(templates)` as a set, with no duplicates. `listTenants` has 10 entries sorted by name, counts sum to the key count, WK has 4 and ND has 3.
- **Ordering:** the `firstTemplateKey` table, the KP group order, and the LR and KLG Promotional row orders.
- **Labels and filters:** the three `templateLabel` cases. `filterTemplateGroups(ndGroups, '', 'ESP')` returns only the Turn Down group holding nationalDisabilityCenterTurnDownEs. A query of `'zzz'` returns `[]`. `'TURN'` matches case-insensitively. `filterTenants(list, 'lerner')` gives LR, `'klg'` gives KLG, `''` gives all 10.
- **Stored tenant:** `resolveStoredTenant` with 'LR' → 'LR'; null, '', 'XX' and '__proto__' → null.
- **Tenant table:** the hex format, the 3:1 contrast floor, and the spanishLine values.

No mocking is needed.

## Hardest Decision

Where classification lives. You chose explicit keys over parsing `name`. The remaining choice was whether derived data (counts, groups, labels) should also be written into `templates.js` or computed. I compute it in a pure, import-free module so the data has one source and the 34-key coverage is enforced by a test, not by hand-maintained lists. The label rule (drop the canonical tenant segment and the lang segment) keeps the irregular "ND WK" prefix visible inside WK's Referral group instead of reducing it to a bare "Referral".

## Rejected Alternatives

- **Hand-written `label` / `order` keys on each entry.** More schema to keep in sync, and the README key guard would demand docs for each. I would switch if marketers want labels that differ from the name text.
- **Putting the grouping functions in `js/helpers.js`.** That file is already broad, and a dedicated module keeps the picker data logic testable on its own.
- **Deriving tenant colour from `ctaBackgroundColor`.** Rejected by your answer (tenant table). Colours vary within KP and ND.

## Lowest Confidence Area

The tenant colours and monogram text colours (LR black-on-yellow, SJ yellow-on-navy, WK gold-on-black) are my picks from each tenant's existing palette in templates.js, not from the missing mocks. The contrast floor is 3:1, not 4.5:1, so PDV red with white letters (about 4.38:1) passes. The monogram is supplementary because the tenant name is always shown beside it. If you want different colours, only the table values change.
