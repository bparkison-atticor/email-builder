---
id: TASK-066
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - scripts/golden/golden.mjs
  - scripts/golden/normalize.mjs
  - scripts/golden/runner.html
  - scripts/golden/runner.js
  - scripts/golden/cases.js
  - scripts/golden/inputs/newsletter-full.json
  - scripts/golden/snapshots/
  - .gitattributes
  - CLAUDE.md
  - CODE-PATTERNS.md
  - ARCHITECTURE.md
  - CHANGELOG.md
files_readonly:
  - index.html
  - fixtures/SJ-Newsletter-100126.html
  - README.md
  - .soloflow/active/findings/SPRINT-018-findings.md   # FIND-1/12/13: row counting, CDP recipe, PID teardown pitfalls
  - .soloflow/active/ideas/IDEA-015.md
acceptance_criteria:
  - criterion: "One Node CLI with no npm dependencies runs golden capture/check and the headless Ctrl+Shift+T harness"
    verification: "scripts/golden/golden.mjs exists; `grep -n '^import' scripts/golden/golden.mjs` shows only `node:` built-ins and ./normalize.mjs; `test ! -f package.json` passes"
  - criterion: "capture writes the full case matrix, derived from the live form"
    verification: "`node scripts/golden/golden.mjs capture` exits 0. In scripts/golden/snapshots/: the count of directories ending `--default` and the count ending `--full` each equal the number of <option>s in #template (32 at plan time); exactly 13 end `--onbehalf`; ndcWkReferral--callout-off, ndcWkReferral--steps-off, ndcWkReferral--both-off, kellerPostman--cta-phone, kellerPostman--cta-off, kellerPostman--testdata-off, kellerPostman--dark-gmail, kellerPostman--dark-outlook, kellerPostman--dark-applemail and partner--sj-fixture exist; every --default dir holds compiled.html, warn.txt, form.html, form-values.json; every --full, --onbehalf, --dark-*, --testdata-off, --cta-* , referral-variant and partner dir holds compiled.html, warn.txt and preview.html; partner--sj-fixture also holds linkreport.html"
  - criterion: "Snapshots are byte-stable across runs"
    verification: "With the snapshots committed, `node scripts/golden/golden.mjs check` exits 0 on two consecutive runs and `git status --porcelain -- scripts/golden/snapshots` prints nothing after each"
  - criterion: "check detects compiled-output, form-DOM and partner regressions"
    verification: "Three temporary mutations, each reverted before commit: (a) change the visible word Unsubscribe inside DEFAULT_UNSUBSCRIBE in index.html -> check exits 1 and lists compiled.html of standard templates; (b) change the visible text of one form label in index.html markup -> check exits 1 and lists form.html files; (c) change one word of SWEET_JAMES_PARTNER.headerSentence -> check exits 1 and lists partner--sj-fixture/compiled.html. After reverting, check exits 0. The executor report quotes each failing output"
  - criterion: "Only proven-volatile tokens are normalized"
    verification: "scripts/golden/normalize.mjs exports one named rule per volatile source, each with a comment naming the producing code; it includes the newsletter copyright year from readNewsletterContent; `grep -c '{{YEAR}}' scripts/golden/snapshots/lernerRoweNewsletter--default/compiled.html` returns >= 1; no rule collapses whitespace, reorders attributes or strips markup wholesale"
  - criterion: "Harness mode runs the full Ctrl+Shift+T panel headlessly and counts rows correctly"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 and prints total, pass, fail and skip with fail 0 and skip 0; total equals the row count quoted in the top CHANGELOG.md entry before this task (528 at plan time), i.e. the count is taken after the async Section 16 and Sweet James fixture rows render. Mutation (reverted): make one harness-covered production function return a wrong value -> harness exits 1 and prints that row's label"
  - criterion: "The tool cleans up after itself"
    verification: "The server binds 127.0.0.1 on an OS-assigned port; Edge runs with a fresh temp --user-data-dir that is deleted afterwards; on timeout the script kills only the PID tree it spawned (taskkill /PID <pid> /T /F on Windows); after capture, check and harness runs no msedge process started by the tool remains"
  - criterion: "The app is untouched"
    verification: "`git diff --stat <task-base>..HEAD -- index.html EmailBuilder-Mac fixtures` prints nothing"
  - criterion: "Snapshot bytes are stored exactly"
    verification: ".gitattributes contains the line `scripts/golden/snapshots/** -text`"
  - criterion: "Docs explain how to run and trust the oracle"
    verification: "CLAUDE.md's Test line names `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`; CODE-PATTERNS.md has a 'Golden snapshots and the headless harness' section covering capture/check/harness, --root, the case matrix, the normalization rules, the CDN-drift re-baseline procedure and the rule that a zero-behavior-change task never commits snapshot changes, and that section contains no grep-backtick anchor; ARCHITECTURE.md Top-Level Layout lists scripts/golden/; CHANGELOG.md's top entry is dated the commit day and names the tool, the case count and the baseline harness total"
