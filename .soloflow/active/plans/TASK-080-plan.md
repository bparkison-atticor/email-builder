---
id: TASK-080
title: "Golden and harness tooling hardening"
idea: SPRINT-011-019-proposal (B8)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - scripts/golden/golden.mjs
  - scripts/golden/runner.js
  - js/dev/harness.js
  - js/editor.js
  - css/styles.css
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - ARCHITECTURE.md
  - index.html
  - scripts/golden/cases.js
  - scripts/golden/normalize.mjs
  - .soloflow/active/findings/SPRINT-019-findings.md
acceptance_criteria:
  - criterion: "A capture or check that fails part-way leaves scripts/golden/snapshots untouched"
    verification: "With a scratch copy of the app that has no fixtures/ folder, node scripts/golden/golden.mjs check --root <scratch> exits 2 naming partner--sj-fixture, and git status --porcelain -- scripts/golden/snapshots prints nothing afterwards (done report shows both outputs)"
  - criterion: "capture() no longer calls die()/process.exit, and failed capture/check runs print the restore hint when the snapshot tree is dirty"
    verification: "grep -n \"die('Case errors\" scripts/golden/golden.mjs returns 0 matches; grep -n \"die(`Batch returned\" scripts/golden/golden.mjs returns 0 matches; grep -c 'restore with: git checkout -- scripts/golden/snapshots' scripts/golden/golden.mjs returns 2"
  - criterion: "--root and --edge without a value exit 2 with a usage-style message"
    verification: "node scripts/golden/golden.mjs check --root; echo $? prints 'Missing value for --root' and 2 with no stack trace"
  - criterion: "harness prints harnessPreloaded and fails when it is true; the crawl treats rel=modulepreload as production"
    verification: "node scripts/golden/golden.mjs harness at the repo root prints a line 'harnessPreloaded false'; a scratch copy whose index.html adds <link rel=\"modulepreload\" href=\"js/dev/harness.js\"> makes harness exit 1 with 'harnessPreloaded true' and FAIL on the 'Dev harness is not statically reachable' row"
  - criterion: "FAIL/SKIPPED labels printed by the runner contain only the row label (no badge text appended)"
    verification: "In the modulepreload probe output, no 'FAIL: ' line ends with 'FAIL' or 'PASS'"
  - criterion: "A crawl failure reports its URL and settles immediately; out-of-folder specifiers fail"
    verification: "A scratch copy whose index.html links css/missing.css makes harness print 'FAIL: Discover production sources by static-import crawl -> css/missing.css -> HTTP 404' and not 'did not settle'"
  - criterion: "prodSrc is built per file"
    verification: "grep -c 'const prodSrc = \\[...productionFiles.values()\\].map(stripHtmlComments).join' js/dev/harness.js returns 1"
  - criterion: "By-design skips render a SKIPPED badge"
    verification: "A scratch copy containing only index.html, css/, js/ and the favicons gives harness 'fail 0 skip 2', and grep -c \"skip ? 'SKIPPED'\" js/dev/harness.js returns 1"
  - criterion: "A failed harness import shows a plain-English row instead of nothing"
    verification: "A scratch copy with js/dev/harness.js deleted makes harness print 'FAIL: Load the test harness -> js/dev/harness.js did not load' within the settle window"
  - criterion: "Edge's PID tree is swept after close only off Windows"
    verification: "grep -n \"if (process.platform !== 'win32') killTree(child.pid)\" scripts/golden/golden.mjs returns 1 match"
  - criterion: "No output change; repo-root harness unchanged"
    verification: "node scripts/golden/golden.mjs check prints 'Golden check clean.'; node scripts/golden/golden.mjs harness reports fail 0, skip 0, total = T0"
  - criterion: "Docs describe the new tool behaviour"
    verification: "grep -c 'which must be `false`' CODE-PATTERNS.md returns 0; grep -c 'its badge still shows FAIL' CODE-PATTERNS.md returns 0; the first '## ' entry of CHANGELOG.md names TASK-080"
