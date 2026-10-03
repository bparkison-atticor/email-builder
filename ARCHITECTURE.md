# Architecture

## Purpose

Email Builder is a local, single-file browser tool that lets marketers assemble brand-templated SendGrid emails from copy and a CTA, outputting inlined HTML ready to paste into SendGrid's Code Editor. There is no backend, no API, and no deployment — the app runs entirely in the browser against a local HTTP server.

## Entry Points

- **`index.html`** — the sole entry point. Served at `http://127.0.0.1:8080/`. Contains all HTML structure, inline CSS, and a `<script type="module">` block with all application logic.
- **`Email Builder.bat`** — Windows launcher. Double-click to start `python -m http.server` (or `npx serve` as fallback) and open the browser automatically.

## Top-Level Layout

- **`index.html`** — single-file app: HTML markup, `<style>` block, `<script type="module">`. All logic lives here.
- **`Email Builder.bat`** — server launcher for Windows users.
- **`fixtures/`** — sample partner newsletter files (e.g. `fixtures/SJ-Newsletter-100126.html`) fetched over HTTP by the Ctrl+Shift+T harness. Not shipped in the Mac bundle, so the harness's fixture section SKIPs there by design.
- **`README.md`** — end-user workflow docs; also documents the template config schema.
- **`CHANGELOG.md`** — change log with detailed diffs per entry.
- **`Claude Design Handoff - UI ENH-001/`** — mid-fidelity React/JSX prototypes used as design references for the panel/top-bar redesign; reference only, not production code.

## Major Components / Layers

All logic lives in `index.html`. Logical sections within the `<script type="module">` block:

