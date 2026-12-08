---
id: TASK-100
sprint: SPRINT-023
epic: url-variable-library
status: done
summary: "CTA destination types Phone / URL variable (brand-filtered library select with orphan handling and Manage link) / Web address, with per-type Copy gates; store subscriber isolation and malformed set() rejection (FIND-18/25)"
executor_loops: 0
code_review_rounds: 1
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-100: Done

## Commits
- 5181e04: store fix
- 39374dc: feature
- 3db4083: harness rows
- 6d281dc: docs
- 159e195: review fix

## Changes
- **Store fix** (`js/url-variables.js`). The orchestrator added this file to the plan.
  - Each subscriber now runs inside its own try/catch and logs failures with `console.warn`.
  - `set()` returns false without writing or notifying when sanitising returns null.
  - Two new node tests cover this.
  - Resolves FIND-SPRINT-023-18 and FIND-SPRINT-023-25.
- **CTA types** (`index.html`, `css`, `js/editor.js`). The CTA destination is now Phone, URL variable or Web address.
  - URL variable is a select of library entries filtered by brand.
  - A chosen entry that has since been removed stays selected and is flagged. It is still output as `{{name}}`.
  - A Manage link opens the Settings drawer at the URL variables section.
  - Each type has its own Copy gates.
  - The options re-render when the template or the store changes.
- **Golden snapshots.**
  - The full recipe now uses Web address.
  - 98 files changed: `*--default/form.html` and `form-values.json` only.
  - `compiled.html`, preview and warn output are byte-identical in all 121 cases.
- **Harness.** The CTA destination section has 18 rows.
- **Docs.** README, ARCHITECTURE and CHANGELOG.

## Verification
- **Verifier: APPROVED_WITH_DEFERRED.** The seg-control fit and the `select.invalid` styling are queued for a visual check.
- **Code review: IMPROVEMENTS_NEEDED.** The TASK-096 review had required a `{{www.example.com}}` regression guard row, and the harness rework dropped it.
  - 159e195 restored it as a Web address row and added braced-variable and real-`change` orphan rows.
  - FIND-SPRINT-023-29 is resolved.
  - **Mutation check:** run by the orchestrator. With the braced-branch refusal disabled, exactly 2 rows fail: the dialog row and the CTA guard row.
- **Test-writer: NO_TESTS_NEEDED.**
- **Final results:** `node --test` 169/169, golden check clean, harness 705/705.

## Open findings (queued)
- FIND-SPRINT-023-28 (remaining part): `withCtaFixture` leaks the copyBtn `.error` class.
- FIND-SPRINT-023-30: Web address accepts `tel:`, and the link renders with `target="_blank"`.
