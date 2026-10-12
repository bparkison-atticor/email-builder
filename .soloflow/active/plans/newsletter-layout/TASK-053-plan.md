---
id: TASK-053
idea: IDEA-012
status: approved
created: 2026-10-12T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-012.md
  - C:/Users/brand/Downloads/lerner-rowe-direction-c-card-system.png   # Direction C design reference (utility row, masthead, issue label, state nav card, legal footer)
acceptance_criteria:
  - criterion: "A newsletter template entry exists with layout 'newsletter', destination 'moosend' and a newsletter config object"
    verification: "grep -c 'lernerRoweNewsletter: {' index.html returns 1; grep -cF 'name: \"Lerner & Rowe (LR) - ENG - Newsletter\",' index.html returns 1; grep -c \"layout: 'newsletter',\" index.html returns 1 and grep -c \"destination: 'moosend',\" index.html returns 1, both inside the lernerRoweNewsletter entry; that entry holds a `newsletter: {` object with colors, logoUrl 'REPLACE_LR_NEWSLETTER_LOGO', 11 `states` and 5 `offices`"
  - criterion: "The predicate, the pure builder, the content reader and the buildMjml dispatch exist"
    verification: "grep -c 'function isNewsletterLayout(tpl)' index.html returns 1; grep -c 'function buildNewsletterMjml(tpl, content)' index.html returns 1; grep -c 'function readNewsletterContent()' index.html returns 1; grep -cF 'if (isNewsletterLayout(tpl)) return buildNewsletterMjml(tpl, readNewsletterContent());' index.html returns 1, on the line right after the isLetterheadLayout dispatch in buildMjml()"
  - criterion: "The Moosend tags are module constants, used by the builder and mapped only in the preview"
    verification: "grep -cF \"const MOOSEND_ARCHIVE_TAG = '*|ARCHIVE|*';\" index.html returns 1; grep -cF \"const MOOSEND_UNSUB_TAG = '*|UNSUB|*';\" index.html returns 1; grep -c 'function moosendPreviewLinks(html)' index.html returns 1; grep -c 'moosend-preview' index.html returns >= 1"
  - criterion: "Destination-aware hints: a per-template destination drives the preheader hint and the copy-button title, and hides test data for Moosend"
    verification: "grep -c 'function templateDestination(tpl)' index.html returns 1; grep -c 'const DESTINATION_UI' index.html returns 1; grep -c 'function syncDestinationUi()' index.html returns 1; grep -c 'id=\"preheaderDestHint\"' index.html returns 1; grep -cF 'Subject line is set in Moosend, not here.' index.html returns 1"
  - criterion: "The form carries the newsletter segment and the ids that templateFormLayout needs"
    verification: "grep -c 'id=\"newsletterSeg\"' index.html returns 1; grep -c 'id=\"nlIssueLabel\"' index.html returns 1; grep -c 'id=\"nlSpanishUrl\"' index.html returns 1; grep -c 'id=\"bodyAboveSeg\"' index.html returns 1; grep -c 'id=\"testDataSeg\"' index.html returns 1; grep -c 'newsletterSegHidden' index.html returns >= 4; grep -c 'bodyAboveSegHidden' index.html returns >= 4"
  - criterion: "referralPlaceholder takes optional fill and fontFamily options and its default output is unchanged"
    verification: "grep -cF \"function referralPlaceholder(label, width, height, { border, round, color, fluid = false, fill = '#EEF1F6', fontFamily = REFERRAL_SANS })\" index.html returns 1; every existing 'Referral layout', 'Referral template' and 'Letterhead' harness row still PASSes unchanged"
  - criterion: "Copy HTML never blocks on newsletter content; the standard body and CTA checks are skipped for this layout"
    verification: "runCopyAction() contains `isNewsletterLayout(` (grep -n inside the function). Manual: select Lerner & Rowe (LR) - ENG - Newsletter with an empty Body editor and press Copy HTML. The button flashes Copied, no field is outlined red and no copy-error text appears"
  - criterion: "New harness section with the wrapper and destination rows, all passing"
    verification: "grep -c \"harnessSection(body, 'Newsletter layout — wrapper and Moosend destination (Lerner & Rowe)')\" index.html returns 1. The section sits after the 'Letterhead template — Lerner & Rowe (LR) v2' section and before 'Partner newsletter — ingest and unwrap'. All 17 rows listed in the Test Strategy exist and PASS"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including the Section 16 'Documentation anchor drift guard' rows (new anchors resolve; 'README documents every key used by the templates map' passes with `destination` and `newsletter`) and the Sweet James fixture section (not SKIPPED)"
  - criterion: "Visual check in the app"
    verification: "Select Lerner & Rowe (LR) - ENG - Newsletter. The form shows the Gmail Promo Tab and Newsletter segments. Body, CTA, Body below, Headline, Sign-off and Test data are hidden, and so is the Test data toggle in the preview header. The preheader hint ends 'Subject line is set in Moosend, not here.'. The preview shows, on an off-white canvas: a centered 'View in browser' row, the black #000306 band with the dashed yellow logo placeholder, the 11-state nav in a white bordered card, and the legal footer (bottom nav, disclaimer, 5 office links, 'Lawyer Advertising Material · Unsubscribe', the copyright, site and phone line). Typing an issue label shows it in letter-spaced caps under the band. Typing a Spanish URL adds 'Ver en Español'. Clicking View in browser or Unsubscribe in the preview opens no tab. View HTML shows the raw *|ARCHIVE|* and *|UNSUB|* hrefs. #warn shows the masthead-placeholder and 'No sections yet' lines. Switching to Lerner & Rowe (LR) - ENG - Promotional v2 restores the SendGrid hint, the Test data card and its toggle"
  - criterion: "ARCHITECTURE.md documents the layout, the Moosend preview fork, the test-data skip, the copy rule and the new state"
    verification: "grep -c '^- \\*\\*Newsletter layout\\*\\*' ARCHITECTURE.md returns 1; grep -c 'grep `function buildNewsletterMjml`' ARCHITECTURE.md returns 1; grep -c 'grep `function moosendPreviewLinks`' ARCHITECTURE.md returns 1; grep -c 'grep `id=\"newsletterSeg\"`' ARCHITECTURE.md returns 1; grep -c 'grep `let newsletterBlocks`' ARCHITECTURE.md returns 1; the Template configs bullet mentions `layout: 'newsletter'`; the Test data substitution bullet says Moosend templates skip it; the Data Model section lists #nlIssueLabel, #nlSpanishUrl and newsletterBlocks as not persisted"
  - criterion: "README documents the new keys, the layout and the Moosend workflow"
    verification: "grep -c '^### Newsletter templates (Moosend)' README.md returns 1; README's '## Templates' section contains '`destination`' and '`newsletter`' as inline code and grep -c 'grep `function buildNewsletterMjml`' README.md returns 1; the `layout` bullet describes `'newsletter'`; the Test data panel section says the panel is hidden for Moosend templates; the Output format list mentions *|ARCHIVE|* and *|UNSUB|*"
  - criterion: "CODE-PATTERNS records destination-aware templates and the warnings-only copy rule for the newsletter"
    verification: "grep -c 'grep `function templateDestination`' CODE-PATTERNS.md returns 1, inside a 'Destination-aware templates' bullet under Recurring Patterns; the 'Validation before copy' bullet says the newsletter layout adds non-blocking #warn lines instead of blocking"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-12) and names: the lernerRoweNewsletter entry and newsletter config, isNewsletterLayout / buildNewsletterMjml / readNewsletterContent, the wrapper parts, the Moosend tags and moosendPreviewLinks, the destination field and DESTINATION_UI, hidden test data, the templateFormLayout flags newsletterSegHidden / bodyAboveSegHidden, the referralPlaceholder fill / fontFamily options, the copy rule, the new harness section with the new total row count, the docs touched and the Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: []