depends_on: []
estimated_complexity: medium
epic: null
test_strategy:
  needed: false
  justification: "Tooling-only change verified by deterministic scratch-copy probes of the CLI (listed in the ACs); the repo-root golden check and harness stay green and are the regression gate. No new harness rows."
---

# Golden and harness tooling hardening

## Objective

`node scripts/golden/golden.mjs check` empties `scripts/golden/snapshots/` and then, on a batch error, `die()`s through `process.exit`. That skips the restore hint, so a CDN or Edge hiccup can leave a gutted snapshots folder for an executor to commit (FIND-SPRINT-019-3). The same tool also has these problems:
- it mislabels failing rows (`FAIL: …FAIL`);
- it crashes on a valueless `--root`;
- it records `harnessPreloaded` but never enforces it;
- it waits 60 s instead of reporting a failed crawl;
- it strips HTML comments across file boundaries;
- it shows red FAIL badges for by-design skips;
- it gives no UI signal when the lazy harness import fails;
- it may `taskkill` a reused PID on Windows.

FIND-SPRINT-019-1, 2, 3, 5, 21, 23, 38, 39 and 43.

## Implementation Steps

1. **Baseline.** At the repo root run `node scripts/golden/golden.mjs check` (clean) and `harness` (record T0; fail 0, skip 0).

2. **`scripts/golden/golden.mjs`.**
   - **(d)** In `parseArgs`, for `--root` and `--edge`: `if (v === undefined || v.startsWith('--')) die(\`Missing value for ${k}\`, 2);` before using `v`.
   - **(a) Staged capture.**
     - In `capture`, replace `die(...)` calls with `throw new Error(...)` (same messages).
     - After listing cases, create `const stage = await fs.mkdtemp(path.join(os.tmpdir(), 'golden-stage-'));` and write every case under `path.join(stage, r.id)`.
     - Only after the loop completes: `await emptyDir(SNAP); await fs.cp(stage, SNAP, { recursive: true });`.
     - Wrap everything after `mkdtemp` in `try { … } finally { await fs.rm(stage, { recursive: true, force: true }); }`.
     - Add a comment: snapshots are replaced only after every batch succeeds, so a failed run never leaves a half-written tree (FIND-SPRINT-019-3).
   - **(a) Restore hint on error.** In `main()`'s `catch`, after printing the message, when `o.cmd !== 'harness'` run `git(['status', '--porcelain', '--', 'scripts/golden/snapshots'])`. If its stdout is non-empty, print `restore with: git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots`, with exactly the same text as `checkAgainstGit`.
   - **(b)** In `runEdge`, replace the unconditional post-close `killTree(child.pid);` with `if (process.platform !== 'win32') killTree(child.pid);`. Update the comment: on Windows, a closed PID's tree cannot be walked and the PID may be reused, so the tree is only killed on the timeout path while Edge is still running; on POSIX the process-group kill still sweeps helpers.
   - **(e)** In `harness()`, print `harnessPreloaded ${r.harnessPreloaded}` after the totals line. Return 1 when `r.harnessPreloaded === true`, in addition to the existing conditions.

3. **`scripts/golden/runner.js`.**
   - **(c)** Add `const rowLabel = r => ((r.querySelector('.harness-row-label > span:first-child') || r.querySelector('.harness-row-label') || r).textContent || '');`. Use it for both the settle `labels` map and the reported `label`.
   - **(h)** Change `skipped` to test the badge first. Keep the Result-cell test only as a fallback, with a comment that it remains so older harness copies (a bundle not yet refreshed) still settle: `r.classList.contains('fail') && (/^\s*SKIPPED/.test(badgeText(r)) || /^\s*SKIPPED/.test(resultText(r)))`. Update the comment block above it.

