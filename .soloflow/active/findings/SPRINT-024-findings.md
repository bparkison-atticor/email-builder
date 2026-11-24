---
sprint: SPRINT-024
pending_count: 2
last_updated: 2026-11-24
---

# Findings Queue
SPRINT-024 started with missing infra: maestro; tests deferred.

## FIND-SPRINT-024-1
- **source:** TASK-104 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/editor.js:2304
- **description:** `flashCopyButton` captures the label's *current* text as the text to restore. `copyProofImage`'s synchronous refusals (no-preview, unsupported, partner-mode) call `fail()` → `flashCopyButton(els.proofImageBtn, 'Copy failed', null)` with no busy gate. If you click twice within 1.5 s, the second call records 'Copy failed' as the original, so the button stays labelled "Copy failed" until the next async run resets it to `PROOF_IMAGE_LABEL`. While a compile error is showing, every click takes the synchronous path, so the wrong label persists. In a browser without image clipboard support it is permanent. A pending flash timer from a synchronous failure can also overwrite the 'Copying…' label of a click made right after it. Copy HTML has the same latent issue for 'Copied' on double-clicks. It is more exposed here because synchronous failures flash and can repeat right away.
- **suggested_action:** Have `flashCopyButton` store the original label once per button (e.g. a `data-label` attribute or a WeakMap) and cancel any pending restore timer before starting a new flash. Alternatively, make `copyProofImage` restore `PROOF_IMAGE_LABEL` before calling `flashCopyButton` in `fail()`.
- **resolved_by:**

## FIND-SPRINT-024-2
- **source:** TASK-104 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:10-12
- **description:** No CDN code is integrity-checked. The Quill CSS/JS tags use a floating major (`quill@2`), and neither they nor the Handlebars 4.7.8 tag have `integrity`/`crossorigin` attributes. TASK-104 adds a fourth main-realm CDN dependency, modern-screenshot 4.7.0, through `import()` in `loadProofLibrary` (js/editor.js:~2330), also with no integrity check. Its version is pinned exactly, so it is stricter than Quill, but it follows the same trust-the-CDN posture. A compromised jsDelivr response would run with full access to the page and the clipboard.
- **suggested_action:** Pin Quill to an exact version and add `integrity` + `crossorigin="anonymous"` to the three static tags. For the dynamic import, add a `<script type="importmap">` with an `integrity` map (Chromium 127+). Note that the `?retry=N` URLs from `proofLibraryUrl` are distinct URLs and would each need an entry, or the retry scheme would have to change. Record the posture in CODE-PATTERNS "CDN-first dependencies".
- **resolved_by:**
