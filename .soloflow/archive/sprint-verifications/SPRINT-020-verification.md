---
sprint: SPRINT-020
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Sprint Verification Report
- **Sprint:** SPRINT-020 (HEAD 2636791, base cb2d7dc)
- **Verdict:** PASS. No cross-task integration regressions found.

### Integration Tests
Source: integration-tester (sf:integration-tester) report.

**Status: ALL_PASS.**

#### Commands (run sequentially, unscoped)
1. `node --test scripts/golden/*.test.mjs`: tests 50, pass 50, fail 0, skipped 0.
2. `node scripts/golden/golden.mjs check`: "Captured 91/91", then "Golden check clean." Exit 0. No snapshot drift.
3. `node scripts/golden/golden.mjs harness`: `total 595  pass 595  fail 0  skip 0`. Exit 0.

After all runs, `git status --porcelain` showed only ` M .soloflow/checkpoint.md`. No snapshots were rewritten.

#### Cross-task checks
- **a. Snapshot integrity: PASS.** `git diff --name-only cb2d7dc HEAD -- scripts/golden/snapshots | grep -v -E '/(form\.html|form-values\.json)$'` printed nothing.
- **b. Harness lazy load: PASS.**
  - The only reference to `harness.js` outside the harness is the dynamic `import('./dev/harness.js')` at js/editor.js:1983. index.html has only `<script type="module" src="js/editor.js">` (line 462).
  - Static closure from index.html is 14 files: index.html, css/styles.css, js/editor.js, js/state.js, js/templates.js, js/helpers.js, js/compile.js, js/preview.js, js/partner.js, js/testdata.js, js/layouts/letterhead.js, js/layouts/newsletter.js, js/layouts/referral.js, js/layouts/turndown.js.
  - `PRODUCTION_SOURCE_FLOOR = 14` (js/dev/harness.js:1710). The row checks `productionPaths.length >= PRODUCTION_SOURCE_FLOOR` and that index.html is included. The floor equals the actual count, so it is tight. The row checking that the harness is reachable only by `import()` passed.
- **c. js/testdata.js purity: PASS.** The file has no import statements. A Node `import()` succeeded and listed 10 exports: TEST_DATA_HELPER_NAMES, TEST_DATA_SEEDED_KEYS, collectTemplateDataPaths, getTestDataPath, isValidTestDataKey, listTestDataLeafKeys, otherSavedKeys, removeTestDataPath, scanTemplateDataPaths, setTestDataPath.
- **d. render() ordering: PASS.**
  - js/editor.js:947 runs `if (!moosend) refreshTestDataFields(result.html);`. Line 948 then calls `applyTestData(result.html)`, which calls `safeAttrHtml` at line 616.
  - For Moosend, the refresh is skipped and `syncDestinationUi()` sets `els.testDataSeg.hidden = hideTest` (line 1297), where `hideTest = !state.partnerMode && dest === 'moosend'`.
  - The partner branch `renderPartnerNewsletter()` calls `refreshTestDataFields(result.html)` at line 1010, before `applyTestData`.
- **e. Pre-existing features: PASS.**
  - The runner prints only totals and failing rows. All 595 rows passed with 0 skips.
  - The rows for these features are present in js/dev/harness.js: "Newsletter: DOM ... #testDataSeg visibility" (3318), the Section 16 doc-anchor drift guard (1571, 1592), the readStoredValue storage-hardening rows (1080, 1134), the CTA module rows (for example 1880, 2254), the template-switch and partner-ingest rows, and the new TASK-088 template-switch Fields/Other row (4520).
- **f. Docs consistency: PASS, with a minor note.**
  - No TASK-087 statement is contradicted by TASK-088. The ARCHITECTURE bullet already reflects TASK-088: the Other group, `otherSavedKeys()`, `addTestDataField()`, `#testDataAddHint`, `renderTestDataRows()`, and "invalid JSON disables every row".
  - The code matches the docs. `buildTestDataRow` (js/editor.js:689) disables the input and the Remove button when `!state.testDataValid` (lines 729, 736). `renderTestDataRows` disables the Add controls (759-762). `addTestDataField` refuses with "Fix the JSON in Raw JSON to add fields." (843).
  - Non-blocking wording gap: the README and the TASK-087 CHANGELOG entry say invalid JSON "greys out the fields". They do not say that Add field and the Remove buttons are also disabled. This is incomplete, not wrong.

### Regressions requiring attention
None. The 12 known findings in .soloflow/active/findings/SPRINT-020-findings.md (FIND-SPRINT-020-1..12) were not re-reported. Nothing observed makes any of them worse.

Optional, non-regression: the README / TASK-087 CHANGELOG wording on the invalid-JSON state could also say that the Add field control and the Remove buttons are disabled.
