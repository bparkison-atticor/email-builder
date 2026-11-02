# Code Patterns

Reusable conventions and shared utilities in this codebase. Each entry points
to a canonical example — read those for the actual implementation.

## File / Directory Conventions

- **Naming:** `index.html` holds the page markup and the main module script; styles live in `css/styles.css` and the rest of the app in native ES modules under `js/` (lowercase file names, one concern per file).
- **Test colocation:** _no test runner in use_
- **Barrels:** named exports; no barrels.
- **Formatting:** _no formatter config detected_

## Shared Utilities

### `wireSegControl`

- **Location:** `index.html` — grep `function wireSegControl`.
- **Use it for:** Registering a group of `.seg-control button` elements as a mutually exclusive toggle that fires a callback on change. Used for CTA type, link type, viewport, the dark-mode client picker, and the Template / Partner newsletter mode switch.
- **Canonical example:** grep `wireSegControl(` for all call sites — CTA type (`ctaTypeButtons`) and viewport (`viewportButtons`) are the simplest two.

### `buildCtaBlock`

- **Location:** `index.html` — grep `function buildCtaBlock`.
- **Use it for:** The CTA button plus its optional microcopy as an MJML string, for any layout that renders the CTA module. Returns `''` when the module is off.
- **Signature:** `buildCtaBlock(cta, tpl, opts = {})`. `cta` is the shape `readCtaContent()` returns (`{ on, text, href, isPhone, microcopyHtml }`); `tpl` supplies `ctaBackgroundColor` / `ctaTextColor` and the microcopy keys. `opts.align` (`'left'` | `'right'` | `'center'`) is emitted as ` align="…"` right after the `padding` attribute only when set, so two-argument callers stay byte-identical (MJML centers a button by default).
- **Contract:** Pure. A phone CTA targets `_self` with no `rel`; a URL CTA targets `_blank` with `rel="noopener noreferrer"`. Button padding comes from `ctaButtonPadding` (tighter when microcopy follows). The standard layout's output is byte-identical to before the extraction; the harness row "buildCtaBlock: off emits ''…" pins the attribute order.
- **Callers:** `buildStandardMjml` (standard layout), `buildLetterheadMjml` and `buildLetterheadSMMjml` (letterhead layouts) and `nlButton` (newsletter blocks, with `opts.align`). Only `readCtaContent()` reads the CTA form state; builders never touch the DOM.

### Letterhead chrome helpers

- **Location:** `index.html` — grep `function buildLetterheadTopSections`, grep `function buildLetterheadSignature` and grep `const LETTERHEAD_PAD_RULE`, directly after `buildLetterheadHeaderTable`.
- **Use it for:** The chrome the letterhead family shares: the 480px `.lh-pad` side-padding rule (`LETTERHEAD_PAD_RULE`, interpolated at 8-space indentation inside each `<mj-style>`), the header row plus the 2px ink / 1px accent dividers (`buildLetterheadTopSections(tpl, sidePad)`), and the optional sign-off line, 20px signature and signature lines (`buildLetterheadSignature(tpl, signoff, color)`).
- **Contract:** Both functions are pure. Indentation: `buildLetterheadTopSections` returns its first line unindented and later lines at absolute indentation (interpolate after 6 spaces); `buildLetterheadSignature` returns every line fully indented with no trailing newline (interpolate at column 0, then add the newline yourself). Byte-identity with the pre-extraction output is guarded by the golden snapshots.
- **Callers:** `buildLetterheadMjml` (signature colour `c.ink`), `buildLetterheadSMMjml` and `buildTurndownMjml` (colour `c.text || c.ink`). The footers, `mj-attributes` blocks and extra media rules stay in each builder.

### `buildReferralHeaderTable`

- **Location:** `index.html` — grep `function buildReferralHeaderTable`.
- **Use it for:** The co-branded referral header row (logo, accent divider, partner label and partner logo) as an `<mj-table>` string, for any MJML document that needs it.
- **Signature:** `buildReferralHeaderTable(tpl, opts = {})`. `opts.labelFontSize` / `opts.labelLetterSpacing` override the partner label's inline style (defaults `13px` / `2px`). Only the partner header passes them (`PARTNER_HEADER_LABEL_STYLE`, `11px` / `1px`).
- **Contract:** Pure. The first line is returned unindented and every following line carries its absolute indentation, so interpolating it at a 10-space position reproduces the original template byte for byte (same convention as `buildMjmlHeadPreamble`). Referral output is byte-identical to before the extraction; the harness row "buildReferralMjml embeds buildReferralHeaderTable verbatim" locks it.
- **Callers:** `buildReferralMjml` and `buildPartnerHeaderMjml` (the partner newsletter header).

### `findElementRange`

