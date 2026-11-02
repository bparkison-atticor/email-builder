---
id: TASK-075
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - Email Builder.bat
  - EmailBuilder-Mac/index.html
  - EmailBuilder-Mac/css/styles.css
  - EmailBuilder-Mac/js/
  - EmailBuilder-Mac/favicon.svg
  - EmailBuilder-Mac/favicon-32.png
  - EmailBuilder-Mac/favicon-180.png
  - EmailBuilder-Mac/README.txt
  - EmailBuilder-Mac/Email Builder.command
  - README.md
  - CLAUDE.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - index.html
  - css/styles.css
  - js/
  - favicon.svg
  - favicon-32.png
  - favicon-180.png
  - .gitattributes
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/
acceptance_criteria:
  - criterion: "The Mac bundle is a folder copy of the multi-file app"
    verification: "EmailBuilder-Mac/ holds index.html, css/styles.css, js/ (including js/layouts/ and js/dev/) and favicon.svg, favicon-32.png, favicon-180.png; `diff -r --strip-trailing-cr js EmailBuilder-Mac/js`, `diff --strip-trailing-cr css/styles.css EmailBuilder-Mac/css/styles.css` and `diff --strip-trailing-cr index.html EmailBuilder-Mac/index.html` print nothing; fixtures/ and scripts/ are not copied"
  - criterion: "The bundle runs from its own folder"
    verification: "`node scripts/golden/golden.mjs harness --root EmailBuilder-Mac` reports fail 0; its only skipped rows are the Section 16 doc-read row and the Sweet James fixture row (docs and fixtures are not shipped, by design)"
  - criterion: "Launchers keep working; the Mac launcher keeps LF"
    verification: "Email Builder.bat and 'EmailBuilder-Mac/Email Builder.command' still cd to their own folder and serve it on 8080 (python first, npx serve fallback) with no behavioral edit; `git ls-files --eol 'EmailBuilder-Mac/Email Builder.command'` shows i/lf and w/lf"
  - criterion: "Bundle README describes the folder layout"
    verification: "EmailBuilder-Mac/README.txt 'WHAT THIS IS' and 'KEEPING IT CURRENT' describe the bundle as index.html plus the css/ and js/ folders (and favicons) and say to copy all of them from the main project folder; no sentence says index.html alone is the app"
  - criterion: "No doc still describes a single-file app"
    verification: "`grep -niE 'single-file|all logic lives in .?index\\.html|logic inline|lives in one file|entire application' README.md CLAUDE.md ARCHITECTURE.md CODE-PATTERNS.md` returns nothing; every remaining `index.html` mention in those four files is accurate (executor lists them in the report); README's How to run no longer says double-clicking index.html may work (modules under js/ require http://)"
  - criterion: "The split is recorded as an architectural decision"
    verification: "ARCHITECTURE.md Decisions & Trade-offs has an entry for the ES module split: no bundler, the module map, js/state.js for cross-module state, static-import closure = production, lazy dev harness, golden snapshots as the zero-change oracle"
  - criterion: "App unchanged and green at the repo root"
    verification: "`node scripts/golden/golden.mjs check` exits 0 with a clean snapshot status; `node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; CHANGELOG.md top entry dated the commit day summarizes the IDEA-015 refactor and the bundle layout"
depends_on: [TASK-074]
estimated_complexity: low
epic: es-module-split
test_strategy:
  needed: false
  justification: "No app code changes; the bundle is verified by running the existing harness against it (`node scripts/golden/golden.mjs harness --root EmailBuilder-Mac`) and the root app by the golden check and harness, all run, not modified."
prerequisites:
  - check: "test -f \"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe\" || test -f \"/c/Program Files/Microsoft/Edge/Application/msedge.exe\" || test -n \"$EDGE_PATH\""
    fix: "Install Microsoft Edge, or set EDGE_PATH"
    description: "The bundle and root harness runs use headless Edge."
    blocking: true
  - check: "curl -sfI https://esm.sh/mjml-browser@4.15.3 >/dev/null"
    fix: "Restore internet access"
    description: "The app compiles with CDN-loaded MJML."
    blocking: true
---

# Launchers, Mac bundle folder layout and final docs pass

## Objective