estimated_complexity: high
epic: newsletter-layout
test_strategy:
  needed: true
  justification: "Adds a new layout kind and a pure builder, changes form segment visibility, forks the preview pipeline by destination and changes copy validation. The in-app Ctrl+Shift+T harness is the project's only test surface."
  targets:
    - behavior: "The template entry is in the picker with layout newsletter and destination moosend; templateDestination returns sendgrid for every other entry"
      test_file: "index.html"
      type: unit
    - behavior: "Zero-block issue compiles with zero MJML errors; utility row, masthead, issue label, state nav and footer markup as specified; *|ARCHIVE|* and *|UNSUB|* survive mjml2html once each"
      test_file: "index.html"
      type: unit
    - behavior: "moosendPreviewLinks maps only the two tag hrefs to #moosend-preview; nlHref allowlist, phone and tag cases"
      test_file: "index.html"
      type: unit
    - behavior: "templateFormLayout newsletter flags; other templates keep Body shown and #newsletterSeg hidden"
      test_file: "index.html"
      type: unit
    - behavior: "newsletterWarnings lists the placeholder logo and the empty issue; an unknown block type renders nothing"
      test_file: "index.html"
      type: unit
    - behavior: "referralPlaceholder defaults are unchanged and the new options apply"
      test_file: "index.html"
      type: unit
    - behavior: "render() preview fork for Moosend (tags mapped, test data skipped, lastHtml raw); DOM visibility of #newsletterSeg / #bodyAboveSeg / #testDataSeg"
      test_file: "index.html"
      type: integration
    - behavior: "Documentation anchor drift guard resolves the new anchors and the README key guard covers destination and newsletter"
      test_file: "index.html"
      type: integration
---

# Newsletter layout shell, fixed Moosend wrapper and destination-aware UI

## Objective

Add a new template kind, `layout: 'newsletter'`, with its first entry `lernerRoweNewsletter` ("Lerner & Rowe (LR) - ENG - Newsletter"). The output is sent from Moosend.
- The issue is built by the pure `buildNewsletterMjml(tpl, content)`, fed by `readNewsletterContent()` and dispatched from `buildMjml()`.
- This task renders the fixed Direction C wrapper:
  - a utility row with View in browser (`*|ARCHIVE|*`) and an editable Ver en Español URL
  - the `#000306` masthead band with a placeholder logo
  - an optional issue label
  - the 11-state nav card
  - the legal footer: bottom nav, disclaimer, 5 office links, Lawyer Advertising Material, `*|UNSUB|*`, and the copyright / site / phone line
