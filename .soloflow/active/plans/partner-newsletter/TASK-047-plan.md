---
id: TASK-047
idea: IDEA-010
status: approved
created: 2026-10-02T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
  - CLAUDE.md
files_readonly:
  - fixtures/SJ-Newsletter-100126.html   # user-supplied, committed before dispatch (see prerequisites); never edited by this task
  - .soloflow/active/ideas/IDEA-010.md
acceptance_criteria:
  - criterion: "A Mode control switches between Template and Partner newsletter, and partner mode hides the template form"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1 and open http://127.0.0.1:8080/. Click Mode > Partner newsletter. Only the Mode card, #partnerSeg and the Test data card are visible in the form panel. Click Template. The template form returns with the previously selected template and any typed body copy intact, and #partnerSeg is hidden."
  - criterion: "Upload and paste both load the partner file into the preview"
    verification: "Choose fixtures/SJ-Newsletter-100126.html in #partnerFile. The preview renders the Sweet James newsletter, and #partnerStatus names the file and says an outer wrapper was removed. Clear the textarea and paste the same file's text into #partnerSource instead. The preview is the same."
  - criterion: "Unwrapping is a byte-exact slice that leaves Outlook code untouched"
    verification: "Harness rows 'Partner: wrapped document unwraps to the inner document byte-for-byte', 'Partner: Outlook conditional comments and VML survive unwrapping untouched' and 'Fixture: unwrapped document is a byte-exact slice of the file' PASS. View HTML on the uploaded fixture contains no 'Untitled Document'."
  - criterion: "A non-document is refused with a humanized error, and Copy is blocked"
    verification: "Paste <p>hello</p> into #partnerSource. #warn shows a message starting 'Partner newsletter:' that contains no '<' or '>' and no JS exception text. Clicking Copy HTML shows a copy error next to the button, and the clipboard is unchanged."
  - criterion: "Copy HTML in partner mode copies exactly the partner output"
    verification: "With the fixture loaded, Copy HTML shows 'Copied', and the clipboard text equals the View HTML textarea text."
  - criterion: "The preview iframe is sandboxed in partner mode only"
    verification: "In the DevTools console, document.getElementById('preview').getAttribute('sandbox') returns 'allow-scripts allow-popups allow-popups-to-escape-sandbox' in partner mode and null after switching back to Template."
  - criterion: "The whole harness is green, including the new sections and the anchor-drift guard"
    verification: "After a fresh reload (Template mode is the default), Ctrl+Shift+T over http://127.0.0.1:8080 shows every row PASS. This includes every row in 'Partner newsletter â€” ingest and unwrap', every row in 'Partner newsletter â€” Sweet James fixture' (PASS, not SKIPPED), and every Section 16 'Documentation anchor drift guard' row."
  - criterion: "No literal HTML comment delimiters are added to index.html"
    verification: "git diff <pre-task HEAD> -- index.html | grep -E '^[+].*(<!--|-->)' prints nothing"
  - criterion: "Docs ship in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the execution date and names Partner newsletter mode. ARCHITECTURE.md contains the anchors grep `function setPartnerMode`, grep `function buildPartnerNewsletter` and grep `function humanizePartnerError`. grep -n 'fixtures/' returns at least 1 match in each of CLAUDE.md, README.md and ARCHITECTURE.md. README.md has a 'Partner newsletter mode' heading. CODE-PATTERNS.md mentions 'never re-serialized' and the '<!' + '--' comment-delimiter rule, and its wireSegControl entry lists the mode switch."
  - criterion: "The Mac snapshot is byte-identical to root"
    verification: "PowerShell (Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash returns True"