Finish IDEA-015. Turn the Mac bundle from a single `index.html` snapshot into a folder copy of the multi-file app (`index.html`, `css/`, `js/` and the referenced favicons). Confirm both launchers serve the new tree. Then make a final pass so README, CLAUDE.md, ARCHITECTURE.md and CODE-PATTERNS.md no longer describe a single-file app, and record the split as an architectural decision.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness` (green).

2. Bundle layout:
   - Replace `EmailBuilder-Mac/index.html` with a copy of the root `index.html`.
   - Create `EmailBuilder-Mac/css/styles.css` and `EmailBuilder-Mac/js/` (the whole tree, including `layouts/` and `dev/`) as copies of the root files.
   - Create `EmailBuilder-Mac/favicon.svg`, `favicon-32.png` and `favicon-180.png` as copies; `index.html` links those three.
   - Do not copy `fixtures/`, `scripts/` or the docs.
   - Leave `EmailBuilder-Mac/Email Builder.command` behavior unchanged. If you touch its header comment, keep it LF (`.gitattributes` has `*.command text eol=lf`).

3. Rewrite the "WHAT THIS IS" and "KEEPING IT CURRENT" sections of `EmailBuilder-Mac/README.txt` to describe the folder layout: the app is `index.html` plus the `css/` and `js/` folders and favicons, and keeping it current means copying all of them from the main project folder. Leave the first-run steps unchanged.

4. `Email Builder.bat`: no behavioral change; it already `cd`s to its own folder and serves it. Add one `REM` line in the header noting that `index.html`, `css/` and `js/` must sit next to this file.

5. Run `node scripts/golden/golden.mjs harness --root EmailBuilder-Mac` and confirm fail 0, with only the two expected skips (the Section 16 doc read and the Sweet James fixture).

6. Final docs pass (`README.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `CODE-PATTERNS.md`):
   - Run `grep -n 'index.html' README.md CLAUDE.md ARCHITECTURE.md CODE-PATTERNS.md`. Fix every inaccurate hit and list the accurate ones in your report.
   - **README.md:** in How to run, replace "Double-clicking `index.html` directly may work in some browsersâ€¦" with: the app is split into ES modules under `js/`, so it must be served over http://. Line 9 (Mac) describes the folder bundle. The Files list describes `EmailBuilder-Mac/` as a folder copy of `index.html`, `css/` and `js/`.
   - **CLAUDE.md:** in Project Overview and Layout, describe the multi-file layout and the bundle as a folder copy.
   - **ARCHITECTURE.md:** update Purpose ("single-file"), Entry Points, Top-Level Layout, and Build & Run (no build step; native ES modules over http). Add the Decisions & Trade-offs entry from the AC.
   - **CODE-PATTERNS.md:** fix any remaining Location line that still says `index.html` for code that moved.
   - Do not add steps or text whose purpose is to remind anyone to refresh the bundle.

7. **CHANGELOG.md:** add `## <date> â€” Changed: multi-file app layout and Mac bundle folder copy`, summarizing the IDEA-015 refactor (TASK-066 to TASK-075): golden oracle, Pass 1 cleanups, the module map, lazy harness, and the bundle layout.

8. Run the golden check (exit 0) and the harness (fail 0, skip 0) at the repo root. Commit as `chore(TASK-075): Mac bundle folder layout, launchers and docs for the module split`.

## Acceptance Criteria

- PASS when the bundle folder matches the root app files and excludes `fixtures/` and `scripts/`.
- PASS when the harness against the bundle has 0 fails and only the two by-design skips.
- PASS when the launchers are unchanged in behavior and `.command` keeps LF.
- PASS when `README.txt` describes the folder layout.
- PASS when no doc describes a single-file app.
- PASS when the ADR entry exists.
- PASS when the root golden check and harness are green and the CHANGELOG is updated.

## Test Strategy

No test changes. Run `node scripts/golden/golden.mjs harness --root EmailBuilder-Mac` and confirm 0 fail with only the two expected skips. Run `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness` at the root and confirm exit 0.

## Hardest Decision

Copying the favicons into the bundle. The old single-file snapshot shipped without them, so the bundle's tab icon 404'd. Copying the three files `index.html` links is part of "folder copy of the app's assets", not new behavior. Everything not needed at runtime (fixtures, scripts, docs) stays out.

## Rejected Alternatives

- **Have the Mac launcher serve the repo root and drop the copy:** you rejected this; the bundle is a zip-and-go folder.
- **A copy script:** also rejected by your decision.

## Lowest Confidence Area

The `--root` harness run uses the root's `scripts/golden/runner.html` through the `/__golden/` mapping, while the bundle has no docs or fixtures. If a harness row other than the two known ones reads a file the bundle does not ship, it will show as a skip or fail. Treat a new skip as expected only if its cause is a missing non-shipped file, and say so in the report.