- An issue with zero blocks must compile cleanly. The block array state is declared here; later tasks fill it.
- A per-template `destination` field (`sendgrid` default, `moosend`) drives the preheader hint and the copy-button title. For Moosend it also hides the Test data card and toggle and skips the Handlebars test-data pass in preview.
- The preview maps the two Moosend tags to an inert `#moosend-preview` anchor. Copied HTML keeps the raw tags.
- `templateFormLayout()` hides the CTA and both Body segments and shows a new Newsletter segment.
- Copy HTML never blocks on newsletter content (warnings only).

Harness rows, docs, CHANGELOG and the Mac snapshot ship in the same commit.

## Implementation Steps

0. **Pre-flight gates.**
   - Run `git status --porcelain -- index.html EmailBuilder-Mac/index.html CHANGELOG.md ARCHITECTURE.md README.md CODE-PATTERNS.md`. If it prints anything, STOP and report BLOCKED. Do not stash, revert or commit someone else's work.
   - Run `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` and record the result for step 14.

1. **Template entry (index.html, `const templates`).** Insert `lernerRoweNewsletter` directly after the `lernerRoweV2` entry. Its keys:
   - `name: "Lerner & Rowe (LR) - ENG - Newsletter",`
   - `layout: 'newsletter',`
   - a comment and then `destination: 'moosend',`. The comment says the issue is pasted into Moosend, whose merge tags are `*|TAG|*`, and that SendGrid `{{…}}` tokens must not be used here.
   - `ctaBackgroundColor: "#FFF200",` and `ctaTextColor: "#000000",` (in-block buttons, yellow fill / black text).
   - `ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,` and `ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,`.
   - No `unsubscribeHtml` and no `disclosureHtml`. Add a comment: the legal footer and the Moosend `*|UNSUB|*` link come from the `newsletter` object, and `DEFAULT_UNSUBSCRIBE`'s SendGrid `{{{unsubscribe}}}` must never reach Moosend output.
   - `newsletter: {` with:
     - `colors: { canvas: "#F4F2EE", card: "#ffffff", cardBorder: "#E5E5E5", band: "#000306", accent: "#FFF200", ink: "#000000", muted: "#6b6b6b" }`, one trailing comment per key as in the letterhead entry.
     - `logoUrl: "REPLACE_LR_NEWSLETTER_LOGO"`. Comment: needs the yellow-on-black artwork, because the existing LR logo is dark artwork for white backgrounds.
     - `logoAlt: "Lerner & Rowe Injury Attorneys"`, `logoWidth: 180`, `logoHeight: 54`, `logoPlaceholder: "LR logo (yellow on black)"`, `logoHref: "https://lernerandrowe.com"`.
     - `firmName: "Lerner & Rowe Injury Attorneys"`, `siteUrl: "https://lernerandrowe.com"`, `siteLabel: "lernerandrowe.com"`, `phone: "844-977-1900"`.
     - `states`: 11 `{ label, url }` entries in this order: Arizona, Nevada, California, Colorado, Florida, Illinois, Indiana, New Mexico, Tennessee, Washington, Oregon. Every url is `"https://lernerandrowe.com"`, with a comment that per-state URLs are filled in here (settled: they live in config and default to lernerandrowe.com).
     - `offices`: 5 `{ label, url }` entries: "Phoenix, AZ office", "Las Vegas, NV office", "Albuquerque, NM office", "Chicago, IL office", "Nashville, TN office". Every url is `"https://lernerandrowe.com"`.
     - `disclaimer`, a plain-text string: "Lerner & Rowe Injury Attorneys practices in Arizona, Nevada, California, Colorado, Florida, Illinois, Indiana, New Mexico, Tennessee, Washington and Oregon. Individual attorneys are licensed only in the states listed on their profiles and do not practice outside those states. Prior results do not guarantee a similar outcome. This email is not legal advice and does not create an attorney-client relationship." Add a comment: copy taken from the Direction C design, to confirm with legal.

2. **`referralPlaceholder` options (index.html, grep `function referralPlaceholder`).**
   - Change the destructuring to `{ border, round, color, fluid = false, fill = '#EEF1F6', fontFamily = REFERRAL_SANS }`.
   - Replace the literal `background:#EEF1F6;` with `background:${fill};` and `font-family:${REFERRAL_SANS};` with `font-family:${fontFamily};`.
   - Extend its comment: `fill` / `fontFamily` default to the referral look, so existing callers are byte-identical.

