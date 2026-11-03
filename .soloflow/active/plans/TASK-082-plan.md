---
id: TASK-082
title: "Launchers bind to localhost; index.html explains itself when opened from disk"
idea: SPRINT-011-019-proposal (B12)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - Email Builder.bat
  - EmailBuilder-Mac/Email Builder.command
  - index.html
  - README.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - .gitattributes
  - EmailBuilder-Mac/README.txt
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/runner.js
  - .soloflow/active/findings/SPRINT-019-findings.md
acceptance_criteria:
  - criterion: "Both launchers bind 127.0.0.1 for Python and npx and no longer advertise LAN access"
    verification: "grep -c 'python -m http.server %PORT% --bind 127.0.0.1' \"Email Builder.bat\" returns 1; grep -c 'tcp://127.0.0.1:%PORT%' \"Email Builder.bat\" returns 1; grep -c 'python3 -m http.server \"$PORT\" --bind 127.0.0.1' \"EmailBuilder-Mac/Email Builder.command\" returns 1; grep -c 'tcp://127.0.0.1:$PORT' \"EmailBuilder-Mac/Email Builder.command\" returns 1; grep -ciE '0\\.0\\.0\\.0|over LAN' returns 0 for both files"
  - criterion: "The Mac launcher keeps LF line endings"
    verification: "git ls-files --eol \"EmailBuilder-Mac/Email Builder.command\" shows i/lf"
  - criterion: "Opening index.html from disk shows a visible notice; over http nothing is added"
    verification: "grep -c \"location.protocol === 'file:'\" index.html returns 1; headless Edge --dump-dom on the file:// URL of index.html contains id=\"fileProtocolNotice\"; node scripts/golden/golden.mjs check prints 'Golden check clean.'"
  - criterion: "Harness unchanged"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0, total = T0"
  - criterion: "Docs state the launchers bind localhost and describe the notice"
    verification: "grep -c 'Both launchers and the manual commands bind to' README.md returns 1; grep -c 'fileProtocolNotice' ARCHITECTURE.md returns at least 1; grep -c \"index.html`'s only script loads\" CODE-PATTERNS.md returns 0; the first '## ' entry of CHANGELOG.md names TASK-082"
depends_on: []
estimated_complexity: low
epic: null
test_strategy:
  needed: false
  justification: "The launchers and a file://-only notice cannot be exercised by the http-served harness; verified by grep, git eol, a headless Edge file:// dump and a clean golden check (the notice is outside .form-panel and only created under file://)."
---

# Launchers bind to localhost; index.html explains itself when opened from disk

## Objective

`Email Builder.bat` and `EmailBuilder-Mac/Email Builder.command` run `python -m http.server` with no `--bind`, and their npx fallback listens on `tcp://0.0.0.0`. Both print "Also accessible over LAN". Run from the repo root, that serves the whole checkout (including `.git/` and `.soloflow/`) to the local network, contradicting README.md:22's localhost promise (FIND-SPRINT-019-45). Separately, since the ES-module split, double-clicking `index.html` shows a styled form with no brands and no preview and gives no explanation (FIND-SPRINT-019-20). This task binds both launchers to 127.0.0.1 (the documented intent) and adds a tiny classic script that shows a visible notice under `file:`.

## Implementation Steps

1. **Baseline.** Run `node scripts/golden/golden.mjs check` (clean) and `harness` (record T0).

2. **`Email Builder.bat`.**
   - `python -m http.server %PORT%` → `python -m http.server %PORT% --bind 127.0.0.1`.
   - `npx --yes serve . -l tcp://0.0.0.0:%PORT%` → `npx --yes serve . -l tcp://127.0.0.1:%PORT%`.
   - Delete both `echo  Also accessible over LAN at http://[your-local-ip]:%PORT%` lines.
   - Add one REM line in the header: the server listens on this computer only (127.0.0.1).

3. **`EmailBuilder-Mac/Email Builder.command`** (keep LF line endings; `.gitattributes` enforces them):
   - `python3 -m http.server "$PORT"` → `python3 -m http.server "$PORT" --bind 127.0.0.1`.
   - `"tcp://0.0.0.0:$PORT"` → `"tcp://127.0.0.1:$PORT"`.
   - Delete both "Also accessible over LAN" echo lines.
   - Add the same one-line header note.
   - Do not touch the bundle's `index.html`, `css/` or `js/` copies.