depends_on: []
estimated_complexity: medium
epic: partner-newsletter
test_strategy:
  needed: true
  justification: "New pure ingest functions (unwrap, pipeline, error humanizer), a render/copy fork and a mode switch. The in-page Ctrl+Shift+T harness is the project's only test surface."
  targets:
    - behavior: "unwrapPartnerHtml: a wrapped document returns the inner document byte-for-byte; an unwrapped document passes through with unwrapped false; mso comments and VML survive"
      test_file: "index.html"
      type: unit
    - behavior: "buildPartnerNewsletter: empty input is empty and not an error; a fragment without <body> gets a 'Partner newsletter:' error; a valid document has no error"
      test_file: "index.html"
      type: unit
    - behavior: "humanizePartnerError: every known code and an unknown code return 'Partner newsletter:' messages with no angle brackets"
      test_file: "index.html"
      type: unit
    - behavior: "DOM: #partnerSeg, #partnerSource, #partnerFile and the two Mode buttons exist; the preview sandbox attribute matches partnerMode"
      test_file: "index.html"
      type: component
    - behavior: "Fixture (async, fetched over HTTP): the wrapper is detected, the result is a byte-exact slice with one <html> open tag and contains <center, and the pipeline has no error"
      test_file: "index.html"
      type: integration
prerequisites:
  - check: "git ls-files --error-unmatch fixtures/SJ-Newsletter-100126.html"
    fix: "Save the Sweet James sample as fixtures/SJ-Newsletter-100126.html, then: git add fixtures/SJ-Newsletter-100126.html && git commit -m 'chore: add Sweet James newsletter fixture (IDEA-010)'"
    description: "Every partner-newsletter task grounds its anchors (wrapper, <center>, mceFooterSection, disclaimer, links) in this file, and the harness fetches it. It must be tracked so run branches and worktrees contain it."
    blocking: true
---

# Partner newsletter mode: ingest, unwrap, preview and copy wiring

## Objective

Add a session-only **Partner newsletter** mode next to the existing template flow. A marketer pastes or uploads a full partner HTML file (Sweet James first). The app detects and removes an outer wrapper document, such as the Dreamweaver "Untitled Document" shell in the sample. It keeps the partner HTML as a string that is never parsed and re-serialized, previews it in a sandboxed iframe, and routes Copy HTML / View HTML to that string. This task lays the foundation the later tasks extend: the pure `buildPartnerNewsletter` pipeline, the `humanizePartnerError` table, the hardcoded `SWEET_JAMES_PARTNER` constant, and the two harness sections (synthetic plus fixture).

## Implementation Steps

0. **Pre-flight.**
   - Confirm the prerequisite passes.
   - Run `git status --porcelain -- index.html EmailBuilder-Mac/index.html CHANGELOG.md ARCHITECTURE.md README.md CODE-PATTERNS.md CLAUDE.md`. If anything is printed, STOP and report BLOCKED.
   - Record whether `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash`. Step 15 needs it.

1. **Survey the fixture (read-only).** Open `fixtures/SJ-Newsletter-100126.html` and record the following in your done report, because TASK-048 to TASK-051 depend on these facts:
   - (a) The outer wrapper's shape: outer `<title>`, where the inner document starts (`<!DOCTYPE` or `<html`), and how many `</html>` there are.
   - (b) Whether the inner document has the hidden preheader `display:none` div(s) followed by a `<center>`.
   - (c) The tag name that carries class `mceFooterSection`.
   - (d) Where the SJ attorney-advertising disclaimer sits, inside or outside that footer, and its exact distinctive phrase.
   - (e) Which markup the section headings use (`<h1>`â€“`<h4>` or something else).
   - (f) The count of `<!--[if mso` blocks and `v:roundrect` elements.
   
   If there is no outer wrapper, or the inner document has no `<body`, STOP and report BLOCKED with what you found.

2. **Markup (index.html, form panel).**
   - Immediately before `<div class="seg seg-meta">`, add a mode card. Do not add any HTML comment.
     `<div class="seg seg-mode"><div class="field"><label>Mode</label><div class="seg-control" role="group" aria-label="Builder mode"><button type="button" class="active" data-mode="template" aria-pressed="true">Template</button><button type="button" data-mode="partner" aria-pressed="false">Partner newsletter</button></div></div></div>`
   - Immediately after the `.seg-meta` card, add `<div class="seg seg-partner" id="partnerSeg" hidden>` containing:
     - a `.seg-head` with title "Partner newsletter" and `.seg-tag` "Sweet James";
     - a `.field` with `<label for="partnerFile">Upload the exported HTML file</label><input type="file" id="partnerFile" accept=".html,.htm,text/html" />`;
     - a `.field` with `<label for="partnerSource">â€¦or paste the whole file</label><textarea id="partnerSource" class="mono-textarea" spellcheck="false" rows="8"></textarea><div class="hint" id="partnerStatus">Paste or upload the full file. It is kept exactly as sent and never rebuilt, so Outlook-only code survives.</div>`.