3. **Newsletter core (index.html).** Add a new block after `buildLetterheadMjml` and before `let lastHtml = '';`, headed `// --- Newsletter layout (templates with layout: 'newsletter') ---`. Comments must use bare names only. Never write a doc-anchor needle such as `function buildNewsletterMjml` inside a `//` comment.
   - `function isNewsletterLayout(tpl) { return !!tpl && tpl.layout === 'newsletter'; }`
   - `function templateDestination(tpl) { return tpl && tpl.destination === 'moosend' ? 'moosend' : 'sendgrid'; }`
   - `const DESTINATION_UI`:
     ```js
     {
       sendgrid: { subjectHint: 'Subject line is set in SendGrid, not here.', copyTitle: '' },
       moosend:  { subjectHint: 'Subject line is set in Moosend, not here.', copyTitle: 'Copy HTML, then paste it into Moosend\u2019s HTML editor' },
     }
     ```
   - The tag constants: `const MOOSEND_ARCHIVE_TAG = '*|ARCHIVE|*';`, `const MOOSEND_UNSUB_TAG = '*|UNSUB|*';`, `const MOOSEND_PREVIEW_TAGS = [MOOSEND_ARCHIVE_TAG, MOOSEND_UNSUB_TAG];`
   - `function moosendPreviewLinks(html)` (pure, preview only). For each tag, `s = s.split('href="' + tag + '"').join('href="#moosend-preview"')`. Split/join, never a regex or string-replacement pattern.
   - `function nlHref(url)` (pure):
     - trimmed empty → `''`;
     - a value with no scheme that is not `*|…`, not `#…` and passes `isValidPhone` → `tel:${phoneDigits(v)}`;
     - otherwise `PassthroughLink.sanitize(v)`. So `javascript:` becomes `#`, and `*|TAG|*`, `https:` and `mailto:` pass.
   - `const NL_DOT = '<span style="color:#bbbbbb;">&nbsp;&middot;&nbsp;</span>';`
   - `function nlLinkList(items, style)` → items mapped to `<a href="${escapeHtml(nlHref(i.url))}" target="_blank" rel="noopener noreferrer" style="${style}">${escapeHtml(i.label)}</a>`, joined with `NL_DOT`.
   - `const NL_GAP = '    <mj-section padding="0"><mj-column><mj-spacer height="20px" /></mj-column></mj-section>\n';`
   - `const NEWSLETTER_BLOCK_TYPES = {};` (the block registry; TASK-054 onward fill it). The comment above it documents the entry shape `{ label, defaults(), textFields, fields, imageUrls?(props), build(tpl, props) }`, and that prop keys ending in `Html` hold rich text.
   - `let newsletterBlocks = [];` with a comment: the in-memory ordered block list of `{ id, type, props }`, session-only, never in localStorage.
   - `function nlBlockIsEmpty(def, props)` → `def.textFields.every(k => k.endsWith('Html') ? !hasRichHtml(props[k]) : !String(props[k] ?? '').trim())`.
   - `function buildNewsletterBlock(tpl, block)`:
     ```js
     const def = NEWSLETTER_BLOCK_TYPES[block && block.type];
     if (!def) return '';
     const props = { ...def.defaults(), ...(block.props || {}) };
     return nlBlockIsEmpty(def, props) ? '' : def.build(tpl, props);
     ```
   - `function readNewsletterContent()` → `{ preheader, promoJsonLd: buildPromoJsonLd(), issueLabel, spanishUrl, year: new Date().getFullYear(), blocks: newsletterBlocks.map(b => ({ id: b.id, type: b.type, props: { ...b.props } })) }`, with the inputs read from `els.nlIssueLabel` and `els.nlSpanishUrl`. Comment: the only DOM read in the newsletter path.
   - `function buildNewsletterMjml(tpl, content)` (pure). With `n = tpl.newsletter` and `c = n.colors`:
     - **Head:** `buildMjmlHeadPreamble(content.preheader, content.promoJsonLd)`, then an `mj-style` with `@media only screen and (max-width:480px) { .nl-pad > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; } }`, then `mj-attributes`: `<mj-all font-family="${DEFAULT_FONT}" />`, `<mj-text font-size="16px" line-height="1.6" color="${c.ink}" />`, `<mj-button font-family="${DEFAULT_FONT}" font-size="16px" font-weight="600" border-radius="4px" inner-padding="14px 28px" />`.
     - **Body:** `<mj-body width="600px" background-color="${c.canvas}">`.
     - **Utility row:** `<mj-section padding="20px 24px 12px 24px">` with one centered 13px muted `mj-text` (padding 0):
       - `<a href="${MOOSEND_ARCHIVE_TAG}" target="_blank" style="color:${c.muted};text-decoration:underline;">View in browser</a>`;
       - only when `content.spanishUrl` is non-empty: `NL_DOT` + `<a href="${escapeHtml(nlHref(content.spanishUrl))}" target="_blank" rel="noopener noreferrer" style="…same…">Ver en Espa&ntilde;ol</a>`.
     - **Masthead:** `<mj-section padding="32px 24px" background-color="${c.band}">`, holding `<mj-table padding="0" cellpadding="0" cellspacing="0" width="${n.logoWidth}px" align="center"><tr><td>${logo}</td></tr></mj-table>`. `logo` is chosen as follows:
       - `isPlaceholderAsset(n.logoUrl)` → `referralPlaceholder(n.logoPlaceholder, n.logoWidth, n.logoHeight, { border: \`2px dashed ${c.accent}\`, round: false, color: c.accent, fluid: true, fill: c.band, fontFamily: DEFAULT_FONT })`, unlinked;
       - otherwise `referralImage(n.logoUrl, n.logoAlt, n.logoWidth, n.logoHeight, true)` wrapped in a `logoHref` link (same shape as `buildLetterheadHeaderTable`).
     - **Issue label:** only when non-empty: `<mj-section padding="14px 24px 0 24px">` holding `<mj-text align="center" padding="0" font-size="12px" letter-spacing="3px" text-transform="uppercase" color="${c.muted}">${escapeHtml(content.issueLabel)}</mj-text>`.
     - **Top state nav:** `NL_GAP`, then `<mj-section padding="14px 20px" background-color="${c.card}" border="1px solid ${c.cardBorder}" css-class="nl-pad">` holding a centered 13px `mj-text` (line-height 2, padding 0) with `nlLinkList(n.states, 'color:#555555;text-decoration:none;')`.
     - **Blocks:** `content.blocks.map(b => buildNewsletterBlock(tpl, b)).filter(Boolean).map(m => NL_GAP + m).join('')`.
     - **Footer:** `NL_GAP`, then `<mj-section padding="8px 20px 32px 20px" css-class="nl-pad">` with one `mj-column` holding:
       - (a) the centered 13px bottom nav (same list and style as the top nav);
       - (b) `<mj-text padding="16px 0 0 0" font-size="12px" line-height="1.6" color="${c.muted}">${escapeHtml(n.disclaimer)}</mj-text>`;
       - (c) the centered 13px office links, `nlLinkList(n.offices, \`color:${c.ink};text-decoration:underline;\`)`, padding `14px 0 0 0`;
       - (d) a centered 12px muted `mj-text` (padding `18px 0 0 0`, line-height 1.7): `Lawyer Advertising Material` + `NL_DOT` + `<a href="${MOOSEND_UNSUB_TAG}" target="_blank" style="color:${c.muted};text-decoration:underline;">Unsubscribe</a>` + `<br>` + `&copy; ${content.year} ${escapeHtml(n.firmName)}` + `NL_DOT` + a site link (`siteUrl` / `siteLabel`, muted, underlined) + `NL_DOT` + `<a href="tel:${phoneDigits(n.phone)}" style="color:${c.muted};text-decoration:none;">${escapeHtml(n.phone)}</a>`.
     - Every config string goes through `escapeHtml`. No `{{` token may appear in the output.
   - `function newsletterWarnings(tpl, content)` (pure) returns `string[]`:
     - `'Masthead logo is a placeholder — add the yellow-on-black logo URL to this template in index.html.'` when `isPlaceholderAsset(tpl.newsletter.logoUrl)`;
     - `'No sections yet — use Add section to build the issue.'` when `content.blocks.length === 0`;
     - when `k` known blocks are empty per `nlBlockIsEmpty`: `` `${k} empty section${k === 1 ? ' is' : 's are'} left out of the email.` ``

