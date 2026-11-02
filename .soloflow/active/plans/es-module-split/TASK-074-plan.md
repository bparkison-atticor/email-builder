---
id: TASK-074
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - index.html
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/runner.js
  - CODE-PATTERNS.md
  - ARCHITECTURE.md
  - CLAUDE.md
  - README.md
  - CHANGELOG.md
files_readonly:
  - js/state.js
  - js/helpers.js
  - js/compile.js
  - js/preview.js
  - js/partner.js
  - js/templates.js
  - js/layouts/referral.js
  - js/layouts/letterhead.js
  - js/layouts/turndown.js
  - js/layouts/newsletter.js
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/
acceptance_criteria:
  - criterion: "Output, preview, warnings and form DOM unchanged"
    verification: "`node scripts/golden/golden.mjs check` exits 0 and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "Harness fully green after the guard redesign"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; total = previous total - removed guard rows + added guard rows, stated in the CHANGELOG entry"
  - criterion: "index.html has no inline application script"
    verification: "`grep -c '<script type=\"module\">' index.html` returns 0; `grep -c '<script type=\"module\" src=\"js/editor.js\"></script>' index.html` returns 1; `grep -c 'function renderTestHarness(' index.html js/editor.js` returns 0 for both"
  - criterion: "The harness is a dev module loaded only on Ctrl+Shift+T"
    verification: "js/dev/harness.js exists and exports renderTestHarness; `grep -c \"import('./dev/harness.js')\" js/editor.js` returns 1; `grep -rnE \"from ['\\\"](\\./|\\.\\./)*dev/harness\\.js\" js` returns nothing; the harness-mode JSON printed by `node scripts/golden/golden.mjs harness` reports harnessPreloaded: false (no js/dev/harness.js resource entry before the keypress)"
  - criterion: "The anchor-drift guard no longer depends on the harness living in a scanned file"
    verification: "`grep -c \"indexOf('function renderTestHarness('\" js/dev/harness.js` returns 0; Section 16 has passing rows labelled 'Production sources discovered by static-import crawl (N)' (N >= PRODUCTION_SOURCE_FLOOR), 'Dev harness is not statically reachable from index.html (js/dev/harness.js absent from the production set)', 'Split proven: a harness-only literal (__harnessProbeA) is in js/dev/harness.js and not in production source' and the existing HTML-comment split row; the old 'renderTestHarness bounds resolved' row is gone"
  - criterion: "Keyboard behavior unchanged"
    verification: "In js/editor.js the single document keydown listener calls e.preventDefault() synchronously on Ctrl+Shift+T, hides the panel if visible, otherwise awaits the dynamic import (ignoring presses while one is pending), calls renderTestHarness(), adds .visible and focuses #testHarnessClose; the Escape chain is byte-identical to before"
  - criterion: "Docs"
    verification: "CODE-PATTERNS.md 'Harness section renderers' entry gives the location as js/dev/harness.js in prose with no grep-backtick anchor into the harness, and the Documentation Conventions paragraph defines production source as the static-import closure of index.html (the dev harness is excluded because it is only reachable through import()); ANCHOR_FLOORS in js/dev/harness.js matches the anchor counts after these edits; ARCHITECTURE.md says the harness is lazily loaded; CLAUDE.md and README.md Files lists mention js/dev/ (dev-only harness); CHANGELOG.md top entry dated the commit day"
depends_on: [TASK-073]
estimated_complexity: high
epic: es-module-split
test_strategy:
  needed: true
  justification: "The harness itself moves and its Section 16 guard is rewritten; the runner gains a preload probe."
  targets:
    - behavior: "Section 16 crawl / not-reachable / split-proven rows PASS; every per-needle row PASSes against the crawled production set"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "Harness mode reports harnessPreloaded false, then total/pass/fail/skip after the lazy load"
      test_file: "scripts/golden/runner.js"
      type: integration
prerequisites:
  - check: "test -f \"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe\" || test -f \"/c/Program Files/Microsoft/Edge/Application/msedge.exe\" || test -n \"$EDGE_PATH\""
    fix: "Install Microsoft Edge, or set EDGE_PATH"
    description: "The golden check and harness run in headless Edge."
    blocking: true
  - check: "curl -sfI https://esm.sh/mjml-browser@4.15.3 >/dev/null"
    fix: "Restore internet access"
    description: "The app compiles with CDN-loaded MJML."
    blocking: true
---

# Pass 2c: lazy-loaded dev harness and redesigned anchor-drift guard

## Objective

Move the dev test harness (the three fixture tables and `renderTestHarness`) into `js/dev/harness.js`, loaded through `import()` only when Ctrl+Shift+T is pressed, so marketers no longer download or parse it. Replace the inline module script with `<script type="module" src="js/editor.js">`. Finish the anchor-drift guard redesign: production source is the static-import closure of `index.html`, so the harness is excluded by construction rather than by slicing it out of a file. This completes the split.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. Create `js/dev/harness.js` (new file) from the harness block (`HUMANIZE_FIXTURES` through `renderTestHarness`), moved verbatim.
   - Add the imports it needs: the `mjml2html` esm.sh import, plus every name it uses from `../editor.js`, `../state.js`, `../helpers.js`, `../compile.js`, `../preview.js`, `../partner.js`, `../templates.js` and `../layouts/*.js`, using the same whole-word method as TASK-072.
   - Export `renderTestHarness`.
   - Fetches inside the harness (`'index.html'`, the docs, `fixtures/â€¦`) resolve against the document URL, not the module URL, so they keep working.

