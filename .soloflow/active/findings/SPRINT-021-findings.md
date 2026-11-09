---
sprint: SPRINT-021
pending_count: 3
last_updated: 2026-11-09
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