4. **Dispatch (index.html, `function buildMjml`).** Insert `  if (isNewsletterLayout(tpl)) return buildNewsletterMjml(tpl, readNewsletterContent());` directly after the `isLetterheadLayout` line.

5. **Markup and `els` (index.html).**
   - Give the Body-above `<div class="seg">` (the one holding `#bodyAbove`) `id="bodyAboveSeg"`.
   - Give `<div class="seg seg-test">` `id="testDataSeg"`.
   - In the preheader hint, wrap the last sentence: `<span id="preheaderDestHint">Subject line is set in SendGrid, not here.</span>`.
   - Directly after the `.seg-promo` segment, add this segment. It must be a direct child of `.form-panel` so the `partner-mode` CSS rule hides it:
     ```html
     <div class="seg seg-newsletter" id="newsletterSeg" hidden>
       <div class="seg-head"><span class="seg-title">Newsletter</span><span class="seg-tag">Moosend</span></div>
       <div class="field"><label for="nlIssueLabel">Issue label <span class="seg-tag">optional</span></label><input type="text" id="nlIssueLabel" placeholder="e.g. Community Update · October 2026" /><div class="hint">Small letter-spaced line under the masthead. Leave it empty to skip it.</div></div>
       <div class="field"><label for="nlSpanishUrl">Ver en Español link</label><input type="text" id="nlSpanishUrl" placeholder="https://…" /><div class="hint">Spanish edition URL, shown next to "View in browser". Leave it empty to drop the link.</div></div>
     </div>
     ```
   - Add `bodyAboveSeg`, `testDataSeg`, `preheaderDestHint`, `newsletterSeg`, `nlIssueLabel` and `nlSpanishUrl` to `els`.
   - Add `'nlIssueLabel', 'nlSpanishUrl'` to the input/change `scheduleRender` id list (grep `['template', 'preheader', 'headline'`).

6. **Form layout (grep `function templateFormLayout`).**
   - Add a first branch: `if (isNewsletterLayout(tpl)) return { ctaSegHidden: true, calloutSegHidden: true, stepsSegHidden: true, headlineSegHidden: true, signoffSegHidden: true, bodyAboveSegHidden: true, bodyBelowSegHidden: true, newsletterSegHidden: false, bodyAboveTag: 'above CTA', bodyBelowTag: 'below CTA' };`
   - Add `bodyAboveSegHidden: false, newsletterSegHidden: true` to both existing returns.
   - In `syncTemplateFormLayout()`, set `els.bodyAboveSeg.hidden` and `els.newsletterSeg.hidden`.