3. **CSS (`<style>`, next to the `.seg.seg-meta` rule).**
   - `.seg.seg-mode` should look like `.seg.seg-meta`: transparent, no border, no padding, `margin-bottom: 12px`.
   - `.seg.seg-partner { background: #f7f8fb; border-color: #e0e3ea; }`.
   - `#partnerSource { max-height: 260px; overflow: auto; }`.
   - `.seg-partner textarea.invalid, .seg-partner textarea.invalid:focus` should mirror the `.seg-referral textarea.invalid` rule.
   - `.form-panel.partner-mode > .seg:not(.seg-mode):not(.seg-partner):not(.seg-test) { display: none; }`. Use CSS hiding, not the `hidden` attribute, so `syncTemplateFormLayout()`'s own `hidden` state is preserved and restored untouched.

4. **Hardcoded partner constant.** Directly after the closing `};` of `const templates` (outside the map, so README's template-key guard is unaffected), add a commented `const SWEET_JAMES_PARTNER = { name: 'Sweet James Accident Attorneys' };`. The comment should say it is hardcoded by decision (IDEA-010 Q3: refactor when a second partner appears) and that later tasks add fields.

5. **Error humanizer.** Add `const PARTNER_ERROR_MESSAGES` and `function humanizePartnerError(code)`. Every message starts with `Partner newsletter: `, is plain English, contains no `<`/`>`, and never includes raw exception text. The function returns a generic message for an unknown code. Codes for this task:
   - `not-a-document`: "this doesn't look like a complete newsletter file. Paste the whole exported file, or use Upload."
   - `file-read-failed`: "couldn't read that file. Save it again and re-upload, or paste its contents instead."
   - `file-not-html`: "that file isn't an .html file. Export the newsletter as HTML and upload that."
   - `internal`: "something went wrong while preparing this newsletter. Reload the page and try again; if it keeps happening, tell the Email Builder maintainer."

6. **Pure `unwrapPartnerHtml(source)` returning `{ html, unwrapped }`.**
   - Let `s = String(source ?? '')`.
   - Find the first `/<body\b[^>]*>/i` match. If there is none, return `{ html: s, unwrapped: false }`.
   - In the text after it, search `/<!doctype\b|<html\b/i`. If there is none, return the input unchanged.
   - `innerStart` is that index. `innerEnd` is the first case-insensitive `</html>` at or after `innerStart`, plus 7.
   - Require another `</html>` after `innerEnd` (the outer document must close after the inner). If any of these is missing, return the input unchanged.
   - Return `{ html: s.slice(innerStart, innerEnd), unwrapped: true }`.
   - Never trim, normalize, or touch anything inside the slice.

7. **Pure `buildPartnerNewsletter(source)`.** Return `{ empty, html, sourceHtml, unwrapped, links: [], notices: [], error }`. Later tasks extend this shape and add parameters, so add a comment block documenting it.
   - Whitespace-only input gives `empty: true, error: ''`.
   - Otherwise unwrap. `sourceHtml` and `html` both start as the unwrapped string.
   - If `!/<body\b/i.test(html)`, set `error = humanizePartnerError('not-a-document')`.

8. **State and mode switch.**
   - Add `let partnerMode = false;`, `let partnerLoadNote = '';` and `let lastPartnerResult = null;`.
   - Add `partnerSeg`, `partnerSource`, `partnerFile`, `partnerStatus` and `formPanel` (`document.querySelector('.form-panel')`) to `els`.
   - `function setPartnerMode(on)` does the following, in this order:
     1. Set `partnerMode`.
     2. Toggle `partner-mode` on `els.formPanel`.
     3. Set `els.partnerSeg.hidden = !on`.
     4. If `on`, call `els.preview.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox')`; otherwise call `els.preview.removeAttribute('sandbox')`.
     5. Call `clearAllInvalid()`.
     6. Call `render()`.
     
     `render()` comes last on purpose: sandbox flags only apply on the next navigation, which the `srcdoc` assignment triggers. Note this in a comment.
   - Wire the switch with `wireSegControl(document.querySelectorAll('.seg-control button[data-mode]'), btn => setPartnerMode(btn.dataset.mode === 'partner'))`.
   - Mode is session-only. Do not read or write `localStorage`.

9. **Render fork.**
   - The first statement of `render()` becomes `if (partnerMode) { renderPartnerNewsletter(); return; }`.
   - `function renderPartnerNewsletter()` wraps everything in try/catch. On a throw it sets `lastHtml = ''` and calls `showWarn(humanizePartnerError('internal'))`. Inside:
     - Build `result = buildPartnerNewsletter(els.partnerSource.value)` and store it in `lastPartnerResult`.
     - If `result.empty`: set `lastHtml = ''`, set `srcdoc` to a static muted message ("Paste or upload the Sweet James newsletter to preview it here."), and call `showWarn('')`.
     - Else if `result.error`: set `lastHtml = ''`, set `srcdoc = withPreviewLinkHandler(result.sourceHtml)`, and call `showWarn(result.error)`.
     - Else: set `lastHtml = result.html` and `srcdoc = withPreviewLinkHandler(applyDarkMode(applyTestData(result.html)))`. Build warnings in this order: `templateError` (unshift), then `result.notices`, then `darkModeError`. Call `showWarn(warnings.join(' Â· '))`.
     - Finally, set `els.partnerStatus.textContent` to `partnerLoadNote` plus " Outer wrapper document removed." when `result.unwrapped`. When both are empty, use the default hint text.

10. **Input wiring.**
    - On `#partnerSource` input: set `partnerLoadNote = ''`, remove `invalid`, and call `scheduleRender()`.
    - On `#partnerFile` change:
      - If there is no file, return.
      - If the name doesn't match `/\.html?$/i` and the type isn't `text/html`, set `partnerStatus` to `humanizePartnerError('file-not-html')` and return.
      - Use `FileReader.readAsText(file)`. On load: set the textarea value, set `partnerLoadNote = 'Loaded ' + file.name + ' (' + kb + ' KB).'`, and call `render()`. On error: set `partnerStatus` to `humanizePartnerError('file-read-failed')`.
      - Reset `input.value = ''` afterwards so the same file can be chosen again.

11. **Copy wiring.**
    - Extract the clipboard block at the end of `runCopyAction()` (the `navigator.clipboard.writeText` attempt plus the `execCommand` fallback) into `async function copyTextToClipboard(text)`, which returns `'copied' | 'copy-failed'`. The template branch calls it with `lastHtml`, with unchanged behavior.
    - Directly after `clearAllInvalid();` in `runCopyAction()`, add `if (partnerMode) return runPartnerCopyAction();`.
    - `async function runPartnerCopyAction()`:
      - With an empty source, call `markInvalid(els.partnerSource)` and `showCopyError('Paste or upload the partner newsletter')`, and return `'validation-failed'`.
      - Otherwise call `render()`. If `!lastHtml`, call `showCopyError('Canâ€™t copy yet â€” see the message above the preview')` and return `'validation-failed'`.
      - Otherwise return `copyTextToClipboard(lastHtml)`.
    - View HTML needs no change, because it reads `lastHtml`.

12. **Harness, synthetic section (inside `renderTestHarness`, after Section 20's `renderPredicateFixtures` call).**
    - Add `harnessSection(body, 'Partner newsletter â€” ingest and unwrap')`.
    - Build comment delimiters as `const PN_C = '<!' + '--'; const PN_E = '--' + '>';`. Never write them literally.
    - Synthetic fixtures:
      - `PN_INNER` is a single-line doctype, html, head, `<body><div style="display:none">Pre</div><center>â€¦</center></body></html>`. It contains `PN_C + '[if mso]><v:roundrect href="https://sweetjames.com/x?a=1&amp;b=2"></v:roundrect><![endif]' + PN_E` and an `<a href="https://sweetjames.com/x?a=1&amp;b=2">`.
      - `PN_WRAPPED` is an outer doctype/html/head/`<title>Untitled Document</title>`/`<body>` with `'\n' + PN_INNER + '\n'` inside and closing `</body></html>`.
    - Use `renderPredicateFixtures` with these labels:
      - 'Partner: wrapped document unwraps to the inner document byte-for-byte'
      - 'Partner: an unwrapped document passes through unchanged (unwrapped false)'
      - 'Partner: Outlook conditional comments and VML survive unwrapping untouched' (the output includes `PN_C + '[if mso]><v:roundrect'` and two `&amp;b=2`)
      - 'Partner: a fragment with no <body> is refused with a Partner newsletter: message' (no `<`/`>` in the message)
      - 'Partner: empty input is empty, not an error'
      - 'Partner: humanizePartnerError covers every code and falls back for unknown codes'
      - 'Partner: preview iframe sandbox matches the current mode' (`partnerMode ? sandbox === '<the three flags>' : !hasAttribute('sandbox')`)
      - 'Partner: mode control and partner inputs are in the DOM'

13. **Harness, fixture section (async; must stay the LAST section in `renderTestHarness`; later tasks insert their synthetic sections above it and add rows inside it).**
    - Add `harnessSection(body, 'Partner newsletter â€” Sweet James fixture')`.
    - Capture a container div synchronously, following the Section 16 pattern.
    - In an async IIFE, fetch `const PARTNER_FIXTURE_PATH = 'fixtures/SJ-Newsletter-100126.html'` with `{ cache: 'no-store' }`.
    - If the fetch fails, render one predicate row, 'Read the Sweet James fixture over HTTP', with failText `'SKIPPED â€” fixture not available'`. Its description should say: serve from the repo root, make sure the fixture is committed, and note that the Mac bundle ships without fixtures so the section SKIPs there by design.
    - Otherwise, inside a try/catch that renders one 'FAIL â€” fixture rows crashed' row on a throw, build a `fixtures` array with these rows and call `renderPredicateFixtures(container, fixtures)` once at the end:
      - 'Fixture: outer wrapper detected and removed' (`unwrapped` is true and 'Untitled Document' is absent)
      - 'Fixture: unwrapped document is a byte-exact slice of the file' (`src.includes(html)`)
      - 'Fixture: exactly one <html> open tag remains and a <center> is present'
      - 'Fixture: pipeline reports no error'
    - Add a comment telling later tasks to push rows into this `fixtures` array.

14. **Docs (same commit).**
    - **ARCHITECTURE.md**
      - New Major Components bullet "Partner newsletter mode". It describes the session-only mode switch (grep `function setPartnerMode`), the string-only pipeline (grep `function buildPartnerNewsletter`, grep `function unwrapPartnerHtml`), errors through grep `function humanizePartnerError` into `#warn`, the render fork, and the hardcoded `SWEET_JAMES_PARTNER`.
      - Correct the *Copy / output flow* bullet to say `runCopyAction()` delegates to `runPartnerCopyAction()` in partner mode and both share `copyTextToClipboard()`.
      - Amend the preview-iframe paragraph: the iframe is sandboxed (no `allow-same-origin`) while partner mode is on.
      - Data Model: add the `#partnerSource` textarea (grep `id="partnerSource"`), which is not persisted, and say that the mode is session-only and `localStorage` is unchanged.
      - Top-Level Layout: add `fixtures/`.
    - **README.md**
      - Under Workflow, add `### Partner newsletter mode (Sweet James)`: how to switch, paste or upload, wrapper removal, that the file is never rebuilt, and that Copy/View HTML use the partner output.
      - Add `fixtures/` to Files.
      - Add partner newsletter mode to Scope "In".
    - **CODE-PATTERNS.md**
      - Recurring Patterns bullet "Partner HTML is spliced, never re-serialized". Partner HTML is edited only by string slicing at known offsets. DOMParser or `innerHTML` may be used to read text, never to produce output, because re-serializing rewrites conditional comments and VML.
      - Gotcha bullet: no literal comment delimiters in script source. Never write the four characters `<!--` or the three characters `-->` in the module script. Build them as `'<!' + '--'` / `'--' + '>'` or match them with `-{2}`. The anchor-drift guard's comment stripper and the HTML script parser both react to them.
      - Add the mode switch to the wireSegControl "Use it for" list.
      - In the Harness section renderers entry, mention the async fixture section (prose only; no new grep anchor for harness internals).
    - **CLAUDE.md** Layout: add a bullet for `fixtures/` (sample partner files fetched by the harness, not shipped in the Mac bundle).
    - **CHANGELOG.md**: new top entry `## <execution date> â€” Added: Partner newsletter mode (Sweet James) â€” ingest, unwrap, preview` with Added/Changed bullets that cover all of the above, plus "Applied to the `EmailBuilder-Mac/` snapshot copy as well."

15. **Mac snapshot.** If step 0 showed parity, copy root `index.html` over `EmailBuilder-Mac/index.html` and re-check the hash. If it showed divergence, do not overwrite; report it as a finding.

16. **Verify.** Serve over HTTP, reload, open Ctrl+Shift+T in Template mode, and confirm every row passes. Then perform the manual acceptance criteria.

17. **Commit.** Use `feat(TASK-047): partner newsletter mode â€” ingest, unwrap, sandboxed preview`, touching only the owned files.

### Invariants
- No literal `<!--`/`-->` in new script or markup lines, and no literal `<script`/`</script>` in new JS strings.
- No new line inside `renderTestHarness` starts at column 0, and no new multi-line literal does either.
- Template-mode behavior and export are unchanged. The only change on that path is the `copyTextToClipboard` extraction.
- Partner text is never passed through a `.replace()` with a string replacement. Use function replacers wherever partner-derived text is substituted.

## Acceptance Criteria

1. The Mode switch works and partner mode hides the template form. Switching back restores it intact.
2. Both upload and paste load and preview the fixture. The status notes the file and the wrapper removal.
3. Unwrap is a byte-exact slice. The three named harness rows PASS. View HTML has no 'Untitled Document'.
4. A non-document produces a 'Partner newsletter:' message with no angle brackets, and Copy is blocked.
5. The clipboard equals View HTML in partner mode.
6. The sandbox attribute is present only in partner mode.
7. The harness is fully green over HTTP, including both new sections (fixture rows PASS, not SKIPPED) and Section 16.
8. The index.html diff adds no literal comment delimiters.
9. The docs greps pass and the CHANGELOG top entry is present.
10. The Mac snapshot hash equals root.

## Test Strategy

All tests live in the Ctrl+Shift+T harness in `index.html`.
- The synthetic section uses single-line string fixtures with comment delimiters built by concatenation. It covers unwrap byte-exactness, the passthrough case, mso/VML survival, the not-a-document error, empty input, humanizer coverage, sandbox and mode consistency, and DOM presence.
- The async fixture section fetches `fixtures/SJ-Newsletter-100126.html` over HTTP. It SKIPs (does not FAIL) when the fetch fails, which is the expected result in the Mac bundle and from file://.
- No mocking is needed. The pure functions take strings.

## Hardest Decision

Adding a mode, rather than a template picker entry or a separate page. A picker entry would put a non-MJML "template" into `templates`. That trips README's template-key guard and drags the form/validation/MJML path into a flow that bypasses it entirely. A separate page breaks the single-file rule. A session-only mode with a single top-of-`render()` fork keeps the template path byte-identical and gives later tasks one pipeline function to extend. Hiding with a CSS class instead of the `hidden` attribute means `syncTemplateFormLayout()` state survives a round trip with no bookkeeping.

## Rejected Alternatives

- **DOMParser to find and remove the wrapper.** Rejected because serializing the result would rewrite conditional comments and VML. This changes only if partner files stop using Outlook conditionals.
- **Sandboxing the preview for both modes.** Rejected as out-of-scope behavior change for the template path, which only renders the app's own compiled MJML.
- **Persisting mode or partner HTML in localStorage.** Rejected because email content is deliberately not persisted (README Scope) and it would trigger Data Model churn.
- **A different fixture location (e.g. `tests/fixtures/`).** Rejected because the repo has no test tree. Section 16 already fetches top-level paths relative to `index.html`, so a top-level `fixtures/` folder is the simplest path that works with both servers.

## Lowest Confidence Area

- The unwrap heuristic (first `<!doctype`/`<html` after the outer `<body>`, first `</html>` after it, and a second `</html>` required) is grounded in one sample. Step 1's survey is the gate.
- `npx serve` applies clean URLs. A `.html` fetch may 301 to the extension-less path, and fetch follows the redirect. If a SKIP appears only under `npx serve`, check this first.
- `applyTestData` runs Handlebars over the whole partner document. A partner file containing `{{` would surface as a 'Template:'-prefixed warning (TASK-051 adds a lint for it).