depends_on: []
estimated_complexity: high
epic: code-health
test_strategy:
  needed: true
  justification: "This task builds the oracle every later task relies on; its correctness is shown by determinism (two clean checks) and sensitivity (three mutations), and the harness mode by a reproduced baseline total plus one mutation."
  targets:
    - behavior: "capture/check determinism and mutation sensitivity (compiled, form DOM, partner)"
      test_file: "scripts/golden/golden.mjs"
      type: integration
    - behavior: "case matrix derived from visible form segments; fill recipes; harness row counting after async sections settle"
      test_file: "scripts/golden/runner.js"
      type: integration
prerequisites:
  - check: "node -e \"process.exit(Number(process.versions.node.split('.')[0]) >= 18 ? 0 : 1)\""
    fix: "Install Node.js 18 or newer (https://nodejs.org/)"
    description: "golden.mjs uses node: built-ins (http, child_process, fs/promises) available from Node 18."
    blocking: true
  - check: "test -f \"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe\" || test -f \"/c/Program Files/Microsoft/Edge/Application/msedge.exe\" || test -n \"$EDGE_PATH\""
    fix: "Install Microsoft Edge, or set EDGE_PATH to the msedge executable"
    description: "Snapshots and the harness run in headless Edge (--dump-dom)."
    blocking: true
  - check: "curl -sfI https://esm.sh/mjml-browser@4.15.3 >/dev/null && curl -sfI https://cdn.jsdelivr.net/npm/quill@2/dist/quill.js >/dev/null"
    fix: "Restore internet access; the app loads MJML, Quill and Handlebars from CDNs at runtime"
    description: "Without the CDNs the app cannot compile, so every capture fails."
    blocking: true
---

# Golden-snapshot check and headless harness runner

## Objective

Add a repeatable, dependency-free oracle for the IDEA-015 refactor: a Node CLI that runs headless Edge with `--dump-dom` to drive the app through its public DOM, write the compiled HTML, preview HTML, warnings and form DOM for every template/variant into `scripts/golden/snapshots/`, and compare against the committed copies with git. The same CLI runs the Ctrl+Shift+T harness headlessly and counts rows correctly. That gives every later task a single "golden check + harness green" gate and resolves FIND-SPRINT-018-1/12/13. Because the runner touches only the DOM, never internal symbols, it survives the module split unchanged. Snapshots are captured from the current, pre-refactor code and committed. `index.html` is not modified.

## Implementation Steps