7. **Destination UI.**
   - Add `function syncDestinationUi()`. It looks up `ui = DESTINATION_UI[templateDestination(templates[els.template.value])]` and then:
     - sets `els.preheaderDestHint.textContent = ui.subjectHint`;
     - `const hideTest = !partnerMode && templateDestination(...) === 'moosend'`;
     - sets `els.testDataSeg.hidden = hideTest` and `testDataToggle.element.hidden = hideTest`;
     - in template mode only: set `els.copyBtn.title = ui.copyTitle` when non-empty, else `removeAttribute('title')`.
   - Call it at the end of `applyTemplateLayout()`.
   - In `setPartnerMode()`, replace `else els.copyBtn.removeAttribute('title');` with `else syncDestinationUi();`, and call `syncDestinationUi()` before `render()` in both branches so `#testDataSeg` comes back in partner mode.

8. **Render fork (grep `function render()`).** Move `const tpl = templates[els.template.value];` to the first line of the `try`. Replace the srcdoc line with:
   ```js
   const moosend = templateDestination(tpl) === 'moosend';
   if (moosend) templateError = '';
   const previewBase = moosend ? moosendPreviewLinks(result.html) : applyTestData(result.html);
   els.preview.srcdoc = withPreviewLinkHandler(applyDarkMode(previewBase));
   ```
   Keep the existing ordering comment and extend it: Moosend templates skip the Handlebars pass (their tags are `*|…|*`) and only map the two tags to an inert anchor. `lastHtml` stays `result.html`. In the warnings block, add `if (isNewsletterLayout(tpl)) warnings.push(...newsletterWarnings(tpl, readNewsletterContent()));` after the referral block.

9. **Copy (grep `async function runCopyAction`).**
   - After the `partnerMode` early return, add `const newsletter = isNewsletterLayout(templates[els.template.value]);`.
   - Wrap the body-copy check in `if (!newsletter)`.
   - Change `const ctaOn = !referral && ctaToggle.isOn();` to `const ctaOn = !referral && !newsletter && ctaToggle.isOn();`.
   - Promo validation stays as is. The promo module is orthogonal and stays visible for this layout.

10. **Harness (index.html, inside `renderTestHarness`).**
    - Insert a new block headed `// --- Section 20d: Newsletter layout (IDEA-012) — wrapper ---` after the LR v2 section's closing `]);` and before `// --- Section 21`.
    - Call `harnessSection(body, 'Newsletter layout — wrapper and Moosend destination (Lerner & Rowe)')`, then use `renderPredicateFixtures` for the rows in the Test Strategy.
    - Fixtures: `const nlTpl = templates.lernerRoweNewsletter;` and `const nlContent = { preheader: '', promoJsonLd: '', issueLabel: 'Issue <probe> & co', spanishUrl: 'https://example.com/es', year: 2026, blocks: [] };`.
    - Build forced variants with spread from the real entry (e.g. `{ ...nlTpl, newsletter: { ...nlTpl.newsletter, logoUrl: 'REPLACE_PROBE' } }`). Never retype the literals `layout: 'newsletter',` or `destination: 'moosend',` in the harness.
    - Live-state rows save and restore what they touch: `els.template.value`, `newsletterBlocks`, the two inputs. Call `render()` after restoring.
    - Do not call `new Quill(` in the harness.
    - Nothing inside `renderTestHarness` may start a line at column 0. The anchor guard finds the harness end at the first line-initial `}`.
    - Never write a literal HTML comment opener or closer in the script.

11. **Run.** Serve over HTTP, open the app, press Ctrl+Shift+T. Every row must PASS. Record the total row count. Do the visual check from the acceptance criteria.