- **Template configs** (the `templates` map — grep `const templates`) — per-brand assets: banner image URL, CTA colors, unsubscribe HTML, disclosure HTML. One top-level key per brand; the map's keys are the authoritative brand list. An entry with `layout: 'referral'` (`ndcWkReferral`, and the body-only `kpSweetJamesReferral`, which omits callout and steps config) also carries a `referral` object with that layout's images, colors and fixed copy; `applyTemplateLayout()` (grep `function applyTemplateLayout`) hides the CTA module and applies the pure `templateFormLayout()` (grep `function templateFormLayout`) whenever such a template is selected. That helper decides which form segments show: the Callout (`#calloutSeg`) and Steps (`#stepsSeg`) segments each carry their own display toggle, a segment for a section the config omits is hidden, and when neither section renders the second body editor is hidden and the first is relabelled "above sign-off" (copy left in the hidden editor raises a `#warn` notice and is left out of the email). The referral object's callout and steps config is optional, decided by `referralModuleAvailability()` (grep `function referralModuleAvailability`); `buildReferralMjml` renders a section only when it is available and its content flag (`showCallout` / `showSteps`) is on.
- **Quill editors** — three `Quill` instances: `bodyAboveQuill` and `bodyBelowQuill` for rich-text body copy above and below the CTA (in the referral layout: above the callout/steps and above the sign-off, with the second hidden when neither section renders), plus `ctaMicrocopyQuill` for the CTA module's optional supporting sentence (bold/italics/link only — no lists). Quill's link sanitizer is patched (`PassthroughLink`) to enforce an explicit scheme allowlist (`http:`, `https:`, `mailto:`, `tel:`, `sms:` — grep `LINK_SCHEME_ALLOWLIST`) alongside Handlebars tokens and in-page `#` anchors; any other scheme (`javascript:`, `data:`, etc.) is rejected to `#`.
- **MJML build pipeline** — `buildMjml()` assembles an MJML string from form state, delegating to the pure `buildReferralMjml(tpl, content)` (fed by `readReferralContent()`) for referral-layout templates (whose co-branded header row comes from the pure `buildReferralHeaderTable(tpl, opts)`, grep `function buildReferralHeaderTable`, also used by the partner header, which passes an inline 11px / 1px label-style override); both share the `<mj-head>` preamble from `buildMjmlHeadPreamble()`; `render()` calls `mjml2html()` and forks the result: `lastHtml` keeps the untransformed HTML (the only source for Copy HTML / View HTML), while the preview `srcdoc` is that same HTML run through `withPreviewLinkHandler(applyDarkMode(applyTestData(...)))`. Export and preview are deliberately different strings from one compile.
- **Dark-mode preview simulation** — `applyDarkMode()` dispatches through the `DARK_MODE_TRANSFORMS` registry to `gmailDarkTransform` / `outlookDarkTransform` / `appleMailDarkTransform`; `detectAuthorDarkScheme()` classifies the compiled HTML for the Apple Mail branch. Shared HSL/WCAG primitives (`parseCssColor`, `contrastRatio`, `remapLightness`, `liftForContrast`) back the Outlook and Apple Mail transforms. Preview only — never touches `lastHtml`. The `#darkNote` caption, sourced from a single map (grep `const DARK_MODE_CLIENT_NOTES`), is the primary disclosure that a simulation is running — visible text announced to screen readers via `role="status"`, not just a hover title.
- **Test data substitution** — `applyTestData()` / `parseTestData()` handle preview-only Handlebars token resolution (`{{dot.path}}` / `{{{triple}}}`) against a user-editable JSON object persisted in `localStorage`.
- **Copy / output flow** — `runCopyAction()` validates required fields, compiles MJML, and copies to clipboard through the shared `copyTextToClipboard()` (grep `function copyTextToClipboard`). In partner mode it delegates to `runPartnerCopyAction()` (grep `function runPartnerCopyAction`) instead, which skips template validation and copies the partner output through the same helper. In partner mode the main Copy HTML button and the View HTML modal's Copy HTML button do not copy: they open the link report (`openLinkReport()`, grep `id="linkReportModal"`), and only that modal's own Copy HTML button (`#linkReportCopy`) calls `runCopyAction()`. Template mode copies directly as before. `openHtmlModal()` / `closeHtmlModal()` manage the raw HTML inspection modal.
- **Partner newsletter mode** — a session-only Mode switch (Template / Partner newsletter, wired through `wireSegControl()` to `setPartnerMode()`, grep `function setPartnerMode`) that hides the template form with a CSS class and shows the `#partnerSeg` card for pasting or uploading a full partner HTML file. The pipeline is string-only: `buildPartnerNewsletter()` (grep `function buildPartnerNewsletter`) calls `unwrapPartnerHtml()` (grep `function unwrapPartnerHtml`), which removes an outer wrapper document by byte-exact slicing and never parses or re-serializes, so Outlook conditional comments and VML survive. It then splices the Keller Postman header in with `injectPartnerHeader()` (grep `function injectPartnerHeader`): the header is the `kpSweetJamesReferral` header row plus one sentence, compiled standalone at 660px by `getPartnerHeaderHtml()` (memoized, body fragment only via `extractMjmlBodyFragment()`), inserted immediately before the first `<center` after `<body>` (i.e. after the hidden preheader). Input that already contains the `kp-partner-header` or `kp-partner-footer` marker is refused, and a missing anchor blocks with a humanized error. Next comes the Mailchimp cleanup stage, `removeMailchimpArtifacts()` (grep `function removeMailchimpArtifacts`): it finds every `campaign-archive.com`, `forward-to-friend.com` and `list-manage.com` href with `findPartnerHrefs()`, removes the owning element plus any wrapper that would be left visually empty (a `td` whose row survives keeps its cell, and nothing ever crosses an Outlook comment boundary), then drops the `MCE_TRACKING_PIXEL` placeholder. Then the footer swap, `swapPartnerFooter()` (grep `function swapPartnerFooter`): it removes the `mceFooterSection` element (and its CSS rules) and inserts the Keller Postman footer immediately after the last `</center>`. That footer is compiled standalone at 660px from MJML by `getPartnerFooterHtml()` (memoized, same body-fragment rule as the header) and holds Keller Postman LLC, the Chicago address, "Our partner firm: Sweet James Accident Attorneys" and `{{{unsubscribe}}}` (from `DEFAULT_UNSUBSCRIBE`). The Sweet James attorney-advertising disclaimer (found with `SWEET_JAMES_PARTNER.disclaimerMatcher`) is the only partner footer text kept: when it sits inside the removed footer it is carried byte for byte into the KP footer's `EB_SJ_DISCLAIMER_SLOT` through a function replacer, and when it sits elsewhere it stays in place and the slot is left empty, so it appears exactly once (every disclaimer match inside the removed footer is carried, deduplicated and in document order, and wins over body matches; with none in the footer the first match stays in place). Every removed link becomes a `{ before, after, status: 'removed: Mailchimp', where }` record in `result.links` for the link report. After the footer swap comes the UTM stage, `rewritePartnerLinks()` (grep `function rewritePartnerLinks`): for each href found by `findPartnerHrefs()` it classifies the link (`classifyPartnerHref()`: `sweetjames.com` and its subdomains are rewritten; social, `tel:`, `mailto:`, third-party, merge-field/unsubscribe, anchor and in-comment hrefs are skipped untouched) and rewrites allowlisted ones with `rewritePartnerUtm()` (`utm_source`/`utm_medium` overwritten once, `utm_campaign` kept or filled with `SWEET_JAMES_PARTNER.utm.campaignFallback`, `utm_content` filled from the slug of the nearest preceding `<h1>`-`<h6>`, everything else untouched), so the Outlook-only and VML copies match the HTML copy. Only href values change. It appends one `{ before, after, status, where, label }` record per href to `result.links`, and `buildLinkReportHtml()` renders them. Guards: a missing footer, a missing disclaimer or an artifact link that could not be removed safely block with a humanized error (`footer-missing`, `disclaimer-missing`, `mailchimp-link-left`); leftover `*|MERGE|*` tags and `[UNIQID]` outside comments only add a non-blocking entry to `result.notices`. Errors go through `humanizePartnerError()` (grep `function humanizePartnerError`) into `#warn`. `render()` forks at its first statement to `renderPartnerNewsletter()`, which sets `lastHtml` so View HTML and Copy HTML need no change. The single supported partner is the hardcoded `SWEET_JAMES_PARTNER` constant (grep `const SWEET_JAMES_PARTNER`), kept outside the `templates` map.
- **UI controls** — `wireSegControl()` registers groups of `.seg-control button` elements as mutually exclusive toggles. `updateCtaPreview()` mirrors the active CTA button style live in the form panel. `createModuleToggle()` (grep `function createModuleToggle`) is the shared factory behind all six module toggles (CTA, Promo, Callout, Steps, Test data, Dark mode) and takes a `persist` flag so a toggle can opt out of `localStorage`. The link report modal (`#linkReportModal`, grep `id="linkReportModal"`) is a second modal beside `#htmlModal`; Escape and click-outside close it. It stores nothing in `localStorage`. All production `localStorage` access goes through the best-effort `readStoredValue()` / `writeStoredValue()` helpers (grep `function readStoredValue`), so a throwing storage layer degrades to defaults instead of aborting init.

