---
sprint: SPRINT-019
pending_count: 4
last_updated: "2026-11-02T21:26:00.000Z"
---
# Findings Queue

SPRINT-019 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-019-1
- **source:** TASK-066 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs:102
- **description:** `runEdge` calls `killTree(child.pid)` again after the main Edge process has already emitted `close`. On win32, `taskkill /PID <pid> /T` cannot walk the tree of a PID that no longer exists. Windows does not re-parent orphans, so the sweep cannot reach any surviving helpers. It also targets a PID the OS is free to reuse, which could kill an unrelated process tree in a narrow window. The verifier ran capture, check and harness and saw no stray msedge processes or golden-edge profiles, so this is a latent risk, not an observed bug.
- **suggested_action:** Only call killTree on the timeout path, while the child is still alive. Or, on win32, check that the PID still belongs to msedge.exe with the expected --user-data-dir before sweeping.
- **resolved_by:** 

## FIND-SPRINT-019-2
- **source:** TASK-066 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** scripts/golden/runner.js:167
- **description:** Harness failing and skipped labels are read from `.harness-row-label` textContent. In index.html, `.harness-badge` is nested inside `.harness-row-label`, so every printed label ends with the badge text (e.g. `FAIL: mismatched tagsFAIL`). This is cosmetic, but it makes labels harder to grep and match against the source fixture labels.
- **suggested_action:** Read the label from `.harness-row-label > span:first-child`, or strip the `.harness-badge` text before slicing to 200 chars.
- **resolved_by:** 

## FIND-SPRINT-019-3
- **source:** TASK-066 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs:133
- **description:** `capture`/`check` empties `scripts/golden/snapshots/` before running Edge. If a batch then fails (case error, timeout or missing sentinel, exit 2), the working tree is left with partially deleted or missing snapshots. The `restore with: git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots` hint is only printed on the diff path, not on the error path. A later task that hits a CDN hiccup could commit a gutted snapshot dir by accident.
- **suggested_action:** Print the restore hint in main()'s catch block for capture/check too, or capture into a temp dir and swap it in only after every batch succeeds.
- **resolved_by:** 

## FIND-SPRINT-019-4
- **source:** TASK-066 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** scripts/golden/golden.mjs:25
- **description:** `parseArgs` does not validate option values. `--batch abc` gives `Math.max(1, NaN) === NaN`, so the capture loop never runs, but `emptyDir(SNAP)` has already run. `check` then reports every snapshot as deleted, which is a confusing false regression. A trailing `--root` with no value makes `path.resolve(undefined)` throw an uncaught TypeError instead of printing the usage line.
- **suggested_action:** In parseArgs, reject a missing value (`v === undefined`) and any non-finite or non-positive number for `--batch`, `--budget` and `--timeout` with `die(usage)`. This must happen before any snapshot I/O.
- **resolved_by:** TASK-066 (1e215ae). Partial: the numeric-option half is fixed and verified (`--batch abc|0`, `--budget -1`, `--timeout Infinity` and a bare `--batch` all exit 2 before any snapshot I/O). The trailing `--root` half is still open and is tracked as FIND-SPRINT-019-5.

## FIND-SPRINT-019-5
- **source:** TASK-066 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs:35
- **description:** This is what remains of FIND-SPRINT-019-4. `node scripts/golden/golden.mjs check --root` (no value after the flag) still crashes with an uncaught `TypeError [ERR_INVALID_ARG_TYPE]` stack trace from `path.resolve(undefined)` in parseArgs and exits 1, not with a usage message and exit 2. The crash happens before any snapshot I/O, so nothing is damaged. The only problems are the exit code and the message. The `--edge` flag with no value is harmless because findEdge filters out falsy candidates.
- **suggested_action:** In parseArgs, reject `v === undefined` for `--root` (and `--edge`, for consistency) with `die(\`Missing value for ${k}\`, 2)`.
- **resolved_by:** 