3. Move the keydown listener into `js/editor.js`, where the original listener sat before init. The Escape chain stays unchanged. The Ctrl+Shift+T branch becomes:
   - call `e.preventDefault()`
   - if the panel is visible, hide it
   - otherwise, if no load is pending, set `harnessLoading = true`, then `import('./dev/harness.js').then(m => { m.renderTestHarness(); panel.classList.add('visible'); document.getElementById('testHarnessClose').focus(); }).finally(() => { harnessLoading = false; })`
   - keep the existing focus comment

   Delete the inline module script and add `<script type="module" src="js/editor.js"></script>` in its place, before `</body>`. Leave the `#testHarness` overlay markup in `index.html`.

4. Rework Section 16 in `js/dev/harness.js`:
   - Remove the `renderTestHarness` slicing (`hDecl`, `hStart`, `hEnd`, `boundsOk`) and its bounds row. `prodSrc` becomes the crawled sources joined and stripped of HTML comments.
   - Fetch `js/dev/harness.js` separately as `harnessSrc`, used for failure hints and the probe row.
   - Add the row "Dev harness is not statically reachable from index.html": `js/dev/harness.js` is not in the crawled set.
   - Replace the `__harnessProbeA` row with: `harnessSrc` includes it and `prodSrc` does not.
   - Keep the HTML-comment row (`RUNTIME-EXTENDED CONTAINER` stays in `index.html`).
   - Set `PRODUCTION_SOURCE_FLOOR` to the crawled file count (13).
   - Rewrite the guard's comments and row descriptions to the new model.
   - Recount the anchors after the doc edits in step 6 and lower an `ANCHOR_FLOORS` entry only if a deliberate anchor removal requires it.

5. Edit `scripts/golden/runner.js` harness mode: before dispatching Ctrl+Shift+T, record whether `win.performance.getEntriesByType('resource')` contains a name ending in `/js/dev/harness.js`, and add `harnessPreloaded` to the JSON. Change nothing else; capture-mode output must be identical.

6. **Docs:**
   - **CODE-PATTERNS.md:**
     - In "Harness section renderers", give the location as `js/dev/harness.js` in prose, for example "open `js/dev/harness.js` and search for renderTestHarness". The guard only resolves needles against production source, so any grep-backtick anchor pointing into the harness would now fail; remove those.
     - Rewrite the Documentation Conventions paragraph: the guard matches against the static-import closure of `index.html`, the dev harness is excluded because it is reachable only through `import()`, and you must never statically import `js/dev/` from production.
     - Update the async fixture section note.
   - **ARCHITECTURE.md:** add a Major Components or UI controls sentence saying the harness is lazily loaded on Ctrl+Shift+T from `js/dev/harness.js`; the Entry Points line names `js/editor.js` as the entry module.
   - **CLAUDE.md and README.md:** add `js/dev/` (dev-only Ctrl+Shift+T harness) to the Files and Layout lists.
   - **CHANGELOG.md:** add `## <date> â€” Refactor: dev harness lazily loaded; guard scans the static-import closure` with the row delta.

7. Run the golden check (exit 0) and the harness (fail 0, skip 0, `harnessPreloaded: false`). Commit as `refactor(TASK-074): lazy dev harness module, guard redesign`.

## Acceptance Criteria

- PASS when the golden check is clean and the harness is green with the new guard rows.
- PASS when `index.html` has only the `src` module script.
- PASS when the harness is fetched only after Ctrl+Shift+T.
- PASS when the guard no longer slices `renderTestHarness`.
- PASS when keyboard behavior is unchanged apart from the async load.
- PASS when the docs and `ANCHOR_FLOORS` are consistent.

## Test Strategy

The harness moves to `js/dev/harness.js`, and its Section 16 rows are rewritten there. Run `node scripts/golden/golden.mjs harness`, which now also checks `harnessPreloaded`, and confirm exit 0. Run `node scripts/golden/golden.mjs check` and confirm exit 0. Also confirm by hand in a browser: open the app, check DevTools Network shows no `harness.js`, press Ctrl+Shift+T, and confirm it loads and the panel opens with focus on the close button.

## Hardest Decision

Defining "production" as reachable without `import()`. The definition is structural and needs no list, and it makes "never statically import `js/dev/`" the single rule that keeps both the guard and the marketer download correct. The cost: the crawl regex must never treat `import(` as static. A dedicated row asserts the harness is absent from the set.

## Rejected Alternatives

- **Keep slicing by function name in a new file:** fragile, and pointless once the file isn't scanned.
- **A hard-coded production file list:** drifts.
- **A synchronous harness load via a hidden `<script>` tag:** marketers would still download it.

## Lowest Confidence Area

Section 16 runs inside the module it now excludes. Any doc needle whose only home was harness code (for example harness-internal helper names someone anchored) will start failing; that is intended, so fix the doc, not the guard. Also, the first Ctrl+Shift+T now waits for a network fetch. The golden harness mode's settle loop handles that, but a manual tester on a slow link sees a short delay.