The preview `<iframe>` (`index.html` — grep `id="preview"`) is deliberately **not** sandboxed in Template mode: it is same-origin with the host page and executes the link-click `<script>` that `withPreviewLinkHandler` injects. While Partner newsletter mode is on, `setPartnerMode()` sandboxes it (`allow-scripts allow-popups allow-popups-to-escape-sandbox`, no `allow-same-origin`) because the content is an untrusted partner file, and removes the attribute again on switching back. Any code writing into its HTML must assume that threat model — see `injectPreviewStyle` in CODE-PATTERNS.md.

## Frameworks & External Dependencies

All loaded from CDN at runtime — no lockfile, no install step:

- **Quill 2** (jsDelivr CDN) — rich text editor for `bodyAboveQuill`/`bodyBelowQuill` and the CTA microcopy field (`ctaMicrocopyQuill`).
- **mjml-browser 4.15.3** (esm.sh CDN) — MJML-to-HTML compilation in the browser.

## Data Model

No persistent data layer. State is held in:

- DOM form values (template select, preheader, CTA text / type / destination, and for referral-layout templates the callout headline / body / note and four step inputs — not persisted)
- The `#partnerSource` textarea (grep `id="partnerSource"`) holds the pasted or uploaded partner file in partner mode. It is not persisted; the mode itself is session-only and `localStorage` is unchanged.
- Three Quill editor instances: `bodyAboveQuill` / `bodyBelowQuill` (body above / below CTA) and `ctaMicrocopyQuill` (CTA microcopy)
- `localStorage` (test data JSON and persisting toggle state under `emailBuilder.module.<id>`: `emailBuilder.module.cta`, `emailBuilder.module.promo`, `emailBuilder.module.callout` and `emailBuilder.module.steps` (the last two default on, global, not per template), plus test data — a toggle built with `persist: false`, e.g. Dark mode, neither reads nor writes it)

## Build & Run

```
# Start local server (pick one):
python -m http.server 8080 --bind 127.0.0.1
npx serve . -l tcp://127.0.0.1:8080

# Then open:
http://127.0.0.1:8080/
```

No build step required. Double-click `Email Builder.bat` on Windows for a one-click launch.

## Decisions & Trade-offs

_Add architectural decisions here as they're made. ADRs (one file per decision
under `docs/decisions/`) are encouraged for non-trivial trade-offs._