4. **`index.html`.**
   - **File:// notice.** Immediately before `<script type="module" src="js/editor.js"></script>`, add a classic inline script (no `type`, no `src`):
     ```html
     <script>
     if (location.protocol === 'file:') {
       var n = document.createElement('div');
       n.id = 'fileProtocolNotice';
       n.setAttribute('role', 'alert');
       n.style.cssText = 'padding:14px 18px;background:#fef3c7;color:#713f12;border-bottom:2px solid #f59e0b;font:15px/1.5 system-ui,sans-serif;';
       n.textContent = 'Email Builder has to be opened through its launcher, not straight from the file. Close this tab and double-click "Email Builder.bat" (Windows) or "Email Builder.command" (Mac) in this folder.';
       document.body.insertBefore(n, document.body.firstChild);
     }
     </script>
     ```
     It must not contain an HTML comment delimiter, a line starting with `import` or `export`, or any doc grep needle.
   - **HOW TO RUN comment.** In the head comment's Option B, change the commands to `python -m http.server 8080 --bind 127.0.0.1` and `npx serve . -l tcp://127.0.0.1:8080`, and the URL line to `then open http://127.0.0.1:8080/ in a browser.`

5. **Verify.**
   - **Launcher bindings:** grep both launchers per the ACs, and run `git ls-files --eol "EmailBuilder-Mac/Email Builder.command"` (expect `i/lf`).
   - **Optional live check:** start `python -m http.server 8080 --bind 127.0.0.1` from the repo root and confirm `netstat -ano | findstr :8080` shows `127.0.0.1:8080`, not `0.0.0.0:8080`. Stop it afterwards.
   - **File:// notice:** run Edge headless (the path `golden.mjs` finds, or `EDGE_PATH`): `"<edge>" --headless=new --disable-gpu --dump-dom "file:///<absolute repo path with forward slashes>/index.html"`. Confirm the output contains `id="fileProtocolNotice"`. Paste the matching line into the done report.
   - **http unchanged:** `node scripts/golden/golden.mjs check` must be clean, because the notice lives outside `.form-panel` and is never created over http. `harness` must give total T0, fail 0, skip 0.

6. **Docs, same task.**
   - **`README.md`, "How to run":** replace "The server binds to `127.0.0.1` (localhost only) so nothing on your Wi-Fi can reach it." with "Both launchers and the manual commands bind to `127.0.0.1` (localhost only), so nothing on your Wi-Fi can reach the app or the files in this folder." After the "must be served over http://" sentence, add: "Opened straight from disk, the page shows a yellow notice telling you to use the launcher."
   - **`ARCHITECTURE.md`:**
     - Entry Points `index.html` bullet: add that it also holds a classic inline script that, only under `file:`, inserts a `#fileProtocolNotice` banner pointing at the launchers (it imports nothing and is not application code).
     - Build & Run: add that `Email Builder.bat` and the Mac `.command` bind `127.0.0.1`.
   - **`CODE-PATTERNS.md`, Module layering bullet:** replace "`index.html`'s only script loads `js/editor.js`" with "`index.html`'s only module script loads `js/editor.js` (its one classic inline script is the `file:` notice, which imports nothing)". The Section 16 crawl ignores classic scripts, so no guard change is needed.
   - **`CHANGELOG.md`:** new top entry `## <execution date> — Fixed: launchers serve on localhost only; opening index.html from disk explains itself`, covering both launchers, the notice, and that golden and harness are unchanged.

## Acceptance Criteria

1. Both launchers bind 127.0.0.1 for Python and npx, and the LAN lines are gone.
2. The `.command` file keeps LF line endings.
3. Under `file:` the notice appears; over http, golden is clean.
4. The harness total is unchanged and green.
5. README, ARCHITECTURE, CODE-PATTERNS and CHANGELOG are updated.

## Test Strategy

No harness rows: the http-served harness cannot open `file:`, and the launchers are shell scripts. Verification is the grep and `git ls-files --eol` checks, one headless Edge `--dump-dom` of the `file:` URL, and the unchanged golden/harness gates.

## Hardest Decision

LAN access or not. README.md:22 already promises localhost-only and the manual commands already bind 127.0.0.1, so the launchers are the outliers. Serving `.git/` and `.soloflow/` to a network is a real exposure, and no doc describes LAN use as a feature. Binding localhost is therefore chosen. If the user wants LAN access, revert the launcher edits and scope the README sentence to the manual commands instead.

## Rejected Alternatives

- **Serve only the app files from a subfolder:** that is a bigger launcher rewrite, and binding localhost already removes the exposure.
- **Static notice markup hidden by CSS and revealed by script:** it would change every `form.html` snapshot if placed in the panel, and it adds markup that is meaningless over http. A script-created element appears only when needed.
- **Inline the notice text in `css/styles.css`:** a stylesheet cannot detect the protocol.

## Lowest Confidence Area

- **Headless Edge and `file:`.** `--dump-dom` of a `file:` URL should run classic inline scripts. If Edge blocks it, verify manually by opening `index.html` in Edge and record a screenshot or a description.
- **`npx serve` listen syntax.** `-l tcp://127.0.0.1:PORT` matches README's manual command, but an old cached `serve` version could reject it. The Python path is the primary one.
