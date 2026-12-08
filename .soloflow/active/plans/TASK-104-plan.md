---
id: TASK-104
idea: IDEA-021
status: approved
created: 2026-11-24T12:00:00-05:00
files_owned:
  - js/proof-image.js
  - scripts/golden/proof-image.test.mjs
  - js/editor.js
  - index.html
  - css/styles.css
  - js/dev/harness.js
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - .soloflow/active/research/IDEA-021-research.md
  - js/state.js
  - js/helpers.js
  - js/preview.js
  - scripts/golden/runner.js
  - scripts/golden/golden.mjs
  - scripts/golden/settings-panel.test.mjs
acceptance_criteria:
  - criterion: "New pure module js/proof-image.js exists, imports nothing (no local or URL import statements), touches no browser global at evaluation time, and exports PROOF_IMAGE_LIBRARY_URL (exactly 'https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs'), PROOF_CANVAS_LIMITS, ProofImageError, proofClipboardSupport, proofLibraryUrl, collectProofImageUrls, proofImageHost, proofCaptureBox, proofCaptureScale, proofBackgroundColor and humanizeProofImageError"
    verification: "Read js/proof-image.js: no line starts with `import`; the new test file imports every listed export under plain Node; `node --test scripts/golden/*.test.mjs` exits 0"
  - criterion: "Offline unit tests in scripts/golden/proof-image.test.mjs cover every pure export, including: scale clamp (DPR floor 1, invalid DPR -> 1, side cap, area cap, 'too-large' throw, result*dims never exceeds limits over a grid), capture box (ceil, max of the two heights, 'no-preview' throw on 0/NaN), URL collection (http/https only, dedupe, order kept, data:/blob:/empty/non-string dropped), background pick (body first, transparent forms skipped, '#ffffff' fallback), clipboard support detection with fakes, retry URL, and humanizer (every code maps to a non-empty sentence; image codes name the host when given; DOMException-like names map; raw message text is never echoed; a numeric legacy .code on a DOMException-like object is not treated as a ProofImageError code)"
    verification: "node --test scripts/golden/*.test.mjs exits 0 and the proof-image tests are listed in its output"
  - criterion: "index.html has a 'Copy proof image' toolbar button (#proofImageBtn, type=button, class btn-toolbar, svg.ico + span.label) inside .copy-group between #viewHtmlBtn and #copyBtn"
    verification: "grep -n 'id=\"proofImageBtn\"' index.html returns exactly 1 line, between the viewHtmlBtn and copyBtn lines; new harness row 'Copy proof image button sits between View HTML and Copy HTML' PASSes"
  - criterion: "The capture library is never loaded at page load: it is reached only through a dynamic import() of the pinned URL inside the click path"
    verification: "grep -c 'modern-screenshot' js/editor.js returns 0 and grep -c 'modern-screenshot' index.html returns 0; read js/editor.js: PROOF_IMAGE_LIBRARY_URL / proofLibraryUrl is used only inside an `import(` call in the loader function; harness row 'proof library URL is pinned to an exact version' PASSes"
  - criterion: "copyProofImage() in js/editor.js is NOT declared async, and its single navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]) call happens synchronously in the click turn: no `await` occurs in copyProofImage's own body before that call"
    verification: "Read export function copyProofImage in js/editor.js and confirm both conditions"
  - criterion: "Partner newsletter mode hides the button (and copyProofImage refuses with the humanized partner-mode message if called anyway); Template mode shows it"
    verification: "Harness row 'Partner mode hides Copy proof image; Template mode shows it' PASSes (checks getComputedStyle display)"
  - criterion: "Failures show a humanized message in #copyError and shake #proofImageBtn (not #copyBtn) via showCopyError(msg, holdMs, btn); Copy HTML's own error behavior is unchanged"
    verification: "Harness rows 'showCopyError shakes the button it is given' and 'Copy proof image with no compiled email shows the no-preview message without touching the clipboard' PASS; the existing 'Copy HTML Handlebars syntax gate' rows still PASS"
  - criterion: "No golden snapshot bytes change as a result of this task (the toolbar is outside the .form-panel snapshot)"
    verification: "node scripts/golden/golden.mjs check exits 0 when the snapshot tree was clean at task start; if it was already dirty from other uncommitted work, `git status --porcelain scripts/golden/snapshots` and `git diff --stat scripts/golden/snapshots` are identical before and after this task's capture"
  - criterion: "The full Ctrl+Shift+T harness passes, including the raised PRODUCTION_SOURCE_FLOOR (17) and the doc-anchor drift guard rows for every new ARCHITECTURE / CODE-PATTERNS / README anchor"
    verification: "node scripts/golden/golden.mjs harness exits 0 with fail 0 and harnessPreloaded false"
  - criterion: "Docs ship in this task: a dated CHANGELOG.md entry; ARCHITECTURE.md Top-Level Layout js/ list, Major Components intro list, Copy / output flow bullet, preview-iframe paragraph and Frameworks & External Dependencies list updated; README.md workflow step 13, a 'Copy proof image' subsection and a partner-mode bullet; CODE-PATTERNS.md test-colocation list, module-layering bullet and CDN-first bullet updated"
    verification: "grep -n 'proofImageBtn\\|Copy proof image' README.md ARCHITECTURE.md CHANGELOG.md each return >=1 line; grep -n 'modern-screenshot' ARCHITECTURE.md returns >=1 line; grep -n 'proof-image.js' CODE-PATTERNS.md ARCHITECTURE.md each return >=1 line; read the edited ARCHITECTURE Copy / output flow bullet and confirm it states the showCopyError(msg, holdMs, btn) signature"
  - criterion: "MANUAL (human review queue; browser-only, cannot be verified offline): in Edge, clicking Copy proof image on a cold page load puts a PNG on the clipboard that, pasted into Teams or Outlook, matches the preview for (a) a standard template on Desktop, (b) the same on Mobile, (c) Dark mode Gmail and Outlook, (d) Test data on, (e) a long newsletter (lernerRoweNewsletter with several blocks) and (f) a referral template (Google Fonts); a newsletter article image URL from a host without CORS headers produces the humanized 'image from <host>' message; going offline before the first click produces the library-load message, and a retry after reconnecting succeeds without a reload"
    verification: "Human performs the listed checks and records results in the task report; executor marks this criterion as PENDING-HUMAN rather than PASS"
