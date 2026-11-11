---
id: TASK-080
sprint: SPRINT-022
epic: null
status: done
summary: "Golden/harness tooling hardening: staged capture leaves snapshots untouched on failure, valueless --root/--edge exit 2, harnessPreloaded enforced, modulepreload crawl, clean FAIL labels, SKIPPED badge, plain import-failure row, Windows-only kill gate"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-080 — Done

## Commits
- 3a9abe6 fix(TASK-080): stage golden capture, enforce harnessPreloaded, clean runner labels
- fe33c0f fix(TASK-080): harness SKIPPED badge, modulepreload crawl, per-file comment strip, import-failure row
- 662b483 docs(TASK-080): document staged capture, harnessPreloaded, SKIPPED badge, modulepreload crawl

## Repo-root evidence
- `node scripts/golden/golden.mjs check`: "Golden check clean."
- `node scripts/golden/golden.mjs harness`: total 636, pass 636, fail 0, skip 0 (T0 = 636, unchanged), followed by `harnessPreloaded false`.
- `node --test scripts/golden/*.test.mjs`: 86/86.

## Scratch-copy probes
The verifier re-ran all of these on fresh copies made from HEAD.
- **P1, no `fixtures/`:**
  - `check --root <copy>` exits 2 with `Case errors: partner--sj-fixture: fetch failed: /fixtures/SJ-Newsletter-100126.html`.
  - `git status --porcelain -- scripts/golden/snapshots` is empty afterwards.
  - No `golden-stage-*` folder is left behind.
- **P2:** `check --root` with no value prints `Missing value for --root` and exits 2. `--edge` behaves the same way.
- **P3, modulepreload link to `js/dev/harness.js`:**
  - harness exits 1 and prints `harnessPreloaded true`.
  - It shows 3 FAIL rows, including "Dev harness is not statically reachable…".
  - No FAIL line ends in FAIL or PASS.
- **P4, `css/missing.css` link:** prints `FAIL: Discover production sources by static-import crawl -> css/missing.css -> HTTP 404` and does not print "did not settle".
- **P5, minimal copy:** total 500, fail 0, skip 2, both rows SKIPPED.
- **P6, `js/dev/harness.js` deleted:** prints `FAIL: Load the test harness -> js/dev/harness.js did not load`.
- **Grep ACs:** all match.

## Verdicts
- **Verifier:** APPROVED. It logged three findings:
  - FIND-SPRINT-022-11: flip the archived SPRINT-019-1/2/3/5/21/23/38/39/43 to resolved.
  - FIND-SPRINT-022-12: the import catch also labels render throws "did not load".
  - FIND-SPRINT-022-13: the crawl comment and the Mac-bundle SKIPPED prose are stale.
- **Code reviewer:** CLEAN. No new findings.
- **Test writer:** NO_TESTS_NEEDED. `parseArgs` isn't exported and `golden.mjs` runs `main()` when it is imported.