1. Read the controls the runner will drive (all ids confirmed at plan time):
   - `#template` (select; `change` triggers `applyTemplateLayout` and `scheduleRender`, a 150ms debounce)
   - `#preheader`, `#headline`, `#signoff`, `#ctaText`, `#ctaDestination`, `.seg-control button[data-cta-type="phone"|"url"]`
   - `#calloutHeadline`, `#calloutBody`, `#calloutNote`, `#referralStep1..4`
   - `#promoHeadline`, `#promoImageUrl`, `#promoUrl`, `#nlIssueLabel`, `#nlSpanishUrl`, `#nlDraftFile` (file input)
   - `#partnerFile` (file input), `.seg-control button[data-mode="partner"]`
   - `#viewHtmlBtn` â†’ `#rawHtml.value` is `lastHtml`; `#htmlModalClose`
   - `#copyBtn` (in partner mode it opens the link report, `#linkReportBody` and `#linkReportMeta`)
   - `#preview` (srcdoc), `#warn`, `.form-panel`
   - module toggles: `span.module-toggle[role=switch]` with `aria-checked`, located by label text ("Call to action", "Gmail Promo Tab", "Callout", "Steps", "On behalf of someone else", "Test data", "Dark mode"); dark client buttons `[data-dm]`
   - visibility signals: `#recipientSeg`, `#calloutSeg`, `#stepsSeg`, `#newsletterSeg`, `#headlineSeg`, `.seg-cta`, `.seg-promo`, `#scopeSeg` (the `hidden` property)
   - harness rows: `#testHarnessBody .harness-row.pass|.fail` with `.harness-badge` and `.harness-row-label`; a SKIPPED row is a `.fail` row whose badge text starts with "SKIPPED"

2. Edit `.gitattributes`: append `scripts/golden/snapshots/** -text` so snapshot bytes are never EOL-converted. Keep the existing `*.command text eol=lf` line.