depends_on: []
estimated_complexity: medium
epic: null
test_strategy:
  needed: true
  justification: "New pure logic (scale clamp, capture box, URL filtering, error humanizing) with branches and error paths, plus new DOM wiring and a changed shared helper signature (showCopyError)."
  targets:
    - behavior: "proofCaptureScale: DPR floor 1, invalid DPR -> 1, side and area caps, throws ProofImageError('too-large') when cap < 1, scaled dims within limits"
      test_file: "scripts/golden/proof-image.test.mjs"
      type: unit
    - behavior: "proofCaptureBox, collectProofImageUrls, proofImageHost, proofBackgroundColor, proofClipboardSupport, proofLibraryUrl contracts"
      test_file: "scripts/golden/proof-image.test.mjs"
      type: unit
    - behavior: "humanizeProofImageError: every code -> fixed sentence, host interpolation, DOMException-name mapping, no raw message echo, numeric legacy .code ignored, null/string input -> generic"
      test_file: "scripts/golden/proof-image.test.mjs"
      type: unit
    - behavior: "Button placement, partner-mode visibility, showCopyError third-argument targeting, no-preview refusal without clipboard access, pinned library URL"
      test_file: "js/dev/harness.js"
      type: integration
---

# Copy proof image button

## Objective

Add a "Copy proof image" button to the preview toolbar that puts a PNG of the email preview on the clipboard, exactly as currently displayed (device width, light/dark simulation, test-data substitution), so marketers can paste a proof into Teams, Outlook or Slack. The DOM-to-image library (modern-screenshot 4.7.0) is fetched from jsDelivr only on the first click. All failures reach the marketer as plain-English messages in the existing copy-error surface. The button is hidden in Partner newsletter mode. Docs ship in the same task per CLAUDE.md.

## Decisions already made (do not re-ask)

- Partner mode: hide the button. The sandboxed partner iframe has no `allow-same-origin`, so its document is unreadable.
- Library: modern-screenshot, pinned `https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs`, loaded with dynamic `import()` on click. Never statically imported.
- An image without CORS: fail with a humanized message naming the cause. Never copy an image with silently blanked pictures.
- Error surface: reuse `#copyError` and shake the new button.
- Scale: `devicePixelRatio`-based, clamped.
- No ClipboardItem / image support: humanized error only (no new-tab or download fallback).
- No required-field validation: drafts copy as-is.
- Out of scope: rich-HTML clipboard, file download, desktop+mobile composite images, sending emails.

## Codebase facts this plan relies on (verified at plan time)

