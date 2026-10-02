---
sprint: SPRINT-011
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Integration Tests

Source: sf:integration-tester report (verbatim summary below).

- **Status:** ALL_PASS
- **Total tests:** 211 (root index.html, HEAD 264cbcf)
- **Passed:** 211
- **Failed:** 0

Harness: in-app Ctrl+Shift+T suite, headless Chrome 154 via CDP, served over http (Section 16 active).

| Target | Port | Total | Pass | Fail | Console errors |
|---|---|---|---|---|---|
| Root `index.html` (HEAD 264cbcf) | 8092 | 211 | 211 | 0 | none |
| `EmailBuilder-Mac/index.html` | 8094 | 170 | 169 | 1 (setup artifact) | none |
| base_sha 819bd64 `index.html` (git show into scratch dir, with base docs) | 8093 | 209 | 209 | 0 | none |

- No tests skipped in the root run.
- Root vs base: 209 tests before the sprint, 211 after; both added tests pass.
- Mac run failure ("Read the doc sources over HTTP", HTTP 404) is a serving artifact: `EmailBuilder-Mac/` was served as its own web root and has no README.md/CLAUDE.md. The Mac snapshot is byte-identical to root (`diff -q`), so the root run covers it.
- The 8080 listeners were not touched; only tester-started servers (8092/8093/8094) and Chrome (debug port 9352) were stopped.

## Regressions

None.

## Pre-existing failures

None.