4. **`js/dev/harness.js`.**
   - **(h)** In `renderPredicateFixtures`, add `const skip = !pass && /^SKIPPED/.test(failText);`. The badge text becomes `pass ? 'PASS' : skip ? 'SKIPPED' : 'FAIL'` and the row class becomes `'harness-row ' + (pass ? 'pass' : 'fail') + (skip ? ' skip' : '')`. Update the renderer's comment to describe the skip variant.
   - **(e)** In Section 16's `scan`, accept `<link>` tags whose rel matches `/\brel\s*=\s*["']?(?:stylesheet|modulepreload)/i`. Update the crawl comment ("stylesheet and modulepreload links").
   - **(f)** In `enqueue`, replace `if (!u.href.startsWith(pageDir)) return;` with `if (!u.href.startsWith(pageDir)) throw new Error(spec + ' -> resolves outside the app folder');`.
   - **(f)** Change the crawl-failure fixture label to `'Discover production sources by static-import crawl -> ' + String((err && err.message) || err)`.
   - **(g)** Replace `const prodSrc = stripHtmlComments(outsideAll);` with `const prodSrc = [...productionFiles.values()].map(stripHtmlComments).join('\n');`. `outsideAll` stays for the comment-count hint. Update the comment ("comments are stripped per file, so an unpaired opener in one module cannot swallow the next").
   - Do not write any literal HTML comment delimiter.

5. **`css/styles.css`.** After the `#testHarness .harness-row.fail .harness-badge` rule, add `#testHarness .harness-row.skip { background: #f9fafb; border-color: #d1d5db; }` and `#testHarness .harness-row.skip .harness-badge { background: #e5e7eb; color: #374151; }`. They must come after the fail rules, because the specificity is equal.

6. **`js/editor.js` (i).** On the `import('./dev/harness.js')` chain, add `.catch((err) => { … })` before `.finally(...)`. It must:
   - clear `#testHarnessBody`;
   - append one `div.harness-row.fail` containing a `.harness-row-label` with a first `<span>` reading `Load the test harness -> js/dev/harness.js did not load` and a `span.harness-badge` reading `FAIL`;
   - append a `.harness-field` whose text (set with `textContent`) is: `The test harness could not start. Reload the page and press Ctrl+Shift+T again. If it keeps failing, the app's own code did not finish loading; open the browser console for details. (` + `String((err && err.message) || err)` + `)`;
   - add `visible` to the panel and focus `#testHarnessClose`.
   
   Extend the comment above the listener by one sentence about the catch.

7. **Scratch probes (outside the repo, in your session scratchpad; record the output of each in the done report).**
   - **P1 (staging):** copy `index.html`, `css/`, `js/`, the favicons and the four docs to `<scratch>/nofix`, with no `fixtures/`. Run `node scripts/golden/golden.mjs check --root <scratch>/nofix`. Expect exit 2 with an error naming `partner--sj-fixture`, then an empty `git status --porcelain -- scripts/golden/snapshots`.
   - **P2:** `node scripts/golden/golden.mjs check --root` → `Missing value for --root`, exit 2.
   - **P3 (modulepreload):** a copy with `<link rel="modulepreload" href="js/dev/harness.js">` added to its `index.html` head, plus docs and fixtures. `harness --root` → exit 1, `harnessPreloaded true`, a FAIL line for the not-statically-reachable row with no trailing badge text.
   - **P4 (crawl):** a copy whose `index.html` adds `<link rel="stylesheet" href="css/missing.css">` → `FAIL: Discover production sources by static-import crawl -> css/missing.css -> HTTP 404`, no "did not settle".
   - **P5 (skips):** a copy with only `index.html`, `css/`, `js/` and the favicons → `fail 0 skip 2`.
   - **P6 (import failure):** a copy without `js/dev/harness.js` → `FAIL: Load the test harness -> js/dev/harness.js did not load`.

8. **Gates.** At the repo root, `check` must be clean and `harness` must give total T0, fail 0, skip 0.