12. **Docs.**
    - **ARCHITECTURE.md:**
      - *Template configs*: add one sentence: an entry with `layout: 'newsletter'` (`lernerRoweNewsletter`) carries a `newsletter` object instead of a banner, and `destination: 'moosend'`; see Newsletter layout.
      - Add a new bullet `- **Newsletter layout** —` after *Partner newsletter mode*. It covers:
        - the pure `buildNewsletterMjml(tpl, content)` (grep `function buildNewsletterMjml`) fed by `readNewsletterContent()`, dispatched from `buildMjml()`;
        - the fixed wrapper parts;
        - the Moosend tags as `MOOSEND_ARCHIVE_TAG` / `MOOSEND_UNSUB_TAG`;
        - the preview-only `moosendPreviewLinks()` (grep `function moosendPreviewLinks`) mapping them to `#moosend-preview`, with `lastHtml` keeping the raw tags;
        - `templateDestination()` / `DESTINATION_UI` driving the preheader hint and Copy title and hiding Test data;
        - `templateFormLayout()` hiding CTA and both Body segments and showing `#newsletterSeg` (grep `id="newsletterSeg"`);
        - warnings-only copy via `newsletterWarnings()`;
        - the block registry `NEWSLETTER_BLOCK_TYPES` (filled by later tasks).
      - *MJML build pipeline*: add the newsletter dispatch, and note that for a Moosend template the preview runs `moosendPreviewLinks` instead of `applyTestData`.
      - *Test data substitution*: skipped for `destination: 'moosend'` templates; card and toggle hidden.
      - *Copy / output flow*: the newsletter layout skips the body and CTA checks.
      - *Data Model*: `#nlIssueLabel` / `#nlSpanishUrl` (not persisted), and `newsletterBlocks` (grep `let newsletterBlocks`), the in-memory block list (session only).
    - **README.md:**
      - Add `### Newsletter templates (Moosend)` at the end of the Workflow section, before `### Body copy editor notes`. Cover:
        - pick the template; Body/CTA are replaced by the Newsletter card (Issue label, Ver en Español link);
        - the preheader;
        - Copy HTML, then paste into Moosend's HTML editor;
        - View in browser and Unsubscribe are Moosend tags, inert in the preview;
        - placeholders and empty parts only warn and never block.
      - In `## Templates`:
        - add a `destination` bullet (optional; `'moosend'` switches hints and hides test data; omitted means SendGrid);
        - extend the `layout` bullet with `'newsletter'` (built by `buildNewsletterMjml()`, grep `function buildNewsletterMjml`);
        - add a `newsletter` bullet documenting every nested key from step 1;
        - add a paragraph for **Lerner & Rowe (LR) - ENG - Newsletter** (`lernerRoweNewsletter`).
      - Test data panel: one line saying it is hidden for Moosend templates.
      - Output format: Moosend output keeps `*|ARCHIVE|*` / `*|UNSUB|*` raw.
      - Scope **In**: add the newsletter layout.
    - **CODE-PATTERNS.md:**
      - Under Recurring Patterns, add **Destination-aware templates.** Read `templateDestination()` (grep `function templateDestination`) and never hardcode "SendGrid" in a hint. A Moosend template must not emit `{{…}}` tokens or `DEFAULT_UNSUBSCRIBE`. Preview-only tag mapping goes through `moosendPreviewLinks`.
      - Extend **Validation before copy**: the newsletter layout blocks nothing and routes placeholder and empty-part notices through `newsletterWarnings()` into `#warn`.

13. **CHANGELOG.md.** Add a new top entry, `## 2026-10-12 — Added: Lerner & Rowe newsletter layout (Moosend) — shell and fixed wrapper` (use the commit day), with `### Added` / `### Changed` bullets covering every item in the CHANGELOG acceptance criterion.

14. **Mac snapshot.** Copy root `index.html` over `EmailBuilder-Mac/index.html` and re-run the hash check. It must be True. If step 0 showed divergence, still copy, say so in the CHANGELOG, and report it as a finding.

15. **Commit.** `feat(TASK-053): newsletter layout shell, fixed Moosend wrapper and destination-aware UI`. Touch only the six owned files.

### Invariants: do not violate
- Standard, referral, letterhead and partner output stays byte-identical. Every existing harness row passes unchanged.
- `DEFAULT_UNSUBSCRIBE` and `{{…}}` never appear in newsletter output.
- No new `localStorage` key.
- `ANCHOR_FLOORS` and `PROD_NEEDLE_FLOORS` are not lowered.
- The Partner newsletter section stays the last harness section.

## Acceptance Criteria

1. The `lernerRoweNewsletter` entry exists with `layout: 'newsletter'`, `destination: 'moosend'` and the `newsletter` config. PASS = each grep returns 1, in place.
2. The predicate, builder, reader and dispatch exist. PASS = each grep returns 1.
3. The Moosend tag constants and `moosendPreviewLinks` exist. PASS = the greps match.
4. Destination UI pieces exist, including the Moosend hint string. PASS = the greps match.
5. The newsletter segment and the new ids exist. The layout flags appear in all branches and in the sync function. PASS = the counts match.
6. The `referralPlaceholder` signature is extended and existing rows are unchanged. PASS = the grep returns 1 and the rows PASS.
7. Copy never blocks for the newsletter. PASS = the manual check flashes Copied with an empty body.
8. The new harness section exists and its 17 rows PASS.
9. The full harness is green over HTTP.
10. The visual check passes as described.
11. ARCHITECTURE has the new bullet and anchors.
12. README has the subsection, the keys and the anchor, and the key guard is green.
13. CODE-PATTERNS has the destination bullet and the copy-rule note.
14. The CHANGELOG top entry is dated the commit day and complete.
15. The Mac hash equals the root hash.

## Test Strategy

Add a new harness section, `Newsletter layout — wrapper and Moosend destination (Lerner & Rowe)` (Section 20d), with `renderPredicateFixtures` rows labelled:

1. `Newsletter: lernerRoweNewsletter is in the picker as Lerner & Rowe (LR) - ENG - Newsletter, layout newsletter, destination moosend`
2. `Newsletter: zero-block issue compiles with zero MJML warnings at 600px on the #F4F2EE canvas with the #000306 masthead band`. Check `errors.length === 0`, `<mj-body width="600px" background-color="#F4F2EE">` and `background-color="#000306"`.
3. `Newsletter: utility row links View in browser to *|ARCHIVE|* and Ver en Español to the Spanish URL; an empty Spanish URL drops that link`
4. `Newsletter: issue label renders escaped in letter-spaced caps; empty omits it`. Check `Issue &lt;probe&gt; &amp; co`, `letter-spacing="3px"`, and no `letter-spacing="3px"` when empty.
5. `Newsletter: top and bottom nav carry all 11 states; footer has the disclaimer, 5 office links, Lawyer Advertising Material, *|UNSUB|* and the © year / site / phone line`. Check `>Arizona</a>` and `>Oregon</a>` twice each, the 5 office labels once each, `&copy; 2026 Lerner &amp; Rowe Injury Attorneys` and `href="tel:8449771900"`.
6. `Newsletter: *|ARCHIVE|* and *|UNSUB|* survive mjml2html untouched, once each, and no SendGrid token appears`. On compiled html: `split('href="*|ARCHIVE|*"').length === 2`, same for UNSUB, `!includes('{{')`.
7. `Newsletter: moosendPreviewLinks maps both tags to #moosend-preview and leaves every other href alone`. Use a crafted string with both tags, an https link and a text-only `*|ARCHIVE|*`. The text occurrence stays.
8. `Newsletter: nlHref sanitizes like the link allowlist, keeps Moosend tags and turns a bare phone into tel:`. Cases: `javascript:alert(1)` → `#`, `*|ARCHIVE|*`, `https://x.test/a?b=1`, `844-977-1900` → `tel:8449771900`, `''`.
9. `Newsletter: REPLACE_ logo renders the dashed yellow placeholder at 180x54 with no <img> and no logo link`
10. `Newsletter: newsletterWarnings lists the placeholder logo and "No sections yet" for an empty issue; nothing blocks`
11. `Newsletter: an unknown block type renders nothing`. `buildNewsletterBlock(nlTpl, { id: 'x', type: 'nope', props: {} }) === ''`, and the issue with that block equals the zero-block issue.
12. `Newsletter: templateDestination / DESTINATION_UI — moosend for the newsletter, sendgrid for every other template`. Loop over `Object.keys(templates)`.
13. `Newsletter: templateFormLayout hides CTA, both Body segments, Headline, Sign-off, Callout and Steps and shows #newsletterSeg; other templates hide #newsletterSeg and show Body`
14. `Newsletter: referralPlaceholder defaults unchanged (#EEF1F6, REFERRAL_SANS); fill / fontFamily options apply`
15. `Newsletter: readNewsletterContent mirrors the live fields and snapshots newsletterBlocks`. Temporarily push a fake block, mutate the snapshot's props, and assert the original is unchanged. Restore.
16. `Newsletter: render() preview maps the Moosend tags and skips test data while lastHtml keeps the raw tags`. Live: set the template value, `render()`, assert `els.preview.srcdoc` has `#moosend-preview` and no `*|ARCHIVE|*`, and `lastHtml` has both raw tags. Restore and `render()`.
17. `Newsletter: DOM — #newsletterSeg holds #nlIssueLabel and #nlSpanishUrl; #newsletterSeg / #bodyAboveSeg / #testDataSeg visibility follows the selected template` (read-only).

Section 16 picks up the new doc anchors automatically. No mocking is needed. Run over HTTP.

## Hardest Decision

How Moosend output coexists with a preview pipeline built for SendGrid. The answered questions pick a per-template `destination` field over a newsletter-only special case. That keeps the hint, Copy title and test-data decisions in one table (`DESTINATION_UI`), and a future Moosend promo template (non-newsletter) would get them for free. The preview fork skips `applyTestData` for Moosend instead of only hiding its card. Hiding the card while the persisted toggle stays on would still run Handlebars over the issue and chip any `{{` a marketer types.

Second: the empty `NEWSLETTER_BLOCK_TYPES` registry and the `newsletterBlocks` array are declared here, with the emptiness rule, so the builder contract (snapshot in, MJML out, unknown or empty blocks dropped) is final before any block type exists. Later tasks only add registry entries.

## Rejected Alternatives

- **Hide the hints and test data by `isNewsletterLayout` instead of a destination field.** Rejected by the user's answer to question 1. It would also couple sending platform to layout.
- **Regex `replace` for the preview tag mapping.** `*` and `|` are regex metacharacters, and the project rule is no string-replacement patterns. Split/join on the exact `href="…"` is simpler and only touches hrefs.
- **Reusing `DEFAULT_UNSUBSCRIBE` / `disclosureHtml`.** That would leak a SendGrid `{{{unsubscribe}}}` into Moosend output. The footer is built from `newsletter` config instead.
- **Seeding the Spanish URL from config.** No confirmed Spanish-site URL exists, and linking "Ver en Español" to the English home page would be wrong. The field starts empty, empty drops the link, and the draft JSON (TASK-059) carries it month to month.

## Lowest Confidence Area

- **Legal copy and URLs.** The disclaimer comes from the design PNG, and every state and office URL is the site root. Both need confirmation from the user or legal. They are config values, so the fix is data only.
- **`mj-table align="center"` with a fluid placeholder table.** It is assumed to center the masthead logo in Outlook desktop. If the visual check shows it left-aligned, wrap the slot in a centered `td` instead (declared deviation).
- **`setPartnerMode` title handling.** It now delegates to `syncDestinationUi()` when leaving partner mode. Check that partner mode still shows 'Review links, then copy'.
