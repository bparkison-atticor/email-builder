---
sprint: SPRINT-019
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Integration Tests (HEAD 921177f, base_sha 89cec43)

Status: ALL_PASS. Regressions: none. Pre-existing failures: none.

### Suite results
1. `node scripts/golden/golden.mjs check`: exit 0, "Golden check clean", 87/87 cases. `git status --porcelain -- scripts/golden/snapshots` empty afterwards.
2. `node scripts/golden/golden.mjs harness`: exit 0, total 549 / pass 549 / fail 0 / skip 0.
3. `node scripts/golden/golden.mjs harness --root EmailBuilder-Mac`: exit 0, total 430 / pass 428 / fail 0 / skip 2. The skips are "Read the doc sources over HTTP" and "Read the Sweet James fixture over HTTP", both by design.
4. `node --test scripts/golden/normalize.test.mjs scripts/golden/helpers.test.mjs`: 12/12 pass.

`git status --porcelain` was clean after all runs.

### Cross-task checks
- A. Snapshot provenance: `git log -- scripts/golden/snapshots` shows only 04f4105 (test(TASK-066)). There was no later re-capture.
- B. Behavior equivalence: base_sha 89cec43 was extracted with `git archive` to scratch, HEAD's scripts/golden was copied in, and `check --root <scratch>` ran against the TASK-066 snapshots. Exit 0, 87/87 clean, and the repo snapshots were untouched. Base and HEAD produce byte-identical output on all 87 cases, so there was no output change across TASK-067 to TASK-075.
- C. Real-browser smoke (Edge via CDP, `python -m http.server 8123 --bind 127.0.0.1`; the server was killed afterwards):
  - The app loads with zero console errors or exceptions.
  - The template select has 32 options, and switching between templates works.
  - Normal load made no `harness` requests and has 0 `link[rel=modulepreload]` elements.
  - Ctrl+Shift+T fetches `js/dev/harness.js`, `#testHarness` becomes visible, and there are no errors.
- D. Open medium findings (re-checked, not re-logged):
  - FIND-SPRINT-019-20 still reproduces. Over file://, a CORS error blocks `js/editor.js`. The shell renders but the template select has 0 options and no message is shown on the page.
  - FIND-SPRINT-019-38 still reproduces. `harnessPreloaded` is set in scripts/golden/runner.js:154/:178 but is never printed or gated in golden.mjs. CODE-PATTERNS.md:230 and CHANGELOG.md:21 describe it as checked. Actual behavior is correct (harness not fetched on normal load), so the gap is in the guard.
  - FIND-SPRINT-019-45 still reproduces. `Email Builder.bat` and `EmailBuilder-Mac/Email Builder.command` bind all interfaces (http.server with no `--bind`, serve on `tcp://0.0.0.0`) and print a LAN URL. README.md:22 says "binds to 127.0.0.1 (localhost only)".

## Regressions requiring attention

None. All three open medium findings are already logged and are not new regressions.