9. **Docs, same task.**
   - **`CODE-PATTERNS.md`, "Golden snapshots and the headless harness":**
     - capture bullet: "captures every case into a temp folder and replaces `scripts/golden/snapshots/` only after every batch succeeds";
     - check bullet: the restore hint is also printed when a failed run left the tree dirty;
     - harness bullet: "prints `harnessPreloaded` and exits 1 when it is `true`". A SKIPPED row is a `.fail` row whose badge reads SKIPPED (`renderPredicateFixtures` renders that badge when its `failText` starts with SKIPPED). The runner still accepts the older Result-cell form.
     - Options bullet: Edge's tree is killed on timeout, and after close only on macOS/Linux.
     - `--root` limits bullet: the two by-design rows now render a SKIPPED badge.
   - **`CODE-PATTERNS.md`, "Async fixture section" bullet:** replace "(its badge still shows FAIL)" with "(with a SKIPPED badge)".
   - **`CODE-PATTERNS.md`, Doc anchors bullet:** add "`modulepreload` links" to the list of what the crawl follows, and that comments are stripped per file.
   - **`CHANGELOG.md`:** new top entry `## <execution date> — Tooling: safer golden capture and clearer harness results` listing (a)–(i), the probe results and that the golden check and harness totals are unchanged. Do not edit older entries.

## Acceptance Criteria

1. A mid-run failure leaves the snapshots untouched (P1).
2. `capture` throws instead of exiting, and `main()` prints the restore hint on a dirty tree.
3. A valueless `--root`/`--edge` exits 2 with a message (P2).
4. `harnessPreloaded` is printed and enforced; the crawl follows `modulepreload` (P3).
5. Runner labels carry no badge text (P3).
6. A crawl failure names its URL and settles (P4); an out-of-folder specifier throws.
7. `prodSrc` is built per file.
8. By-design skips show SKIPPED badges (P5).
9. A failed harness import renders a row (P6).
10. The post-close kill is skipped on win32.
11. At the repo root, golden is clean and the harness total is unchanged.
12. CODE-PATTERNS and CHANGELOG are updated.

## Test Strategy

No new harness rows. The behaviour lives in the CLI and the runner, so it is exercised by the six scratch-copy probes in Step 7. Each is deterministic (a missing file or an added tag) and needs no network beyond what the harness already needs. The repo-root `check` and `harness` runs are the regression gate.

## Hardest Decision

Staging versus only printing the restore hint. Printing the hint alone still leaves a gutted tree that an unattentive executor can commit. Staging into `os.tmpdir()` and swapping only after full success removes the hazard. `fs.cp` is used instead of `rename` because the temp folder and the repo can sit on different volumes. The swap itself (empty, then copy) is not atomic. A failure between those two calls is the one remaining window, and the `main()` restore hint covers it.

## Rejected Alternatives

- **Remove the post-close `killTree` everywhere:** on POSIX, `process.kill(-pid)` targets the process group, which still exists while helpers live, so the sweep there is useful. Only Windows loses its tree on parent exit.
- **Drop the runner's Result-cell fallback:** a not-yet-refreshed copy of the app (for example the Mac bundle) would then never settle. Remove the fallback in a later task once no older harness copies exist.
- **Scan CSS `@import` in the crawl (019-23 optional):** no stylesheet uses `@import`. Reconsider if one is added.

## Lowest Confidence Area

- **P1 depends on the partner case failing when `fixtures/` is missing.** `cases.js` fetches `/fixtures/SJ-Newsletter-100126.html` from the served root, and `h.fetchText` throws on a non-OK response. If that case instead captures an error state without throwing, use a copy with a broken `js/templates.js` import for a later module instead, and record the substitution.
- **Windows helper processes.** Without the post-close sweep, stray `msedge.exe` helpers could outlive a run. Watch Task Manager during the probes and note any leftovers in the done report.
