---
id: IDEA-021
type: FEATURE
status: answered
created: 2026-11-24T00:00:00Z
epics: []
slices:
  - title: "Copy proof image button (core capture to clipboard)"
    description: "Add a 'Copy proof image' button in the .copy-group next to #copyBtn. On first click, dynamic import() a DOM-to-image library from jsDelivr, render the full-height #preview iframe document as it is currently displayed (device width, light/dark, test-data substitution), convert to a PNG blob, and write it with navigator.clipboard.write([new ClipboardItem({'image/png': blob})]). No required-field validation; drafts copy as-is."
    value_statement: "Marketers can paste a proof image into Teams/Outlook/Slack in one click, with no page-load cost and no backend."
  - title: "Feedback and humanized failures"
    description: "Show 'Copied' / 'Copy failed' on the button via flashCopyButton, and add a named humanize function (humanizeTemplateError pattern) mapping known failures (tainted canvas from non-CORS images, clipboard permission denied or ClipboardItem unsupported, CDN library load failure/offline, empty or unrendered preview) to plain-English, action-oriented messages shown through the existing copy-error surface."
    value_statement: "Users never see raw library or DOMException text, as CLAUDE.md requires, and know what to do when a proof fails."
  - title: "Partner-mode and edge-state handling"
    description: "Decide and implement behavior when the preview is the partner-newsletter sandboxed iframe (no allow-same-origin, so contentDocument is inaccessible), the empty-state placeholder, or the MJML fatal-error pre block. Disable or explain the button as appropriate."
    value_statement: "The button never produces a misleading or blank image in modes where capture cannot work."
  - title: "Tests and docs"
    description: "Add offline unit tests for the pure pieces (error humanizer, any option helpers) under scripts/golden/*.test.mjs, add a harness anchor if applicable, a dated CHANGELOG.md entry, and corrected ARCHITECTURE.md bullets (new UI control, new lazy CDN dependency, new module)."
    value_statement: "Satisfies the 'behavior changes ship with their docs' convention and keeps the golden/harness guards green."
open_questions:
  - question: "How should the button behave in partner mode (Sweet James pasted newsletter)?"
    context: "Partner mode sets sandbox='allow-scripts allow-popups allow-popups-to-escape-sandbox' on #preview (js/editor.js ~636, ~1246) with no allow-same-origin, so the parent cannot read the iframe's document. Partner images may also come from CORS-unverified hosts."
    candidates:
      - "Hide/disable the button in partner mode"
      - "Render state.lastHtml/sourceHtml into an offscreen same-origin iframe or container for capture"
      - "Temporarily lift the sandbox during capture"
    answer: "Hide/disable in partner mode"
  - question: "Which library and how should it be pinned?"
    context: "modern-screenshot and html-to-image were proposed. Choice affects iframe-document support, font/CSS fidelity, and size. The CDN URL needs a pinned version."
    candidates:
      - "modern-screenshot (pinned version via jsDelivr ESM)"
      - "html-to-image (pinned version via jsDelivr ESM)"
    answer: "Decide after research"
  - question: "What should happen when an image blocks canvas export due to missing CORS headers?"
    context: "A tainted canvas makes toBlob throw. Known hosts (SendGrid CDN, sweeneymerrigan.com, kecheslaw.com, sweetjames.com) allow '*'; other hosts are unverified."
    candidates:
      - "Fail with a humanized message naming the cause"
      - "Omit the offending images and copy anyway, with a warning"
      - "Retry via a library-provided CORS proxy/fetch option"
    answer: "Fail with a humanized message naming the cause"
  - question: "Where does the failure message appear?"
    context: "showCopyError (js/editor.js ~2085) is wired to #copyBtn's shake animation and #copyError."
    candidates:
      - "Reuse #copyError, shake the new button"
      - "Use only the button label flash ('Copy failed')"
    answer: "Reuse #copyError, shake the new button"
  - question: "What pixel scale should the capture use?"
    context: "Proofs pasted into chat may look blurry at 1x on a high-DPI screen; 2x makes larger files. Mobile device mode uses a narrower iframe."
    candidates:
      - "devicePixelRatio-based scale"
      - "Fixed 2x"
      - "Fixed 1x"
    answer: "devicePixelRatio-based scale"
  - question: "Is there a fallback for browsers lacking ClipboardItem image/png support or non-secure contexts?"
    context: "The app runs on http://127.0.0.1 (secure context) in Edge/Chrome. The Mac bundle may be opened in Safari."
    candidates:
      - "Humanized error only"
      - "Fall back to opening the PNG in a new tab"
    answer: "Humanized error only"