- **Location:** `index.html` — grep `function findElementRange`.
- **Use it for:** Finding where an HTML element starts and ends in a raw string, so partner HTML can be cut at exact offsets without parsing it. Companions: `findEnclosingElement` (nearest element strictly containing a range), `findHtmlCommentRanges` (comment ranges with a `conditional` flag for Outlook `[if` comments) `pnElementInnerRange` (the inner-content range of a `td`/`th` element range, used by the cell-removal rule and the disclaimer carry) and `findPartnerHrefs` (every href with its offsets, owning tag and a `where` of `email`, `outlook-only`, `outlook-vml` or `comment`; `<link>` and `<base>` are skipped, and the link report reuses it).
- **Signature:** `findElementRange(html, openIndex, comments?)` returns `{ start, end, tag }` or `null` for unbalanced input. `openIndex` must be an opening tag. Void and self-closed tags end at their own bracket; otherwise same-name opens and closes are counted to depth 0.
- **Comment-boundary rule:** tags inside comments are not part of the document and are skipped, so a half-open Outlook pair cannot unbalance the count. The one exception is an element that starts inside a comment (a VML copy of a link): its scan stays inside that comment. A removal range may contain whole comments or sit wholly inside one, but must never cut through one (`pnPartialCommentOverlap`); anything that would is left in place and the leftover guard blocks the output instead.
- **Removal rules** (`removeMailchimpArtifacts`, `swapPartnerFooter`): climb from the removed element through `a span strong em b i u font p div table tbody tr td th` only while everything else inside the wrapper is visually empty (after dropping tags, comments, whitespace, `&nbsp;` and zero-width fillers, with no `<img`). Never climb into `<center>`, `<body>`, the KP header or a wrapper whose conditional comments would be left with unpaired `table/tr/td` tags. A `td`/`th` that ends up as the outermost element keeps its cell: only its inner content is removed, so rows that still have other cells keep their shape.
- **Disclaimer choice:** `pnFooterDisclaimerHits(s, comments, ranges)` collects every disclaimer match inside the footer removal ranges (so a body line such as "This is attorney advertising." cannot displace the footer's full disclaimer, and a short heading or sentence earlier in the footer cannot hide it). Hits that resolve to the same element are deduplicated and hits nested inside another hit's element are dropped; the rest are carried in document order, each sliced verbatim, with no added bytes. With no match in the footer, `pnFindDisclaimer` returns the first match, which stays in place.
- **Gotcha:** substituting partner-derived text into a template string with `String.replace` must use a function replacer (`() => text`). A string replacement turns `$&`, `$1` or `$$` in the partner's text into something else; the disclaimer slot fill is guarded by the harness row "a '$&' inside the disclaimer survives the slot replacement".

### `rewritePartnerUtm`

- **Location:** `index.html` — grep `function rewritePartnerUtm`.
- **Use it for:** Setting the `utm_*` tags on one partner href. Callers: `rewritePartnerLinks` (grep `function rewritePartnerLinks`), which applies it to every allowlisted href in the document, and `classifyPartnerHref` decides which hrefs qualify.
- **Signature:** `rewritePartnerUtm(href, contentLabel)` returns the new href string. `contentLabel` is the heading slug (empty means no `utm_content`).
- **Never use `URL` or `URLSearchParams` to rebuild a partner href.** They re-encode values (spaces, `+`, `%`), normalize `&amp;` and can reorder params, and the HTML, Outlook-only and VML copies of one button could then diverge. The function splits the fragment at the first `#` and the query at the first `?`, edits the `utm_*` pairs as text and rejoins; `new URL` is used only to read a hostname.
- **Separator rule:** the separator is `&amp;` if the href contains it, else a raw `&` if it contains one, else `&amp;`. Pairs from the original keep their text and order; missing tags are appended as source, medium, campaign, content.
- **Overwrite vs fill:** `utm_source` and `utm_medium` are overwritten (first occurrence in place, later duplicates dropped). `utm_campaign` and `utm_content` are fill-only: the first non-empty value is kept, an empty or missing one is set. Keys compare case-insensitively.

### `stripQuillEmptyParagraphs`

- **Location:** `index.html` — grep `function stripQuillEmptyParagraphs`.
- **Use it for:** Cleaning Quill's "armed but unused" artifacts out of a Quill editor's `root.innerHTML` before either testing it for emptiness or parsing it. The name only covers the original case (`<p><br></p>`, left by a double-Enter with nothing typed); it also strips `<span class="ql-cursor">` cursor-guide spans (with their zero-width U+FEFF content) left behind when a toolbar format button — Bold, Italic, etc. — is clicked on an empty selection and the editor is then blurred without typing, and collapses any inline wrapper (`<em>`, `<strong>`, `<s>`, `<u>`, `<a>`, `<span>`) left empty by that removal, iterating to a fixpoint so formats armed together (e.g. Bold+Italic) collapse regardless of nesting depth. It deliberately does **not** remove a bare `<p></p>` — `richTextToMjText` treats an interior empty paragraph in `<p>a</p><p></p><p>b</p>` as a real blank line; only `hasRichHtml` additionally compares this function's output against the literal string `'<p></p>'` to call the *whole* input empty.
- **Both call sites:** `hasRichHtml` (the emptiness predicate) and `richTextToMjText` (its own parse-input step, grep `div.innerHTML = cleaned`) route through this one function — there is no duplicate inline copy of the cleaning regex anywhere else. If you need "is this Quill HTML empty" or "clean this Quill HTML before parsing" logic, call this, don't reimplement it.
- **Gotcha:** the fixpoint loop only matches a wrapper with nothing between its own open and close tags (`<strong></strong>`, not `<strong>b</strong>`), so it never touches a genuinely non-empty anchor or format span — confirmed against the "bold + link" and phone-autolink byte-parity fixtures.

### `richTextToMjText`

- **Location:** `index.html` — grep `function richTextToMjText`.
- **Use it for:** Converting a Quill editor's inner HTML into an email-client-friendly `<mj-text>` content block — normalizes list markup and bold/italics/links, stamps standard link-blue (`#0000ee`) on every anchor unless `linkColor` overrides it.
- **Sanitization contract:** it does **not** sanitize — no tag allowlist, no attribute scrub, no `on*` filter; the return value is `div.innerHTML` verbatim. Two boundaries stand between typed/pasted content and this function's output: the owning editor's Quill `formats` whitelist (grep `const allowedFormats`, `const microcopyFormats`), which strips any format outside `bold`/`italic`/`link`/`list`, and the link format's own scheme allowlist (grep `LINK_SCHEME_ALLOWLIST`), which rejects any `href` scheme outside `http:`/`https:`/`mailto:`/`tel:`/`sms:` (plus Handlebars tokens and `#` anchors) to `#`. Neither is a substitute for sanitizing untrusted HTML from a source that has not been through such an editor (imported template, restored draft, pasted MJML) — sanitize first. Restored newsletter drafts are sanitized this way: `applyNewsletterDraft` mounts every `*Html` prop through `createRichEditor` (via `renderNewsletterBlockForms`) and reads `root.innerHTML` back before any render.
- **Signature:** `richTextToMjText(html, tpl, opts = {})`. `opts` has eight fields, all optional: `fontSize` (mj-text font-size attribute; `null` inherits the 16px `mj-attributes` default), `color` (mj-text color attribute; `null` inherits `#333333`), `linkColor` (when set, overrides the default #0000ee on every anchor class, auto-linked phones included), `padding` (mj-text padding attribute, default `'0 0 14px 0'`), `blockMargin` (p/ul/ol bottom margin in px, default `14`), `convertTypedBullets` (default `true` — converts a leading `*`/`-`/`–`/bullet-glyph paragraph into a real `<ul><li>`; pass `false` to keep such text literal), `align` (mj-text align attribute; `null` inherits MJML's left default — only emitted when non-null, and appended after `padding`/`font-size`/`color` so it never disturbs that attribute order), and `fontFamily` (mj-text font-family attribute; `null` inherits the document's `mj-all` font — only emitted when non-null, and always appended last, after `align`; the letterhead builders' sans signature lines under a serif `mj-all` (`buildLetterheadMjml`, `buildLetterheadSMMjml` and `buildTurndownMjml`) are the only callers). `turndownScopeHtml` slices this function's output (between the first `>\n` and the last `\n        </mj-text>`) to reuse its normalisation inside raw panel table markup, so changing the `<mj-text ...>\n          inner\n        </mj-text>` wrapper shape breaks it. `tpl` is currently unread inside the function but is retained so call sites and fixtures keep their shape (IDEA-008).
- **Byte-parity guarantee:** omitting `opts` reproduces body-copy output byte-for-byte — the two body call sites (`bodyAboveQuill`, `bodyBelowQuill`) both pass only `(html, tpl)`. The harness section "richTextToMjText — default parity + style overrides" is the gate protecting that property; any change to the defaults above must keep those parity fixtures green.
- **Anchor attribute contract:** non-phone anchors (matched by grep `a:not([data-autolinked]):not([data-link-type="phone"])`) gain `color:#0000ee` (or `linkColor`) and `target="_blank"` (grep `const urlLinkColor`). Both phone anchor classes — auto-linked (`data-autolinked="phone"`) and manually-inserted via the link dialog (`data-link-type="phone"`) — get phone-blue (or `linkColor`, if supplied) and no `target`/`rel` at all. The grep `a[data-link-type="phone"]` pass is what strips `target`/`rel`, because Quill's Link blot stamps both onto every anchor it creates at insertion time, tel: included (TASK-037) — a `tel:` href with `target="_blank"` can open a blank tab instead of raising the dial intent in some webmail clients.
- **Canonical example:** called inside `buildStandardMjml()` for both body-above and body-below editors (no `opts`), and inside `buildMicrocopyBlock` for the CTA microcopy field (styled `opts`).

### `buildMicrocopyBlock`

- **Location:** `index.html` — grep `function buildMicrocopyBlock`.
- **Use it for:** The canonical override caller for `richTextToMjText` — builds the CTA microcopy `<mj-text>` block. Pure: returns `''` for an empty editor (via the shared `hasRichHtml` predicate), otherwise calls `richTextToMjText` with `fontSize`/`color` from the active brand's `ctaMicrocopyFontSize`/`ctaMicrocopyColor` (falling back to `DEFAULT_CTA_MICROCOPY_FONT_SIZE` / `DEFAULT_CTA_MICROCOPY_COLOR`), `linkColor` set to that same muted color so links don't take the default #0000ee link-blue, a larger `padding` (`0 0 18px 0`, absorbing the gap the button gave up), a tighter `blockMargin` (`8`), `convertTypedBullets: false`, and `align: 'center'` (a fixed value, not a per-brand key — matches the CTA `mj-button` above it, which centers via MJML's own default).
- **Canonical example:** called once inside `buildCtaBlock` (itself called from `buildStandardMjml()`); the emitted block is interpolated immediately after the CTA `mj-button`'s closing tag, inside the same `ctaToggle.isOn()` branch.
- **Gotcha:** it passes `convertTypedBullets: false` so a fine-print sentence starting with `*` or `-` is emitted literally instead of being converted into a one-item bulleted list — the opposite default from the two body-copy call sites.

### `autoLinkPhones`

- **Location:** `index.html` — grep `function autoLinkPhones`.
- **Use it for:** Walking a DOM subtree and wrapping plain-text US phone numbers in `<a href="tel:...">` anchors.
- **Canonical example:** called inside `richTextToMjText()` before serializing body copy.
- **Gotcha:** `PHONE_REGEX` has the `/g` flag; always reset `lastIndex = 0` before each `.test()` call — the regex is stateful and will silently skip matches otherwise.
- **Gotcha:** the leading boundary is `(?:\b|(?<!\w))`, a union of both assertions, not either alone — `\b` alone misses a leading `(` or `+` preceded by whitespace or start-of-string (non-word to non-word is not a transition), while `(?<!\w)` alone misses one that directly abuts a preceding word character (e.g. `Phone(555)...`); either alone orphans the `(`/`+` outside the anchor for one of the two shapes (TASK-042).

### `applyTestData`

- **Location:** `index.html` — grep `function applyTestData`.
- **Use it for:** Preview-only Handlebars substitution — compiles the rendered HTML with `Handlebars.compile()` and invokes the template against a Proxy-wrapped context built by `buildTestDataContext()`. Resolves `{{dot.path}}` / `{{{triple}}}` tokens, registered helpers (`#equals`, `#notEquals`, `#greaterThan`, `#lessThan`, `insert`, `formatDate`, `#and`, `#or`), and native Handlebars block helpers. Never applied to the copied / exported HTML.
- **Canonical example:** called inside `render()` after `mjml2html()`; result is the iframe `srcdoc`.

### `buildTestDataContext`

- **Location:** `index.html` — grep `function buildTestDataContext`.
- **Use it for:** Wrapping a parsed test-data object in a Proxy so that any key lookup that resolves to `undefined` emits a visible yellow chip in the preview rather than silently rendering as an empty string. Used exclusively by `applyTestData()` — never applied to the copied / exported HTML.
- **Critical Handlebars 4.7+ trap requirement:** the Proxy MUST include `has(target, prop)` and `getOwnPropertyDescriptor(target, prop)` traps in addition to the `get` trap. Handlebars' `lookupProperty` (`proto-access.js`) calls `Object.prototype.hasOwnProperty.call(obj, key)` to guard against prototype-pollution. `hasOwnProperty` does NOT go through the `get` trap — without `has` and `getOwnPropertyDescriptor`, every chip emitted from a nested path is silently stripped back to `undefined` before reaching rendered output. Fix landed in commit a16e93d. Any extension of `buildTestDataContext` must preserve all three traps.
- **Internal-key allowlist:** `INTERNAL_KEYS` (a `Set`) + Symbol passthrough + `__`-prefix guard prevent chip leakage into Handlebars' own property probes. Extend `INTERNAL_KEYS` if new template patterns cause stray chips in non-preview output.

### `humanizeTemplateError`

- **Location:** `index.html` — grep `function humanizeTemplateError`.
- **Use it for:** Translating raw Handlebars compile/render exception messages into plain-English user-facing strings. Pattern-matches known error shapes (unclosed block, mismatched tags, unbalanced mustache) and emits concrete fix suggestions prefixed with the field the marketer should go fix, e.g. `"CTA microcopy: unclosed {{#if}} block — add a matching {{/if}}."`. That example is a function-contract example reachable via the harness fixture's crafted input, not a message Handlebars actually throws — a real unclosed block in the browser is EOF-shaped with no token and currently surfaces as the generic `"…: template syntax error — check your {{…}} tags for typos or missing braces."` message (with whatever field prefix attribution produced) pending FIND-SPRINT-010-24.
- **Signature:** `humanizeTemplateError(message, field = 'Template')` (TASK-040). The caller owns attribution — pass the field name the offending token lives in, or omit it to get the neutral `'Template'` fallback.
- **Attribution:** grep `function attributeTemplateError` — walks the `TEMPLATE_ERROR_SOURCES` table (grep `const TEMPLATE_ERROR_SOURCES`, defined immediately above `humanizeTemplateError`; its three Quill entries share the `quillSearchText` helper, grep `function quillSearchText`, which joins the editor's `root.innerHTML` and `getText()` so either form of the needle can match) to find which field(s)' rendered text contain the offending `{{token}}` extracted from the raw message, and returns that field's label only if exactly one field matches. Deliberately biased toward giving up: any uncertainty (no token found, the needle is too generic to be specific, a `text()` lookup throws, or the needle matches more than one field — e.g. the same token valid in one field and broken in another) returns `'Template'` rather than guess wrong.
- **Canonical example:** called from both catch arms inside `applyTestData()` as `humanizeTemplateError(e.message, attributeTemplateError(e.message))` before assigning `templateError`.
- **Gotcha:** the needle regex intentionally excludes `\n` from its whitespace class — a real Handlebars message's source excerpt is followed by its own "caret pointer" line (`-----^`, all hyphens, which the character class also matches), and an unbounded `\s` walks straight across it into a needle that never matches any field's real text. Confirmed by live reproduction in TASK-040.

### `createModuleToggle`

- **Location:** `index.html` — `createModuleToggle()` (grep `function createModuleToggle`).
- **Use it for:** Building an enable/disable toggle for an optional module. `createModuleToggle(id, label, defaultOn, onChange, persist = true)` returns `{ element, isOn }`; caller appends `element` to the DOM. `onChange(state)` fires once on init and on every flip.
- **Canonical example:** grep `createModuleToggle('` for all callers — CTA, Promo, Callout, Steps, Test data (persisting), Dark mode and Recipient (non-persisting).
- **Gotcha — persistence:** state persists under `emailBuilder.module.<id>` unless the 5th argument `persist` is `false`, which makes the toggle session-only: it neither reads nor writes `localStorage` and always starts at `defaultOn`. The Dark mode and turn-down Recipient toggles are the canonical non-persisting callers. Do NOT hand-roll a `module-toggle` element to avoid persistence — that is what produced two forked switch implementations across SPRINT-007. Persistence is best-effort: a storage layer that throws degrades the toggle to `defaultOn` and stops persisting silently rather than aborting module init (grep `function readStoredValue`).
- **Gotcha — onChange fires during construction:** the callback runs once *inside* the factory, before the caller can insert `element` into the DOM. Anything the callback touches must already exist. The dark-mode caller handles this by inserting its client picker first, then `insertBefore`-ing the toggle ahead of it. A callback with side effects must also tolerate that first call: `onRecipientToggle` compares the new state with the mirrored `turndownOnBehalf` and only overwrites copy when it actually changed, so construction never touches the editors.
- **Note:** the Test data toggle carries a one-time copy shim preserving its pre-TASK-014 `emailBuilder.testDataEnabled` value.

### `createRichEditor`

- **Location:** `index.html` — `createRichEditor()` (grep `function createRichEditor`), directly after the toolbar-override loop.
- **Use it for:** every new rich-text field. `createRichEditor(host, { html, placeholder, labelledBy, toolbar, formats })` appends a mount node to `host`, builds a Quill with the shared toolbar and `allowedFormats`, wires the link button to `openLinkModal`, and returns the instance. The initial mount goes through `setRichEditorHtml(q, html, source = 'api')` (grep `function setRichEditorHtml`) with source `'silent'`; later programmatic reseeds call it with the default `'api'` so `text-change` re-renders. Quill's clipboard converter is the sanitizer, and this is the single place it runs.
- **Canonical example:** `buildNewsletterBlockCard()` for `kind: 'rich'` fields. The second production caller is `turndownScopeQuill` (the turn-down scope paragraph, grep `turndownScopeQuill`), built once at load with the compact microcopy toolbar. Seed such an editor programmatically with `setRichEditorHtml(q, html)` (grep `function setRichEditorHtml`), which goes through the same sanitizing `clipboard.convert` path with source `'api'` so `text-change` re-renders.
- **Gotcha — read back the sanitized value:** the initial HTML is mounted through `clipboard.convert`, which runs the format whitelist and `PassthroughLink` (headings are dropped, `javascript:` becomes `#`). Store `q.root.innerHTML` after mount, not the HTML you passed in.
- **Gotcha — teardown:** drop `host` from the DOM; the snow toolbar lives inside `host`. If `ownerEditor === q`, call `closeLinkModal()` first (see `teardownNewsletterEditors`).
- **Gotcha — the original three editors are not migrated:** `bodyAboveQuill`, `bodyBelowQuill` and `ctaMicrocopyQuill` keep their own constructors because harness rows pin their configuration.

### `parseNewsletterDraft`

- **Location:** `index.html` — grep `function parseNewsletterDraft`; the sentences are in `humanizeDraftError` (grep `function humanizeDraftError`); the file schema is `NEWSLETTER_DRAFT_VERSION` plus `serializeNewsletterDraft`.
- **Result shape:** `{ ok: true, draft }` or `{ ok: false, code, detail }`. Codes: `not-json`, `not-object`, `version-missing`, `version-newer`, `template-unknown`, `not-newsletter-template`, `field-invalid`, `blocks-invalid`, `block-type-unknown`, `block-props-invalid`, plus `too-large` and `file-read-failed` from the file handler. The `JSON.parse` message is never kept; every sentence starts `Newsletter draft:`.
- **Normalize rule:** per block, props start from `def.defaults()`; only keys the registry knows are copied over. Missing keys keep their defaults, unknown keys are dropped, a non-string value or a `select` value outside its options rejects the whole file. Block ids are never stored and are regenerated on load (`nlNextId`). Unknown types are rejected here so `buildNewsletterBlockCard` never sees one. `nlResolveBlock` is the shared defaults-merge-plus-empty helper.
- **Versioning:** to change the schema, raise `NEWSLETTER_DRAFT_VERSION` and add a migration step in the parser for each older version.
- **Gotcha:** restored rich HTML is untrusted. It is cleaned only by the `createRichEditor` mount in `renderNewsletterBlockForms`, so never render before that call (see `applyNewsletterDraft`). That is also why a rich field must never carry `showWhen`: a hidden field would not be mounted and not sanitized.
- **Gotcha:** no `localStorage`; a draft is a file the user saves and loads.

### `NEWSLETTER_BLOCK_TYPES`

- **Location:** `index.html` — grep `const NEWSLETTER_BLOCK_TYPES`.
- **Entry shape:** `{ label, defaults(), textFields, fields, imageUrls?(props), build(tpl, props) }`, keyed by block type.
- **Emptiness rule:** a block is omitted when every key in `textFields` is empty. Keys ending in `Html` are rich text and are tested with `hasRichHtml`; all other keys are trimmed strings. Omitted blocks add one line to the `#warn` count ("N empty sections are left out of the email.").
- **Field kinds** (`fields[]`, rendered by `buildNewsletterBlockCard`): `text` and `url` (a text input), `rich` (a `createRichEditor` host), `select` (`options` as `[value, label]` pairs; a change re-renders the form), plus an optional `showWhen(props)` to hide a field and an optional `hint`.
- **List operations:** `nlCreateBlock`, `nlMoveBlock`, `nlRemoveBlock` and `nlDuplicateBlock` are pure and return new arrays; assign the result to `newsletterBlocks`, then call `renderNewsletterBlockForms()` and `scheduleRender()`.
- **Side-by-side on mobile: `mj-group`.** `buildNlStatStrip` (grep `function buildNlStatStrip`) wraps its columns in `mj-group`, so they keep their inline percentage width under the 480px breakpoint instead of stacking (Outlook desktop gets a nested table). `inner-border-*` and `inner-background-color` only apply when the column has padding, so the strip uses positional column padding (7/3/7 or 5/5) to make the gaps and draw each card inside it. Size text down on phones with a `css-class` plus a rule in the 480px media query in `buildNewsletterMjml`'s `mj-style` (`.nl-stat-num div`), not by changing the desktop size.
- **Rule:** add a block type only as a registry entry plus a pure `buildNl…` builder (grep `function buildNlSectionHeader`; the `article` and `introLetter` entries are the rich-field examples). Do not put `showWhen` on a `rich` field. The Add section picker and the cards need no other change.

### `nlImage` / `nlButton`

- **Location:** `index.html` — grep `function nlImage`, grep `function nlButton` (with `nlSlot`, `nlTextLink`, `nlTextStack`, `nlStr` and `nlLink` beside them; grep `function nlLink`).
- **Use it for:** the image and the button inside newsletter block builders (`buildNlArticle`, `buildNlIntroLetter`, `buildNlPromoBand`, `buildNlCtaBand`, `buildNlTrustBand`).
- **`nlImage(url, alt, width, height, label)`:** an empty or `REPLACE_` URL gives `referralPlaceholder` at the block's size (fill `#DAD7D0`, `2px dashed #9A968E` border, `#6b6b6b` text, fluid, `DEFAULT_FONT`); any other URL gives a fluid `referralImage`, escaped. `label` is trusted code-built HTML such as `Photo 598&times;336`. Never pass marketer text as `label`. Sizes in use: 598x336 (article image top), 268x179 (image left / right), 600x338 (intro letter hero).
- **`nlStr(v)` / `nlLink(label, url)`:** `nlStr` is the one trim helper for the newsletter region (`null` and `undefined` become `''`). `nlLink` returns `null` unless both trimmed label and URL are non-empty, else `{ text, href, isPhone }` with the href through `nlHref`; `nlButton` and `nlTextLink` both build on it, so the label/URL guard lives once.
- **`nlButton(label, url, tpl, opts = {})`:** returns `''` unless both label and URL are non-empty (via `nlLink`); the href goes through `nlHref` (`javascript:` becomes `#`, a bare phone becomes `tel:` and targets `_self`). It calls `buildCtaBlock` with a shallow `tpl` copy so `opts.bg` / `opts.color` can override the button colors (the CTA band uses a white button with black text this way), and passes `opts.align`.
- **Rule:** wrap an image in `nlSlot` to place it in a column; use `nlTextLink` for the bold underlined text-link style. Escape every marketer string and route every href through `nlHref`.

### `readStoredValue` / `writeStoredValue`

- **Location:** `index.html` — grep `function readStoredValue` and `function writeStoredValue`.
- **Use it for:** every production `localStorage` read and write. Both swallow storage exceptions: `readStoredValue(key)` returns `null` on failure, `writeStoredValue(key, value)` returns `false` on failure.
- **Canonical example:** grep `readStoredValue(` for call sites — the module toggle factory and `loadTestData`.
- **Gotcha — a swallowed read is indistinguishable from an absent key:** callers must have a sensible default-on-null path.
- **Gotcha — the migration shim keeps its own try/catch:** the one-time `emailBuilder.testDataEnabled` shim is guarded as a unit on purpose; splitting it into helper calls would remove the legacy key even when the copy failed.
- **Gotcha — harness fixtures bypass the helpers on purpose:** the persistence probes call `localStorage` directly and must keep doing so, or they become vacuous.

### `injectPreviewStyle`

- **Location:** `index.html` — grep `function injectPreviewStyle`.
- **Use it for:** Injecting a preview-only `<style>` block into a compiled HTML string (before `</head>`, else after the opening `<body>`, else prepended). Every dark-mode transform routes its generated CSS through this helper.
- **Canonical example:** `outlookDarkTransform` (grep `function outlookDarkTransform`).
- **Gotcha:** the helper neutralizes a literal `</style` inside `css` so an interpolated value (e.g. a brand color) cannot close the style element early and have its remainder parsed as HTML — the preview iframe is same-origin and already runs an injected `<script>` (see ARCHITECTURE.md). Never hand-concatenate `<style>…</style>` into preview HTML, even for a literal that looks safe today.

### `.seg-body` collapse primitive

- **Location:** `css/styles.css` — grep `.seg-body` for the rule pair (`.seg-body` / `.seg-body.collapsed`); first used by `#ctaBody` (grep `id="ctaBody"`).
- **Use it for:** Animated max-height collapse of a module's field group when its toggle is OFF. Wrap collapsible fields in `<div class="seg-body" id="{module}Body">`; keep the `.seg-head` (which holds the toggle) outside the wrapper so the header stays visible. Toggle the `.collapsed` class from the module's `onChange`.
- **Gotcha:** the expanded ceiling is `max-height: 1000px` — revisit only if a module body exceeds it.

### Harness section renderers

- **Location:** `index.html` — grep `function renderTestHarness`. `harnessSection`, `renderHarnessRows`, and `renderPredicateFixtures` are all defined immediately inside that function's body; none of them is itself a grep anchor, because the Ctrl+Shift+T harness's *Documentation anchor drift guard* (Section 16) matches doc needles against production source only — a needle whose only home is inside `renderTestHarness` has zero production occurrences and would FAIL by design (FIND-SPRINT-009-24). To find one of the three by name, grep `function renderTestHarness` and read down.
- **Use it for:** Building every row and header the Ctrl+Shift+T test harness renders. `harnessSection(body, title)` builds the one `<h3>` header shape used by all sections. Pick a row renderer by fixture shape: `renderHarnessRows(body, fixtures, run, opts = {})` is for fixtures that carry an input value and compare an actual result against an expectation (`{ label, input|html|text, expected|expected_pattern|check(), description? }`); `renderPredicateFixtures(body, fixtures, failText = 'FAIL')` is for no-arg `{ label, check(), description }` fixtures that assert config/DOM state with nothing to pass in. A new harness section must call one of these three — never hand-roll `<h3>` or row markup.
- **`renderHarnessRows` contract:** `run(fixture)` performs the function-under-test call and returns `{ actual, pass, fields }`; `fields` is an optional array of `[label, value]` pairs rendered between Check/Expected and Actual (e.g. `validatePromoFields`'s `missing`/`formatErrors`, `RICHTEXT_OVERRIDE_FIXTURES`'s `opts`). The call to `run(fixture)` itself is wrapped in try/catch — not just whatever `check()` it calls internally — so a throwing fixture renders as one FAIL row (with the exception text and a `Threw: yes` field) instead of aborting the whole harness render and blanking every section after it.
- **`opts.json` escape hatch:** forces `JSON.stringify` on every value in that section instead of the default (strings escaped as-is, non-strings JSON-stringified). Use it only where the default rendering would hide a character the fixture exists to catch — byte-parity sections (`RICHTEXT_PARITY_FIXTURES`, `HAS_RICH_HTML_FIXTURES`, `CTA_BUTTON_PADDING_FIXTURES`, `PLAIN_TEXT_LENGTH_FIXTURES`, where a `<code>`/`<pre>` block collapsing whitespace would hide the exact space or `\n`) plus `LINK_SANITIZE_FIXTURES` (deny fixtures carry a literal tab or newline inside the scheme that would otherwise render as indistinguishable whitespace).
- **Async fixture section:** the final harness section (Partner newsletter, Sweet James fixture) fetches a file from `fixtures/` over HTTP inside an async IIFE that appends into a container captured synchronously, like the doc-anchor section. It renders a SKIPPED row, not a failure, when the fetch fails, and must stay the last section so later tasks can add rows to its `fixtures` array.
- **Gotcha:** never pass a fixture-shaped no-arg config assertion (a fixture with no real `input`/`html`/`text`, just a `check()` closing over module state) through `renderHarnessRows` — it previously rendered as an unexplained blank Input box (`html: null` faked through the input/expected/actual shape). Route those through `renderPredicateFixtures` instead (see Sections 13 and 15's toolbar/whitelist config fixtures).

## Recurring Patterns

- **Partner HTML is spliced, never re-serialized.** Partner newsletter HTML is edited only by string slicing at known offsets (see `unwrapPartnerHtml`, grep `function unwrapPartnerHtml`). DOMParser or `innerHTML` may be used to read text, never to produce output, because re-serializing rewrites conditional comments and VML. Use function replacers (never string replacement patterns) when substituting partner-derived text.
- **Splice only the MJML body, never its head styles.** When MJML output is inserted into foreign HTML (the partner header), take just the body fragment with `extractMjmlBodyFragment` (grep `function extractMjmlBodyFragment`). MJML's head `<style>` (body reset, `p { margin:13px 0 }`) would restyle the partner's own content. This drops the `ref-partner-label` mobile media query, so the partner header sizes its label inline through `buildReferralHeaderTable`'s `opts` instead. Because only the body is spliced, its outer wrapper div is what paints edge to edge, so it carries mj-body's `background-color`; that is how the partner header and footer get their gray gutter (`SWEET_JAMES_PARTNER.gutterColor`). Every other style these blocks need, such as the note panel, must be inline.
- **Gotcha: no literal comment delimiters in script source.** Never write the four characters that open an HTML comment or the three that close one in the module script. Build them as `'<!' + '--'` and `'--' + '>'`, or match them with `-{2}`. The anchor-drift guard's comment stripper and the HTML script parser both react to them.
- **No build step.** The app is native ES modules under `js/` plus `css/styles.css`, loaded straight by `index.html`. No bundler, no npm dependencies, no React; CDN imports (`esm.sh`) only. A module under `js/` that `index.html` reaches by static `import` must be fetchable over http:// from the app's folder.
- **CDN-first dependencies.** New libraries must be loaded via `<script src="...">` or `import ... from 'https://esm.sh/...'` — no `npm install`.
- **Template config schema.** Each brand is one object in the `templates` map in `js/templates.js` (grep `const templates`). Adding a brand means copying an existing entry and updating its keys; the render pipeline reads these at runtime.
- **MJML as the output format.** All email layout is expressed as MJML, compiled to HTML via `mjml-browser` in the browser. Do not write raw `<table>` email HTML by hand.
- **Validation before copy.** Any new required field should participate in the validation pass inside `runCopyAction()` — call `markInvalid()` on missing values and return early before copying. The newsletter layout adds non-blocking `#warn` lines instead of blocking: it routes placeholder and empty-part notices through `newsletterWarnings()` and skips the body and CTA checks.
- **Destination-aware templates.** Read the sending platform from `templateDestination()` (grep `function templateDestination`) and take hints and titles from the `DESTINATION_UI` table; never hardcode "SendGrid" in a hint. A Moosend template must not emit `{{…}}` tokens or `DEFAULT_UNSUBSCRIBE`; its merge tags are `*|TAG|*` constants. Preview-only tag mapping goes through `moosendPreviewLinks` and never touches `lastHtml`.
- **Error surface routing.** Two distinct error displays — pick the right one or marketers won't see the error:
  - `#testDataHint` (`.hint` element below the JSON textarea — grep `id="testDataHint"`) — JSON parse errors only, set via `setTestDataHint()`. Do NOT use for Handlebars compile or render errors.
  - `#warn` (`.warn` banner above the preview iframe — grep `id="warn"`) — template compile errors, MJML warnings, and placeholder image notices. Set via `showWarn()`. Template errors are staged in the module-scope `templateError` variable (set inside `applyTestData()`) and folded in by `render()` at the `warnings.unshift(templateError)` call. Any new error that requires marketer attention during preview must go through `#warn`.

## Documentation Conventions

- **Doc anchors, not line numbers.** CODE-PATTERNS.md, ARCHITECTURE.md, CLAUDE.md and README.md point at code with a greppable needle in the form grep `function wireSegControl` — a function name, an element id, or a unique call expression. Line-number pointers rot silently and were all removed in commit 043ee5d after drifting 400–1500 lines. Anchors still break when an identifier is renamed, so the Ctrl+Shift+T harness's *Documentation anchor drift guard* section extracts every anchor from these four files at runtime and fails if one no longer resolves in production source: `index.html` plus every file statically reachable from it (stylesheet links, module script `src`, relative `import` / `export ... from`; dynamic `import()` and CDN specifiers are not followed). When you rename an anchored identifier, update the doc in the same commit. The guard matches against **production source only** (FIND-SPRINT-009-24): `renderTestHarness`'s own body and every HTML comment are sliced out of production source before any needle is checked, so an anchor whose only surviving home is a harness fixture string or a stale comment FAILs by design — it is deliberately not enough for a needle to merely appear somewhere in the file. To anchor a harness-internal helper, point at `function renderTestHarness` and name the helper in prose rather than as its own grep anchor. The guard checks anchor *resolution* only — a bullet whose anchor still resolves while the prose around it describes deleted or changed behavior passes green (ARCHITECTURE.md's dark-mode, UI-control and Data Model bullets all drifted that way in SPRINT-009), so re-read the sentence around an anchor, not just the anchor.

- **Behavioral claims must cite the deciding construct.** When a doc states what the app *does* (which characters become a bullet, which formats survive paste, which attributes an anchor carries), name the function or constant that decides it — e.g. "the characters in `BULLET_PREFIX` — grep `const BULLET_PREFIX`" — rather than asserting the behavior in prose alone. A prose-only claim can only be checked against itself; dash and glyph variants (en vs em dash) have drifted between doc and regex before.

## Golden snapshots and the headless harness

`scripts/golden/golden.mjs` is a dependency-free Node CLI (Node 18+, Microsoft Edge, internet for the CDNs). It serves the repo on 127.0.0.1 (OS-assigned port), runs headless Edge with `--dump-dom`, and drives the app only through its DOM, so it survives code moving between files.

- `node scripts/golden/golden.mjs capture` empties `scripts/golden/snapshots/` and rewrites every case.
- `node scripts/golden/golden.mjs check` captures, then runs `git status --porcelain` on the snapshots. Anything printed means a regression (exit 1); the clean tree must be restored with `git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots`.
- `node scripts/golden/golden.mjs harness` opens the Ctrl+Shift+T panel, waits until the async rows (Section 16 doc-anchor rows, Sweet James fixture rows) have rendered, and prints `total / pass / fail / skip`. Exit 1 on any fail, zero rows, or if the panel never settles (async rows missing); capture exits 2 if the app does not become ready. A SKIPPED row is a `.fail` row whose badge starts with SKIPPED; it is reported, not failed.
- Options: `--root <dir>` serves another checkout (for example a worktree of the task base commit), `--batch`, `--budget`, `--timeout`, `--edge`. The tool kills only the PID tree it spawned and deletes its temp Edge profile.

**Case matrix** (derived from the live form, so a new template adds cases with no edits): per `#template` option `--default` and `--full`; `--onbehalf` where the Recipient segment is visible; `--callout-off`, `--steps-off`, `--both-off` for referral templates with those sections; for `kellerPostman` also `--cta-phone`, `--cta-off`, `--testdata-off`, `--dark-gmail`, `--dark-outlook`, `--dark-applemail`; and `partner--sj-fixture`. Each case holds `compiled.html` (the View HTML text) and `warn.txt`; `--default` adds `form.html` and `form-values.json`; every other case adds `preview.html`; the partner case adds `linkreport.html`. Recipes live in `cases.js`; the newsletter payload is `inputs/newsletter-full.json`.

**Normalization** (`normalize.mjs`, one named rule per volatile source, each commented with the producing code): the newsletter copyright year becomes `{{YEAR}}`. Add a rule only after two back-to-back captures differ. Never collapse whitespace, reorder attributes or strip markup. Snapshot bytes are stored exactly (`.gitattributes` marks them `-text`).

**Rules**
- A zero-behavior-change task never commits snapshot changes. If `check` reports a diff, fix the code, not the snapshot.
- A task that changes output on purpose recaptures and commits the diff together with the change.
- CDN-drift re-baseline: if `check` fails on a task that should not change output, run `capture` on the task's base commit in a temporary `git worktree` (use `--root` or run the CLI from inside it). If the same diff appears there, the drift is environmental (for example the floating `quill@2` CDN changing `form.html` toolbar markup). Commit a separate `chore(golden): re-baseline (CDN drift)` before continuing.

`/sf:compound` will append patterns extracted from completed sprints to
this file over time.