3. Create `scripts/golden/golden.mjs` (new file, ESM, `node:` built-ins only):
   - **CLI:** `node scripts/golden/golden.mjs <capture|check|harness> [--root <dir>] [--batch <n>=15] [--budget <virtual-ms>=600000] [--timeout <s>=300] [--edge <path>]`.
   - **Server:** a static HTTP server on `127.0.0.1:0`. Serve `/__golden/*` from `scripts/golden/` and every other path from `--root` (default: the repo root resolved from the script's own location). Use a MIME map with `.html text/html; .js/.mjs text/javascript; .css text/css; .json application/json; .svg image/svg+xml; .png image/png` (module scripts need a JS MIME type), send `Cache-Control: no-store`, reject any path that resolves outside its root, and return 404 otherwise.
   - **Edge path:** resolve from `--edge`, then `EDGE_PATH`, then `%ProgramFiles(x86)%` / `%ProgramFiles%\Microsoft\Edge\Application\msedge.exe`, then `/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge`, then `microsoft-edge` on PATH. Exit with a clear message if none is found.
   - **`runEdge(url)`:** spawn Edge with `--headless=new --disable-gpu --no-first-run --no-default-browser-check --disable-sync --disable-extensions --user-data-dir=<fs.mkdtemp> --window-size=1400,1000 --virtual-time-budget=<budget> --dump-dom <url>` and collect stdout. Apply a real-time `--timeout`; when it fires, kill the spawned PID tree (`taskkill /PID <pid> /T /F` on win32, `process.kill(-pid)` elsewhere) and fail. Always `rm -rf` the temp profile, retrying for up to 5s because Edge may still hold locks. Never match processes by name or command line (FIND-SPRINT-018-13).
   - **Result parsing:** extract `<pre id="golden-out" data-status="...">BASE64</pre>` from stdout. If it is missing or `data-status` is not `done`, fail and suggest `--budget` up or `--batch` down, quoting any error message in the element. Decode base64 â†’ UTF-8 â†’ JSON.
   - **capture / check:**
     - Run `/__golden/runner.html?mode=list` and get `{ cases: [ids] }`.
     - Empty `scripts/golden/snapshots/`, keeping the directory.
     - Run `mode=capture&cases=<comma-joined ids>` in batches of `--batch`. Each batch returns `{ results: [{ id, files: { name: text } }], errors: [] }`.
     - Pass each file through `normalize()` and write it to `snapshots/<id>/<name>` byte-for-byte with no EOL conversion.
     - Any case error is fatal (exit 2).
   - **check only:** then run `git status --porcelain -- scripts/golden/snapshots`. If anything is printed, show it plus `git diff --stat -- scripts/golden/snapshots`, print `restore with: git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots`, and exit 1. Otherwise exit 0.
   - **harness:** run `mode=harness` and get `{ total, pass, fail, skip, failing: [labels], skipped: [labels] }`. Print it, then exit 1 if `fail > 0` or `total === 0`, otherwise exit 0 (skips are reported, not failed).

4. Create `scripts/golden/runner.html` (new file): a minimal page with `<pre id="golden-out" data-status="running"></pre>` and `<script type="module" src="runner.js"></script>`.

5. Create `scripts/golden/runner.js` (new file, browser module). It drives the app only through DOM and public library APIs:
   - **`loadApp(n)`:** call `localStorage.clear()` (same origin as the app), create or reuse one 1400Ã—1000 iframe, set `src='/index.html?golden=' + n`, await `load`, then poll every 50ms (2s max) until `#template` has options and `#preview.srcdoc` is non-empty. Return `{ doc, win }`.
   - **`settle(ms = 500)`:** a `setTimeout` promise; virtual time makes it cheap.
   - **Inputs and toggles:** to set an input, assign `.value` and dispatch bubbling `input` then `change`. To set a toggle, click it only if `aria-checked` differs from the wanted state. To set rich text, call `win.Quill.find(el.closest('.ql-container') || el).clipboard.dangerouslyPasteHTML(html)`, the public Quill 2 API, which goes through the same sanitizer as a paste.
   - **File inputs:** build `new win.DataTransfer()` with `new win.File([text], name, { type })`, set `input.files = dt.files`, dispatch `change`, then poll until the status text changes (`#nlDraftStatus` or `#partnerStatus`), 3s max.
   - **mode=list:** load the app once. For each `#template` option value, select it, dispatch `change`, `settle()`, and record which segments are visible. Emit:
     - `<key>--default` and `<key>--full` for every key
     - `<key>--onbehalf` when `#recipientSeg` is visible
     - for referral templates where `#calloutSeg` and `#stepsSeg` are both visible: `--callout-off`, `--steps-off`, `--both-off` (only the available one when just one is visible)
     - fixed specials when key `kellerPostman` exists: `--cta-phone`, `--cta-off`, `--testdata-off`, `--dark-gmail`, `--dark-outlook`, `--dark-applemail`
     - `partner--sj-fixture`
   - **mode=capture:** for each id, start from a fresh `loadApp`, apply the recipe from cases.js, `settle(600)`, then collect:
     - `compiled.html`: click `#viewHtmlBtn`, read `#rawHtml.value`, click `#htmlModalClose`
     - `warn.txt`: `#warn.textContent`
     - for `--default` only: `form.html` (the `.form-panel` outerHTML) and `form-values.json`, an ordered list of `{ key: id || name || DOM path, tag, type, value, checked, inHidden: !!el.closest('[hidden]') }` for every input/select/textarea in `.form-panel`
     - for every non-default case: `preview.html` (`#preview.getAttribute('srcdoc')`)
     - for partner: also click `#copyBtn` and capture `linkreport.html` (`#linkReportBody.innerHTML` + `\n` + `#linkReportMeta.textContent`)
   - **mode=harness:** start from a fresh `loadApp` and dispatch `new win.KeyboardEvent('keydown', { key: 'T', ctrlKey: true, shiftKey: true, bubbles: true })` on the iframe document. Every 500ms, count `#testHarnessBody .harness-row`. The run is done when the count is unchanged for 6 consecutive polls and either a row label contains ` -> ` (Section 16 doc-anchor rows have rendered) or a SKIPPED row exists; give up after 60s. Classify rows as pass, skip (`.fail` with badge text starting `SKIPPED`) or fail, and record the first 200 characters of each failing or skipped label.
   - **Output:** wrap everything in try/catch. Serialize the result JSON, UTF-8 encode it, base64 it in 32KB chunks, write it into `#golden-out`, and set `data-status` to `done`, or to `error` with the message on failure.

6. Create `scripts/golden/cases.js` (new file), exporting the fixed payloads and the per-variant recipes.
   - **Payloads:**
     - `RICH_ABOVE` = `<p>Hello {{Client.FirstName}}, <strong>bold</strong>, <em>italic</em> and a <a href="https://example.com/a?x=1&amp;y=2">link</a>. Call (555) 123-4567.</p><ul><li>One</li><li>Two</li></ul><ol><li>First</li></ol><p>- typed bullet</p>`
     - `RICH_BELOW` = `<p>Closing with <a href="mailto:test@example.com">email</a>.</p>`
     - `RICH_MICRO` = `<p>Fine print with <strong>bold</strong> and <a href="https://example.com/terms">terms</a>.</p>`
     - `RICH_SCOPE` = `<p><strong>Scope</strong> sentence for {{InjuredParty.First}}.</p>`
     - Plain strings, including escaping probes: preheader `Golden preheader <&> "q"`, headline `Golden headline & more`, signoff `Warm regards,`, CTA text `Book now`, CTA URL `https://example.com/book?utm_source=golden`, CTA phone `(555) 987-6543`, callout headline/body/note, four steps.
     - Promo: headline `Golden promo`, image `https://example.com/promo.png`, URL `https://example.com/promo?utm_source=golden&utm_medium=email`.
   - **`--full` recipe (fill whatever is visible):**
     - always: preheader
     - `.seg-cta` visible: CTA on, URL type, text, destination, microcopy
     - `.seg-promo` visible: promo toggle on, all three fields
     - `#headlineSeg` / `#signoffSeg` visible: fill them
     - body editors visible: `RICH_ABOVE` / `RICH_BELOW`
     - `#scopeSeg` visible: `RICH_SCOPE`
     - callout and steps visible: fill them
     - `#newsletterSeg` visible: upload `inputs/newsletter-full.json` through `#nlDraftFile` (fetched from `/__golden/inputs/`)
   - **Variants:**
     - `--onbehalf`: toggle "On behalf of someone else" on (seeded B copy)
     - `--callout-off` / `--steps-off` / `--both-off`: turn those toggles off on the default case
     - `--cta-phone`: full recipe with phone type and the phone number
     - `--cta-off`: full recipe with CTA off
     - `--testdata-off`: full recipe with "Test data" off
     - `--dark-<client>`: full recipe, then "Dark mode" on, then click `[data-dm=<client>]`
     - `partner--sj-fixture`: click the partner mode button, then upload `/fixtures/SJ-Newsletter-100126.html` through `#partnerFile` under that exact file name, which pins the lint issue month

7. Create `scripts/golden/inputs/newsletter-full.json` (new file): a version-1 newsletter draft for `lernerRoweNewsletter`.
   - Set preheader, `wrapper.issueLabel` and `wrapper.spanishUrl`, and include every `NEWSLETTER_BLOCK_TYPES` type.
   - Article: four blocks for the layouts `imageTop` (https image), `imageLeft` (empty image, so a placeholder), `imageRight` (https image, `linkStyle: 'link'`) and `compact` (button).
   - promoBand: two blocks, `imageMode` image and none.
   - statStrip: three stats.
   - Add one deliberately empty article, which exercises the "empty section" warning.
   - Take prop keys only from the registry (grep `const NEWSLETTER_BLOCK_TYPES` in index.html), and confirm the load status reads `Loaded newsletter-full.json (N sections).`

8. Create `scripts/golden/normalize.mjs` (new file). Export `normalize(name, text, { year })` with a named rule list:
   - `copyrightYear` replaces `(&copy;|Â©)(\s*)<current year>` with `$1$2{{YEAR}}`. Comment it as the source `readNewsletterContent` â†’ `year: new Date().getFullYear()`.
   - Add a rule only after two back-to-back captures differ, and comment the producing code for each.
   - Candidate if it proves unstable: an inline `height` on `#testData` written by `autoSizeTestData` in form.html.
   - Never collapse whitespace or rewrite markup.

9. Run `capture`, inspect several outputs by eye, commit-stage the snapshots, then run `check` twice. Both must be clean. Run mutations (a), (b) and (c) from the ACs, revert each, and confirm `check` is clean again.

10. Run `harness`. Expect fail 0, skip 0 and a total equal to the top CHANGELOG count (528 at plan time).
    - **If a row fails only inside the iframe:** confirm it passes top-level through the FIND-SPRINT-018-12 CDP recipe, then switch harness mode, and only harness mode, to top-level CDP: Edge with `--remote-debugging-port=0`, read the port from the `DevToolsActivePort` file in the temp profile, select the page target by URL (never the first `page` target, FIND-SPRINT-018-13), and use Node's built-in `WebSocket` (Node 22+) or `fetch`. Keep the same CLI and output. Record the reason in the report.
    - Capture/check must stay on dump-dom; that was your decision.

11. Docs:
    - **`CLAUDE.md`:** change the Test line to `node scripts/golden/golden.mjs check` (compiled output + form DOM vs committed snapshots) and `node scripts/golden/golden.mjs harness` (Ctrl+Shift+T panel; needs Edge and internet).
    - **`CODE-PATTERNS.md`:** add the section "Golden snapshots and the headless harness". Cover the commands, `--root`, what each snapshot file is, the case matrix, the normalization rules, the row-classification rule, the zero-behavior rule (fix the code, never the snapshot), and the CDN-drift re-baseline procedure: run capture on the task's base commit in a temporary `git worktree`; if the same diff appears there, the drift is environmental (for example the floating `quill@2` CDN), so commit a separate `chore(golden): re-baseline (CDN drift)` before continuing. Use plain backticks only, with no `grep`-prefixed anchors.
    - **`ARCHITECTURE.md`:** add a Top-Level Layout bullet for `scripts/golden/` (dev-only, not shipped).
    - **`CHANGELOG.md`:** add `## <commit date> â€” Tooling: golden snapshots and headless harness runner` with the case count and the baseline harness total.

12. Commit as `test(TASK-066): golden snapshot check and headless harness runner`, including the snapshots.

## Acceptance Criteria

- PASS when capture writes the full matrix (32 default, 32 full, 13 on-behalf, the referral/CTA/test-data/dark variants and the partner case) with the stated files per case.
- PASS when two consecutive `check` runs exit 0 with a clean `git status` for the snapshots.
- PASS when each of the three mutations makes `check` exit 1 on the expected files, and the reverted tree checks clean.
- PASS when normalization is limited to named, commented, proven-volatile rules (the copyright year at minimum).
- PASS when `harness` reproduces the baseline total with 0 fail and 0 skip, and a mutation turns it red with the row label printed.
- PASS when no stray Edge process or temp profile remains.
- PASS when `index.html`, `EmailBuilder-Mac/` and `fixtures/` are untouched.
- PASS when `.gitattributes` holds the `-text` rule.
- PASS when CLAUDE.md, CODE-PATTERNS.md, ARCHITECTURE.md and CHANGELOG.md are updated as described.

## Test Strategy

The tool is the test. Its behavior is proven by determinism (two clean checks after the commit) and by sensitivity: mutations (a) compiled output, (b) form DOM, (c) partner pipeline. Harness mode is proven by reproducing the CHANGELOG baseline total and by one mutation. No in-app harness rows change.

## Hardest Decision

The runner drives the app through its public DOM inside an iframe, rather than calling internal functions or adding a dev hook to `index.html`. That keeps `index.html` untouched (zero behavior change) and makes the oracle independent of where code lives, so the same snapshots stay valid through the module split. The cost is slower runs (a fresh iframe load per case) and reliance on timing settles. Virtual time makes the settles cheap, and fresh loads keep seeding side effects from leaking between cases.

## Rejected Alternatives

- **A `?golden=1` hook in the app:** a production behavior change, and it would have to move in Pass 2.
- **Hash-only snapshots:** you rejected them, and a hash says nothing about what changed.
- **CDP for capture:** you chose dump-dom. CDP is allowed only as a harness-mode fallback, and only if the iframe context is proven to break rows.
- **One Edge run for all ~95 cases:** batching (`--batch`) keeps each dump within the virtual-time budget and limits what a hang costs.

## Lowest Confidence Area

The riskiest assumption is headless Edge `--dump-dom` with `--virtual-time-budget` on Windows: stdout capture when spawned from Node, and whether virtual time waits for the iframe's CDN module fetches. If stdout is empty or the sentinel never reaches `done` even with a large budget and a batch size of 1, stop and report BLOCKED with the evidence; do not silently switch capture to CDP. Second, Quill loads from the floating `quill@2` CDN tag, so a Quill release during the refactor would change `form.html` (toolbar markup) for reasons unrelated to the code. The re-baseline procedure covers that. Third, harness rows that depend on focus may behave differently inside an iframe; step 10 handles this.
