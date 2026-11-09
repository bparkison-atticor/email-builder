---
id: TASK-086
sprint: SPRINT-020
epic: test-data-editor
status: done
summary: "Added js/testdata.js: pure Handlebars AST token scanner (collectTemplateDataPaths/scanTemplateDataPaths) and dotted-key test-data helpers, with 11 captured 4.7.8 AST fixtures, node tests and a harness cross-check section"
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-086 — Test data token scanner and dotted-key helpers (js/testdata.js)

## Outcome

New pure module `js/testdata.js` (no imports, no evaluation-time globals) exporting
`TEST_DATA_HELPER_NAMES`, `TEST_DATA_SEEDED_KEYS`, `collectTemplateDataPaths`,
`scanTemplateDataPaths`, `isValidTestDataKey`, `getTestDataPath`, `setTestDataPath`,
`removeTestDataPath`, `listTestDataLeafKeys` and `otherSavedKeys`. It is the contract
TASK-087 (Fields view) and TASK-088 (Other saved values / Add field) build on. No
production behavior or output change; the module is not yet imported by the app.

## Commits

- 5655a1b feat(TASK-086): add test data token scanner and dotted-key helpers
- 20fa0d7 test(TASK-086): captured AST fixtures, node tests and harness rows
- 428e02f docs(TASK-086): name js/testdata.js in the module docs
- 130ef6b fix(TASK-086): never prune array elements in removeTestDataPath
- 6cfa702 test(TASK-086): extend dotted-key helper edge cases, fix line formatting

## Files changed

- js/testdata.js (new)
- scripts/golden/inputs/testdata-asts.json (new; 11 ASTs captured from Handlebars 4.7.8, loc removed)
- scripts/golden/testdata.test.mjs (new)
- js/dev/harness.js (new section "Test data token scanner (IDEA-016)": 11 fixture rows + 3 predicate rows)
- ARCHITECTURE.md, CODE-PATTERNS.md, CLAUDE.md (prose mentions only, no grep anchors)

## Verification

- `node --test scripts/golden/*.test.mjs`: 50 pass / 0 fail (final)
- `node scripts/golden/golden.mjs check`: Golden check clean (91 cases)
- `node scripts/golden/golden.mjs harness`: 567 pass / 0 fail (14 new rows vs. the pre-task tree)
- Verifier independently re-captured all 11 ASTs from Handlebars 4.7.8 and confirmed byte-for-byte match; differential probes confirmed `#unless` keeps root scope, `@root.X` is recorded, forbidden segments never reach output, and `__proto__` writes leave `Object.prototype` untouched.

## Loop history

- Verifier round 1: NEEDS_CHANGES — `removeTestDataPath` pruned an emptied object out of an array, leaving a `null` hole (contract says array elements are never pruned). Fixed in 130ef6b.
- Verifier round 2: APPROVED.
- Code review: CLEAN.
- Test-writer: 5 cases added, FIND-SPRINT-020-3 formatting fixed.

## Open findings (queued for /sf:compound)

- FIND-SPRINT-020-1: `setTestDataPath` throws on a non-object root; `getTestDataPath('x','a')` returns conflict at `''`.
- FIND-SPRINT-020-2: `{{[a.b].c}}` segment-literal keys do not round-trip through dotted keys; `listTestDataLeafKeys` can list keys that set/remove refuse.
- FIND-SPRINT-020-3: resolved by the test-writer (formatting), left in the findings file for the compounder to close.

## Notes

- CHANGELOG.md was intentionally not edited: no production behavior, UI control or localStorage change.