- `#preview` is `height:100%` (`css/styles.css` `.preview-iframe`) and no JS sizes it, so capture height must come from the iframe document's `scrollHeight`, not the viewport.
- Dark mode is a string transform on the preview `srcdoc` (`applyDarkMode` in `js/editor.js`). Gmail's transform (`gmailDarkTransform` in `js/preview.js`) sets `html { background-color:#0b0b0b }` and `body { filter: invert(100%) hue-rotate(180deg) }`. So capture `doc.body`, and pick the background from the body's computed colour first: the body's filter then inverts it consistently. `.preview-stage.dark` only paints the stage surround, which is not part of the capture.
- The only web fonts in compiled emails are the Google Fonts `mj-font`s in `js/layouts/referral.js`.
- `showCopyError(msg, holdMs)` (`js/editor.js`) currently always shakes `els.copyBtn`. `flashCopyButton(btn, label, cls)` swaps `span.label` text for 1.5 s.
- `.btn-toolbar` sets `display:inline-flex`, so a `[hidden]` rule is required (CODE-PATTERNS "`hidden` needs a `[hidden]` rule"). Error/copied colours exist only for `.btn-toolbar.primary`.
- Golden `form.html` is `.form-panel` outerHTML (`scripts/golden/runner.js`). The toolbar is in `.preview-panel`, so no snapshot should change.
- The harness doc-anchor guard's `PRODUCTION_SOURCE_FLOOR` is 16, and its description says to raise it when a statically imported file is added.
- The harness imports `clearCopyErrorTimer`, `copyErrorEl`, `setPartnerMode`, `els` and `state` from `../editor.js` / `../state.js`, but not `showCopyError`.
- CHANGELOG.md, ARCHITECTURE.md, README.md and js/dev/harness.js currently have uncommitted edits from other work. Edit on top of them and never revert them.

## Implementation Steps