assumptions:
  - assumption: "In non-partner mode the #preview srcdoc iframe is same-origin, so the parent can read its contentDocument."
    confidence: high
    validation: "Sandbox attribute is only set in partner mode (js/editor.js ~1246-1247); confirm by running capture in a real browser."
  - assumption: "Dark mode is applied as a transform on the srcdoc HTML (applyDarkMode) so capturing the rendered iframe document reflects it."
    confidence: medium
    validation: "Read applyDarkMode (js/editor.js ~806); grep found no prefers-color-scheme use in js/editor.js, but confirm in a prototype."
  - assumption: "A DOM-to-image library can reproduce the iframe document faithfully enough for proofs (table-based MJML output, web fonts, inline styles)."
    confidence: medium
    validation: "Prototype against several brand templates and compare with the live preview."
  - assumption: "Dynamic import() from jsDelivr is acceptable under the app's no-build/CDN model, mirroring the lazy js/dev/harness.js pattern."
    confidence: high
    validation: "Matches existing import('./dev/harness.js') in js/editor.js (~2426); user accepted this approach."
  - assumption: "Images in the main brand templates send Access-Control-Allow-Origin: *; partner-newsletter images are unverified."
    confidence: medium
    validation: "Four hosts checked via curl on 2026-11-24; test the fixtures/ partner files for other hosts."
  - assumption: "Full-height capture works by sizing the capture to the iframe document's scrollHeight rather than the visible viewport."
    confidence: medium
    validation: "Prototype on a long newsletter template."
  - assumption: "flashCopyButton works for the new button if it has a span.label."
    confidence: high
    validation: "js/editor.js ~2298-2312 reads the existing .label text."
  - assumption: "Golden form-DOM snapshots capture the form, not the toolbar, so adding a button will not churn them."
    confidence: low
    validation: "Run node scripts/golden/golden.mjs check after the change against a clean baseline."
research_recommendation: recommended
research_rationale: "Library choice, iframe/srcdoc capture fidelity, CORS behavior and Clipboard API image support depend on external ecosystem knowledge the codebase cannot answer."
---

# Copy Proof Image Button

## Raw Input

> an additional button near the copy html one that takes a render of the email and copies it that I can use for sending proofs

Clarified: PNG image on the clipboard; matches the preview exactly (device width, light/dark, test-data substitution); no required-field gating; lazy-loaded DOM-to-image library from CDN on first click; clear success/failure feedback; failures humanized. Out of scope: rich-HTML clipboard paste, sending emails, desktop+mobile composite images, file download.

## Grounding

- `index.html` ~371-387: `.copy-group` containing `#copyError`, `#viewHtmlBtn`, `#copyBtn` (`svg.ico` + `span.label`). New button goes here. ~391-393: `#previewStage` with `iframe#preview`.
- `js/editor.js`:
  - ~54-55: `els.preview`, `els.copyBtn` lookups.
  - ~806: `applyDarkMode(html)`, preview-only srcdoc transform.
  - ~1147, ~1222: `els.preview.srcdoc = hooks.withPreviewLinkHandler(applyDarkMode(applyTestData(...)))` — the content to capture.
  - ~1190, ~1213, ~1217: alternate srcdoc states (MJML fatal error `<pre>`, partner empty placeholder, partner sourceHtml).
  - ~636, ~1246-1247: `PARTNER_SANDBOX_FLAGS` on `#preview` in partner mode, no `allow-same-origin`.
  - ~2081-2098: `showCopyError`. ~2100-2107: `#copyBtn` click handler. ~2111+: `runCopyAction` (validation the proof button must skip).
  - ~2298-2312: `flashCopyButton(btn, label, cls)`.
  - ~2413-2426: lazy `import('./dev/harness.js')` pattern to mirror.
- Humanizer pattern: `js/helpers.js` `humanizeTemplateError`, `humanizeMjmlError`; others in `js/compile.js`, `js/partner.js`, `js/url-variables.js`.
- `js/state.js`: `hooks.copyTextToClipboard` is text-only.
- Tests: `scripts/golden/*.test.mjs`, `scripts/golden/golden.mjs check|harness`.
- Docs: `CHANGELOG.md`, `ARCHITECTURE.md` (both currently have uncommitted edits).

## Slices

1. **Core capture to clipboard.** Button next to Copy HTML; lazy library import; render `#preview` document at full scroll height; PNG blob; `ClipboardItem` write. Skips required-field validation.
2. **Feedback and humanized failures.** `flashCopyButton` states; named humanizer for tainted canvas, clipboard denied/unsupported, library load failure, empty/error preview.
3. **Partner mode and edge states.** Sandboxed partner iframe is unreadable from the parent; decide disable vs offscreen render. Also placeholder and fatal-error states.
4. **Tests and docs.** Unit tests for pure helpers; CHANGELOG and ARCHITECTURE updates; harness static-import guard must still pass (library never statically imported).

## Open Questions

1. How should the button behave in partner mode (Sweet James pasted newsletter)?
   **Answer:** Hide/disable in partner mode
2. Which library and how should it be pinned?
   **Answer:** Decide after research
3. What should happen when an image blocks canvas export due to missing CORS headers?
   **Answer:** Fail with a humanized message naming the cause
4. Where does the failure message appear?
   **Answer:** Reuse #copyError, shake the new button
5. What pixel scale should the capture use?
   **Answer:** devicePixelRatio-based scale
6. Is there a fallback for browsers lacking ClipboardItem image/png support or non-secure contexts?
   **Answer:** Humanized error only

## Assumptions

- Non-partner `#preview` is same-origin and readable (high).
- Dark mode is a srcdoc transform, so capture reflects it (medium).
- DOM-to-image re-render is faithful enough for proofs (medium).
- Lazy `import()` from jsDelivr is acceptable (high).
- Main brand image hosts allow CORS `*`; partner hosts unverified (medium).
- Full-height capture via document scrollHeight (medium).
- `flashCopyButton` works with a `span.label` (high).
- Golden form snapshots won't churn from a toolbar button (low).

Notes: the proof reflects the app preview, not actual Outlook/Gmail rendering. getDisplayMedia was rejected (prompts each time, viewport only).