1. **Create the new file `js/proof-image.js`** (pure; no `import` statements; no top-level access to `window`, `document`, `navigator`, `fetch` or `ClipboardItem`; Node must be able to import it). Add a header comment saying it is the pure half of Copy proof image and that `js/editor.js` owns the DOM, clipboard and `import()`. Do not quote any doc-anchor needle (e.g. the text `function humanizeProofImageError`) inside a comment. Export:
   - `export const PROOF_IMAGE_LIBRARY_URL = 'https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs';`
   - `export const PROOF_CANVAS_LIMITS = Object.freeze({ maxSide: 16384, maxArea: 16777216 });` with a comment explaining the choice: it is the conservative cross-browser cap (iOS Safari's historical area limit; Chrome allows about 32767 px per side and about 268M px area).
   - `export class ProofImageError extends Error { constructor(code, detail = '') { super(code); this.name = 'ProofImageError'; this.code = code; this.detail = detail; } }`. Codes: `partner-mode`, `no-preview`, `not-ready`, `unsupported`, `library-load`, `image-blocked`, `image-missing`, `image-timeout`, `too-large`, `empty-image`.
   - `proofClipboardSupport({ ClipboardItem, clipboard } = {})` returns `false` unless `ClipboardItem` is a function and `clipboard.write` is a function. If `ClipboardItem.supports` is a function, return `ClipboardItem.supports('image/png') === true` inside try/catch (a throw means false). Otherwise return `true`.
   - `proofLibraryUrl(attempt = 0)` returns `PROOF_IMAGE_LIBRARY_URL` for 0 and `PROOF_IMAGE_LIBRARY_URL + '?retry=' + attempt` for a positive integer. Comment why: a failed module fetch stays cached in the document's module map, so a retry needs a distinct URL.
   - `collectProofImageUrls(srcs)` takes any iterable. Skip non-strings, trim, keep only `/^https?:\/\//i`, dedupe, and preserve first-seen order. Returns an array.
   - `proofImageHost(url)` returns `new URL(url).hostname`, or `''` on throw.
   - `proofCaptureBox({ clientWidth, scrollHeight, bodyScrollHeight })` returns `{ width: Math.ceil(clientWidth), height: Math.ceil(Math.max(scrollHeight || 0, bodyScrollHeight || 0)) }`. Throw `new ProofImageError('no-preview')` when either value is not a finite number >= 1.
   - `proofCaptureScale(dpr, width, height, limits = PROOF_CANVAS_LIMITS)`:
     - `cap = Math.min(limits.maxSide / width, limits.maxSide / height, Math.sqrt(limits.maxArea / (width * height)))`.
     - If `cap < 1`, throw `new ProofImageError('too-large')`.
     - Otherwise `base = Number.isFinite(dpr) && dpr > 0 ? Math.max(dpr, 1) : 1`, and return `Math.min(base, cap)`.
   - `proofBackgroundColor(bodyBg, htmlBg)` returns the first of `bodyBg`, `htmlBg` that is a non-empty string, not `transparent`, and not an `rgba(...)` / `rgb(... / 0)` form with zero alpha. Otherwise `'#ffffff'` (the `.preview-iframe` background).
   - `humanizeProofImageError(err)`:
     - If `err` is a `ProofImageError` (`err instanceof ProofImageError || (err && err.name === 'ProofImageError')`), look up `err.code` in a `PROOF_ERROR_MESSAGES` table of functions `(host) => string`.
     - Else if `err && typeof err.name === 'string'`, map by DOMException name: `NotAllowedError`, `SecurityError`, `NotSupportedError` and `DataError` (both to the unsupported text), and `AbortError`.
     - Else return the generic line.
     - Never read `err.message`. Never use `err.code` unless the error is a ProofImageError: DOMException carries a numeric legacy `.code`.
     - Sentences, action-oriented, no raw text. Wording may be polished; meaning and the host mention must stay:
       - `partner-mode`: "Copy proof image works in Template mode only. Switch Mode to Template, or take a screenshot of the partner preview."
       - `no-preview`: "There is no email preview to copy yet. Fix the message above the preview, then try again."
       - `not-ready`: "The preview is still loading. Wait a moment, then click Copy proof image again."
       - `unsupported` / `NotSupportedError` / `DataError`: "This browser can't put images on the clipboard. Use Edge or Chrome, or take a screenshot of the preview."
       - `library-load`: "The image tool couldn't be downloaded. Check your internet connection, then click Copy proof image again."
       - `image-blocked` with host: "An image from {host} can't be copied into a picture: that site doesn't allow it, or you're offline. Host the image on the SendGrid CDN, or take a screenshot instead." Without host: "An image in this email" in place of "An image from {host}".
       - `image-missing`: "An image from {host} didn't load (the link may be broken). Fix or replace that image URL, then try again." Same no-host fallback.
       - `image-timeout`: "An image from {host} took too long to load. Check your connection, then try again." Same no-host fallback.
       - `too-large`: "This email is too long to copy as one image. Take screenshots of the preview in parts instead."
       - `empty-image`: "The proof image came out blank. Click Copy proof image again; if it keeps happening, take a screenshot instead."
       - `NotAllowedError`: "The browser blocked the clipboard. Click Copy proof image again and keep this window in front until the button says Copied."
       - `SecurityError`: "An image in this email blocks copying it as a picture. Host the image on the SendGrid CDN, or take a screenshot instead."
       - `AbortError`: "Copying the proof image was interrupted. Try again."
       - Generic (unknown code, unknown name, null, string, anything else): "The proof image could not be copied. Try again, or take a screenshot of the preview."

2. **Create the new file `scripts/golden/proof-image.test.mjs`** using `node:test` + `node:assert/strict`, in the style of `scripts/golden/settings-panel.test.mjs` (the header comment notes that importing under Node is the evaluation-safety check). Cover every target in the frontmatter. Use fake objects for clipboard support, e.g. `{ ClipboardItem: Object.assign(function(){}, { supports: t => t === 'image/png' }), clipboard: { write(){} } }`, plus absent, throwing and `supports` returning false. Build humanizer inputs from DOMException **names** (spec-defined) and from `ProofImageError` codes. Do not hand-write browser or library message text as fixtures (CODE-PATTERNS "library output is captured, not written"). The no-echo test gives each input a sentinel message such as `'RAW-SENTINEL CLOSE_BLOCK line 12'` and asserts the output contains none of it. Include `{ name: 'SecurityError', code: 18 }` and `{ name: 'NotAllowedError', code: 0 }` to prove the numeric legacy code is ignored. For the scale grid, loop dpr in [0.5, 1, 1.5, 2, 3] over widths [375, 600, 1400] and heights [400, 3000, 8000, 12000]. For each case, either the function throws `too-large` or `round(w*s) <= maxSide`, `round(h*s) <= maxSide` and `w*h*s*s <= maxArea * 1.0001`.

3. **`index.html`:** inside `.copy-group`, insert between `#viewHtmlBtn` and `#copyBtn`:
   `<button type="button" class="btn-toolbar" id="proofImageBtn" title="Copy a picture of the preview for proofs">` + an `svg.ico` image icon (same attributes as the neighbouring icons; e.g. `<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>`) + `<span class="label">Copy proof image</span></button>`. Do not write an HTML comment containing an anchor needle.

4. **`css/styles.css`**, beside the `.btn-toolbar` rules:
   - add `.btn-toolbar[hidden] { display: none; }`
   - add `.btn-toolbar:disabled { opacity: 0.7; cursor: progress; }`
   - add `.btn-toolbar.copied { background: var(--success); border-color: var(--success); color: #fff; }`
   - add `.btn-toolbar.error { background: var(--danger); border-color: var(--danger); color: #fff; animation: shake 0.3s ease-in-out; }` and `.btn-toolbar.error:hover { background: var(--danger); }`
   - Leave the existing `.btn-toolbar.primary.*` rules untouched. Only `#viewHtmlBtn`, `#copyBtn` and the new button carry `.btn-toolbar`; `#viewHtmlBtn` never receives these classes.

5. **`js/editor.js`: imports and els.** Add `import { PROOF_CANVAS_LIMITS, ProofImageError, proofClipboardSupport, proofLibraryUrl, collectProofImageUrls, proofImageHost, proofCaptureBox, proofCaptureScale, proofBackgroundColor, humanizeProofImageError } from './proof-image.js';` (import only what is used; `PROOF_IMAGE_LIBRARY_URL` is reached through `proofLibraryUrl`). Add `proofImageBtn: document.getElementById('proofImageBtn'),` to `els` next to `copyBtn`.

6. **`js/editor.js`: `showCopyError`.** Change the signature to `showCopyError(msg, holdMs = 4000, btn = els.copyBtn)`. Keep a module-private `let copyErrorBtn = null`. On each call, remove `error` from the previous `copyErrorBtn` if it differs from `btn`, then set `copyErrorBtn = btn`. Use `btn` for the reflow and `classList.add('error')`, and have the timeout remove `error` from that same `btn`. Existing callers pass two arguments and keep shaking `#copyBtn`.

7. **`js/editor.js`: `setPartnerMode`.** Add `els.proofImageBtn.hidden = state.partnerMode;` next to the sandbox toggle.

8. **`js/editor.js`: Copy proof image flow.** Place it right after `flashCopyButton`. Module-private state: `let proofBusy = false; let proofLibAttempt = 0; let proofLibPromise = null; const PROOF_IMAGE_LABEL = els.proofImageBtn.querySelector('.label').textContent;`.
   - `function loadProofLibrary()`:
     - If `proofLibPromise` is set, return it.
     - Otherwise set `proofLibPromise = import(proofLibraryUrl(proofLibAttempt)).catch(() => { proofLibPromise = null; proofLibAttempt += 1; throw new ProofImageError('library-load'); })` and return it.
     - The URL must only appear inside this `import(` call.
   - `async function precheckProofImages(urls)`: `Promise.all` over the urls. For each url:
     - create an `AbortController` with a 15000 ms timer, then `await fetch(url, { mode: 'cors', cache: 'force-cache', signal })`. These options mirror modern-screenshot's own fetch, so a pass predicts the library's result.
     - an `AbortError` throws `new ProofImageError('image-timeout', proofImageHost(url))`.
     - any other throw becomes `image-blocked` with that host.
     - `!res.ok` throws `image-missing` with that host.
     - otherwise `await res.blob()`, so the cached entry is complete for the library's `force-cache` fetch.
     - clear the timer in `finally`.
   - `async function captureProofBlob()`:
     - Read `els.preview.contentDocument` fresh. If its `readyState !== 'complete'`, await the iframe's next `load` event with a 5000 ms timeout and re-read. If there is still no complete document with a `body`, throw `not-ready`.
     - `const lib = await loadProofLibrary();`
     - `await precheckProofImages(collectProofImageUrls([...doc.images].map(i => i.currentSrc || i.src)));`
     - Re-read `els.preview.contentDocument` (a debounced `render()` may have replaced it); if it lacks a body, throw `not-ready`.
     - `const box = proofCaptureBox({ clientWidth: doc.documentElement.clientWidth, scrollHeight: doc.documentElement.scrollHeight, bodyScrollHeight: doc.body.scrollHeight });`
     - `const scale = proofCaptureScale(window.devicePixelRatio, box.width, box.height, PROOF_CANVAS_LIMITS);`
     - `const view = doc.defaultView;` `const backgroundColor = proofBackgroundColor(view.getComputedStyle(doc.body).backgroundColor, view.getComputedStyle(doc.documentElement).backgroundColor);`
     - `const blob = await lib.domToBlob(doc.body, { width: box.width, height: box.height, scale, backgroundColor, type: 'image/png' });`
     - Leave `fetch.bypassingCache` off. Do not pass `placeholderImage`; the pre-check is the enforcement.
     - If `!blob || !blob.size`, throw `empty-image`. Return `blob`.
   - `export function copyProofImage()`. NOT `async`, with no `await` before the clipboard call:
     - Define a local `fail(err)`: `console.warn('Copy proof image failed:', err)`; `showCopyError(humanizeProofImageError(err), 8000, els.proofImageBtn)`; `flashCopyButton(els.proofImageBtn, 'Copy failed', null)`; return `'failed'`.
     - Synchronous checks, in order, each returning `Promise.resolve(fail(new ProofImageError(code)))`:
       - `proofBusy` (just return `Promise.resolve('busy')`, no message)
       - `state.partnerMode` gives `partner-mode`
       - `!proofClipboardSupport({ ClipboardItem: typeof ClipboardItem === 'function' ? ClipboardItem : undefined, clipboard: navigator.clipboard })` gives `unsupported`
       - `!state.lastHtml` gives `no-preview`
       - a missing `els.preview.contentDocument` or `body` (wrap the access in try/catch) gives `no-preview`
     - Then set `proofBusy = true`, `els.proofImageBtn.disabled = true` and the label to `'Copying…'`.
     - `let captureError = null; const blobPromise = captureProofBlob().catch(e => { captureError = e; throw e; }); blobPromise.catch(() => {});`
     - `let writePromise; try { writePromise = navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]); } catch (e) { writePromise = Promise.reject(e); }`
     - Return `writePromise.then(() => null, e => captureError || e).then(err => { proofBusy = false; els.proofImageBtn.disabled = false; label.textContent = PROOF_IMAGE_LABEL; if (err) return fail(err); flashCopyButton(els.proofImageBtn, 'Copied', 'copied'); return 'copied'; });`
     - Restoring the label before `flashCopyButton` matters: it reads the current label as the text to restore.
   - Wire it: `els.proofImageBtn.addEventListener('click', () => { copyProofImage(); });`.

9. **`js/dev/harness.js`:**
   - Add `showCopyError` and `copyProofImage` to the `../editor.js` import list and add `import { PROOF_IMAGE_LIBRARY_URL, ProofImageError, humanizeProofImageError } from '../proof-image.js';`.
   - Raise `PRODUCTION_SOURCE_FLOOR` from 16 to 17 (the new statically imported `js/proof-image.js`).
   - Directly after the "Copy HTML Handlebars syntax gate" section (before "Link targets"), add `harnessSection(body, 'Copy proof image (IDEA-021)')` with one `renderPredicateFixtures` call holding these rows:
     - (a) **'Copy proof image button sits between View HTML and Copy HTML':** `#proofImageBtn` exists, is `type=button`, its parent is `.copy-group`, `previousElementSibling.id === 'viewHtmlBtn'`, `nextElementSibling.id === 'copyBtn'`, and `.label` text is 'Copy proof image'.
     - (b) **'Partner mode hides Copy proof image; Template mode shows it':** save `state.partnerMode`; `setPartnerMode(true)`; computed display is `none`; `setPartnerMode(false)`; computed display is not `none`; restore the saved mode in `finally`.
     - (c) **'showCopyError shakes the button it is given':** call `showCopyError('x', 4000, els.proofImageBtn)`. Assert `els.proofImageBtn` has `error`, `els.copyBtn` does not, and `copyErrorEl` text is 'x'. In `finally`: `clearCopyErrorTimer()`, remove `error` from both buttons, remove `visible` from `copyErrorEl`, clear its text.
     - (d) **'Copy proof image with no compiled email shows the no-preview message without touching the clipboard':** save `state.lastHtml`; set it to `''` (with `state.partnerMode` false); call `copyProofImage()`. Assert synchronously that `copyErrorEl.textContent` equals `humanizeProofImageError(new ProofImageError('no-preview'))` and that `els.proofImageBtn` has `error`. In `finally`: restore `lastHtml`, clean up as in (c), and set the label span back to 'Copy proof image'.
     - (e) **'proof library URL is pinned to an exact version':** `/^https:\/\/cdn\.jsdelivr\.net\/npm\/modern-screenshot@\d+\.\d+\.\d+\/dist\/index\.mjs$/.test(PROOF_IMAGE_LIBRARY_URL)`.
   - Keep the Sweet James fixture section last.

10. **Docs (same task, per CLAUDE.md):**
    - `CHANGELOG.md`: a new entry at the top, `## <today YYYY-MM-DD> — Added: Copy proof image button`, with `### Added` (button, lazy pinned modern-screenshot 4.7.0 from jsDelivr, DPR scale with clamp, explicit size/background, image CORS pre-check, humanized failures, hidden in partner mode, no validation) and `### Changed` (`showCopyError` gains an optional third `btn` argument; new `.btn-toolbar` hidden/disabled/copied/error styles). Add a Tests line: new `proof-image.test.mjs`, the harness "Copy proof image (IDEA-021)" section, `PRODUCTION_SOURCE_FLOOR` 17, no snapshot changes.
    - `ARCHITECTURE.md`:
      - (i) Top-Level Layout `js/` list: add `proof-image.js` (pure Copy proof image helpers and error humanizer, no imports; grep `function humanizeProofImageError`).
      - (ii) The Major Components intro sentence listing the pure modules: add `js/proof-image.js`.
      - (iii) Copy / output flow bullet: add a sentence describing Copy proof image (grep `id="proofImageBtn"`; grep `function copyProofImage`). Cover the synchronous `navigator.clipboard.write` with a Promise-valued `ClipboardItem`, the lazy library import, the capture of the `#preview` body at `scrollHeight` with the clamped DPR scale, the CORS pre-check, the humanized errors via `showCopyError(msg, holdMs, btn)`, no validation, and hidden in partner mode. Update the existing `showCopyError(msg, holdMs)` mention to the new signature.
      - (iv) The preview `<iframe>` paragraph: note that the proof capture reads the Template-mode iframe's document, which is why the button is hidden while the partner sandbox is on.
      - (v) Frameworks & External Dependencies: add "**modern-screenshot 4.7.0** (jsDelivr ESM, `PROOF_IMAGE_LIBRARY_URL` — grep `const PROOF_IMAGE_LIBRARY_URL`) — DOM-to-PNG for Copy proof image; loaded only by `import()` on the first click, so it is outside the static-import closure."
      - Data Model: no localStorage change, so no edit beyond confirming none is needed.
    - `README.md`: change workflow step 13 to also mention **Copy proof image** (copies a picture of the preview as shown: device, dark mode, test data, for pasting into Teams/Outlook; no validation). Add a short `### Copy proof image` subsection after "Raw HTML modal", covering:
      - the first click downloads a small library, so it needs internet
      - errors appear next to the button
      - images from sites that block copying (CORS) stop the copy with a message naming the site
      - very long emails are refused
      - Edge/Chrome recommended
      - the picture is the app's preview, not real Outlook/Gmail rendering

      Also add one bullet to the Partner newsletter list: Copy proof image is hidden in Partner newsletter mode.
    - `CODE-PATTERNS.md`:
      - (i) Test colocation: add `js/proof-image.js` to the list of Node-importable modules.
      - (ii) Module layering: add `js/proof-image.js` to the "import nothing local" list.
      - (iii) CDN-first dependencies: add that a library needed by one user action may instead be loaded with a dynamic `import()` of an exact-version jsDelivr ESM URL held in a constant (grep `const PROOF_IMAGE_LIBRARY_URL`), never statically, and that a failed dynamic import needs a distinct URL to retry (`proofLibraryUrl`).
    - Every new grep anchor must resolve in production source (index.html or a statically imported js/ file), never only in the harness.

11. **Verify:**
    - Run `node --test scripts/golden/*.test.mjs` (must exit 0).
    - Record `git status --porcelain scripts/golden/snapshots` before running the golden tools.
    - Run `node scripts/golden/golden.mjs check`. It must exit 0, or, if the tree was already dirty at task start, the before/after porcelain and `git diff --stat` must match.
    - Run `node scripts/golden/golden.mjs harness`. It must exit 0 with fail 0 and `harnessPreloaded` false. If Edge or the network is unavailable, report that explicitly instead of skipping.
    - Mark the MANUAL acceptance criterion PENDING-HUMAN and list the checks in the report.

12. **Commit atomically:**
    - `feat: add Copy proof image button`: proof-image.js, editor.js, index.html, styles.css
    - `test: cover proof-image helpers and toolbar wiring`: test file, harness
    - `docs: document Copy proof image`: CHANGELOG, ARCHITECTURE, README, CODE-PATTERNS

    One combined commit is also acceptable. Do not stage the unrelated uncommitted changes already in the working tree.

## Acceptance Criteria

- PASS if `js/proof-image.js` has no imports, evaluates under Node, and exports the listed API; FAIL otherwise.
- PASS if `node --test scripts/golden/*.test.mjs` exits 0 with the new proof-image tests covering every listed behavior; FAIL otherwise.
- PASS if `#proofImageBtn` sits between `#viewHtmlBtn` and `#copyBtn` with `span.label` "Copy proof image"; FAIL otherwise.
- PASS if `modern-screenshot` appears in neither `js/editor.js` nor `index.html`, and the library is reached only via `import()` inside the loader; FAIL otherwise.
- PASS if `copyProofImage` is non-async and calls `navigator.clipboard.write` with a Promise-valued `ClipboardItem` before any `await`; FAIL otherwise.
- PASS if the partner-mode harness row passes; FAIL otherwise.
- PASS if failures shake `#proofImageBtn` with a humanized message in `#copyError` and the Copy HTML gate rows still pass; FAIL otherwise.
- PASS if the task introduces no golden snapshot change; FAIL otherwise.
- PASS if `golden.mjs harness` exits 0 with fail 0; FAIL otherwise.
- PASS if CHANGELOG, ARCHITECTURE, README and CODE-PATTERNS carry the listed edits; FAIL otherwise.
- PENDING-HUMAN: the browser paste/fidelity/CORS/offline checks in the MANUAL criterion.

## Test Strategy

- **Unit** (`scripts/golden/proof-image.test.mjs`, new): every pure export. Scale clamp edge cases and a limits grid; box sizing; URL filtering and dedupe; host parsing; background pick; clipboard-support detection with fake constructors; retry URL; humanizer mapping. Assert the humanizer never echoes `err.message` and ignores DOMException's numeric `.code`. Fixtures use DOMException names and ProofImageError codes only, never invented browser or library message text.
- **Integration** (`js/dev/harness.js`, new "Copy proof image (IDEA-021)" section, five `renderPredicateFixtures` rows): button placement, partner-mode visibility, `showCopyError` third-argument targeting, the synchronous no-preview refusal, and the pinned URL. Each row restores mode, `lastHtml`, error state and the label in `finally`.
- **Manual** (human review queue; visual verification is disabled in config): real clipboard paste fidelity across Desktop/Mobile, dark Gmail/Outlook, test data, a long newsletter and a referral template with Google Fonts; a non-CORS image message; offline first-click and retry without reload.

## Hardest Decision

How to honor "fail with a clear message" for images without CORS headers. modern-screenshot does not taint the canvas: it fetches each image and, on failure, silently substitutes a transparent 1x1 placeholder. So the natural error path never fires, and a proof could silently lose its logo. The options were an app-side pre-check, a sentinel `placeholderImage` plus a post-capture scan, or a custom `fetchFn` that throws. The last two depend on unverified library internals. The pre-check uses only the platform `fetch`, with the same `mode:'cors'` and `cache:'force-cache'` options the library uses, so its result predicts the library's, and it knows the URL so the message can name the host. The cost is a second request per image, normally served from the HTTP cache.

The second hard call was user activation. `navigator.clipboard.write` is called synchronously in the click turn, with the whole import, pre-check and render inside the `ClipboardItem`'s Promise. Safari drops activation after any `await`, and the cold CDN load would otherwise always lose it.

## Rejected Alternatives

- **html-to-image 1.11.13:** clones styles with the parent window's `getComputedStyle` (wrong realm for iframe nodes); stale releases.
- **@zumer/snapdom:** weekly release churn; same-origin iframe path unverified.
- **html2canvas(-pro):** custom renderer with weaker CSS fidelity than foreignObject.
- **getDisplayMedia:** prompts every time; viewport only.
- **Re-rendering `lastHtml` into an offscreen iframe:** would drift from what the marketer sees; only relevant if partner-mode capture is wanted later.
- **Per-browser canvas limits:** one conservative cap is simpler and testable; revisit if long proofs look blurry in Chrome.
- **Fixed 2x scale, new-tab or download fallback, copying with blanked images:** excluded by user decisions.

## Lowest Confidence Area

- **Rendering fidelity, untested in a browser:** the Gmail simulation's `filter: invert() hue-rotate()` on the cloned body inside an SVG foreignObject; first-render loading of the referral layout's Google Fonts; whether `domToBlob(doc.body, { width, height })` captures the full scroll height. If the body capture crops or loses the html background, switch to capturing `doc.documentElement` (one-line change).
- **How browsers pass a rejected `ClipboardItem` Promise through `write()`.** Mitigated by keeping `captureError` separately.
- **Cache-induced false "image-blocked" results** for hosts that send `Access-Control-Allow-Origin` only when an `Origin` header is present (the `<img>` load was no-cors). Known brand hosts send `*`.
- **Safari:** `ClipboardItem.supports` availability and timing with the 100 ms multi-draw loop are unverified.
- **The CORS gap in practice.** If the library throws `SecurityError` instead of substituting a placeholder, the humanizer already maps it.
