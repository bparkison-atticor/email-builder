# Changelog

## 2026-12-08 — Added: Keller Postman ESP Turn Down

### Added
- `kellerPostmanTurnDownEs` ("Keller Postman (KP) - ESP - Turn Down"), a Spanish clone of `kellerPostmanTurnDown` placed right after it: same `turndown` layout, KP logo, navy / green palette and canvas, built with `turndownConfigEs` and the `{{CaseType.FriendlyName}}` token. Header "Llame ahora" with the main line (833) 633-0118 (KP has no Spanish line); sign-off seed "Atentamente,"; signature "El equipo de Keller Postman / Keller Postman LLC / (833) 633-0118". The disclosure translates the English turn-down's in `nationalDisabilityCenterTurnDownEs`'s wording, with the sent-to / sent-by lines and Chicago address.
- Tests: `template-groups.test.mjs` counts 55 templates and 5 for KP; `letterhead.test.mjs` checks the entry keeps the English chrome and carries only Spanish labels, copy and disclosure; the harness all-tenants turn-down row expects 16 entries (14 non-LR) and lists KP among the ESP entries. Golden snapshots captured for the new entry; the same capture wrote the snapshots still pending for `sweetJamesTurnDown`, `sweetJamesTurnDownEs` and `wettermarkKeithV2Es`, and refreshed every `--default/form.html` for the longer template list. No existing compiled or preview snapshot changed.

## 2026-12-07 — Changed: Lerner & Rowe sign-off is Brendan

### Changed
- Every LR entry with a signature block (`lernerRoweV2`, `lernerRoweTransactional`, `lernerRoweTurnDown`, `lernerRoweTurnDownEs`, `lrNationalAdvocatesReferral`) now signs as "Brendan" in place of "Haley". Title, firm and phone lines are unchanged.
- Harness: the LR v2 and LR turn-down signature rows now expect Brendan. Golden snapshots for the five LR entries updated by the name swap only.

## 2026-12-02 — Fixed: fluid images oversized in classic Outlook

### Fixed
- Classic Outlook for Windows (Word engine) ignores `max-width` and lets CSS `width:100%` override the `width` attribute, so fluid images (header logos, referral logos, newsletter images) rendered at the full width of their cell, about 40% too large for the Sweeney Merrigan letterhead logo (200px drawn at ~279px). Fluid `referralImage` output now carries its px width in CSS with `max-width:100%` (`width:200px;max-width:100%;height:auto`), so Outlook uses the designed width and other clients still shrink the image with the column on phones.
- The newsletter intro-letter hero and promo band image slots are now 598px wide (598x337 and 598x199, was 600x338 and 600x200) to fit their 598px column.
- Tests: new `outlook-fluid-image-width.test.mjs`; golden snapshots updated only by the image style swap and the two newsletter slot sizes.

## 2026-12-02 — Fixed: header logo cropped in classic Outlook

### Fixed
- Classic Outlook for Windows (Word engine) showed only the bottom ~22px of the header logo on letterhead, turndown and referral emails (e.g. Sweeney Merrigan). The header `<mj-table>` carries MJML's default fixed `line-height:22px`, the logo cell inherited it, and Word clipped the inline image to that line. `buildLetterheadHeaderTable`'s 55% logo cell and `buildReferralHeaderTable`'s 56% logo and 44% partner cells now set `line-height:100%;mso-line-height-rule:at-least;`. The referral partner label keeps an explicit `line-height:22px` so browser rendering is unchanged. Real classic-Outlook confirmation is still to be done by sending a test.
- Tests: new `outlook-logo-line-height.test.mjs`; golden snapshots updated only by the new style tokens.

## 2026-11-30 — Added: Sweet James ENG and ESP Turn Down

### Added
- `sweetJamesTurnDown` ("Sweet James (SJ) - ENG - Turn Down") and `sweetJamesTurnDownEs` ("Sweet James (SJ) - ESP - Turn Down"), placed after `sweetJamesTransactionalEs`. Same `turndown` layout, panel and `turndownConfig` / `turndownConfigEs` copy as the LR and PDV turn-downs, with the `sweetJames` header: white logo on the navy `#0A1254` band with a 4px yellow bar (the first turn-down with `letterhead.headerBand`; `buildTurndownMjml` already routes it through `buildLetterheadTopSections`), `colors.text` `#222222` for running text and panel values, "Call Now" / "Llame ahora" and (800) 900-0000 (SJ has no Spanish line), "Take care," / "Atentamente," over the fixed Marvin / Client Care Manager signature. The ESP logo links to abogado.sweetjames.com.
- Disclosures: the `sweetJames` / `sweetJamesEs` lead sentence plus sent-to, sent-by and the Newport Beach address, in the standard four turn-down lines, with no "Attorney Advertising" disclaimer and no unsubscribe link. The ESP line has no case-type token, as in `sweetJamesEs`.
- Tests: `template-groups.test.mjs` counts 54 templates and 6 for SJ; `letterhead.test.mjs` checks both entries' band, logo, signature and disclosure, and adds them to the near-black text check; the harness all-tenants turn-down row expects 15 entries (13 non-LR) and lists SJ among the ESP entries. Golden snapshots for the two new entries still need `node scripts/golden/golden.mjs capture`.

## 2026-11-30 — Added: Wettermark Keith ESP Promotional v2

### Added
- `wettermarkKeithV2Es` ("Wettermark Keith (WK) - ESP - Promotional v2"), a Spanish clone of `wettermarkKeithV2` placed right after it: same `letterheadSM` layout, black header band, reversed logo, gold bar and gold CTA. Header "Llame ahora" with the main line (833) 588-9009 (WK has no Spanish line); sign-off seed "Atentamente,"; signature "Steven / Gerente de Atención al Cliente / Wettermark Keith Personal Injury Lawyers / (833) 588-9009".
- Footer: translated proof line, a "Ver resultados de casos" link to wkfirm.com/results/, then the legal block: `wettermarkKeithTurnDownEs`'s disclosure sentence (keeps `{{Case.CaseType}}`), a "Publicidad de abogados" line translating the English Alabama Rule 7.2(e) statement and past-results disclaimer (confirm with legal), the sent-to / sent-by lines and a "Cancelar suscripción" link last.
- Tests: `template-groups.test.mjs` counts 52 templates and 7 for WK and checks the WK Promotional order; the harness tenant-switch row expects "7 templates" and Section 20c2d gains a row for the ESP entry (shared chrome, Spanish copy, no English footer copy). Golden snapshots not yet captured: `golden.mjs capture` could not get a result from Edge in this session (it fails the same way on the unchanged tree). Until `node scripts/golden/golden.mjs capture` is run, the new entry has no snapshots and `golden.mjs check` will report every `--default/form.html` (the picker's template list gained a row).

## 2026-11-24 — Added: Copy proof image button

### Added
- A **Copy proof image** toolbar button (`#proofImageBtn`, between View HTML and Copy HTML) puts a PNG of the preview on the clipboard exactly as displayed: device width, light / dark simulation and test-data substitution. It captures the `#preview` iframe body at its full scroll height with an explicit width, height and background colour.
- The capture library (modern-screenshot 4.7.0, pinned jsDelivr ESM URL in `PROOF_IMAGE_LIBRARY_URL`) is fetched with a dynamic `import()` on the first click only, never at page load. A failed download is retried on a distinct `?retry=` URL without a reload.
- Scale follows `devicePixelRatio` (floor 1) and is clamped to 16384 px per side and 16.7M px area; an email too long for that is refused with a message.
- Every remote image is fetched first (CORS, same options as the library) so a picture that cannot be copied stops the copy with a message naming its host, instead of silently becoming a blank.
- All failures show a humanized message through `humanizeProofImageError` in the `#copyError` surface and shake the new button. No required-field validation: drafts copy as-is. The button is hidden in Partner newsletter mode (its sandboxed iframe is unreadable).
- `navigator.clipboard.write` runs synchronously in the click with a Promise-valued `ClipboardItem`, so the whole capture happens inside the user gesture.

### Changed
- `showCopyError(msg, holdMs, btn)` gains an optional third `btn` argument (default `#copyBtn`); existing callers are unchanged.
- New `.btn-toolbar` styles: `[hidden]`, `:disabled`, `.copied` and `.error` (the existing `.btn-toolbar.primary.*` rules are untouched).
- Tests: new `scripts/golden/proof-image.test.mjs`; harness section "Copy proof image (IDEA-021)"; `PRODUCTION_SOURCE_FLOOR` raised to 17. No golden snapshot changes.

## 2026-11-24 — Changed: referral templates have no unsubscribe link

### Changed
- `ndcWkReferral`, `kpSweetJamesReferral` and `lrNationalAdvocatesReferral` no longer set `unsubscribeHtml`: referrals go to signed clients, so, like the Transactional and turn-down entries, they carry no unsubscribe link. `buildReferralMjml` now emits the 12px unsubscribe block only when the entry supplies `unsubscribeHtml`, and the disclosure block drops its 12px bottom padding when it is the last footer block. The partner newsletter footer is unaffected (it uses `DEFAULT_UNSUBSCRIBE` directly).
- The LR x National Advocates referral is renamed "LR NA - ENG - Referral" (picker label "LR NA - Referral"), matching "ND WK - ENG - Referral".
- Tests: `referral.test.mjs` asserts no referral entry has `unsubscribeHtml`; `template-groups.test.mjs` pins the "LR NA - Referral" label. Harness: a new referral-layout row checks every referral compiles without an unsubscribe link (and that a supplied `unsubscribeHtml` still renders); the KP and LR footer rows now expect no unsubscribe link. Golden snapshots for the three referral entries recaptured.

## 2026-11-24 — Changed: Lerner & Rowe sign-off is Haley, Client Care Manager

### Changed
- Every LR entry with a signature block now signs like the Sweet James entries: "Haley / Client Care Manager / Lerner and Rowe Injury Attorneys / phone" in place of "The Lerner and Rowe Team". Applies to `lernerRoweV2`, `lernerRoweTransactional`, `lernerRoweTurnDown` and `lrNationalAdvocatesReferral` (844-977-1900), and `lernerRoweTurnDownEs` ("Haley / Gerente de Atención al Cliente / Lerner and Rowe Injury Attorneys / 520-357-9776", replacing "El equipo de Lerner and Rowe"). Sign-off defaults ("Sincerely," / "Take care," / "Atentamente,") are unchanged.
- Harness: the LR v2 and LR turn-down signature rows now expect Haley and the Client Care Manager line. Golden snapshots for the affected entries recaptured.

## 2026-11-24 — Added: Lerner & Rowe (LR) x National Advocates referral

### Added
- `lrNationalAdvocatesReferral` ("LR NA - ENG - Referral", tenant LR) in the `referral` layout, modelled on `ndcWkReferral` without the "Expect a call from…" callout: no `calloutEyebrow`, so the callout section and its form segment are unavailable; the "What happens next" steps stay, seeded with "National Advocates contacts you / They verify your information / They discuss your case and explain next steps / You schedule your appointment".
- LR palette (ink `#000000`, accent `#FFF200`, muted `#6b6b6b`), the standard LR logo at 260×94, a "Sincerely," / "Haley / Client Care Manager / Lerner and Rowe Injury Attorneys / 844-977-1900" sign-off, and a footer of Lerner and Rowe / 11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028 / "Our partner firm: National Advocates" / sent-to line with no `{{CaseType.*}}` and no unsubscribe link.
- The National Advocates logo is nationaladvocates.com's `logo-dark.svg` wordmark rendered to a 1200×90 PNG on the SendGrid CDN (`3b8389cd…/1200x90.png`), shown at 198×15 (`partnerLogoHeight: 15`). The four step icons reuse `ndcWkReferral`'s hosted icons (navy/gold, which reads near-black at 48px), so the template has no placeholder images.
- Tests: new `scripts/golden/referral.test.mjs` (section availability, footer, pending assets); `template-groups.test.mjs` maps the entry (51 templates) and pins the LR Referral group. Harness: new "Referral template — Lerner & Rowe (LR) x National Advocates" section. New golden snapshots `lrNationalAdvocatesReferral--default` / `--full` / `--steps-off`; form snapshots refreshed for the picker.

## 2026-11-23 — Added: National Disability (ND) Promotional v2

### Added
- `nationalDisabilityCenterV2` ("National Disability (ND) - ENG - Promotional v2") in the `letterheadSM` format, placed beside the untouched `nationalDisabilityCenter` banner entry: white header with the DBC lockup (`bdc8acc3…/1907x612.png`, 240×77, linked to nationdisability.com), "Call Now" / (833) 922-2799, the 2px navy `#1B2A47` + 1px gold `#E3B437` double rule (no `headerBand`), `#EEF1F5` canvas, a navy CTA with white text, and a "Sincerely," sign-off over the fixed "Steven / Client Care Manager / National Disability / (833) 922-2799" signature block.
- The in-card footer has no badge row; it carries the proof line "Over $1.5 billion recovered for clients. More than 100,000 cases won. 50+ years of combined experience." and a "Read client reviews" link to nationdisability.com/contact/results/, then the lead-stage `{{Case.CaseType}}` disclosure, an "Attorney Advertising. Case results vary. Prior results do not guarantee a similar outcome." line (confirm with legal), the sent-to / sent-by lines (100 Grandview Pl, Suite 530, Birmingham, AL 35243) and a navy Unsubscribe link last.
- Harness: new "Letterhead template — National Disability (ND) ENG v2 (letterheadSM)" section. `template-groups.test.mjs` adds the entry to the mapping table (50 templates, ND now 5), the ND Promotional ordering and the "Promotional v2" label. New golden snapshots `nationalDisabilityCenterV2--default` / `--full`; form snapshots refreshed for the picker.

## 2026-11-20 — Added: URL variable suggestions in the link dialog

### Added
- The link dialog's URL / variable mode now suggests the active brand's saved URL variables through a native datalist (`#linkVariableOptions`) on the destination field, rebuilt each time the dialog opens and removed in Phone mode. Typing a full address still works, and a picked name applies as `{{name}}` through the existing normalizer. The hint adds "Saved variables appear as you type."
- Harness: new "Link dialog — URL variable suggestions" section (list attribute per type, brand filter, typed and picked apply paths). No golden snapshot changes.

## 2026-11-20 — Changed: CTA destination types

### Changed
- The CTA destination now has three types: **Phone**, **URL variable** and **Web address**. URL variable is a strict dropdown (`#ctaVariable`) filled from the URL variable library, limited to variables that are untagged or tagged for the template's brand; it refreshes on template change and when the library changes. A choice that is no longer in the brand's list stays selected as a flagged "not in the library for this brand" option and does not block Copy. A "Manage URL variables" link opens Settings at the URL variables section. Web address is free text (`#ctaDestination`, shared with Phone) for `https://…`, `mailto:` and `sms:` values and refuses a bare variable name with a pointer to URL variable.
- Copy gates per type: "Add CTA variable" (URL variable, nothing chosen), "Add CTA web address" (Web address, empty) and the normalizer message for an invalid value; "Add phone number" is unchanged. The old "Add CTA link" is gone.
- The compiled output is unchanged: a chosen variable still renders `{{name}}` and a web address is kept as typed. The golden recipe now clicks Web address with the same value; the `--default` `form.html` and `form-values.json` snapshots were recaptured (third button, select, help line, one `ctaVariable` entry), and `compiled.html`, previews and warnings did not change.
- Harness: "Link targets" CTA rows were split by type; a new "CTA destination" section covers the types, brand filter, orphan option, gates and Manage link.

### Fixed
- `urlVariableStore` now isolates subscribers: a subscriber that throws is logged with `console.warn` and does not stop the others or escape `set()`, `reset()` or `reload()`. `set()` with a malformed argument returns `false` without writing or notifying instead of saving empty overrides.

## 2026-11-20 — Added: URL variables settings section

### Added
- The Settings drawer now has one section, **URL variables** (new module `js/url-variables-section.js`, imports only `./url-variables.js`). It lists the effective library (label, `{{name}}`, brands, Shipped / Shipped, edited / Custom) and lets the marketer add (name validated in plain English, duplicates refused, brand tags from the configured tenants; none ticked means every brand), edit a label and brands (an edit back to the shipped values leaves no override), Hide a shipped variable or Remove a custom one (each behind a confirm), Reset to the shipped list (confirm; also removes custom variables), Export to `url-variables-YYYY-MM-DD.json` and Import (replaces the list after a confirm when local changes exist; invalid or oversized files get `URL variables file:` messages and change nothing). Corrupt saved data and blocked storage are explained in the section's status line.
- `localStorage`: `emailBuilder.module.urlVariableLibrary` now has a writer. The section's actions call `urlVariableStore.set()` / `reset()`, which write it through `writeStoredValue`.
- Tests: `scripts/golden/url-variables-section.test.mjs` (import and export seams); ten harness rows in "Settings — URL variables (IDEA-020)". No golden snapshot changes.

### Fixed
- The Settings drawer no longer closes when a text selection that started inside a drawer input is released over the backdrop; a backdrop click closes it only when the press also started on the backdrop.

## 2026-11-20 — Added: settings shell

### Added
- New `Settings` link in a minimal footer (`#appFooter`) at the bottom of the form panel. It opens a settings drawer (`#settingsModal`) driven by a section registry in the new no-imports module `js/settings-panel.js` (`createSectionRegistry`, `createSettingsPanel`). Sections are registered from `js/editor.js`; none is registered yet, so the drawer shows "No settings yet." The close button, a backdrop click and Escape close it (Escape is handled after the three modals and before the dev harness) and focus returns to the Settings link. A section that throws shows a plain-English line instead of breaking the drawer. Nothing is stored in `localStorage`.
- Golden: every `--default` `form.html` snapshot was recaptured for the added footer lines only; `form-values.json` is unchanged.
- Tests: `scripts/golden/settings-panel.test.mjs`; four harness rows in "Settings shell (IDEA-020)".

## 2026-11-20 — Added: URL variable library data layer

### Added
- New pure module `js/url-variables.js` (imports only `./helpers.js`): the shipped list (only `eligibilityLink`, untagged), local overrides (additions, edits, hidden shipped entries; reset restores hidden), brand filter, `validateVariableName`, the export/import file format with humanized `URL variables file:` errors, and `createUrlVariableStore` over injected read/write functions (in-memory fallback when a write fails). `js/editor.js` creates the one store; nothing in the UI reads it yet.
- New `localStorage` key `emailBuilder.module.urlVariableLibrary` holding JSON overrides. Missing, corrupt, legacy `'true'` / `'false'` or newer-version values fall back to the shipped list.
- `RESERVED_MODULE_IDS` in `js/helpers.js`: `createModuleToggle` now throws for the reserved `urlVariableLibrary` id so a toggle can never overwrite the library.
- Tests: `scripts/golden/url-variables.test.mjs`.

## 2026-11-20 — Fixed: link and CTA destinations accept braced variables and refuse bare web addresses

### Fixed
- New pure `normalizeLinkTarget(value)` (`js/helpers.js`) decides what a typed link destination means. `https://` / `http://` and `mailto:` / `tel:` / `sms:` pass unchanged; exactly `{{name}}` or `{{{name}}}` (inner spaces allowed) is kept as that same token; a bare valid variable path becomes `{{path}}`. Refused: empty, anything starting with `www.`, values ending in `.com .org .net .gov .edu .us` (lowercase, so `Client.Com` still passes; the same refusal applies inside `{{…}}` / `{{{…}}}`, so `{{www.example.com}}` no longer renders a silently empty href), any `/`, `:` or other invalid path character, and any other brace shape. `https://` is never added for the marketer.
- `buildLinkHref(type, value)` returns `null` for a refused URL-type value (phone unchanged). Before, `{{eligibilityLink}}` in the link dialog or CTA came out as `{{{{eligibilityLink}}}}` and `www.example.com` as `{{www.example.com}}`.
- Link dialog: a refused value is not applied; the modal stays open, `#linkDestination` gets `.invalid` and `#linkDestinationHint` shows the message (typing or switching type restores the normal hint). A cursor-only insert of a variable shows the bare name as link text, and a `{{{name}}}` link reopens with its triple braces. Field copy now reads "URL or variable name".
- CTA `URL variable` type: an empty destination blocks Copy HTML with "Add CTA link" and a refused one blocks with the normalizer's message, both marking the field invalid; the preview href is `#` for both. `{{eligibilityLink}}` is used as the href unchanged.
- Differential check (legacy vs new `buildLinkHref` over one 47-input corpus): 34 url-type outputs changed, all in the categories above (braced tokens, `www.`/web-suffix addresses, other schemes and paths, malformed braces, empty); the 13 https/http inputs and valid bare names are identical, and phone output is identical for all 47.
- Tests: `scripts/golden/link-href.test.mjs` (expected table, differential run); six harness rows in "Link targets: dialog and CTA URL variable".
## 2026-11-20 — Fixed: Copy HTML refuses a template Handlebars cannot parse

### Fixed
- **Copy HTML** (and the View HTML modal's Copy) now parses exactly the HTML it is about to copy with Handlebars, in Template mode for SendGrid-destination templates. On a syntax error it shows the humanized, attributed message (for example `Body copy (above CTA): ...`) for 8 seconds and never writes the clipboard, whether Test data is on or off. Before, with Test data off the error only appeared as a Test data card hint and the broken HTML copied fine. Moosend templates and Partner newsletter mode are unchanged; `state.templateError` handling is unchanged.
- `showCopyError(msg, holdMs = 4000)` takes an optional hold time; the new check passes 8000.
- Tests: four harness rows in "Copy HTML Handlebars syntax gate" (blocked with Test data off and on, valid copies, Moosend skipped).

## 2026-11-20 — Fixed: MJML compiler messages are plain English

### Fixed
- Raw MJML text no longer reaches the marketer. Soft-mode warnings used to show as `MJML warning: Line 1 of . (mj-text) — Attribute foo is illegal` and a failed build printed `MJML error:` plus the library message in the preview. `render()` now shows fixed plain-English sentences from the new exported `humanizeMjmlError` (`js/helpers.js`; illegal attribute, invalid value, wrong nesting, unknown element, a generic warning line and a generic build-failure line), de-duplicated into one sentence per kind, and logs the raw text with `console.warn` only when it changes. The build-failure preview and `#warn` text now tell the marketer to undo their last change.
- Tests: `scripts/golden/mjml-errors.test.mjs` over `scripts/golden/inputs/mjml-errors.json` (verbatim mjml-browser 4.15.3 messages, including the plural "Attributes foo, bar are illegal" shape); new harness section "MJML messages — humanizeMjmlError" with live captures and a de-duplication / console row.

## 2026-11-20 — Fixed: plain-English Handlebars errors and unclosed-block attribution

### Fixed
- `humanizeTemplateError` (`js/helpers.js`) now classifies the message shapes Handlebars 4.7.8 really throws through a new exported `classifyTemplateError`: a real unclosed block (EOF, `Expecting 'OPEN_ENDBLOCK'`) gets an unclosed-block instruction instead of the generic syntax message, a `Lexical error ... Unrecognized text.` (four or more braces, unterminated `{{!--` comment) gets a stray-braces message instead of reaching the marketer raw, and unknown messages get a generic line containing none of the raw text. Resolves FIND-SPRINT-010-24 and FIND-SPRINT-010-26.
- The mismatched-tags message named the blocks the wrong way round ("if doesn't match equals" read as `{{#equals}}` closed with `{{/if}}`); it now reads `{{#if}}` is closed with `{{/equals}}`.
- Removed the dead `Expecting 'CLOSE_BLOCK'` branch: Handlebars 4.7.8 has no such terminal.
- `attributeTemplateError` (`js/editor.js`) now names the field for an unclosed block or a four-brace token by scanning each field's own text with the new exported `textHasTemplateFault`, instead of relying on the truncated source excerpt. It still declines to `Template` when two fields match.

### Changed
- Resolves the TASK-040 review decision as option (b): attribution of real unclosed-block errors is delivered here, and the item is removed from the human review queue.
- Tests: `scripts/golden/template-errors.test.mjs` over `scripts/golden/inputs/handlebars-errors.json` (verbatim 4.7.8 messages); the Ctrl+Shift+T `HUMANIZE_FIXTURES` now capture the message live from Handlebars, plus three attribution rows against the real editors.

## 2026-11-18 — Added: Wettermark Keith Promotional v2

### Added
- `wettermarkKeithV2` ("Wettermark Keith (WK) - ENG - Promotional v2") in the Sweet James format: `layout: 'letterheadSM'` with a black `#040707` `headerBand` (white "Call Now", gold `#DDC35E` phone), one 4px gold bar, Georgia body copy, a gold CTA with black text, and a "Sincerely," sign-off over the fixed "Steven / Client Care Manager / Wettermark Keith Personal Injury Lawyers / (833) 588-9009" signature block. The in-card footer has no badge row; it carries the proof line "Over $1.5 billion recovered in verdicts and settlements, including a $34.5 million verdict for an injured railroad worker." and a "See case results" link (both from wkfirm.com/results/), the lead-stage `{{Case.CaseType}}` disclosure, an Attorney Advertising / Alabama Rule 7.2(e) / past-results line (confirm with legal), the Birmingham address and a black Unsubscribe link. The `wettermarkKeith` banner entry is unchanged.
- The header logo is the reversed (white-lettering) WK logo on the SendGrid CDN (`d98f6c72…/1200x290.png`), rendered at 220×53.
- Tests: `template-groups.test.mjs` counts 49 templates and 6 for WK and checks the WK Promotional order; the harness tenant-switch row expects "6 templates" and a new Section 20c2d checks the WK v2 config, band, divider, footer and that no Sweet James copy leaked in. Golden snapshots captured for the two new cases; every `--default/form.html` changed only through the picker's template list.

## 2026-11-17 — Changed: Lerner & Rowe Promotional v2 and Transactional footers

### Changed
- `lernerRoweV2` ("Lerner & Rowe (LR) - ENG - Promotional v2") moves from `layout: 'letterhead'` to `layout: 'letterheadSM'`, so it gets the same in-card footer as Sweeney Merrigan and Sweet James. Its `unsubscribeHtml` / `disclosureHtml` keys are replaced by `letterhead.footer`:
  - a "Recognized by" row with Best Lawyers 2027 (87x30), Best Law Firms 2027 (31x36) and the American Academy of Attorneys 1 Billion Dollar Club seal (49x36), served from the SendGrid CDN (lernerandrowe.com sits behind Cloudflare bot protection, so its files are not hotlinked);
  - the proof line "Billions of dollars recovered for more than 150,000 clients (multi-state recoveries)." (from the firm's homepage) and a "See case results" link to lernerandrowe.com/billion-dollar-results/;
  - the legal block: the same lead-stage disclosure and Phoenix address, the results page's "Results may reflect work performed by Lerner and Rowe Injury Attorneys, or other associated firms." line, and a black Unsubscribe link inside the card.
- `lernerRoweTransactional` ("Lerner & Rowe (LR) - ENG - Transactional") moves to `layout: 'letterheadSM'` too, with no promotional pieces (empty badge list, no proof line, results link or Unsubscribe link), like `sweeneyMerriganTransactional`. Its hired-stage disclosure and Phoenix address move into `letterhead.footer.legalHtml`.
- Both cards now close with a 5px black bottom border, and nothing renders on the canvas below them. Header, body, CTA and signature are unchanged.
- No templates entry uses `layout: 'letterhead'` any more; `buildLetterheadMjml` and the layout value stay in place.
- Harness: the LR v2 section checks the letterheadSM footer (badges, proof line, results link, legal order, no Sweeney Merrigan leak) and gains an LR Transactional row (shared header and signature, no promotional pieces, no unsubscribe). The config and `buildMjml()` routing rows no longer use an LR entry as the `'letterhead'` example, the `buildLetterheadMjml` turn-down-hooks row builds an inline layout-letterhead fixture from the LR v2 assets, and the turn-down disclosure parity row compares against `lernerRowe`. `transactional.test.mjs` takes its unsubscribe sample from `lernerRowe`. Golden snapshots for `lernerRoweV2` (default, full) and `lernerRoweTransactional` were recaptured.

## 2026-11-17 — Added: Transactional templates for every tenant

### Added
- Twelve Transactional entries, each a copy of the tenant's newest promotional template in that language: `postmanLawTransactional`, `nationalDisabilityCenterTransactional`, `wettermarkKeithTransactional`, `nationalJusticeCenterTransactional`, `parrishDevaughnTransactional` / `…Es`, `kechesTransactional` (from `kechesLead`) / `kechesTransactionalEs` (from `kechesLeadEsV2`), `lernerRoweTransactional` (from `lernerRoweV2`) / `lernerRoweTransactionalEs` (from `lernerRoweEs`), and `sweeneyMerriganTransactional` / `…Es`. None has an unsubscribe link, advertising copy, firm blurb, tagline, proof line, award badges or results link. The legal block says the recipient hired the firm and asks them to contact the firm to stop the messages. The letterhead entries' header label reads "Questions about your case?" / "¿Preguntas sobre su caso?".
- `isTransactionalTemplate()` (`js/template-groups.js`) and `buildUnsubscribeSection()` (`js/compile.js`).
- `scripts/golden/transactional.test.mjs`: the no-unsubscribe / no-advertising contract for every Transactional entry.

### Changed
- `templateFormLayout()` hides the Gmail Promo segment for every Transactional entry, and `buildPromoJsonLd()` returns '' while that segment is hidden. Before this change, a promo toggle left on (it is global) added a PromotionCard JSON-LD block to `sweetJamesTransactional` / `…Es` output.
- The standard and `'letterhead'` layouts leave out the unsubscribe row when an entry has no `unsubscribeHtml`, and the disclosure section then takes 28px top padding. Output for entries that have one is byte-identical.
- `kellerPostman` (KP - ENG - Transactional) no longer has the unsubscribe link or the "award-winning … maximum recovery" blurb, the `* * *` rule or the website line.
- Golden snapshots: captured the 24 new cases. `kellerPostman` and the `sweetJamesTransactional*--full` cases changed as described above, and every `--default/form.html` changed only through the picker's template list.

## 2026-11-13 — Changed: Sweet James and Sweeney Merrigan signatures

### Changed
- All four Sweet James entries now sign as "Marvin" in place of the interim "Justin"; the title, firm name and phone lines are unchanged.
- All four Sweeney Merrigan entries (`sweeneyMerrigan`, `sweeneyMerriganEs`, `sweeneyMerriganTurnDown`, `sweeneyMerriganTurnDownEs`) now sign as "Marvin" over a "Client Care Manager" title line (in place of "The Sweeney Merrigan Team" / "El equipo de Sweeney Merrigan"). The ESP Turn Down uses "Gerente de Atención al Cliente"; the ESP Promotional keeps the English title, matching its English firm-branding block. Sign-off defaults are unchanged.

## 2026-11-11 — Changed: Sweet James logo

### Changed
- All four Sweet James entries (`sweetJames`, `sweetJamesEs`, `sweetJamesTransactional`, `sweetJamesTransactionalEs`) now use the higher-resolution white logo (`eec3e1a5-…/1200x370.png`) in place of the 238×74 file (`ee4d7253-…`). Same aspect ratio, so the render size stays 200×62. Golden snapshots for the twelve SJ cases were recaptured; only the logo URL changed.
- All four Sweet James entries now sign as "Justin" (interim name) in place of the "[Name]" / "[Nombre]" placeholder; the title, firm name and phone lines are unchanged.

## 2026-11-11 — Tooling: safer golden capture and clearer harness results

### Changed
- TASK-080: `golden.mjs capture`/`check` stage every case in a temp folder and replace `scripts/golden/snapshots/` only after all batches succeed; a failed run leaves the snapshots untouched and prints the restore hint if the tree is dirty.
- `--root` / `--edge` without a value exit 2 with a `Missing value` message instead of a stack trace.
- The harness CLI prints `harnessPreloaded` and exits 1 when it is `true`; the Section 16 crawl now follows `rel="modulepreload"` links, and comments are stripped per file.
- Runner FAIL/SKIPPED labels no longer carry the badge text.
- A crawl failure names its URL and settles immediately; an out-of-folder specifier fails the crawl.
- By-design skips render a SKIPPED badge (neutral style) instead of a red FAIL.
- A failed lazy import of the harness shows a plain-English FAIL row instead of an empty panel.
- Edge's PID tree is swept after close only off Windows.
- Probes: staged capture left snapshots untouched (exit 2, `partner--sj-fixture`); modulepreload, missing-css, skips-only and missing-harness copies behaved as specified. Golden check clean; harness total unchanged (636, fail 0, skip 0).

## 2026-11-11 — Changed: newsletter form keyboard access, focus and draft messages

### Changed
- TASK-079: Load draft is now a real button (`#nlDraftLoad`) that Tab reaches and that opens the hidden file picker, instead of a label.
- After Remove, focus moves to the Remove button now at that position (the previous card at the end, or the Add section picker when empty); after Duplicate, to the copy's first field.
- Changing a block select no longer rebuilds the cards: every field is mounted and a select change only shows or hides that card's dependent fields, so Quill editors keep their undo history.
- Draft load errors name the field by its display label (no camelCase keys or "undefined") and end with an action; a non-object block entry is reported as a damaged section.
- Harness: three new rows and the humanize row extended (total 636). The golden `form.html` snapshots were recaptured for the Load draft markup only.

## 2026-11-11 — Fixed: partner header anchor and disclaimer carry

### Fixed
- TASK-078: the partner header anchor ignored comments, so a `<center>` inside an Outlook conditional comment (for example a VML button) could receive the Keller Postman header with no error (FIND-SPRINT-014-25). The header and the footer splice now read their anchors from one comment-aware helper, `pnFindLayoutAnchors`; a file whose only `<center>` is inside a comment is refused with `header-anchor-missing` and left unchanged.
- `SWEET_JAMES_PARTNER.disclaimerMatcher` now tolerates `&nbsp;`, `&#160;`, `&#xa0;`, `<br>` and runs of whitespace between "attorney" and "advertising", so a short heading can no longer hide a disclaimer written that way (FIND-SPRINT-014-11a). Differential over the fixture and every existing harness string: unchanged; only the new `&nbsp;`, `&#160;`, `&#xA0;`, `<br>`, `<br/>`, `<br />`, newline and double-space probes changed.
- FIND-SPRINT-014-10 (carrying an inline disclaimer `span` without the rest of its footer cell) was dropped before merge: the rule cut `<td><strong>Attorney Advertising.</strong> Prior results do not guarantee a similar outcome.</td>` down to the `<strong>` lead-in with no error. The disclaimer is still carried with its whole enclosing `p`/`div`/`td`, and a harness row now checks that a styled lead-in carries the full sentence.
- A footer removal that would cut an Outlook comment now reports `footer-unsafe` instead of `footer-missing` (FIND-SPRINT-014-14).
- `buildPartnerNewsletter` fills any missing `parts` key from the memoized header or footer, so footer-only parts get the real header (FIND-SPRINT-014-26).
- Harness: seven new rows (three in the KP header section, four in the cleanup and footer section, one of them the styled lead-in check above) and a widened `humanizePartnerError` coverage row. The Sweet James fixture output is unchanged (verified old against new on the same pipeline in Node; the Edge-based golden check was not run in this session).

## 2026-11-11 — Fixed: link sanitizer checks the text around Handlebars tokens

### Fixed
- TASK-076: `sanitizeLinkUrl` (`js/helpers.js`) returned any value starting with `{{` unchanged, so `{{x}}javascript:alert(1)` skipped the scheme allowlist (FIND-SPRINT-010-12). `java{{!}}script:alert(1)` also passed before this change, because the scheme match stopped at the brace.
- Handlebars tokens, comments and raw-block delimiters are now stripped from the probe before the scheme is resolved (one alternation regex, `HANDLEBARS_TOKEN_RE`, applied in a single left-to-right pass before whitespace is removed; alternatives are raw-block delimiter, long comment, short comment, triple-stash, double-stash, and the leftmost match wins). Double- and triple-stash bodies treat quoted strings (`'...'`, `"..."`) and `[...]` segments as units, and each is matched atomically (lookahead capture plus backreference), so unterminated input with backslash runs cannot cause catastrophic backtracking; a `}}` inside one does not end the token (`{{log '}}'}}`, `{{[}}]}}`); `{{~{x}~}}` is matched as a triple-stash. Raw-block content, long comments containing `}}`, and short comments containing braces (`{{! } }}`, `{{!{}}`) are handled. All whitespace is stripped from the probe, including Unicode spaces and U+FEFF that a `~` strips (`\s` plus U+0000-U+0020). Fail-closed rule: if any `{` or `}` is still present after the strip, the value could not be parsed the way Handlebars will parse it, so it returns `#` (`{{x` and `{{x}}}` now return `#`; Handlebars rejects both with a parse error anyway).
- Result change: a value whose scheme, once tokens are removed, is not on the allowlist now returns `#` (`{{x}}javascript:…`, `{{x}}data:…`, `java{{!}}script:…`, `{{!-- }} --}}javascript:…`, `{{{{raw}}}}javascript:…{{{{/raw}}}}`, `{{#if a}}javascript:x{{/if}}`, `{{log '}}'}}javascript:…`, `{{[}}]}}javascript:…`, and a comment opener inside a string or segment of a real token such as `{{log '{{!' }}javascript:…`, which sequential passes had let through). A value with a stray brace and no scheme (`{x}`, `a}b`) also returns `#` now.
- Unchanged: values made only of tokens (`{{url}}`, `{{{unsubscribe}}}`, `{{a}}/{{b}}`), allowlisted schemes around tokens, `#` anchors, scheme-less values, and every href shape the app builds. `PassthroughLink.sanitize` and `nlHref` delegate and pick up the fix with no edits.
- Tests: six new `LINK_SANITIZE_FIXTURES` rows in the Ctrl+Shift+T harness (four deny, two allow), so the expected harness total is the previous total + 6, and two new `node:test` cases in `scripts/golden/helpers.test.mjs` (the brace-body and unparseable-token deny cases live there only). The Edge golden check and harness are pending a local run; in the meantime, of the 147 distinct href strings in the repo's snapshots, templates and fixtures, the 131 real hrefs sanitize identically under the old and new code; the other 16 are `${...}` template-literal source fragments in `js/` (not values the sanitizer ever receives), which return `#` only because they contain braces.

## 2026-11-10 — Added: Sweet James transactional templates (ENG + ESP)

### Added
- `sweetJamesTransactional` ("Sweet James (SJ) - ENG - Transactional") and `sweetJamesTransactionalEs` ("Sweet James (SJ) - ESP - Transactional"): `letterheadSM` entries for signed clients, listed under a new Transactional group in the Sweet James template picker (now four templates).
- Same palette, logo, navy header band, (800) 900-0000 line, signature and yellow CTA as the Promotional entries. Differences: the header label is "Questions about your case?" / "¿Preguntas sobre su caso?"; the footer has no proof line and no case-results link; the legal block has no "Attorney Advertising" disclaimer and no unsubscribe link, and says the recipient hired Sweet James.

### Changed
- All four Sweet James entries (`sweetJames`, `sweetJamesEs` and the two new ones) now sign with the placeholder "[Name]" over "Client Care Manager" ("[Nombre]" over "Gerente de Atención al Cliente" in Spanish), then the firm name and phone, in place of "The Sweet James Team" / "El equipo de Sweet James". The placeholder is literal text in the template config; replace it there before production sends.
- All four Sweet James entries set `colors.text` to `#222222`: body copy, the sign-off line, the signature and the proof line are now near-black instead of navy `#0A1254`. The navy stays on the card borders, header band, headline and footer link.
- `letterheadSM` footer: `footer.proofLine` and the footer link (`footer.linkLabel` + `footer.linkUrl`) are now optional. An entry without them gets the rule, the accent dash and the legal block; with no badge row either, the dash sits directly under the rule.
- The footer markup moved into a new pure helper `buildLetterheadSMFooter(tpl, text)` in `js/layouts/letterhead.js`, with node tests in `scripts/golden/letterhead.test.mjs`. The footers of the five existing `letterheadSM` entries are byte-identical (compared old against new for each).
- Golden snapshots were not recaptured: `golden.mjs capture` could not start Edge in this session (it fails the same way on the unchanged tree). Until `node scripts/golden/golden.mjs capture` is run, the two new entries have no snapshots and `golden.mjs check` will report the signature and body-colour changes on the `sweetJames` and `sweetJamesEs` compiled and preview snapshots.

## 2026-11-09 — Changed: Tenant and Template pickers replace the Template dropdown

### Changed
- The Template dropdown is replaced by two pickers: a Tenant picker (monogram, name, template count, Spanish line) and a Template picker that lists only that tenant's templates grouped by type, with an ENG / ESP pill on each row.
- Both pickers have search; the Template picker also has an All / ENG / ESP filter. Search and the filter reset every time a picker opens, and an empty search shows "No tenants match" or "No templates match".
- Keyboard: Up / Down move, Enter picks, Esc closes and returns focus to the picker button.
- Switching tenant selects its first template (ENG Promotional). Picking a template keeps the copy you have typed.
- New `localStorage` key `emailBuilder.lastTenant` remembers the tenant only. With no key, an unknown key or blocked storage, no tenant is chosen: the Tenant picker prompts "Choose a tenant", the Template picker is disabled, and the template underneath is unchanged.
- Partner newsletter mode hides both pickers, as it hid the dropdown.
- `#template` is now a hidden select that the pickers drive; loading a newsletter draft re-syncs both pickers to the draft's template without changing the remembered tenant.
- Copied HTML and the preview are unchanged. The golden `form.html` and `form-values.json` snapshots were recaptured for the `--default` variant; no compiled or preview snapshot moved.

## 2026-11-09 — Added: tenant, language and type on every template

### Added
- Every entry in `templates` now carries `tenant`, `lang` (`ENG` / `ESP`) and `type` (Promotional, Turn Down, Referral, Newsletter, Transactional) keys. No `name` changed.
- A `tenants` table in `js/templates.js` with the ten tenants (name, abbreviation, monogram colours) and each tenant's Spanish line: Lerner & Rowe (520) 357-9776, Keches Law Group (508) 715-8819, Parrish DeVaughn (405) 877-5533; the others use the main line.
- A new pure module `js/template-groups.js` (tenant list, per-tenant type groups, filters, stored-tenant fallback) with node tests in `scripts/golden/template-groups.test.mjs`.
- The ND WK referral (`ndcWkReferral`) is filed under WK, because ND is a WK subsidiary.
- Copied HTML, the preview and the form are unchanged; nothing in the UI reads the new keys yet.

## 2026-11-09 — Changed: Test data fields are paired rows; Raw JSON lists unset fields

### Changed
- Each Test data field is now one bordered row: the field name sits in a grey label cell on the left, its value box on the right, and the whole row takes the focus ring when the value box is active. Clicking the name focuses its value box (the name is a `<label for>` tied to the input). In Other saved values the × button sits at the row's right edge, outside the label.
- Opening **Raw JSON** now shows every field the current email reads: a field with no value appears as `null`, so an empty field is visible in the JSON (replace `null` with a quoted value to fill it). Stale `null` entries the email no longer reads are dropped at the same time, and `null` entries never appear under Other saved values: a `null` is "not set", exactly like a missing key, and the preview still shows the yellow chip for it. Set values, groups and lists are never touched. New pure helpers `withUnsetPaths()` and `pruneUnsetLeaves()` in `js/testdata.js` do the work and have node tests.
- **Edit in Raw JSON** now moves focus into the JSON textarea.
- Copied HTML and the preview are unchanged. Golden `form.html` and `form-values.json` snapshots were recaptured for the new row markup; no compiled or preview snapshot moved.

## 2026-11-09 — Added: Other saved values and Add field in Test data

### Added
- A collapsed **Other saved values** group under the Test data fields lists every saved value the current email does not read, each as an editable field with a **Remove** button (×). Switching templates moves a key between the Fields list and this group; no data is lost. The group is hidden when there is nothing to show and always starts closed. Remove deletes the key (empty parent groups too) from the JSON, the Raw JSON view and storage.
- An **Add field** control (field name, value, button; Enter in either box also adds) saves a new dotted key such as `Client.FirstName` as text, for values only SendGrid-side templates or later copy will read. A value is required (an empty string is a Raw JSON-only case). A key that already has a value, sits under a plain value, or holds a group or list is refused with a plain-English line and nothing changes.
- No new `localStorage` key: the data is still `emailBuilder.testData`, and whether the group is open is session-only.
- Copied HTML and the preview are unchanged. Golden `form.html` and `form-values.json` snapshots were recaptured; no compiled or preview snapshot moved.

## 2026-11-09 — Changed: Test data is a list of fields

### Changed
- The Test data card now opens in a **Fields** view: one labelled input per `{{token}}` the email reads, in the order the email uses them (helper arguments such as `{{#if Client.Phone}}` count; `unsubscribe`, helper names and `#each` / `#with` locals do not). A **Raw JSON** button switches to the old textarea; the two views stay in sync both ways. The view is not remembered between loads and no new `localStorage` key is added.
- Field values are saved as text. Numbers, true/false and lists still go in Raw JSON. Clearing a field removes its key (empty parent groups are removed too), so the preview shows the yellow "not set" chip again.
- A field whose value is a group or list, or whose parent already holds a plain value, has no input and an **Edit in Raw JSON** button.
- Editing a field rewrites the stored `emailBuilder.testData` JSON with 2-space indentation, so whitespace in hand-written JSON is normalized and a re-typed key can move position.
- Invalid JSON disables every field and the card says to fix it in Raw JSON. If the email cannot be parsed the last field list stays, with a plain-English "Field list not updated" line.
- Copied HTML and the preview are unchanged. Golden `form.html` and `form-values.json` snapshots were recaptured; no compiled or preview snapshot moved.

## 2026-11-09 — Added: Sweet James (SJ) promotional templates (ENG + ESP)

### Added
- `sweetJames` ("Sweet James (SJ) - ENG - Promotional") and `sweetJamesEs` ("Sweet James (SJ) - ESP - Promotional"): `letterheadSM` entries with navy `#0A1254` / yellow `#F9E800` colors, a yellow CTA with black text, no badge row and the (800) 900-0000 line in both languages.
- Optional `letterhead.headerBand` (`{ background, labelColor, phoneColor }`): the header row sits on a colored band with the given label and phone colors and one 4px accent bar replaces the double rule. Absent = unchanged output for every existing template.
- Harness rows and golden snapshots for both entries; existing snapshots' `form.html` changed only by the two new picker options.

### Notes
- The proof line and the disclaimer come from sweetjames.com/results (2026-11-09) and need legal confirmation.

## 2026-11-03 — Added: Mac packaging script

### Added
- `scripts/package-mac.py` (stdlib Python, runs on Windows or macOS): mirrors `index.html`, `css/`, `js/` and the three favicons into `EmailBuilder-Mac/` (deleting `css/`/`js/` files no longer in the source), fails if `Email Builder.command` has CRLF endings, and writes `dist/EmailBuilder-Mac.zip` with Unix mode bits: 0755 for the launcher, 0644 for everything else. macOS Archive Utility keeps the executable bit, so the `chmod +x` first-run step is no longer needed. `dist/` is git-ignored.
- First run of the script refreshed seven stale bundle files: `js/editor.js`, `js/helpers.js`, `js/partner.js`, `js/preview.js`, `js/templates.js`, `js/dev/harness.js` and `favicon.svg` (line endings only).

### Changed
- `EmailBuilder-Mac/Email Builder.command` picks Python with `python3 -c 'import http.server'` instead of `command -v python3`. Without the Xcode Command Line Tools, `/usr/bin/python3` is a stub that exists but only offers to install them, so the old check passed and the server never started. Now the stub's install prompt appears and the launcher falls back to `npx serve` if Node is installed. Its git mode is now 100755.
- `EmailBuilder-Mac/README.txt`: first-run steps cover the macOS 15 Gatekeeper flow (System Settings > Privacy & Security > Open Anyway; right-click > Open still works on macOS 14 and older) and the Command Line Tools prompt. `chmod +x` is now a fallback, and "Keeping it current" points at the script.
- Docs: README (Mac setup and Files list), ARCHITECTURE.md (bundle bullet), CLAUDE.md (Layout).

## 2026-11-02 — Changed: multi-file app layout and Mac bundle folder copy

### Changed
- IDEA-015 (TASK-066 to TASK-075) is complete: the former single-file app is now `index.html` markup, `css/styles.css` and native ES modules under `js/` with no bundler and no build step. No output or UI change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green at the repo root (total 549, pass 549, fail 0, skip 0).
- How it got there: a golden-snapshot oracle (`scripts/golden/`) first, then the Pass 1 cleanups, then the module split (`js/templates.js`, `js/helpers.js`, `js/compile.js`, `js/layouts/*.js`, `js/partner.js`, `js/preview.js`, `js/state.js`, `js/editor.js`), then the lazily loaded `js/dev/harness.js` with the anchor-drift guard scanning the static-import closure of `index.html`. See ARCHITECTURE.md "Decisions & Trade-offs".
- `EmailBuilder-Mac/` is now a folder copy of the app: `index.html`, `css/styles.css`, `js/` (including `js/layouts/` and `js/dev/`) and the three favicons, next to the unchanged `Email Builder.command` launcher (still LF). `fixtures/`, `scripts/` and the docs are not copied. `EmailBuilder-Mac/README.txt` now describes the folder layout. The old bundle shipped no favicons, so its tab icon 404'd; it now has them.
- `Email Builder.bat` gains one `REM` header line (`index.html`, `css/` and `js/` must sit next to it); no behavior change.
- Run from the bundle, the harness (`node scripts/golden/golden.mjs harness --root EmailBuilder-Mac`) renders 430 rows with no real failures; the doc-read row and the Sweet James fixture row report SKIPPED by design (total 430, pass 428, fail 0, skip 2). The harness shows those rows with a FAIL badge and SKIPPED in the Result cell, so `scripts/golden/runner.js` now also treats a `.fail` row whose Result cell starts with SKIPPED as skipped (previously only the badge counted, so the bundle run never settled). The unsettled-exit-1 and app-not-ready-exit-2 behavior is unchanged.
- Docs: README (How to run no longer suggests double-clicking `index.html`; Mac bundle and Files list), CLAUDE.md Layout, ARCHITECTURE.md (Entry Points `js/templates.js` importers, bundle bullet, Data Model `state.testData`, new ES-module-split decision), CODE-PATTERNS.md (Doc anchors definition, Async fixture bullet, `--root` limits). Corrected the TASK-073 entry below: four rows, not three, fail when all three hooks are bypassed.

## 2026-11-02 — Refactor: dev harness lazily loaded; guard scans the static-import closure

### Changed
- No output change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green (total 549, pass 549, fail 0, skip 0).
- `index.html` no longer has an inline application script: it loads `<script type="module" src="js/editor.js">` and nothing else. The document `keydown` listener (Ctrl+Shift+T and the Escape chain, unchanged) now lives in `js/editor.js`, registered before the init sequence.
- The dev harness (the fixture tables and `renderTestHarness`) moved verbatim to new `js/dev/harness.js`, which exports `renderTestHarness`. `js/editor.js` loads it with `import('./dev/harness.js')` on the first Ctrl+Shift+T (the shortcut is ignored while that load is pending), so marketers never download or parse it. Nothing may import `js/dev/` statically.
- Section 16 (anchor-drift guard): production source is now defined as the static-import closure of `index.html`, so the harness is excluded by construction instead of being sliced out of `index.html`. Removed the `renderTestHarness` bounds row and the old `__harnessProbeA` row; added "Dev harness is not statically reachable from index.html" and a probe row asserting `__harnessProbeA` is in `js/dev/harness.js` and not in production source. `PRODUCTION_SOURCE_FLOOR` stays 13 (the crawl lists the same 13 files).
- Harness row arithmetic: previous total 550 − 3 removed rows (bounds row, old probe row, and the `CODE-PATTERNS.md -> function renderTestHarness` needle row, because the doc now names `js/dev/harness.js` in prose instead of a grep anchor) + 2 added rows (not-statically-reachable, new probe) = 549. `ANCHOR_FLOORS` is unchanged (the docs still carry well over each floor).
- `scripts/golden/runner.js` harness mode records `harnessPreloaded` (no `js/dev/harness.js` resource entry before the keypress) in its JSON; it is `false`. Capture-mode output is unchanged.
- Docs: CODE-PATTERNS.md (Naming, Harness section renderers, Module layering, No build step, Doc anchors, golden harness description), ARCHITECTURE.md (Entry Points, Major Components, Layout) and the CLAUDE.md and README.md file lists describe `js/dev/harness.js` and the single-script `index.html`.

## 2026-11-02 — Refactor: js/state.js and js/editor.js

### Changed
- No output change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green (total 550, pass 550, fail 0, skip 0).
- New `js/editor.js` holds all remaining production code: DOM wiring, the Quill editors, the readers, `buildMjml`, `render`, partner mode, the toggles, the newsletter forms, copy actions, both modals and the init sequence. `index.html`'s module script is now only the imports, the dev harness and the single document `keydown` listener (Ctrl+Shift+T and the Escape chain).
- New `js/state.js` exports `state`, one object for the 18 values that were cross-file module-scope `let`s (`lastHtml`, `partnerMode`, `partnerLoadNote`, `partnerFileName`, `lastPartnerResult`, `promoJsonError`, `testData`, `testDataValid`, `testDataEnabled`, `templateError`, `darkModeEnabled`, `darkModeClient`, `darkModeError`, `newsletterBlocks`, `nlIdSeq`, `calloutEnabled`, `stepsEnabled`, `turndownOnBehalf`) with the same initial values. Imported bindings are read-only, so every read and write is now `state.<name>`, including the harness rows that save and restore them. `localStorage` keys are unchanged.
- `js/state.js` also exports `hooks` (`buildPartnerNewsletter`, `withPreviewLinkHandler`, `copyTextToClipboard`): the copy-gate harness rows swap these in `try`/`finally`, and `js/editor.js` calls them as `hooks.<name>(...)`. This replaces the `let` aliases and `...Module` import renames in `index.html` from the previous entry. Four rows fail when all three hooks are bypassed (each stub is exercised by the rows that depend on it).
- `js/editor.js` exports small accessors (`getOwnerEditor`, `clearCopyErrorTimer`) so the harness can observe two module-private `let`s without a live binding.
- Section 16: `PRODUCTION_SOURCE_FLOOR` is now 13; the crawl row lists `index.html`, `css/styles.css`, `js/state.js`, `js/editor.js` and the nine other `js/` files.
- Docs: ARCHITECTURE.md Data Model names the `state` object (the `newsletterBlocks` anchor is now `newsletterBlocks: [`) and Major Components point at `js/editor.js`; CODE-PATTERNS.md gains a "Shared mutable state" entry, the "Module layering" bullet describes the `hooks` seam, and the moved Location lines name `js/editor.js`.

## 2026-11-02 — Refactor: pure code split into ES modules

### Changed
- No output change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green (total 548, pass 548, fail 0, skip 0).
- Eight new modules hold every top-level binding that touches no app DOM element, Quill instance, toggle or module-scope `let`: `js/helpers.js`, `js/compile.js`, `js/preview.js`, `js/partner.js`, `js/layouts/referral.js`, `js/layouts/letterhead.js`, `js/layouts/turndown.js` and `js/layouts/newsletter.js`. Code moved verbatim apart from `export` and `import`; the inline script imports what it uses. Imports run one way: helpers, then compile, then the layouts, with `turndown.js` the only layout importing another (`letterhead.js`); `partner.js` also imports `referral.js`.
- `PassthroughLink.sanitize` now delegates to a new pure `sanitizeLinkUrl` in `js/helpers.js` (with `LINK_SCHEME_ALLOWLIST`), so `nlHref` no longer reads the Quill-bound class. Same results for every input.
- Imported bindings are read-only, so `buildPartnerNewsletter` and `withPreviewLinkHandler` (which the copy-gate harness rows stub by reassignment) are imported under `...Module` aliases and re-declared as `let` in `index.html`.
- Section 16: `PRODUCTION_SOURCE_FLOOR` is now 11; the crawl row lists `index.html`, `css/styles.css`, `js/templates.js` and the eight new files.
- Docs: CODE-PATTERNS.md Location lines name the new files and gain a "Module layering" bullet; ARCHITECTURE.md Major Components name the module for each moved component; the CLAUDE.md `humanizeTemplateError` convention points at `js/helpers.js`.

## 2026-11-02 — Refactor: stylesheet and brand configs extracted

### Changed
- No output change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green (total 548, pass 548, fail 0, skip 0; the one extra row is the new static-import crawl row).
- The inline `<style>` block moved verbatim to `css/styles.css`, linked from `index.html` at the same position (after the Quill stylesheet, before `</head>`), so the cascade order is unchanged.
- The TEMPLATE CONFIGS block (`templates`, `DEFAULT_UNSUBSCRIBE`, the two `DEFAULT_CTA_MICROCOPY_*` constants, `turndownConfig`, `turndownConfigEs`) moved to `js/templates.js`, an ES module with no imports that `index.html` imports statically. Brands are now edited in `js/templates.js`.
- The Section 16 anchor-drift guard now builds production source from a static-import crawl starting at `index.html` (stylesheet links, module script `src`, relative `import` / `export ... from`; CDN specifiers and dynamic `import()` are ignored) instead of reading `index.html` alone. New row: "Production sources discovered by static-import crawl", with floor `PRODUCTION_SOURCE_FLOOR` (3).
- Docs (README, CLAUDE.md, CODE-PATTERNS.md, ARCHITECTURE.md) no longer describe a single-file app; the "Single-file constraint" rule is now "No build step".
- Marketer-facing warnings that say "in index.html" are unchanged and now point at the wrong file for brand edits (logged as a finding).

## 2026-11-02 — Refactor: dead code, layout-derived CTA/Promo gates, harness block regrouped

### Changed
- No output change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green (total 547, pass 547, fail 0, skip 0; the one extra row is the new `function quillSearchText` doc anchor).
- Dead code removed: `NL_DRAFT_STATUS_DEFAULT` (one reference, its declaration). The scan found no other unreferenced top-level binding; the three fixture tables are referenced only from the harness and were kept.
- `render()` and `runCopyAction()` derive Promo and CTA applicability from `templateFormLayout` (`promoSegHidden`, `ctaSegHidden`) instead of four hand-written layout gates.
- `setRichEditorHtml(q, html, source = 'api')` is the one sanitizing mount; `createRichEditor` calls it with `'silent'`.
- `quillSearchText` replaces the three copies of the `innerHTML + getText()` expression in `TEMPLATE_ERROR_SOURCES`.
- The dev harness (`HUMANIZE_FIXTURES`, `SAFE_ATTR_FIXTURES`, `LINK_SANITIZE_FIXTURES`, `renderTestHarness`) now sits in one contiguous block at the end of the module script, after the init sequence. The two turn-down harness section markers are renumbered `20c4` and `20c5` so they no longer collide with the `20c-` sections.

## 2026-11-02 — Refactor: partner pipeline dedupe

### Changed
- No output change: the golden check is clean for all 87 cases (including the Sweet James fixture's compiled HTML, preview, warnings and link report) and the Ctrl+Shift+T harness is green (total 546, pass 546, fail 0, skip 0; the extra rows are the new `function compilePartnerFragment` doc anchor and 12 copy-gate rows covering `validatePartnerCopy` through both `runPartnerCopyAction` and `openLinkReport`).
- `compilePartnerFragment` is the one compile-and-cache path for the partner header and footer; `getPartnerHeaderHtml` / `getPartnerFooterHtml` are one-statement wrappers and the two cache variables are gone. `wrapPartnerMjml` holds the MJML shell both builders shared.
- The partner marker regex is declared once as `PARTNER_MARKER_RE`.
- `pnElementInnerRange` replaces the twice-written td inner-range slicing (removal-range expansion and the disclaimer carry); `pnHrefHost` replaces the two URL host parsers in `isMailchimpArtifactHref` and `classifyPartnerHref`.
- `lintPartnerSource` computes the link path once and applies the issue-date default itself; `buildPartnerNewsletter` passes `opts.issue` straight through.
- `validatePartnerCopy` is the one partner-mode copy gate used by `openLinkReport` and `runPartnerCopyAction`.
- The Escape-chain comment now names `linkReportModal` among the overlays the harness never stacks with.
- CODE-PATTERNS.md and ARCHITECTURE.md describe the new helpers.

## 2026-11-02 — Refactor: newsletter helpers and reading order

### Changed
- No output change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green (total 533, pass 533, fail 0, skip 0; the extra row is the new `function nlLink` doc anchor).
- `newsletterWarnings` reads every block through `nlResolveBlock` instead of three inline defaults merges.
- New `nlStr` (the one trim helper) and `nlLink` (the label/URL guard shared by `nlButton` and `nlTextLink`) replace 18 copies of the trim expression and two copies of the guard.
- `buildNlArticle` builds the 268x179 slot and the two side-layout columns once, swapping column order for image right; `buildNlSocialRow` declares its icon size and gap once and derives the table width from them.
- The pure newsletter region now reads in build order: destination config, link helpers, block helpers, block builders in registry order, the registry, `nlBlockIsEmpty` and `nlResolveBlock`, the compile functions, list operations, then draft handling.
- CODE-PATTERNS.md: the `nlImage` / `nlButton` entry covers `nlStr` / `nlLink` and lists `buildNlCtaBand` and `buildNlTrustBand`.

## 2026-11-02 — Refactor: shared letterhead chrome and a pure standard-layout builder

### Changed
- No output change: the golden check is clean for all 87 cases and the Ctrl+Shift+T harness is green (total 532, pass 532, fail 0, skip 0).
- The letterhead header and dividers, sign-off and signature block and 480px padding rule now live once, in `buildLetterheadTopSections`, `buildLetterheadSignature` and `LETTERHEAD_PAD_RULE`, shared by `buildLetterheadMjml`, `buildLetterheadSMMjml` and `buildTurndownMjml`.
- The standard layout is the pure `buildStandardMjml(tpl, content)`, fed by `readStandardContent()`; `buildMjml` only dispatches.
- `readTurndownContent` no longer takes an unused parameter.

## 2026-11-02 — Tooling: golden snapshots and headless harness runner

### Added
- `scripts/golden/golden.mjs`, a dependency-free Node CLI with `capture`, `check` and `harness` modes. It runs headless Edge against the app and compares compiled HTML, preview HTML, warnings, form DOM and the partner link report with committed snapshots in `scripts/golden/snapshots/` (87 cases: every template default and full, 13 on-behalf, referral and Keller Postman variants, and the Sweet James partner fixture).
- `harness` mode runs the Ctrl+Shift+T panel headlessly and counts rows after the async sections settle. Baseline total: 528 pass, 0 fail, 0 skip.
- `.gitattributes` stores snapshot bytes exactly (`-text`). `index.html` is unchanged.

## 2026-11-02 — New template: Sweeney Merrigan (SM) - ESP - Turn Down

### Added
- `sweeneyMerriganTurnDownEs` ("Sweeney Merrigan (SM) - ESP - Turn Down"), a Spanish clone of `sweeneyMerriganTurnDown` placed right after it, built with `turndownConfigEs`. Header "Llame ahora", sign-off seed "Atentamente,", signature "El equipo de Sweeney Merrigan / Sweeney Merrigan Personal Injury Lawyers". SM has no Spanish line, so the header, signature and closing use the main line, (617) 391-9001.
- The disclosure is the `sweeneyMerriganEs` legal lines split into the standard four lines, without the unsubscribe link (no case-type token, same as that entry).
- Harness: the all-tenants turn-down row now expects 13 entries. Row count unchanged (528). A headless Edge run passes all 528.

## 2026-10-30 — Changed: turn-down Case type row, ND case-type token and Lerner and Rowe name

### Changed
- Every turn-down panel's Case type / Tipo de caso row now reads `{{Case.CaseType}}` for all 12 entries, self and on-behalf. `turndownConfig` / `turndownConfigEs` keep the `caseType` argument, which now feeds only the opening sentence (each tenant's promotional token: `{{Case.CaseType}}` for ND and WK, `{{CaseType.FriendlyName}}` for the rest).
- National Disability drops `{{CaseType.CaseName}}` for `{{Case.CaseType}}` everywhere it appeared: the `nationalDisabilityCenter` promotional disclosure and the `nationalDisabilityCenterTurnDown` / `nationalDisabilityCenterTurnDownEs` disclosures and opening sentences. No template uses `{{CaseType.CaseName}}` now (the test-data seed still carries `CaseType.CaseName`).
- Recipient-facing Lerner & Rowe copy now uses the firm's real name, **Lerner and Rowe**, matching the disclosures: the turn-down opening, scope and thank-you lines (ENG and ESP), the signatures in `lernerRoweV2`, `lernerRoweTurnDown` and `lernerRoweTurnDownEs` ("The Lerner and Rowe Team", "El equipo de Lerner and Rowe", "Lerner and Rowe Injury Attorneys"), and the newsletter's logo alt, © line and disclaimer. Picker labels stay "Lerner & Rowe (LR) - …".
- Harness: the all-tenants turn-down row also checks for `{{Case.CaseType}}` in the panel, the LR turn-down chrome row rejects "Lerner &amp; Rowe" in the output, and the LR v2, LR ESP turn-down and newsletter footer rows expect "Lerner and Rowe". Row count unchanged (528).

## 2026-10-30 — Changed: National Disability name and phone

### Changed
- Every NDC template now names the firm **National Disability**, the name nationdisability.com uses (it calls Disability Benefit Center an alternate name). Picker labels: "National Disability (ND) - ENG - Promotional", "National Disability (ND) - ENG - Turn Down", "National Disability (ND) - ESP - Turn Down" and "ND WK - ENG - Referral" (were "National Disability Center (NDC) - …" and "NDC WK - ENG - Referral"). Template keys are unchanged, so saved selections still resolve.
- "Disability Benefit Center" becomes "National Disability" in the disclosures and sent-by lines, the referral footer, the signatures ("The National Disability Team", "El equipo de National Disability"), the turn-down signature lines and the turn-down copy; `nationalDisabilityCenter.bannerAlt` is "National Disability". The DBC lockup is kept, so its `logoAlt` ("Disability Benefit Center") and "DBC logo" placeholders still describe that image.
- `nationalDisabilityCenterTurnDown` / `nationalDisabilityCenterTurnDownEs` gain the site's 24/7 line (833) 922-2799: header ("Call Now" / "Llame ahora"), signature line and the closing's call-us paragraph, which now renders. ND has no Spanish line, so the ESP entry uses the main line; README "Spanish phone lines" is updated.

## 2026-10-30 — New template: National Disability Center (NDC) - ESP - Turn Down

### Added
- `nationalDisabilityCenterTurnDownEs` ("National Disability Center (NDC) - ESP - Turn Down"), a Spanish clone of `nationalDisabilityCenterTurnDown` placed right after it, built with `turndownConfigEs` and `{{CaseType.CaseName}}`. Sends as Disability Benefit Center; sign-off seed "Atentamente,", signature "El equipo de Disability Benefit Center". No phone, same as the English entry (header logo only, no "llámenos" paragraph).
- NDC has no ESP promotional entry, so the disclosure is `nationalDisabilityCenterTurnDown`'s, translated in the wording of `lernerRoweEs` / `parrishDevaughnEs` (not firm-supplied copy).
- Harness: the all-tenants turn-down row now expects 12 entries. Row count unchanged (528). A headless Edge run passes all 528.

## 2026-10-30 — New template: Wettermark Keith (WK) - ESP - Turn Down

### Added
- `wettermarkKeithTurnDownEs` ("Wettermark Keith (WK) - ESP - Turn Down"), a Spanish clone of `wettermarkKeithTurnDown` placed right after it, built with `turndownConfigEs` and `{{Case.CaseType}}`. Header "Llame ahora", sign-off seed "Atentamente,", signature "El equipo de Wettermark Keith / Wettermark Keith Personal Injury Lawyers". WK has no Spanish line, so the phone is the main line, (833) 588-9009.
- WK has no ESP promotional entry, so the disclosure is `wettermarkKeithTurnDown`'s, translated in the wording of `lernerRoweEs` / `parrishDevaughnEs` (not firm-supplied copy).
- Harness: the all-tenants turn-down row now expects 11 entries, and its Spanish check also rejects an English "This message" footer line. Row count unchanged (528). A headless Edge run passes all 528.

## 2026-10-30 — New template: Parrish DeVaughn (PDV) - ESP - Turn Down

### Added
- `parrishDevaughnTurnDownEs` ("Parrish DeVaughn (PDV) - ESP - Turn Down"), a Spanish clone of `parrishDevaughnTurnDown` placed right after it, built with `turndownConfigEs`. Header "Llame 24/7", sign-off seed "Atentamente,", signature "El equipo de Parrish DeVaughn / Parrish DeVaughn Injury Lawyers"; the phone in the header, signature and closing is the firm's Spanish line, (405) 877-5533. The disclosure is the `parrishDevaughnEs` legal lines without the firm blurb.
- Harness: the all-tenants turn-down row now expects 10 entries and also rejects the PDV main line (232-1985) in Spanish output. Row count unchanged (528). A headless Edge run passes all 528.

## 2026-10-30 — Changed: Spanish phone lines

### Changed
- Spanish templates use each tenant's Spanish line: Lerner & Rowe (520) 357-9776, Keches (508) 715-8819, Parrish DeVaughn (405) 877-5533. Wettermark Keith, Keller Postman, National Disability Center and Sweeney Merrigan have no Spanish line and use their main line. README "Spanish phone lines" lists them.
- `kechesLeadEsV2`: header phone and signature line are (508) 715-8819 (were (508) 403-7715). Harness: the KLG v2 header/signature row now expects `tel:5087158819`. Row count unchanged (528).
- No other shipped Spanish template carries a phone number in its config (`lernerRoweEs`, `kechesLeadEs` and `parrishDevaughnEs` are banner entries whose CTA phone is typed per email; `sweeneyMerriganEs` already uses the main line).

## 2026-10-30 — New template: Keches Law Group (KLG) - ESP - Turn Down

### Added
- `kechesTurnDownEs` ("Keches Law Group (KLG) - ESP - Turn Down"), a Spanish clone of `kechesTurnDown` placed right after it, built with `turndownConfigEs` (the same copy as `lernerRoweTurnDownEs`). Header "Llame ahora", logo linked to kecheslaw.com/es/, sign-off seed "Atentamente,", signature "El equipo de Keches Law / Keches Law Group". The phone in the header, signature and closing is the firm's Spanish line, (508) 715-8819.
- Disclosure: the `kechesLeadEs` legal lines without the firm blurb, with "utilice el enlace para cancelar la suscripción que aparece arriba" replaced by "comuníquese con nosotros de inmediato" (turn-downs carry no unsubscribe link).
- Harness: the all-tenants turn-down row now expects 9 entries and applies the Spanish panel / no-English-copy checks to every `…Es` turn-down entry. Row count unchanged (528). A headless Edge run passes all 528.

## 2026-10-30 — New template: Lerner & Rowe (LR) - ESP - Turn Down

### Added
- `lernerRoweTurnDownEs` ("Lerner & Rowe (LR) - ESP - Turn Down"), a Spanish clone of `lernerRoweTurnDown` placed right after it. Copy is the firm's "ESP - Turn Down v2" Self (variant A) and Third Party (variant B) docs: opening, panel labels and status, scope, closing and preheader. The footer is the `lernerRoweEs` disclosure. Header "Llame ahora", sign-off seed "Atentamente,", signature "El equipo de Lerner & Rowe"; the phone in the header, signature and closing is the firm's Spanish line, (520) 357-9776.
- `turndownConfigEs({ firm, phone, caseType })`, the Spanish counterpart of `turndownConfig` (same shape). Its label column is 124px (English 104px) so "Parte lesionada" stays on one line.
- The source doc's Relationship row uses `{{InjuredParty.Relationship}}`; the entry keeps `{{Matter.IPRelationship}}` like every other turn-down.
- Harness: the all-tenants turn-down row now expects 8 entries and checks that LR ESP carries the Spanish panel labels and copy with no English body copy or 844 number. Row count unchanged (528). A headless Edge run passes all 528.

## 2026-10-29 — Changed: Lerner & Rowe template names

### Changed
- `lernerRowe` and `lernerRoweEs` are renamed from "Lerner and Rowe (LR) - ENG/ESP - Promotional" to **Lerner & Rowe (LR) - ENG - Promotional** and **Lerner & Rowe (LR) - ESP - Promotional**, so every LR entry starts with "Lerner & Rowe (LR)". Template keys are unchanged, so saved selections still resolve.
- Picker order within the LR group shifts because `&` sorts before letters: ENG - Newsletter, ENG - Promotional, ENG - Promotional v2, ENG - Turn Down, ESP - Promotional.

## 2026-10-29 — Changed: Parrish DeVaughn logo

### Changed
- Every PDV template now uses the tight-cropped, transparent logo (`49e64f09-…/697x193.png`) in place of the padded 587×185 banner file (`a7031e5d-…`).
- `parrishDevaughnTurnDown`: `letterhead.logoUrl` is the new file at 260×72 (was 260×82). The logo artwork renders at the full 260px (it was ~168px of a padded image) and sits flush with the left margin.
- `parrishDevaughn` / `parrishDevaughnEs`: the `bannerImageUrl` / `bannerAlt` / `bannerWidth` / `bannerHref` keys are replaced by a `bannerHtml` block (the Keches/LR pattern): the logo centered at 380px (`max-width:70%`) with 28px top and bottom padding, still linking to parrishdevaughn.com. Its visible size is close to the old banner's (~389px).

## 2026-10-29 — Changed: turn-down templates carry no unsubscribe link

### Changed
- `buildTurndownMjml` no longer renders the 12px `tpl.unsubscribeHtml` block; the canvas footer is the disclosure alone. The seven `layout: 'turndown'` entries drop `unsubscribeHtml`, so no `{{{unsubscribe}}}` token reaches turn-down output.
- Disclosures that pointed at the removed link now end "If you no longer wish to receive these messages, please contact us immediately." (the LR / WK / PDV / SM wording): `nationalDisabilityCenterTurnDown` (was "Use the unsubscribe link above to opt out at any time."), `kellerPostmanTurnDown` and `kechesTurnDown` (were "…please use the unsubscribe link above."). Their promotional entries are unchanged.
- Harness: the LR chrome row now expects zero `{{{unsubscribe}}}` and no `unsubscribeHtml` key; the all-tenants row fails if any turn-down entry has `unsubscribeHtml` or its compiled MJML mentions "unsubscribe". Row count unchanged.

## 2026-10-29 — New template: Sweeney Merrigan (SM) - ESP - Promotional (letterheadSM)

### Added
- `sweeneyMerriganEs` ("Sweeney Merrigan (SM) - ESP - Promotional"), a Spanish clone of `sweeneyMerrigan` placed right after it. Colors, logo, phone, badges and links are the same. Translated from the firm's "Email Template - Traducción Spanish (MX)" doc: header label "Llame ahora", "Reconocidos por", the proof line, "Ver resultados de casos", the legal block and "Cancelar suscripción". Firm branding and builder-field defaults stay English: the "Sincerely," sign-off seed, the signature block, "Personal Injury Lawyers" in the sent-by line and the badge alts. The legal block leaves out `{{CaseType.FriendlyName}}` because that value renders in English.
- Harness: new section "Letterhead template — Sweeney Merrigan (SM) ESP (letterheadSM)" (3 rows: picker entry and asset parity with `sweeneyMerrigan`; zero MJML errors and the translated copy with no English footer copy left; English branding and no case-type token). Total is now 528 (was 525). A headless Edge run passes all 528.

## 2026-10-28 — New templates: turn-down for every tenant

### Added
- Six `layout: 'turndown'` entries cloned from `lernerRoweTurnDown`: `kellerPostmanTurnDown`, `nationalDisabilityCenterTurnDown`, `wettermarkKeithTurnDown`, `parrishDevaughnTurnDown`, `sweeneyMerriganTurnDown` and `kechesTurnDown`, each "… - ENG - Turn Down". Each has the tenant's existing logo, palette, phone, "The {Firm} Team" signature and promotional legal lines (without the marketing blurb). NDC sends as Disability Benefit Center with `{{CaseType.CaseName}}`, and WK uses `{{Case.CaseType}}`, matching their promotional disclosures. NDC has no phone yet: its header shows the logo alone and its closing has no "call us" paragraph. The WK, PDV and Keches (English) numbers come from the firms' websites.
- `turndownConfig({ firm, phone, caseType })`, declared above the `templates` map, builds the `turndown` object (panel, rows, status, preheader, both variants' default copy). `lernerRoweTurnDown` now uses it too, and its copy is byte-identical to before.

### Changed
- `buildTurndownMjml` / `turndownPanelTokens` read the optional `letterhead.colors.text` (as `buildLetterheadSMMjml` does) for the opening, closing, sign-off, signature and panel values. Entries without it, including L&R, render as before. Keches uses it so its letter body is brand black, not blue.
- `seedTurndownDefaults` also replaces an editor whose HTML still equals what the last seed or Recipient flip wrote (the new `turndownSeededHtml` WeakMap, written by `setTurndownEditorHtml()`), so switching from one firm's turn-down to another's no longer leaves the first firm's name in the copy. Edited copy is still never overwritten.
- Harness: 4 new rows (all 7 turn-down entries compile A and B clean with no L&R branding leak; the Keches `colors.text` split; the firm-switch reseed; the doc anchor for `function turndownConfig`). Total is now 525 (was 521). A headless Edge run passes all 525.

## 2026-10-28 — Changed: turn-down Relationship merge field

### Changed
- `lernerRoweTurnDown` on-behalf Relationship row now reads `{{Matter.IPRelationship}}` (was `{{InjuredParty.Relationship}}`).
- `SAMPLE_TEST_DATA`: `InjuredParty.Relationship` removed; new `Matter: { IPRelationship: "Child" }`. Users with saved test data must add `"Matter": { "IPRelationship": "Child" }` themselves.
- Harness: the variant-B row-order row and the SAMPLE_TEST_DATA seed row now check the new token and key. Row count unchanged.

## 2026-10-28 — Changed: turn-down panel field values scaled to body size

### Changed
- `buildTurndownPanel`: the Case type / Injured party / Relationship values go from Georgia 19px bold (line-height 1.4) to 17px bold (line-height 1.5) to match the 17px turn-down body text. Labels (13px), status row, scope paragraph, padding, colours and 480px stack rules are unchanged.
- Harness: one new row in "Turn-down layout — buildTurndownMjml (Lerner & Rowe)" pins the 17px bold field-value style and the absence of 19px in the panel; total is now 521 rows (was 520). A headless Edge run passes all 521.

## 2026-10-28 — New template: Lerner & Rowe (LR) - ENG - Turn Down (turndown layout)

### Added
- `lernerRoweTurnDown` ("Lerner & Rowe (LR) - ENG - Turn Down"), the first `layout: 'turndown'` entry: a notice that the firm cannot take a case. Chrome (header, 2px/1px rules, sign-off block, canvas unsubscribe and disclosure) is duplicated from `lernerRoweV2`; the sign-off seeds "Take care,".
- `isTurndownLayout()` and the pure `buildTurndownMjml(tpl, content)` (fed by `readTurndownContent()`), dispatched from `buildMjml()`; `isLetterheadLayout()` stays false for the new layout. No headline, CTA, `mj-title` or promo JSON-LD. The logo-placeholder warning also covers it. Until the recipient toggle lands, the builder renders the self variant.
- Summary panel (`buildTurndownPanel`): 4px bar, `lh-panel` cell, label/value rows, 1px rule and scope paragraph; the `lh-panel` / `lh-lbl` / `lh-first` / `lh-val` hooks drive five stack rules added to the single 480px media block.
- Brand tokens: panel colours, fonts, label width, row labels/values, status copy, preheader and default copy (`defaults.self` / `defaults.onBehalf`) live in the entry's `turndown` object, so a second brand needs only a new entry.
- `SAMPLE_TEST_DATA` now seeds `InjuredParty` (`First` "Sofia", `Relationship` "Child"). Users with saved test data must add `"InjuredParty": { "First": "Sofia", "Relationship": "Child" }` themselves.
- Harness: new section "Turn-down layout — buildTurndownMjml (Lerner & Rowe)" (12 rows: picker entry and predicates, config shape, zero MJML errors for A and B, panel hooks in MJML and compiled HTML, single 480px block with the five rules, B row order, no CTA/title/promo and raw tokens, chrome and footer parity with L&R v2, config-only brand tokens, `buildMjml` dispatch, L&R v2 free of turn-down hooks, test-data seed). The harness now has 502 rows (was 486: 12 new rows plus 4 Section 16 doc-anchor rows for `function isTurndownLayout`, `function buildTurndownMjml`, `function buildTurndownPanel` and `const SAMPLE_TEST_DATA`); a headless Edge run of the Ctrl+Shift+T panel passes all 502, including the doc anchor-drift guard.

- Turn-down form: `templateFormLayout()` has a turn-down branch that hides the CTA, Headline, Callout, Steps, Newsletter and Gmail Promo segments, shows both body editors (tagged "opening" / "closing"), Sign-off and the new `#scopeSeg`; every other layout returns `scopeSegHidden: true` and `promoSegHidden: false`.
- Scope editor: `turndownScopeQuill` (built by `createRichEditor`, bold/italic/link only) in `#scopeSeg` feeds the panel's scope paragraph through `readTurndownContent()`; new `setRichEditorHtml()` seeds editors through the sanitizing mount path.
- `seedTurndownDefaults(tpl, onBehalf)`, called from `applyTemplateLayout()`: fills empty opening / scope / closing editors, an empty preheader (and its char count) and the Sign-off ("Take care,"). Typed copy is never overwritten; the one exception is a Sign-off still equal to another template's seeded default.
- Harness: new section "Turn-down form — templateFormLayout, scope editor and seeding" (5 rows, including runCopyAction turn-down gating); total is now 511 rows (was 502: +5 in the new section, +4 doc-anchor rows for the new `grep` anchors `id="scopeSeg"`, `function seedTurndownDefaults`, `turndownScopeQuill` and `function setRichEditorHtml`).
- Recipient toggle: a session-only "On behalf of someone else" switch in the new `#recipientSeg` (turn-down only, `recipientSegHidden` in `templateFormLayout()`), built by `createModuleToggle('turndownOnBehalf', ..., false, onRecipientToggle, false)`. It starts off (variant A) on every load and never touches `localStorage`. On (variant B) sets `readTurndownContent().onBehalf`, adding the Relationship row between Injured party and Status.
- Flipping the Recipient toggle always overwrites the opening, scope and closing editors with that variant's defaults (`applyTurndownVariantDefaults()`) and clears each editor's undo history, so Ctrl+Z cannot bring back the other variant's wording; the construction-time call and page load never overwrite. `seedTurndownDefaults()` now seeds from the current variant via `turndownVariantDefaults()`. The `createModuleToggle(` doc-anchor floor is now 7 callers.
- Harness: new section "Turn-down recipient toggle (A / B)" (7 rows, including a `snapshotEditorHistory` row; the three harness rows that write to the live editors restore their undo/redo stacks so running Ctrl+Shift+T leaves the user's undo history intact); total is now 520 rows (was 511: +7 in the new section, +2 doc-anchor rows for the new `grep` anchors `id="recipientSeg"` and `function applyTurndownVariantDefaults`).

### Changed
- `runCopyAction()` skips the CTA and Gmail Promo checks for turn-down and asks for "opening copy" instead of "body copy"; `render()` no longer shows promo warnings for it.
- Harness: the Section 20b `#headlineSeg` / `#signoffSeg` DOM row now expects the Sign-off for letterhead or turn-down templates and the Headline for letterhead only. Row count unchanged.
- The turn-down builder no longer reads the scope paragraph from the template config; it reads `turndownScopeQuill`.

### Notes
- Docs: README (Templates section, Turn-down templates workflow subsection), ARCHITECTURE (Template configs, Quill editors, Copy / output flow, Data Model bullets), CODE-PATTERNS (`createRichEditor` entry), plus the earlier TASK-062 docs: ARCHITECTURE (Template configs, MJML build pipeline, Test data substitution bullets), CODE-PATTERNS (`richTextToMjText` entry).
- The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is NOT refreshed in this change; it is refreshed at zip/release time.

## 2026-10-26 — Changed: Sweeney Merrigan entity name is "Sweeney Merrigan Personal Injury Lawyers"

The Sweeney Merrigan template's signature entity line (`letterhead.signatureLines[0]`) and the footer's sent-by line (`letterhead.footer.legalHtml`) now read "Sweeney Merrigan Personal Injury Lawyers" instead of "Sweeney Merrigan Law, LLP". sweeneymerrigan.com uses that name in its body copy and its copyright line ("© Sweeney Merrigan Personal Injury Lawyers"); the only "LLP" on the homepage is inside a client testimonial. Address unchanged. No builder code changed.

### Changed
- Harness Section 20b: the sign-off and footer rows look for the new name. Row count unchanged.
- Docs: README (Sweeney Merrigan paragraph).
- The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is NOT refreshed in this change; it is refreshed at zip/release time.

## 2026-10-19 — New template: Keches Law Group (KLG) - ESP - Promotional v2 (letterheadSM layout)

### Added
- `kechesLeadEsV2` ("Keches Law Group (KLG) - ESP - Promotional v2"), the second `layout: 'letterheadSM'` entry: the Sweeney Merrigan in-card-footer letterhead format (same builder, `buildLetterheadSMMjml`; no builder code changed) with Keches assets and Spanish copy. Placed beside `kechesLeadEs`, which is untouched. The picker sorts by label, so it lands directly under the ESP banner entry.
- Header: the SendGrid-hosted "Keches Law · Injury Attorneys" lockup (680×155, artwork 642×117 with padding baked in; rendered 240×55 at its own ratio — wider than SM's 200 because the lockup is short and wide; URL normalised from `http://` to `https://`), linked to kecheslaw.com/es/; "Llame ahora" + (508) 403-7715 (`tel:` link), the Spanish/Portuguese line shown on kecheslaw.com/es/. This is the first template carrying the "Keches Law Injury Attorneys" name; the two banner entries use the older "Keches Law Group" wordmark. The legal block still names Keches Law Group as the sender, the entity at the Bridgewater address.
- Palette from the firm's brand guidelines: ink `#245280` (PMS 541C dark blue — bars, 2px rule, headline, header phone, results link, unsubscribe link), text `#333132` (PMS 179-15C black — body copy, sign-off line, signature, proof line), accent `#3279BB` (PMS 106-7C light blue — 1px rule, footer dash, results-link underline), footer rule `#C3C4C6` (PMS 179-4C grey), canvas `#EDF1F5` (dark blue at ~8% over white). Brand green `#3B8269` has no slot in this format. `muted` stays `#6b6b6b`: brand grey is too light for 11px text. CTA `#245280` / `#ffffff` as the other Keches entries. The logo file samples as `#235280`, one unit off the spec; the config uses the spec value.
- `letterhead.colors.text`, an optional token read by `buildLetterheadSMMjml` only: it colours the running text (the `mj-text` default, body copy, the sign-off line, the signature and the proof line) and falls back to `colors.ink` when omitted, so `sweeneyMerrigan` compiles byte-identically. Added because a one-colour brand needs black copy under blue bars; `buildLetterheadMjml` (LR v2) does not read it.
- Sign-off: "Atentamente," (seeded into the editable Sign-off field) / **El equipo de Keches Law** / Keches Law Injury Attorneys / (508) 403-7715 (auto-linked). Follows the LR v2 pattern of the trading name as the entity line.
- In-card footer: "Reconocido por" row with Best Lawyers (98×30), American Association for Justice (92×30) and Super Lawyers (43×36 — the only file on the firm's site is square, 180×150, so it renders taller than the wide badges; per-badge heights were already supported by `buildLetterheadBadgeRow`), hotlinked from kecheslaw.com `wp-content` URLs (same stopgap as SM; a config-only swap to the CDN). Left out on purpose: Martindale (dated 2018), Avvo (a per-attorney badge) and the Patriots / Bruins / Free Jacks sponsorship lockup. Proof line "Más de $3 mil millones ganados para nuestros clientes desde 1986. 50 abogados con experiencia. Sin honorarios a menos que ganemos." — three sentences lifted from kecheslaw.com/es/ (no Google-review count: the firm's 1,000+ / 4.8 figure is a February 2024 self-report). "Ver resultados" links to https://kecheslaw.com/es/verdicts-settlements/ (the page's H1 is "Resultados"; its first listings are untranslated English). Legal block: the `kechesLeadEs` lead-stage disclosure minus the firm-blurb paragraph (its facts moved to the proof line), "que aparece arriba" → "que aparece a continuación" because the unsubscribe link now sits below the text, sent-to / sent-by Keches Law Group, 2 Lakeshore Center, Suite 3, Bridgewater, MA 02324, and a `{{{unsubscribe}}}` link labelled **Cancelar suscripción** — the first Spanish-labelled unsubscribe (the banner ESP entries still use the shared English `DEFAULT_UNSUBSCRIBE`).
- Encoding: `proofLine`, `linkLabel`, `recognizedLabel`, `signature` and `signatureLines` pass through `escapeHtml`, so an `&aacute;` entity there would render literally; these hold literal UTF-8 characters ("Más"). `legalHtml` is trusted HTML and keeps the entity convention of the other ESP entries.
- Harness: new section "Letterhead template — Keches Law Group (KLG) ESP v2 (letterheadSM)" (4 rows: picker entry, layout flags and the untouched sibling; zero MJML errors + header + sign-off + image count; palette tokens in the compiled MJML; footer badges, proof line, results link, legal block order and a Sweeney Merrigan leak check). The harness now has 486 rows (was 482); a headless Edge run of the Ctrl+Shift+T panel passes all 486, including the doc anchor-drift guard.

### Notes
- Copy is unreviewed by the firm and by Massachusetts-bar advertising counsel; it is attorney advertising in either language. The award badges are dated 2024 and 2023 on the firm's own site.
- Docs: README (workflow step 4, the `layout` key description, Templates section), ARCHITECTURE (Template configs bullet).
- The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is NOT refreshed in this change; it is refreshed at zip/release time.

## 2026-10-13 — Changed: Sweeney Merrigan phone formatted as (617) 391-9001

The two fixed phone numbers in the Sweeney Merrigan template (`letterhead.phone` in the header and the last `letterhead.signatureLines` entry) now read `(617) 391-9001` instead of `617-391-9001`. Both still link to `tel:6173919001`: the header anchor is built from `phoneDigits()`, and the signature line is auto-linked by `PHONE_REGEX`, which already accepts the parenthesized area code. No builder code changed. Body copy a marketer types is unaffected.

### Changed
- Harness Section 20b: the `lhPhoneLink` regex and the signature / footer-order rows look for `(617) 391-9001`; the LR v2 leak check does too. Row count unchanged at 482.
- Docs: README (Sweeney Merrigan paragraph).
- The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is NOT refreshed in this change; it is refreshed at zip/release time.

## 2026-10-13 — Added: Sweeney Merrigan "Recognized by" badge row

The Sweeney Merrigan in-card footer gains a "Recognized by" row between the 1px rule and the proof line. Lerner & Rowe v2 and other templates are unchanged.

### Added
- **The row:** a muted 11px uppercase letter-spaced (0.1em) "Recognized by" label on the left and three 30px-tall badges (Best Lawyers, Super Lawyers, BBB A+ Accredited) right-aligned on one row, between the `#E6E2DC` rule and the proof line. Nothing else in the footer moves.
- **`buildLetterheadBadgeRow(tpl)`:** a new pure helper that returns the row as an `<mj-table>`, or `''` when `footer.badges` is missing or empty (the row is then dropped).
- **Config:** `letterhead.footer.recognizedLabel` and `letterhead.footer.badges` (`{ url, alt, width, height }`), with explicit widths 99 / 76 / 98 at 30px high so Outlook desktop does not render natural size, and styled alt text (muted 10px sans) so a blocked image stays a 30px-high box.
- **Hotlinked URLs:** the badges load from sweeneymerrigan.com `wp-content` URLs. Swapping each for a SendGrid CDN copy is a config-only edit. They get no `REPLACE_` / `isPlaceholderAsset` handling.
- **480px stack rule:** under 480px the label stacks above the badges, which align left with 12px gaps (the first has none). This goes beyond the reference snippet, because the roughly 461px row would overflow a 375px phone.

### Changed
- Harness Section 20b: two rows updated for the badge `<img>`s (logo is the only `<img>` above the footer rule, 4 in total; a `REPLACE_` logo leaves the 3 badges) and 3 new rows (badge row markup and position, narrow-screen rule, empty or missing badges).
- The harness now has 482 rows (478 + 3 new Section 20b rows + 1 Section 16 doc-anchor row for `function buildLetterheadBadgeRow`).
- Docs: README (`letterhead.footer` keys, Sweeney Merrigan paragraph) and ARCHITECTURE (Template configs).
- The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is NOT refreshed in this change; it is refreshed at zip/release time.

## 2026-10-13 — Changed: Sweeney Merrigan footer moves inside the card (2c design)

The Sweeney Merrigan promotional template now closes with the "2c" footer inside the white card instead of two blocks on the page canvas. Lerner & Rowe v2 and all other templates are unchanged.

### Changed
- **New `'letterheadSM'` layout and `buildLetterheadSMMjml`:** `sweeneyMerrigan` moves to `layout: 'letterheadSM'`, built by the new pure `buildLetterheadSMMjml(tpl, content)`. Its head, header and body are duplicated from `buildLetterheadMjml`, which is untouched. `isLetterheadLayout()` now covers both letterhead values (form, seeding and logo warning are shared); the new `isLetterheadSMLayout()` picks the builder in `buildMjml()`.
- **In-card footer:** after the signature, a 1px `#E6E2DC` rule, the fixed serif proof line, a "See case results" link (ink, no underline, 1px red bottom border) to the case-results page, a 28px red dash, then the 11px muted legal block (lead-stage `{{CaseType.FriendlyName}}` disclosure, sent-to / sent-by lines, ink underlined `{{{unsubscribe}}}` last).
- **Card closing:** the card carries a 5px ink bottom border, and its last section has no bottom padding.
- **Canvas footer removed for SM:** no unsubscribe or disclosure `mj-section` renders after the card.
- **Config:** SM's `unsubscribeHtml` / `disclosureHtml` are removed; the copy moved to the new `letterhead.footer` (`ruleColor`, `proofLine`, `linkLabel`, `linkUrl`, `legalHtml`).
- **Lerner & Rowe v2 verified byte-identical** by a before/after comparison of its compiled HTML (same inputs, same toggles); `buildLetterheadMjml` was not edited.
- **Harness:** Section 20b is renamed to `buildLetterheadSMMjml`, the old canvas-footer row is replaced by an in-card legal row, and four rows are new (card structure, rule / proof line / link order, config shape, `buildMjml()` dispatch).
- The harness now has 478 rows (473 + 4 new Section 20b rows + 1 Section 16 doc-anchor row for `function buildLetterheadSMMjml`).
- Docs: ARCHITECTURE (Template configs, MJML build pipeline, Newsletter layout, Data Model), README (Templates, layout and `letterhead` keys, footer notes) and CODE-PATTERNS (`buildCtaBlock` and `richTextToMjText` callers) updated.
- The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) was NOT refreshed in this change; it is refreshed at zip/release time.

## 2026-10-13 — Added: newsletter draft save/load (JSON file)

The Newsletter card can now save an issue to a file and load it back, so a multi-section newsletter can be resumed or reused. Other templates are unchanged.

### Added
- **Draft schema, version 1:** `{ version, templateKey, preheader, wrapper: { issueLabel, spanishUrl }, blocks: [{ type, props }] }` (`NEWSLETTER_DRAFT_VERSION`, `serializeNewsletterDraft`). Block ids are not stored.
- **Save draft / Load draft** controls and a status line (`#nlDraftSave`, `#nlDraftFile`, `#nlDraftStatus`). Save downloads `newsletter-draft-<template>-YYYY-MM-DD.json`.
- **Replace semantics:** Load replaces the template, preheader, issue label, Spanish link and the whole block list (`applyNewsletterDraft`, fresh ids). A confirm appears only when the current list is non-empty; Cancel changes nothing.
- **Validation and humanized errors:** `parseNewsletterDraft` checks the version, template, block types, prop types and select values; `humanizeDraftError` returns `Newsletter draft:` sentences and never the raw `JSON.parse` message. Files over 2 MB are refused. An unknown block type is rejected before any card is built.
- **Sanitization on load:** restored rich text is cleaned by mounting it through `createRichEditor` before any render.
- **No `localStorage`:** drafts are files only; nothing new is stored in the browser.
- `nlResolveBlock()` is the shared defaults-merge-plus-empty helper (used by `buildNewsletterBlock` and the draft loader).

### Changed
- The harness now has 473 rows (461 + 10 new rows in the new section "Newsletter layout — draft save and load" + the Section 16 doc-anchor rows that grew with the new docs).
- Docs: ARCHITECTURE (Newsletter layout bullet, Data Model draft bullet), CODE-PATTERNS (`parseNewsletterDraft`, sanitization contract) and README (Save draft / Load draft, Scope) updated.
- The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is refreshed from the root `index.html`.

## 2026-10-13 — Added: newsletter CTA band, Social row and Trust band blocks

Three new Section types complete the Lerner Rowe newsletter block set, so a whole Direction C issue can be built. Other templates are unchanged.

### Added
- **CTA band** (`ctaBand`, `buildNlCtaBand`): a full-width `#FFF200` card with a centered headline, a line and a white button with black text (`nlButton` colour override). Empty parts drop out and the button needs a label and a URL.
- **Social row** (`socialRow`, `buildNlSocialRow`): a white card with a headline and a line over seven fixed 40px round icon links (Facebook, YouTube, Instagram, TikTok, LinkedIn, X, Website). The icons and links come from the new `newsletter.social` config in the Lerner Rowe template. Every URL defaults to lernerandrowe.com until the profile URLs are supplied, and the icons are `REPLACE_` placeholders (round black with yellow letters) until hosted PNGs are added.
- **Trust band** (`trustBand`, `buildNlTrustBand`): a `#000306` card with a white tagline, one or two proof points under short yellow dashes (they stack on phones), a yellow button and the fixed "Call 844-977-1900, 24 hours a day" line (from `newsletter.phone`, with a `tel:` link).
- `newsletterWarnings()` adds "N social icons are placeholders" to the notice above the preview, only while a non-empty Social row is in the issue.
- The Section 20g builder-contract fixture now includes one block of each new type (ordering needles extended).
- Harness: new section "Newsletter layout — CTA band, social row and trust band" (Section 20i) with 9 rows, including a full-issue compile with every block type.
- The harness now has 461 rows (451 + 9 new rows + 1 Section 16 doc-anchor row).
- README, ARCHITECTURE.md and CODE-PATTERNS.md describe the three blocks and the social config. The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is refreshed.

## 2026-10-13 — Added: newsletter Stat strip and Promo band blocks

Two new Section types for the Lerner Rowe newsletter. Other templates are unchanged.

### Added
- **Stat strip** (`statStrip`, `buildNlStatStrip`): one to three number and label cards (white, 1px border, 4px yellow top rule) wrapped in `mj-group`, so the cards stay on one row on phones. A 480px media rule steps the number from 30px to 20px (`.nl-stat-num`) and the label to 9px. A pair with both parts empty is dropped and the rest share the width (33.33% / 50% / 100%); an all-empty strip is left out.
- **Promo band** (`promoBand`, `buildNlPromoBand`): white card with a 4px yellow top border, an `imageMode` setting (with image, 600x200, or no image), a headline, one line and an optional button (needs label and URL). With the image setting on and an empty URL it shows the dashed 600x200 placeholder, counted in the "N blocks have no image" notice.
- The Section 20g builder-contract fixture now includes a stat strip and a promo band (placeholder, dashed and 600-wide counts updated).
- Harness: new section "Newsletter layout — stat strip and promo band" (Section 20h) with 9 rows, including one that pins the compiled `mj-group` markup (inline `width:33.33%` columns, no stacking below 480px).
- The harness now has 451 rows (441 + 9 new rows + 1 Section 16 doc-anchor row).

### Changed
- Docs: CODE-PATTERNS (mj-group pattern under `NEWSLETTER_BLOCK_TYPES`), ARCHITECTURE (Newsletter layout bullet) and README (newsletter steps) describe both blocks.
- The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-13 — Tests: newsletter builder contract

Harness-only change. Production output is unchanged for every template.

### Added
- Harness: new section "Newsletter layout — builder contract" (Section 20g) with 12 `Contract:` rows:
  - ordering
  - empty-block omission (2 rows)
  - escaping (2 rows)
  - Moosend tags (2 rows)
  - placeholders
  - purity
  - full issue compiles
  - no SendGrid tokens
  - registry (FIND-SPRINT-016-13 guard: no rich field is conditionally shown)
- The harness now has 441 rows (429 + 12; Section 16 unchanged).
- The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-13 — Added: newsletter Article and Intro letter blocks

### Added
- Article block (`article`, `buildNlArticle`) with four layouts: image on top (598x336), image left and image right (268x179), and compact (no image). Fields are kicker, headline, rich body and an optional button or bold underlined text link with an arrow. A link needs both label and URL.
- Intro letter block (`introLetter`, `buildNlIntroLetter`): 600x338 hero, eyebrow, 30px headline and two rich paragraphs.
- Helpers `nlImage` (dashed `#DAD7D0` placeholder at the block size when the URL is empty, escaped fluid img otherwise), `nlSlot`, `nlButton`, `nlTextLink` and `nlTextStack`. Every href goes through `nlHref`; every text prop is escaped.
- Non-blocking `#warn` line "N blocks have no image" from `newsletterWarnings()`, counting non-empty, non-compact blocks that render a placeholder.
- Harness: new section "Newsletter layout — article and intro letter blocks" (13 rows). The harness now has 429 rows (including 2 new Section 16 doc-anchor rows).
- Docs: CODE-PATTERNS.md (`nlImage` / `nlButton`, `buildCtaBlock` entry), ARCHITECTURE.md (Newsletter layout, MJML build pipeline), README.md (Newsletter templates). The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

### Changed
- `buildCtaBlock(cta, tpl, opts = {})` takes an optional `opts.align`, emitted after `padding` only when set. Default output is unchanged for every existing caller.
- Adding a block focuses the first real input, select or editor (not Quill's hidden link input), and changing a select field in a block card returns focus to that select after the card re-renders.

## 2026-10-13 — Added: newsletter block engine and section header block

### Added
- Block engine for the newsletter layout: pure list operations `nlCreateBlock`, `nlMoveBlock`, `nlRemoveBlock` and `nlDuplicateBlock` (new arrays, never mutating), `renderNewsletterBlockForms()` (rebuilds one card per block from `newsletterBlocks`) and the `nlEditors` map of per-block Quill instances, dropped on re-render and removal.
- `createRichEditor(host, opts)`, a shared Quill factory (shared toolbar, format whitelist and link-modal handler; initial HTML is sanitized through `clipboard.convert`). The three existing editors are unchanged.
- Section header block: the first `NEWSLETTER_BLOCK_TYPES` entry (`sectionHeader`, `buildNlSectionHeader`), a 12x22 yellow rectangle beside a letter-spaced caps label. An empty label is left out with a notice.
- Add section control (`#nlAddType`, `#nlAddBtn`) in the Newsletter card, built from the registry, and per-block cards with Move up, Move down, Duplicate and Remove. Cards are always expanded; Remove has no undo. `newsletterBlocks` stays session-only.
- Harness: new section "Newsletter layout — block engine and section header" (10 rows) plus 4 Section 16 doc-anchor rows for the new `grep` anchors. The harness now has 414 rows.
- Docs: CODE-PATTERNS.md (`createRichEditor`, `NEWSLETTER_BLOCK_TYPES`), ARCHITECTURE.md (Quill editors, Newsletter layout, UI controls, Data Model), README.md (Newsletter templates). The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-13 — Added: Lerner & Rowe newsletter layout (Moosend) — shell and fixed wrapper

### Added
- `lernerRoweNewsletter` ("Lerner & Rowe (LR) - ENG - Newsletter"), the first `layout: 'newsletter'` entry, with `destination: 'moosend'` and a `newsletter` config object: colors, masthead logo (`REPLACE_LR_NEWSLETTER_LOGO` placeholder, 180x54), 11 state links, 5 office links, disclaimer, firm name, site and phone. State and office URLs default to lernerandrowe.com; the disclaimer copy comes from the design and needs legal confirmation.
- `isNewsletterLayout()`, the pure `buildNewsletterMjml(tpl, content)` and `readNewsletterContent()` (the only DOM read), dispatched from `buildMjml()` right after the letterhead branch. Supporting pure helpers: `nlHref()` (Handlebars tokens become `#`), `nlLinkList()`, `buildNewsletterBlock()`, `nlBlockIsEmpty()`, `newsletterWarnings()`. The block registry `NEWSLETTER_BLOCK_TYPES` is empty and the in-memory `newsletterBlocks` list is declared (never persisted); an issue with zero blocks compiles cleanly.
- Fixed wrapper parts: a centered View in browser row (plus an optional Ver en Español link), the `#000306` masthead band with a dashed yellow logo placeholder, an optional letter-spaced issue label, the 11-state nav in a white bordered card, and the legal footer (bottom nav, disclaimer, 5 office links, Lawyer Advertising Material, Unsubscribe, and the copyright / site / phone line) on a `#F4F2EE` canvas.
- Moosend tags as module constants `MOOSEND_ARCHIVE_TAG` (`*|ARCHIVE|*`) and `MOOSEND_UNSUB_TAG` (`*|UNSUB|*`). They stay raw in the copied HTML; the preview-only `moosendPreviewLinks()` maps their hrefs to an inert `#moosend-preview` anchor.
- The optional per-template `destination` field (`'moosend'`; omitted means SendGrid), with `templateDestination()`, the `DESTINATION_UI` table and `syncDestinationUi()`. It drives the preheader hint (`#preheaderDestHint`, "Subject line is set in Moosend, not here."), the Copy button title, and hides the Test data card (`#testDataSeg`) and the preview-header toggle for Moosend templates.
- New Newsletter form segment (`#newsletterSeg`) with the Issue label (`#nlIssueLabel`) and Ver en Español URL (`#nlSpanishUrl`) inputs, not persisted. New ids `#bodyAboveSeg` and `#testDataSeg`.
- Harness: new section "Newsletter layout — wrapper and Moosend destination (Lerner & Rowe)" (17 rows). The harness now has 400 rows.

### Fixed
- `.module-toggle[hidden] { display: none; }` so the preview-header Test data toggle actually hides for Moosend templates (the `display: inline-flex` rule was overriding the `hidden` attribute). Harness row 17 now also checks the toggle and the computed display of the toggle and `#testDataSeg`.

### Changed
- `templateFormLayout()` returns two new flags in every branch, `newsletterSegHidden` and `bodyAboveSegHidden`; the newsletter branch hides the CTA and both Body segments and shows `#newsletterSeg`.
- `render()` skips `applyTestData` for Moosend templates (mapping only the two tags through `moosendPreviewLinks`) and adds the newsletter warnings to `#warn`.
- `runCopyAction()` skips the body-copy and CTA checks for the newsletter layout: Copy HTML never blocks on newsletter content.
- `referralPlaceholder()` gains optional `fill` and `fontFamily` options; defaults keep every existing caller byte-identical.
- `setPartnerMode()` now delegates the Copy button title to `syncDestinationUi()` when leaving Partner mode.
- Docs: README (Newsletter templates (Moosend) workflow, Templates schema keys `destination` and `newsletter`, Test data panel, Output format, Scope), ARCHITECTURE.md (Template configs, Newsletter layout, MJML build pipeline, Test data substitution, Copy / output flow, Data Model), CODE-PATTERNS.md (Destination-aware templates, Validation before copy). The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-08 — Changed: larger contact text in the letterhead header

### Changed
- Both letterhead templates: the header's "Call Now" label goes from 13px to 16px and the phone link from 16px to 19px bold (about 20% larger), in `buildLetterheadHeaderTable()`. Nothing else in the layout moves; the Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-08 — Changed: letterhead sign-off line is an editable field

### Changed
- Both letterhead templates (Sweeney Merrigan, Lerner & Rowe v2) now take the "Sincerely," line from a new **Sign-off** form segment (`#signoffSeg`, input `#signoff`) shown only while a letterhead template is selected, below the second Body field. Picking the template fills the field with `letterhead.signoff` only when it is empty (`seedLetterheadDefaults()`, same policy as the referral defaults); the email renders whatever the field holds, and an empty field drops the line while the signature block keeps its gap. Not persisted.
- `readLetterheadContent()` gains `signoff`; `buildLetterheadMjml()` reads `content.signoff` and never the config key. `templateFormLayout()` returns a new `signoffSegHidden` flag (true for every non-letterhead template).
- Harness: two new rows (sign-off from content / omitted when empty; seeding policy) and three widened rows (form layout, content reader, DOM), plus one more doc-anchor row for `seedLetterheadDefaults`. The harness now has 378 rows.
- Docs: README (Workflow step 4, Templates schema and layout paragraphs), ARCHITECTURE.md (Template configs, Data Model). The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-08 — New template: Lerner & Rowe (LR) - ENG - Promotional v2 (letterhead layout)

### Added
- `lernerRoweV2` ("Lerner & Rowe (LR) - ENG - Promotional v2"), a second `layout: 'letterhead'` entry cloned from the Sweeney Merrigan format with Lerner & Rowe's assets: the standard LR logo file (536×193, rendered 200×72, linked to lernerandrowe.com), "Call Now" + 844-977-1900 (`tel:` link) in the header, a 2px black + 1px yellow double rule, Georgia headline and body, the brand's yellow CTA button with black text (same as the standard LR entry), and a "Sincerely," / **The Lerner & Rowe Team** / Lerner & Rowe Injury Attorneys / 844-977-1900 sign-off with no logo.
- Palette from the logo file: ink `#000000`, accent `#FFF200`; muted and canvas as Sweeney Merrigan. Footer is the standard `lernerRowe` disclosure, byte for byte (Phoenix address, `{{CaseType.FriendlyName}}`). The original banner entry is untouched.
- Harness: new section "Letterhead template — Lerner & Rowe (LR) v2" (4 rows: picker entry, compile + header + sign-off, palette + CTA, footer parity / no cross-brand leakage). The harness now has 375 rows.
- Dropdown is now seventeen entries; it sorts between Keller Postman (KP) - ENG - Transactional and Lerner and Rowe (LR) - ENG - Promotional.
- Docs: README (Templates layout paragraphs), ARCHITECTURE.md (Template configs). The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-08 — New template: Sweeney Merrigan (SM) - ENG - Promotional (letterhead layout)

### Added
- `sweeneyMerrigan` ("Sweeney Merrigan (SM) - ENG - Promotional"), the first `layout: 'letterhead'` entry. The upper half follows a firm-letterhead format instead of a banner image: a white card with a 5px black top border, the logo (200×71, linked to sweeneymerrigan.com) on the left and "Call Now" + 617-391-9001 (`tel:` link) on the right, a 2px black + 1px red double rule, then an optional Georgia headline (30px) above the body. No reference number or send date line. The lower half keeps the standard CTA module (black fill) between the two body fields, followed by a fixed sign-off — "Sincerely," / **The Sweeney Merrigan Team** / Sweeney Merrigan Law, LLP / 617-391-9001 (auto-linked) — with no logo. The unsubscribe and disclosure blocks sit below the card on a `#F4F2EE` canvas.
- Palette sampled from the logo PNG: ink `#1A1818`, accent `#EB150D`, muted `#6b6b6b`. Body copy is Georgia 17px; labels, button, signature lines and footer are the Arial stack. No web fonts.
- The logo URL supplied as `http://` is stored as `https://` (same SendGrid CDN host as every other brand) so it is not blocked as mixed content.
- Footer (editable assumptions): lead-stage `{{CaseType.FriendlyName}}` disclosure in the Postman Law shape, sent-to line, "Sweeney Merrigan Law, LLP", 268 Summer Street, LL, Boston, MA 02210 (address from the firm's public listings — confirm). Phone is (617) 391-9001, the firm's published Boston number (the brief's 613 area code was a typo, corrected the same day).
- New **Headline** form segment (`#headlineSeg`, input `#headline`), shown only while a letterhead template is selected. Optional: a blank field drops the block. Live-rendered like the other inputs; not persisted.
- New pure builders `buildLetterheadMjml(tpl, content)` (fed by `readLetterheadContent()`), `buildLetterheadHeaderTable(tpl)` and `isLetterheadLayout(tpl)`; the `letterhead` config object (`colors`, `logoUrl` / `logoAlt` / `logoWidth` / `logoHeight` / `logoPlaceholder` / `logoHref`, `contactLabel`, `phone`, `signoff`, `signature`, `signatureLines`) is documented in README's Templates section. A `REPLACE_` logo renders the dashed placeholder and raises a `#warn` notice.
- `richTextToMjText` gains an optional `fontFamily` option (null = inherit; emitted last, after `align`), used for the sans signature lines under the layout's serif `mj-all`.
- Harness: new section "Letterhead layout — buildLetterheadMjml (Sweeney Merrigan)" (13 rows: picker entry, zero MJML warnings, header, double rule, headline, CTA on/off, sign-off without logo, footer on the canvas, placeholder, `templateFormLayout`, `buildCtaBlock`, content reader, DOM). The harness now has 369 rows.
- Dropdown is now sixteen entries; it sorts last, after Postman Law (PL) - ENG - Promotional.

### Changed
- The CTA button block moved out of `buildMjml()` into the pure `buildCtaBlock(cta, tpl)`, fed by the new `readCtaContent()`, so the letterhead layout can share it. Standard-layout output is unchanged (same attribute order, same padding rules); the harness pins both.
- `templateFormLayout()` returns a new `headlineSegHidden` flag (true for every non-letterhead template); `syncTemplateFormLayout()` applies it.
- Docs: README (Workflow step 4, Templates schema, layout paragraphs), ARCHITECTURE.md (Template configs, MJML build pipeline, Data Model), CODE-PATTERNS.md (`buildCtaBlock` entry, `richTextToMjText` options).
- The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-05 — Changed: partner header/footer blend into the Sweet James layout

### Changed

- `SWEET_JAMES_PARTNER` gains `gutterColor` (`#f1f1f1`). `buildPartnerHeaderMjml` and `buildPartnerFooterMjml` use it as the mj-body background, so the area outside the 660px column is gray like Sweet James's. The sections stay white at 660px and there is no extra vertical gray. Both signatures are unchanged.
- The header sentence is now a tinted note panel: a table cell with `#EEF2F7` background, a 3px `#20CE9C` left border on the cell and 14px `#0A1D40` text. The partner name is bolded by the new pure `partnerSentenceHtml(sentence, name)` (escape first, then wrap the first escaped match, no-op when absent). It replaces the 15px sentence and its 1px `#C9D0DC` bottom rule (header bottom border removed).
- The footer's 1px `#C9D0DC` top border is removed.
- Harness: the body-only header row now asserts the bolded sentence, plus four new rows (sentence helper, header gutter, note panel, footer gutter). The harness now has 356 rows.
- Docs: ARCHITECTURE.md, CODE-PATTERNS.md and README.md corrected.
- The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-03 — Added: source lint for partner newsletters

### Added
- Non-blocking lint of the partner file. `lintPartnerSource()` flags an image on a dev/staging host, a generic `tiktok.com` link, a `utm_campaign` month that differs from the issue month, a double slash in a link path, and `{{`/`}}` in the source (SendGrid would read them as merge fields). Each warning says whether its URL is still in the Keller Postman version. Warnings never block Copy and never change the output.
- The issue month comes from `partnerIssueDate()`: MMDDYY in the uploaded file name (`SJ-Newsletter-100126.html` is October 2026), else the current month, and the message names which. The uploaded file name is session state (`partnerFileName`), not persisted.
- Partner mode shows one count line in `#warn`; the link report lists the warnings under a "Source warnings" heading above the table (`buildLinkReportHtml(links, lint)`) and the summary gains a warning count. `buildPartnerNewsletter(source, parts, opts)` returns `lint` and accepts `opts.issue`.
- Harness section "Partner newsletter — source lint" (12 rows) and 1 fixture row (351 rows total). The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-03 — Added: UTM rewriting and link report for partner newsletters

### Added
- Every `sweetjames.com` link in a partner newsletter (plain HTML, the Outlook-only copy inside a conditional comment, and the VML button copy) now gets `utm_source=kellerpostman_newsletter` and `utm_medium=email` set (overwriting the partner's values, never duplicated). The partner's `utm_campaign` is kept; when it is missing or empty it is filled with `kellerpostman_newsletter` (provisional, from a tentative answer). `utm_content` is filled with a slug of the nearest preceding heading when the link has none. Other parameters, the `&amp;` vs `&` separator style, the path and the fragment are left alone. `rewritePartnerLinks()` / `rewritePartnerUtm()` / `classifyPartnerHref()` do this by string surgery (never `URL`/`URLSearchParams`), and only href values change.
- Social, `tel:`, `mailto:`, third-party, `{{{unsubscribe}}}`, `#anchor` and commented-out links are skipped byte for byte; lookalike hosts such as `sweetjames.com.evil.test` are not allowlisted.
- **Link report.** In partner mode, Copy HTML (the main button and the View HTML modal's button) opens `#linkReportModal` ("Check links before copying"): one row per link (Where, Status, Before, After) including the removed Mailchimp items, with a summary line. Only the report's own Copy HTML button writes to the clipboard. Template mode is unchanged.
- `SWEET_JAMES_PARTNER` gains `domains` and `utm`. Harness section "Partner newsletter — UTM rewriting and link report" (24 rows) and 4 fixture rows.
- The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

## 2026-10-03 — Added: Mailchimp cleanup and KP footer on partner newsletters

### Added
- Partner newsletters now lose their Mailchimp-only artifacts: the campaign-archive "View in browser" link, the forward-to-friend "Refer a Friend" link (HTML and VML copies), every list-manage link and the `MCE_TRACKING_PIXEL` placeholder. `removeMailchimpArtifacts()` removes each link's element plus wrappers left visually empty; a table cell that still shares a row keeps its shape, and removal never cuts through an Outlook comment.
- The Mailchimp footer (`mceFooterSection`, with its CSS rules) is replaced by a compiled KP footer inserted after the last `</center>` by `swapPartnerFooter()`: Keller Postman LLC, the Chicago address, "Our partner firm: Sweet James Accident Attorneys" and `{{{unsubscribe}}}`. The SJ attorney-advertising disclaimer is kept verbatim exactly once (compliance decision: SJ disclaimer only).
- Pure scanners `findHtmlCommentRanges`, `findElementRange`, `findEnclosingElement` and `findPartnerHrefs` (reused by the link report). `SWEET_JAMES_PARTNER` gains `disclaimerMatcher` and `footerLinesHtml`.
- Humanized errors `footer-missing`, `disclaimer-missing`, `mailchimp-link-left` and `footer-compile-failed` block Copy; leftover `*|MERGE|*` tags add a non-blocking notice. Removed links are recorded in `result.links` with status `removed: Mailchimp`.
- Harness section "Partner newsletter — Mailchimp cleanup and KP footer" (21 rows) and 5 fixture rows.

### Fixed
- When the newsletter body mentions "attorney advertising" before the footer, the footer's full disclaimer is still carried into the KP footer: a disclaimer match inside the removed footer wins over an earlier body match (deviation from plan step 6, which took the first match anywhere and could silently drop the full disclaimer). With no match in the footer, the first match stays in place.
- When the Mailchimp footer itself contains a shorter "attorney advertising" mention (a heading or a sentence) before the full disclaimer, the full disclaimer is no longer dropped: every matching element inside the removed footer is carried into the KP footer in document order, each verbatim; elements that resolve to the same element are deduplicated and an element nested inside another match is not duplicated.

### Changed
- `buildPartnerNewsletter(source, parts)`: `parts` also carries `footerHtml` / `footerError` (default: the memoized footer). The already-processed guard also refuses `kp-partner-footer`.
- Mac snapshot (`EmailBuilder-Mac/index.html`) refreshed from root `index.html`.

## 2026-10-03 — Added: KP header on partner newsletters

### Added
- Partner newsletters now get the Keller Postman co-branded header (KP logo | divider | "In partnership with" + Sweet James logo) and one sharing sentence (`SWEET_JAMES_PARTNER.headerSentence`, marketer-editable copy). It is compiled standalone at 660px by `buildPartnerHeaderMjml()` / `getPartnerHeaderHtml()` (memoized), reduced to its body fragment by `extractMjmlBodyFragment()`, and spliced by `injectPartnerHeader()` immediately before the first `<center` after `<body>`, with no other byte changed.
- Humanized errors `header-anchor-missing`, `already-processed` and `header-compile-failed`; a missing anchor or an already-processed file blocks Copy.
- Harness section "Partner newsletter — KP header" (8 rows) and 2 fixture rows.

### Changed
- The referral header row moved out of `buildReferralMjml` into the shared pure `buildReferralHeaderTable(tpl, opts)`. NDC and KP referral output byte-identical (View HTML hashes compared before and after).
- `buildReferralHeaderTable` takes an optional `opts` `{ labelFontSize, labelLetterSpacing }` (defaults `13px` / `2px`, so referral output is unchanged). The partner header passes `11px` / `1px` (`PARTNER_HEADER_LABEL_STYLE`) because its body-only fragment drops the `.ref-partner-label` phone-width media query; without it "PARTNERSHIP" broke mid-word below ~403px (FIND-SPRINT-014-5). One more harness row covers it.
- `buildPartnerNewsletter(source, parts)` takes the precompiled header as a second argument (default: the memoized one).
- Mac snapshot (`EmailBuilder-Mac/index.html`) refreshed from root `index.html`. This also brings in earlier unrefreshed changes, including the TASK-047 partner newsletter mode (FIND-SPRINT-014-1).

## 2026-10-02 — Added: Partner newsletter mode (Sweet James) — ingest, unwrap, preview

### Added
- A **Mode** control (Template / Partner newsletter) above the Template picker. Partner mode hides the template form and shows a card to upload (`#partnerFile`) or paste (`#partnerSource`) a full partner HTML file. Session-only; `localStorage` is unchanged.
- `unwrapPartnerHtml()` removes an outer wrapper document (e.g. the Dreamweaver "Untitled Document" shell) as a byte-exact slice, never parsing or re-serializing, so Outlook conditional comments and VML survive. `buildPartnerNewsletter()` is the pure pipeline; `humanizePartnerError()` supplies plain-English `Partner newsletter:` messages shown in `#warn`; `SWEET_JAMES_PARTNER` is hardcoded outside the `templates` map.
- `fixtures/SJ-Newsletter-100126.html` sample, and two harness sections: "Partner newsletter — ingest and unwrap" (synthetic) and "Partner newsletter — Sweet James fixture" (async, SKIPs when the fixture can't be fetched, e.g. in the Mac bundle).

### Changed
- `render()` forks to `renderPartnerNewsletter()` in partner mode; View HTML and Copy HTML use the partner output. `runCopyAction()` delegates to the new `runPartnerCopyAction()` in partner mode, and the clipboard write moved into the shared `copyTextToClipboard()` (template behavior unchanged).
- The preview iframe is sandboxed (`allow-scripts allow-popups allow-popups-to-escape-sandbox`, no `allow-same-origin`) in partner mode only.
- Docs: ARCHITECTURE.md, README.md, CODE-PATTERNS.md and CLAUDE.md updated (new bullets, `fixtures/` layout entries, "never re-serialized" and no-literal-comment-delimiter patterns).
- The `EmailBuilder-Mac/` snapshot copy was already out of date with the root `index.html` and was NOT refreshed in this change; it must be refreshed manually before zipping.

## 2026-10-02 — Fixed: app no longer dies when browser storage throws

### Changed
- New helpers `readStoredValue` / `writeStoredValue` wrap every production `localStorage` read and write (module toggle factory, `loadTestData`, test-data input listener). A throwing storage layer (blocked site data, hardened profile) now degrades to defaults and silent no-op writes instead of aborting module init. The one-time `testDataEnabled` migration shim keeps its own unit-scoped try/catch.
- Harness: three new fixtures under "Module toggle factory — persistence opt-out" stub `Storage.prototype` to prove the degradation.

## 2026-10-02 — New template: Keller Postman (KP) - ENG - Referral

### Added
- `kpSweetJamesReferral` ("Keller Postman (KP) - ENG - Referral"), a second `layout: 'referral'` entry, cloned from `ndcWkReferral` with Keller Postman as sender and Sweet James Accident Attorneys as partner firm. It is body-only: it omits `calloutEyebrow`, `stepsHeading`, `stepIcons` and `defaults`, so the Callout and Steps segments never show, the form has a single Body field ("above sign-off"), and there is no CTA.
- Palette from the kellerpostman.com theme stylesheet (`assets/css/style.css`): ink `#0A1D40`, accent `#20CE9C`, muted `#49545F`. Fonts stay the layout's Merriweather / Source Sans 3 (the site's Gotham is licensed).
- Logos: KP `https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/81677f52-aaa5-4147-b219-7b3cdee9a029/307x56.png` and Sweet James `https://sweetjames.com/sjcoms/sj-logo-aa-blue.png`. The Sweet James logo is hotlinked from sweetjames.com, not the SendGrid CDN; move it to the SendGrid CDN if that site changes the file.
- New optional referral keys `logoHeight` / `partnerLogoHeight` (defaults 83 / 49, so NDC output is unchanged): KP renders at 260x47 and Sweet James at 198x61 so Outlook desktop doesn't stretch them.
- Footer (editable assumptions): Keller Postman LLC, 150 North Riverside Plaza, Suite 4100, Chicago, IL 60606, "Our partner firm: Sweet James Accident Attorneys", and the sent-to line. No `{{CaseType.*}}` merge field.
- Signature block: John Taylor / Chief Operating Officer, Client Services / Keller Postman LLC / (833) 633-0118, via the new optional referral key `signatureLines` (absent means NDC unchanged; the phone number auto-links).
- English only. Dropdown is now fourteen entries; it sorts between Keller Postman (KP) - ENG - Promotional and Keller Postman (KP) - ENG - Transactional.
- Harness: new section "Referral template — Keller Postman (KP) x Sweet James".
- Applied to the `EmailBuilder-Mac/` snapshot copy as well.

### Fixed
- The `#warn` notice for copy left in the hidden second Body field now says "This template uses one Body field" when the template has no callout or steps config at all (KP), instead of describing toggles that template doesn't have. Templates with toggles keep the existing wording.

## 2026-10-02 — Added: Callout and Steps display toggles (referral layout)

### Added
- The single `#referralSeg` ("Callout & steps") form segment is split into `#calloutSeg` and `#stepsSeg`, each with a collapsible `.seg-body` (`#calloutSegBody` / `#stepsSegBody`) and its own `createModuleToggle` display toggle (Callout, Steps). The wrapper around the second body editor gains `#bodyBelowSeg`.
- New `localStorage` keys `emailBuilder.module.callout` and `emailBuilder.module.steps` (default on, global, not per template). Toggle state reaches `buildReferralMjml` only through `readReferralContent()` (`showCallout` / `showSteps`).
- New pure helper `templateFormLayout(tpl, calloutOn, stepsOn)` decides segment visibility and the body tags; `syncTemplateFormLayout()` applies it on template change and toggle flips.
- Harness: new section "Referral form layout — templateFormLayout" (standard template, the four NDC toggle combinations, body-only config, DOM and `readReferralContent` rows).

### Changed
- A template whose referral config omits callout or steps hides that whole segment, toggle included; picking a template never changes toggle state.
- With callout and steps both off (or unavailable) the second body editor is hidden and the first is labelled "above sign-off"; with only Steps on it reads "above steps". Copy left in the hidden second editor raises a `#warn` notice and is left out of the email; it returns intact when a section is turned back on.
- Copy HTML validation: callout headline/body and the four steps are required only when that section renders.
- The placeholder-image warning ignores step icons while Steps is off (`referralAssetUrls(tpl.referral, stepsEnabled)`).
- Harness `PROD_NEEDLE_FLOORS` for `createModuleToggle('` raised from 4 to 6 (CTA, Promo, Callout, Steps, Test data, Dark mode).
- NDC output with both toggles on is byte-identical to before.
- README, ARCHITECTURE.md and CODE-PATTERNS.md updated.
- Applied to the `EmailBuilder-Mac/` snapshot copy as well (snapshot refreshed from the root `index.html`).

## 2026-10-02 — Changed: referral layout callout and steps are optional (builder)

### Changed
- New pure helpers `referralModuleAvailability(r)` (callout available when `calloutEyebrow` is a string; steps when `stepIcons` is a non-empty array) and `referralSectionsShown(r, showCallout, showSteps)` (available AND flag on).
- `referralAssetUrls(r, showSteps = true)` signature change: step icons are listed only when the steps section renders. The one caller in `render()` is unchanged.
- `buildReferralMjml` reads optional `content.showCallout` / `content.showSteps` (undefined = on) and omits the matching section. When neither renders, `bodyBelowHtml` is ignored and the layout has a single body field above the sign-off.
- `logoPlaceholder` / `partnerLogoPlaceholder` config keys replace the hard-coded `DBC logo` / `WK logo` labels (fallbacks `Logo` / `Partner logo`).
- No form/UI change yet; NDC output unchanged (byte-identical when the flags are omitted or both true).
- Harness: eight rows added to Section 18 (parity, each flag, both off, config without keys, asset slot counts, placeholder labels).
- README and ARCHITECTURE.md updated for the optional config.
- Applied to the `EmailBuilder-Mac/` snapshot copy as well.

## 2026-10-02 — Changed: body-copy links are standard link-blue (#0000ee)

### Changed
- URL links in body copy now emit `color:#0000ee` instead of the brand's `tpl.ctaBackgroundColor`. Output changes for every brand in both layouts, e.g. PDV-style red `#ED1C24` and referral navy `#1B2A47` both become blue `#0000ee`. Phone links were already `#0000ee`.
- The `linkColor` override is unchanged: CTA microcopy and the referral callout note links stay muted.
- `richTextToMjText(html, tpl, opts)` signature is unchanged; `tpl` is retained but now unread.
- Harness: byte-parity fixture updated, default-blue lock fixture added, override fixtures now assert against `#0000ee`.
- README and CODE-PATTERNS wording corrected; ARCHITECTURE.md needed no change.
- Applied to the `EmailBuilder-Mac/` snapshot copy as well.

## 2026-09-29 — New template: NDC WK - ENG - Referral

### Added
- **Co-branded NDC + Wettermark Keith referral letter** (`ndcWkReferral`), the first entry to use a non-standard layout. The new optional `layout` brand key (`'referral'`) routes `buildMjml()` to the pure `buildReferralMjml(tpl, content)`, and the new `referral` key holds that layout's images, palette and fixed copy (schema in README's Templates section). Layout, top to bottom, inside a white card with a 14px navy + 3px gold left stripe: Disability Benefit Center logo (3:1) | gold divider | "In partnership with" + WK logo (4:1) header; the **Body (above callout)** editor; an "Important" callout (red left bar, pink fill) with headline, body and optional italic note; a "What happens next" gold-ruled list of four numbered steps with 48px icons; the **Body (above sign-off)** editor; a fixed "Sincerely, / The Disability Benefit Center Team" sign-off (the mockup read "The Nation Disability Team"; changed to match the DBC logo and footer disclosure); and a white footer laid out per the mockup (navy rule, **Disability Benefit Center**, the Birmingham address, "Our partner firm: Wettermark Keith Law Firm, LLC", "This message was sent to: {{Client.Email}}", then the unsubscribe link). The footer does **not** reuse the NDC promotional disclosure: its "you contacted Disability Benefit Center about a potential {{CaseType.CaseName}} claim" sentence is lead-stage wording, and this email goes to a client who has already signed, so the template uses no `{{CaseType.*}}` merge field at all. The mockup's phone number and legal-disclaimer box are not included yet — no number or legal copy has been supplied. Headings use Merriweather and body text Source Sans 3 via `mj-font` (Google Fonts), falling back to Georgia / Arial where web fonts are blocked.
- **New UI control: "Callout & steps" form section** (`#referralSeg`), shown only while a referral-layout template is selected — callout headline, callout body, optional callout note, and four step lines. `applyTemplateLayout()` also hides the CTA module (its toggle's stored state is untouched, so switching back restores it) and relabels the body-editor tags to "above callout" / "above sign-off". Empty fields are seeded from `referral.defaults` when the template is picked; typed copy is never overwritten. Field values are not persisted — no new `localStorage` keys. Copy HTML requires body copy, callout headline, callout body and all four steps for this template, and skips CTA validation.
- **Step icons** are the four SendGrid-hosted circle badges (phone, ID, chat, calendar), rendered at 48×48. The supplied links were `http://`; they are stored as `https://` (same host and path, verified 200) so they aren't blocked as mixed content. The source PNGs are ~560px and ~250 KB each, so the four icons add roughly 1 MB to the email's image load; 96×96 exports would cut that to a few KB.
- **Header logos.** `referral.logoUrl` is the SendGrid-hosted DBC lockup cropped tight to its artwork (`bdc8acc3…/1907x612.png`, stored as `https://`), shown at up to 260×83. It replaces an earlier 2400×800 export whose built-in margins left only ~79% of its width as logo. `referral.partnerLogoUrl` is the color WK logo (`3550bb97…/2285x561.png`, stored as `https://`), shown at up to 198×49. The two slots plus the 43px of divider and gutters fill the 502px content row, split 56% / 44%. The first WK file supplied (`d619d3c1…/2275x550.png`) is the reversed version, white lettering on transparent, which leaves only the shield visible on the white header, so it is not used. Both logos are fluid (`width:100%` up to their slot width, with the `width` attribute kept for Outlook desktop) so the header fits a 375px phone. Any `REPLACE_…` slot renders as a dashed stand-in at its final size, and the preview warning banner counts how many remain.
- **Phone-width margins.** Under MJML's 480px breakpoint an `mj-style` media query (classes `ref-pad` on each section, `ref-callout` on the callout column) cuts the side padding from 40px to 20px and the callout's inner padding from 28px to 20px, and shrinks the "In partnership with" label (`ref-partner-label`) from 13px to 11px so it wraps to two lines instead of three. Clients that ignore embedded media queries keep the desktop 40px.
- **Test harness Section 18** — `buildReferralMjml` compiles with zero MJML warnings and no `mj-button`, escapes the text inputs, switches each image slot between placeholder and `<img>`, and carries no `{{CaseType.*}}` merge field.

### Changed
- `buildMjml()`'s shared `<mj-head>` children (preview text, format-detection meta, promo JSON-LD, Apple data-detector reset) moved into `buildMjmlHeadPreamble(preheader, promoJsonLd)` so both layouts emit them identically; standard-layout output is byte-identical. Applied to the `EmailBuilder-Mac/` snapshot copy as well.

  Dropdown is now thirteen entries; the label deliberately departs from the `[Firm Name Full] ([Firm Code]) - …` convention as requested, and sorts directly under National Disability Center (NDC) - ENG - Promotional.

## 2026-09-21 — New template: Lerner and Rowe (LR) - ESP - Promotional

### Added
- **Spanish-language Lerner and Rowe template** (`lernerRoweEs`), a sibling entry to `lernerRowe` placed next to it in the `templates` literal — the third instance of the pattern `parrishDevaughnEs` established and `kechesLeadEs` followed. Every non-copy value is byte-identical to `lernerRowe`: same `bannerHtml` (the 536×193 SendGrid-hosted logo centered at 322px, unlinked, on the default white banner background — LR sets no `bannerBackgroundColor`), same `#FFF200` CTA fill with `#000000` button text, same shared microcopy and unsubscribe defaults, same Phoenix address. Only the English prose inside `disclosureHtml` was translated. No new brand-config keys, so README's schema list and the Section 16 anchor-drift guard are unaffected. Applied to the `EmailBuilder-Mac/` snapshot copy as well.

  Dropdown is now twelve entries; because options sort by label, the new one lands directly under **Lerner and Rowe (LR) - ENG - Promotional** and the first-option landing state is unchanged.

  LR's disclosure is the bare retained-client block — no `* * *` separator, no tagline, no firm blurb — so only three lines needed translating, and its opening sentence is word-for-word the same English as PDV's. **That sentence was reused verbatim from `parrishDevaughnEs` with only the firm name swapped**, rather than retranslated: identical English in a compliance block should not drift into two different Spanish renderings across brands. The firm name **Lerner and Rowe is left in English** as a legal entity name, consistent with PDV and KLG. `unsubscribeHtml` still points at the shared `DEFAULT_UNSUBSCRIBE`, so the opt-out link renders as English "Unsubscribe" under a Spanish footer.

  **Cross-brand note, now affecting all three ESP entries:** the shared sentence reads "para que lo represente", whose masculine direct-object pronoun assumes a male recipient. Spanish-language legal advertising often uses "lo/la represente" or rephrases to avoid the pronoun ("para representarle en un posible caso de …"). This shipped with `parrishDevaughnEs` and was carried forward here for consistency; changing it is a one-line edit in each of the three entries and should be decided once, for all of them, rather than per brand. Copy is unreviewed by the firm and by Arizona-bar advertising counsel; it is attorney advertising in either language.

## 2026-09-18 — New template: Keches Law Group (KLG) - ESP - Promotional

### Added
- **Spanish-language Keches Law Group template** (`kechesLeadEs`), a sibling entry to `kechesLead` placed next to it in the `templates` literal — the same shape `parrishDevaughnEs` established for PDV, rather than a locale flag on the English entry. Every non-copy value is byte-identical to `kechesLead`: same `bannerHtml` (the 600×149 SendGrid-hosted white wordmark, centered at 300px and wrapped in the `kecheslaw.com` link), same `#245280` banner band and CTA fill, same `#ffffff` CTA text, same shared microcopy and unsubscribe defaults, same Bridgewater address. Only the English prose inside `disclosureHtml` was translated. No new brand-config keys, so README's schema list and the Section 16 anchor-drift guard are unaffected. Applied to the `EmailBuilder-Mac/` snapshot copy as well.

  Dropdown is now eleven entries; because options sort by label, the new one lands directly under **Keches Law Group (KLG) - ENG - Promotional** and the first-option landing state is unchanged.

  Translation decisions, all reversible in the one entry: **usted** register throughout; **"caso"** over the more literal "reclamación", matching PDV; accented characters written as HTML entities (`&aacute;`, `&oacute;`) to stay charset-independent in SendGrid. **"$3 billion" renders as "$3 mil millones", not "$3 billones"** — Spanish *billón* is 10¹², so the literal cognate would overstate the firm's recovery figure by a thousandfold in a compliance block. "Workers' compensation" is rendered **"compensación al trabajador"** (the phrasing used in Massachusetts Spanish-language benefits material) over the shorter "compensación laboral". The firm name **Keches Law Group is left in English** in both the heading and the body, as a legal entity name. The `{{CaseType.FriendlyName}}` merge field still resolves to an **English** case-type string from the CRM, so the sentence uses "un posible caso de {{CaseType.FriendlyName}}" — the article agrees with "caso" and the English value sits in a `de`-phrase rather than needing gender agreement it cannot have at compile time. `unsubscribeHtml` still points at the shared `DEFAULT_UNSUBSCRIBE`, so the Spanish sentence "utilice el enlace para cancelar la suscripción que aparece arriba" points at a link that renders as English "Unsubscribe"; a per-brand override is a one-line change if the firm wants "Cancelar suscripción". Copy is unreviewed by the firm and by Massachusetts-bar advertising counsel; it is attorney advertising in either language.

## 2026-09-18 — Fixed: auto-linked parenthesized/E.164 phone numbers no longer orphan a leading `(` or `+`

### Fixed
- **`PHONE_REGEX`'s leading boundary** changed from a bare `\b` to `(?:\b|(?<!\w))` — a union of `\b` with a negative lookbehind for a word character. A leading `\b` asserts a word/non-word transition in either direction, so it succeeds at a `(` or `+` that abuts a word character but fails at one preceded by whitespace or the start of the string — non-word to non-word is no transition at all. In that far more common case the engine advanced past the `(` and started the match at the first digit — so body copy like `Call (555) 123-4567 now.` linked only `555) 123-4567`, leaving the opening `(` as an unstyled, unclickable text node in front of the anchor, and `Call +1 (555) 123-4567 now.` had the same defect on the leading `+`. A same-day follow-up replaced `\b` with `(?<!\w)` alone, which fixed those cases but introduced the mirror-image regression: `(?<!\w)` fails when the `(` or `+` directly abuts a preceding word character (no whitespace before it), as in `Phone(555) 123-4567` or `Tel+1-555-123-4567`, which the original `\b` had handled correctly. Neither assertion alone covers both shapes — `\b` alone misses a leading `(`/`+` preceded by whitespace or start-of-string, `(?<!\w)` alone misses one abutting a word character — so the match-start assertion is now the union of both. Every other part of the pattern — the mandatory `[\s.-]` separators between the 3-3-4 groups, the trailing `\b`, and the optional `+1`/`1` country-code group — is unchanged, so the separator requirement (what keeps order IDs and account numbers from being auto-linked) and the no-false-positive behavior for bare digit runs are unaffected.
- **User-visible side effect:** `+`-prefixed numbers now produce `href="tel:+15551234567"` instead of the previous `tel:15551234567` — the leading `+` is preserved end-to-end through `phoneDigits()` (which already kept it) now that the anchor's visible text also includes it. This is correct E.164 formatting, and `tel:` is already an allowed scheme (`LINK_SCHEME_ALLOWLIST`), but any existing copy relying on the old digits-only `tel:` href will see the new form after this change.
- Seven `RICHTEXT_PARITY_FIXTURES` regression fixtures were added: four cover the parenthesized, `+1`, and word-abutting (`Phone(555)...`, `Tel+1-555...`) forms, and three guard the opposite direction — that a bare 10-digit run (`Order 4567890123 shipped.`), mid-token digits (`Ref x555-123-4567 here.`), and the deliberately unsupported no-separator form (`Call (555)123-4567 now.`) all stay unlinked. The existing plaintext-dash fixture (`Call 555-123-4567 now.`) is byte-identical, confirming no regression there. Applied to the `EmailBuilder-Mac/` snapshot copy as well.

## 2026-09-17 — Template dropdown labels renamed to a firm-code standard and sorted

### Changed
- **Every `templates` entry's `name`** now follows `[Firm Name Full] ([Firm Code]) - [Language] - [Type]`, so the dropdown sorts and scans by firm and states send type on its face. The map keys are untouched, `name` is only ever read at `index.html` to set `opt.textContent`, and nothing persists or matches on the label — so saved drafts, `localStorage`, and the compiled MJML are all unaffected. Applied to the `EmailBuilder-Mac/` snapshot copy as well.

  | key | old label | new label |
  | --- | --- | --- |
  | `postmanLaw` | Postman Law | Postman Law (PL) - ENG - Promotional |
  | `nationalDisabilityCenter` | National Disability Center | National Disability Center (NDC) - ENG - Promotional |
  | `kellerPostman` | Keller Postman — Attorney-Client | Keller Postman (KP) - ENG - Transactional |
  | `kellerPostmanLead` | Keller Postman — Lead Outreach | Keller Postman (KP) - ENG - Promotional |
  | `wettermarkKeith` | Wettermark Keith | Wettermark Keith (WK) - ENG - Promotional |
  | `nationalJusticeCenter` | National Justice Center | National Justice Center (NJC) - ENG - Promotional |
  | `parrishDevaughn` | Parrish DeVaughn | Parrish DeVaughn (PDV) - ENG - Promotional |
  | `parrishDevaughnEs` | Parrish DeVaughn (PDV) - Spanish Template | Parrish DeVaughn (PDV) - ESP - Promotional |
  | `kechesLead` | Keches Law Group — Lead Outreach | Keches Law Group (KLG) - ENG - Promotional |
  | `lernerRowe` | Lerner and Rowe | Lerner and Rowe (LR) - ENG - Promotional |

- **Dropdown options now render alphabetically by label**, sorted at populate time (`Object.entries(templates).sort(…).forEach(…)`) rather than by reordering the `templates` literal — the literal stays grouped the way it is edited (`parrishDevaughn`/`parrishDevaughnEs` remain adjacent in source) and a brand added anywhere in it still lands in the right slot. `localeCompare` rather than `<` so accented and cased labels sort the way a reader expects.

  One visible consequence: the `<select>` has no explicit default, so the browser selects the first option — which is now **Keches Law Group (KLG)** instead of **Postman Law (PL)**. Nothing persists the choice, so this is the landing state on every page load. If Postman Law should stay the default, that needs an explicit `selected`/`value` assignment after populate, not source order.

  Type follows the relationship the disclosure block already asserts: `kellerPostman`'s copy says "you hired Keller Postman to represent you", so it is the one **Transactional** entry; every other brand — including both lead-outreach entries — is **Promotional**. **PL** and **PDV** were given; **NDC, KP, WK, NJC, KLG, LR** are initialisms derived here and not yet confirmed against the firms' own codes.

## 2026-09-17 — New template: Parrish DeVaughn (PDV) - Spanish Template

### Added
- **Spanish-language Parrish DeVaughn template** (`parrishDevaughnEs`), a sibling entry to `parrishDevaughn` rather than a locale flag on it — the `templates` map has no locale dimension, and a tenth key keeps the dropdown the single source of truth. Every non-copy value is byte-identical to the English entry: same banner image/alt/width/href, same `#ED1C24` CTA, same microcopy and unsubscribe defaults, same Tulsa address. Only the English prose inside `disclosureHtml` was translated. No new brand-config keys, so README's schema list and the Section 16 anchor-drift guard are unaffected.

  Translation decisions, all reversible in the one entry: **usted** register throughout; **"caso"** over the more literal "reclamación"; `No Fee Guarantee&reg;` **left in English** (it is a registered mark — a Spanish version needs the firm's approval, not a translator's); accented characters written as HTML entities (`&iacute;`, `&oacute;`) to match the block's existing `&reg;`/`&mdash;` style and stay charset-independent in SendGrid. The `{{CaseType.FriendlyName}}` merge field still resolves to an **English** case-type string from the CRM; the sentence was rephrased to "un posible caso de {{CaseType.FriendlyName}}" so the article agrees with "caso" and the English value sits in a `de`-phrase rather than needing gender agreement it cannot have at compile time. `unsubscribeHtml` still points at the shared `DEFAULT_UNSUBSCRIBE`, so the opt-out link renders as English "Unsubscribe" under a Spanish footer — a per-brand override is a one-line change if the firm wants "Cancelar suscripción". Copy is unreviewed by the firm and by Oklahoma-bar advertising counsel; it is attorney advertising in either language.

## 2026-09-15 — Lerner and Rowe suite number corrected

### Changed
- **Lerner and Rowe disclosure address** suite corrected to Suite 1030 (was Suite P111); street, city, and ZIP unchanged: 11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028. Also applied to the `EmailBuilder-Mac/` snapshot copy.

## 2026-08-28 — Mac launcher bundle

### Added
- **`EmailBuilder-Mac/`** — a self-contained folder to zip over to a Mac: `Email Builder.command` (bash port of `Email Builder.bat` — same port 8080, browser auto-open, `python3` → `npx serve` fallback), a snapshot copy of `index.html`, and a `README.txt` covering the one-time first-run steps (`chmod +x` because Windows-made zips drop the executable bit; right-click → Open past Gatekeeper). The snapshot does not auto-update — copy the latest `index.html` in before zipping. New `.gitattributes` pins `*.command` to LF so a CRLF shebang can't break the launcher.

## 2026-08-28 — Lerner and Rowe address updated

### Changed
- **Lerner and Rowe disclosure address** updated to the firm's new location: 11811 N. Tatum Blvd., Suite P111, Phoenix, AZ 85028 (was 2701 E Camelback Rd, Suite 140, Phoenix, AZ 85016).

## 2026-08-24 — Template syntax errors are attributed to the field they're actually in

### Changed
- **`humanizeTemplateError`'s "Body copy: …" prefix was hard-coded on all eight of its returns, even though `{{tokens}}` are also first-class in the preheader, CTA microcopy, and CTA destination — all compiled through the same `applyTestData()` pass (TASK-040).** A malformed `{{#if}}` typed into the CTA microcopy field surfaced as "Body copy: unclosed {{#if}} block…", sending the marketer to a field with no error in it. `humanizeTemplateError` now takes a `field` parameter (`field = 'Template'`, a neutral fallback for uncertain attribution) in place of the hard-coded prefix. A new `attributeTemplateError(message)` walks the new `TEMPLATE_ERROR_SOURCES` table (Preheader, CTA microcopy, CTA destination, Body copy above/below CTA — most-specific first) looking for the offending `{{token}}` inside the raw Handlebars message. It attributes only when exactly one field's rendered text contains that token; if the token appears (verbatim or as a substring, e.g. a valid `{{Client.FirstName}}` in one field and a broken `{{Client.FirstName` in another) in more than one field, it declines and falls back to the neutral `Template:` prefix rather than naming whichever field happened to be checked first — an earlier version of this change returned the first match and misattributed exactly that two-field case. Both `applyTestData` catch arms pass the result as the field. Deliberately biased toward giving up: a wrong field name is worse than no field name, so any uncertainty falls back to the neutral `Template:` prefix. Confirmed live: a token-visible error in CTA microcopy and in the preheader each correctly attribute to their own field; a token split across a bold run in a body editor, and the same token valid in one field and broken in another, both correctly fall back to the neutral prefix rather than guessing. Also discovered live (logged as a separate finding, not fixed here — out of this task's scope): the "unclosed {{#…}} block" message branch never actually fires for a real unclosed block in this app's Handlebars build, so that specific wording still doesn't reach the marketer; they see the generic "check your {{…}} tags" message instead, correctly attributed. New harness rows: a no-field default-prefix fixture, a field-threading fixture, and a config assertion that `TEMPLATE_ERROR_SOURCES` covers exactly the five token-bearing fields.

## 2026-08-24 — CTA microcopy no longer reports content from an armed-but-unused format click

### Fixed
- **Clicking Bold or Italic in the CTA microcopy field, typing nothing, then clicking away made the app treat the field as having content (TASK-039).** Quill "arms" the clicked format for the next keystroke and leaves `<span class="ql-cursor">` (wrapping a zero-width U+FEFF, optionally nested inside `<em>`/`<strong>` if more than one format was armed) in the editor's `root.innerHTML` even though nothing was typed. `hasRichHtml` only recognized `<p><br></p>` and `<p></p>` as empty, so it saw the artifact as real content: the CTA button's padding flipped from `14px 0 18px 0` to the with-caption `14px 0 6px 0`, and Copy HTML emitted a spurious muted `<mj-text>` block under the button — all while `#ctaMicrocopyCount` still read 0. The shared `stripQuillEmptyParagraphs` helper (already the single cleaning path for both `hasRichHtml` and `richTextToMjText`) now also strips the cursor span, any stray U+FEFF, and collapses inline wrappers left empty by that removal to a fixpoint, so formats armed together collapse regardless of nesting depth. It still deliberately keeps a bare `<p></p>` — only the whole-input emptiness check treats that as empty. Confirmed live in both a body editor and the CTA microcopy field, and against `lastHtml` (the string Copy HTML sends to the clipboard), not just the preview. New fixtures across `HAS_RICH_HTML_FIXTURES` (4 rows), `MICROCOPY_BLOCK_FIXTURES`, `CTA_BUTTON_PADDING_FIXTURES`, and `RICHTEXT_PARITY_FIXTURES`; all twelve pre-existing parity/emptiness rows pass unedited. `hasRichContent` shares the same predicate, so an empty body editor with an armed-but-unused format now correctly fails Copy HTML's required "body copy" check instead of silently exporting an email with no body.

## 2026-08-24 — Manually-inserted phone links no longer carry target/rel

### Fixed
- **Manually-inserted phone links shipped `target="_blank" rel="noopener noreferrer"` in compiled output (TASK-037).** Quill's Link blot stamps both attributes onto every anchor it creates, including `tel:` links from the link dialog's Phone segment. `richTextToMjText`'s `a[data-link-type="phone"]` pass only removed the `data-link-type` marker, so a `tel:` href reached SendGrid with `target="_blank"` — which can open a blank tab instead of raising the dial intent in some webmail clients. The pass now also strips `target` and `rel`. This changes compiled output for existing emails that contain a manually-inserted phone link — a fresh Copy HTML after upgrading will drop those two attributes from any such anchor. Auto-linked phone numbers, non-phone links, and every other anchor class are unaffected. New byte-parity fixture in `RICHTEXT_PARITY_FIXTURES` feeds the exact Quill-stamped markup and asserts the full emitted string carries neither attribute.

## 2026-08-24 — Link sanitizer enforces an explicit scheme allowlist

### Fixed
- **`PassthroughLink.sanitize` disabled Quill's link sanitizer entirely (TASK-036).** The override existed to let `tel:` links and `{{variable}}` merge tokens through the link dialog, but it returned every input unchanged — including `javascript:`, `data:`, and `vbscript:` hrefs, which the preview's injected click handler (`PREVIEW_LINK_HANDLER`) would `window.open` on click. `sanitize` now resolves a scheme from a control-character-stripped, lowercased probe of the input (closing the `java\tscript:` / `java\nscript:` whitespace-obfuscation bypass a naive `startsWith('javascript:')` check would miss) and rejects anything not on the new `LINK_SCHEME_ALLOWLIST` (`http:`, `https:`, `mailto:`, `tel:`, `sms:`) to `#`. Handlebars tokens (`{{...}}` / `{{{...}}}`), in-page `#` anchors, and scheme-less values (bare hosts, relative paths) still pass through unchanged, so every href shape the app itself produces — `buildLinkHref`'s URL/phone output, `DEFAULT_UNSUBSCRIBE`'s `{{{unsubscribe}}}` — is unaffected. New harness section "PassthroughLink.sanitize — link scheme allowlist" (`LINK_SANITIZE_FIXTURES`) covers both the deny and allow paths.

## 2026-08-18 — New tenant: Lerner and Rowe

### Added
- **Lerner and Rowe brand template** (`lernerRowe`). The SendGrid-hosted logo (536x193, normalized from `http://` to `https://` to avoid mixed-content blocking) ships with no baked-in whitespace, so the banner uses the `bannerHtml` pattern (like Keches lead outreach) — a padded div wrapping the centered logo at 322px (~1.66x source density) on the default white banner background. CTA in the sampled logo yellow `#FFF200` with black button text (white would fail contrast on yellow), shared microcopy/unsubscribe defaults, and the standard retained-client disclosure block with the firm's Phoenix address (2701 E Camelback Rd, Suite 140, Phoenix, AZ 85016). No new brand-config keys.

## 2026-08-13 — CTA microcopy centers under the button

### Fixed
- **CTA microcopy rendered flush-left instead of centered under the CTA button (TASK-033).** `buildMicrocopyBlock` never passed an alignment option to `richTextToMjText`, and neither the function's six original opts nor the head's `<mj-attributes>` mj-text rule set one, so the caption fell back to MJML's left default while the `mj-button` above it centered via MJML's own default — a short caption read as detached body copy instead of a button caption. `richTextToMjText` gained a seventh opt, `align` (default `null`, only emitted when non-null, always appended last so existing attribute-order fixtures are unaffected), and `buildMicrocopyBlock` now passes `align: 'center'`. Body-copy call sites (`bodyAboveQuill`, `bodyBelowQuill`) pass no `opts` and stay byte-identical. New fixtures in `MICROCOPY_BLOCK_FIXTURES` and `RICHTEXT_OVERRIDE_FIXTURES` cover the emission and the omission case respectively.

## 2026-08-13 — Module toggle factory gains a persistence opt-out; documentation anchor drift guard

### Changed
- **`createModuleToggle(id, label, defaultOn, onChange, persist = true)`** gained a 5th parameter; `persist: false` makes a toggle session-only (no localStorage read or write). The hand-rolled dark-mode switch was retired in favor of a factory call using this opt-out. CTA, Promo, and Test data callers are unaffected.

### Added
- **Test harness Section 16 "Documentation anchor drift guard."** Fetches README.md, CODE-PATTERNS.md, ARCHITECTURE.md, CLAUDE.md and index.html at runtime, extracts every grep-anchor, and asserts each resolves in index.html; also asserts README's Templates schema list names every live template key.
- README's Templates schema list reconciled with the live `templates` map (added `name`, `bannerHtml`, `bannerBackgroundColor`).

## 2026-08-12 — Dark mode preview: visible client caption

### Added
- **Dark-mode disclosure caption.** A muted one-line strip (`#darkNote`) directly above the preview names the client being simulated and what it does, sourced from `DARK_MODE_CLIENT_NOTES`. Shown only while Dark mode is on; updates on every client change. It replaces hover-only `title` attributes as the primary explanation — visible text is announced to screen readers and needs no mouse, which matters most for **Apple Mail**, where the correct behavior is "renders unchanged" and the explanation was the only thing distinguishing that from a broken toggle. The picker's `title` attributes now read from the same map, so hover detail and caption cannot drift.
- **Test harness Section 12** ("Dark-mode disclosure caption") — 4 fixtures covering per-client caption text, hidden-when-off, and live-click coverage of both mutation paths (the `#darkModeSwitch` toggle and the `#darkClientControl` picker), so a dropped `syncDarkNote()` call on either path fails loudly.

### Fixed
- **Overstated dark-mode chrome legibility.** The `.preview-stage.dark` surround is fully occluded at desktop widths (the iframe is `width: 100%` with no stage padding); it is only visible in the mobile viewport. The changelog bullet and the code comment that both claimed it made the Apple Mail no-op "read as a deliberate result" have been corrected, and the caption now carries that job at every viewport.

## 2026-08-12 — CTA microcopy + rich-text italics

Closes the `cta-microcopy` epic (IDEA-006, TASK-025 through TASK-028). CTA microcopy is a new optional field; the italics support and the `richTextToMjText` refactor it depends on are additive and byte-parity-gated for every existing call site.

### Added
- **Italics support in the shared rich-text toolbar.** `richToolbar`/`allowedFormats` (used by `bodyAboveQuill` and `bodyBelowQuill`) now include `italic`. `richTextToMjText` normalizes `<em>`/`<i>` with an explicit inline `font-style:italic;` so the formatting survives clients that ignore unrecognized inline tags — deliberately not mirrored onto `<strong>`, which already renders correctly with no inline style.
- **CTA microcopy field.** A third Quill instance, `ctaMicrocopyQuill`, lives inside `#ctaBody` (`#ctaMicrocopy`) — an optional one-or-two-sentence caption rendered directly beneath the CTA button. Its toolbar/formats (`microcopyToolbar`/`microcopyFormats`) are bold, italics, and link only — no lists. Because the field lives inside the CTA module, switching the **Call to action** toggle off hides it and omits the microcopy from output along with the button, without clearing what was typed.
- **`richTextToMjText(html, tpl, opts = {})`.** Added a third `opts` argument with six fields (`fontSize`, `color`, `linkColor`, `padding`, `blockMargin`, `convertTypedBullets`) so callers can style the emitted `<mj-text>` and override link coloring without touching the function body. Omitting `opts` reproduces the pre-existing body-copy output byte-for-byte — both body call sites (`bodyAboveQuill`, `bodyBelowQuill`) pass no `opts` and are pinned by a new harness parity section.
- **`buildMicrocopyBlock(html, tpl)`.** Pure helper that returns `''` for an empty microcopy editor, otherwise calls `richTextToMjText` with the brand's `ctaMicrocopyFontSize`/`ctaMicrocopyColor`, `linkColor` set to that same muted color (so links inside microcopy — including auto-linked phone numbers — stay muted instead of taking the brand accent), and `convertTypedBullets: false` (so a fine-print line starting with `*` or `-` stays literal instead of becoming a one-item bulleted list).
- **`ctaMicrocopyFontSize` / `ctaMicrocopyColor` brand keys.** Added to all eight brand configs, each resolving to the new shared defaults `DEFAULT_CTA_MICROCOPY_FONT_SIZE` (`'13px'`) and `DEFAULT_CTA_MICROCOPY_COLOR` (`'#6b6b6b'`) — per-brand override slots, not yet overridden by any brand.
- **Conditional `mj-button` padding.** `ctaButtonPadding(microcopyHtml)` tightens the button's bottom padding from `18px` to `6px` whenever microcopy is present, so the caption reads as attached to the button instead of floating below it; with no microcopy the padding is byte-identical to what shipped before this epic.
- **Live character count with no limit.** `plainTextLength` backs a `#ctaMicrocopyCount` hint under the field — guidance only, nothing is blocked or truncated.
- **Test harness Sections 13–15.** Section 13 covers the italics normalization and the widened toolbar/format config. Section 14 covers `richTextToMjText`'s default-parity guarantee (seven byte-comparison fixtures) plus the new `opts` style overrides. Section 15 covers CTA microcopy emission gating, the muted-link/no-typed-bullets behavior, the conditional button padding, and DOM guards confirming the toolbar carries no list buttons and that the link button routes through the shared link modal. (Renumbered from 11–13 by the dark-mode preview hardening epic — see the 2026-08-12 dark-mode caption entry above — to keep harness section numbers monotonic in source order.)

### Changed
- **Paste sanitization whitelist** now includes `italic` alongside `bold`, `link`, and `list` — pasted italic formatting survives instead of being stripped to plain text.

## 2026-08-11 — Dark mode preview simulation (Gmail / Outlook / Apple Mail)

Closes the `dark-mode-preview` epic (IDEA-005, TASK-021 through TASK-024). Preview-only — no change to `buildMjml()` output or the HTML produced by Copy HTML / View HTML.

### Added
- **Dark mode switch + client picker.** New `module-toggle` in the preview header (next to the Test data toggle) flips a preview-only dark-mode flag; a three-option `.seg-control` (Gmail / Outlook / Apple Mail) picks which client's behavior to simulate, shown only while the switch is on. Neither the switch nor the picker selection persists across reloads — deliberate, unlike the Test data toggle's `localStorage` persistence. (The switch was later rebuilt on the `createModuleToggle` factory with a persistence opt-out — see the 2026-08-13 "Module toggle factory gains a persistence opt-out" entry above.)
- **`applyDarkMode(html)`** runs after `applyTestData` and before `withPreviewLinkHandler` in the `srcdoc` chain (`withPreviewLinkHandler(applyDarkMode(applyTestData(result.html)))`) — after substitution so the simulation composes with live test data, before the link handler so the injected click-handler `<script>` is never a transform target. `lastHtml` — the source for **Copy HTML** and **View HTML** — is assigned directly from the compiler output before this step and is never passed through it, so the copied/exported HTML stays byte-identical regardless of dark-mode state.
- **`gmailDarkTransform`** simulates the Gmail iOS app: a CSS `invert(100%) hue-rotate(180deg)` filter on `<body>`, re-applied to `img`/`video`/`svg`, which cancels the body inversion so photos render correctly, plus an explicit inverted `<html>` background to close a canvas seam some browsers otherwise leave white. Chosen over Gmail web, which leaves the email body untouched entirely — simulating it would teach the marketer nothing.
- **`outlookDarkTransform`** simulates Outlook.com / OWA's selective contrast repair: inline background and text colors are remapped (light backgrounds darken, already-dark colors are left alone, dark text is lifted and contrast-checked against a simulated `#1b1b1b` surface). Chosen over Outlook desktop's full invert, which would look near-identical to the Gmail option and make the picker uninformative.
- **`appleMailDarkTransform`** simulates Apple Mail (macOS 12.4+ / iOS 13+), the only opt-in surface of the three. It classifies the compiled HTML via `detectAuthorDarkScheme` ('authored' / 'meta-only' / 'none') and, since this builder's compiler emits no `prefers-color-scheme` / `color-scheme` CSS today, renders the email **unchanged** — the faithful simulation of "nothing to opt into."
- **`.preview-stage.dark`** darkens the chrome around the iframe (`#1a1a1a`). Visible only in the mobile viewport — at desktop widths the iframe is 100% wide and covers it entirely.
- **Test harness Sections 8–10.** New predicate-fixture sections for the Gmail transform (marker injection, filter placement, canvas-seam fix, and a preview-only purity guard asserting `lastHtml` never carries the `EB-DARKSIM` marker regardless of toggle state); the Outlook transform (background/text remap, brand-color preservation, href/background-image safety); and the Apple Mail transform plus `detectAuthorDarkScheme`'s three-way classification, including a drift guard that fails loudly the moment `buildMjml()` starts emitting author dark-mode CSS — the signal to implement the transform's currently-unreachable `'authored'` branch.

## 2026-08-11 — Keller Postman lead outreach wordmark size

### Changed
- **`kellerPostmanLead` banner wordmark** enlarged from 36px to 48px — the text "Keller | Postman" header read too small against the navy band. Padding unchanged.

## 2026-07-21 — New brand: Keches Law Group (lead outreach)

### Added
- **`kechesLead` template config.** "Keches Law Group — Lead Outreach" brand. Banner is the firm's white horizontal logo (SendGrid CDN, 600×149) centered at 300px on a brand-blue `#245280` band via `bannerHtml`/`bannerBackgroundColor`. CTA color `#245280` (per brand guidelines). Lead-outreach disclosure copy ("You are receiving this email because you contacted…") with the firm's Bridgewater, MA address.

## 2026-04-29 — UI ENH-001: Form panel & preview top bar redesign

Implements the [Claude Design Handoff - UI ENH-001](Claude%20Design%20Handoff%20-%20UI%20ENH-001/README.md) spec. Recreates the design inside the existing single-file `index.html` — no React, no build step, no new dependencies. MJML pipeline, Quill editors, copy-HTML flow, raw-HTML modal, validation behavior, and tweak-mode protocol are all unchanged.

### Added
- **Form panel cards.** Wrapped the form into five `.seg` segments: meta (template + preheader, chrome-less) → Body above CTA (white) → Call to action (gray tint `#f7f7f8` / `#e0e0e2`) → Body below CTA (white) → Test data (amber tint `#fffaf0` / `#fde68a`). Type-only hierarchy via `.seg-title` (15px / 600) + small uppercase `.seg-tag` pills (`above CTA`, `below CTA`, `preview only`).
- **Segmented destination control.** Two-button `.seg-control` (Phone / URL variable) with monochrome inline SVG icons replaces the `<input type="radio" name="ctaType">` group. Buttons toggle `.active` + `aria-pressed`.
- **CTA preview chip.** Dashed-border `.cta-preview` block under the destination input renders the button live — text mirrors `#ctaText` (defaults to "Click Here" when empty), background reads the active template's `ctaBackgroundColor` and `ctaTextColor`, updated on `#ctaText` input and `#template` change. Initial paint via `updateCtaPreview()` at startup.
- **Crossfade on destination-type change.** When toggling Phone ↔ URL variable, `#ctaDestinationLabel`, `#ctaDestinationHint`, and the destination `placeholder` swap inside a single 120 ms `opacity` transition (`.fading` class). Skipped when the next text matches the current text so initial render and rapid double-toggles don't flicker.
- **Preview top bar segmented control + toggle switch.** `.seg-control` (Desktop / Mobile, monitor + phone SVGs) + 1×22px `.divider` + `.switch` for test data. Switch wires click and Space/Enter to flip `testDataEnabled`, persist to `localStorage`, sync `aria-checked` + `.on`, and call `scheduleRender()`.
- **`.btn-toolbar` / `.btn-toolbar.primary`** for View HTML and Copy HTML. SVG chevron + clipboard icons added; label wrapped in `<span class="label">` so flash states preserve the icon. `.copied` and `.error` (with shake animation) ported from the old `.btn-primary` rules.

### Changed
- **`getCtaType()`** reads `.seg-control button[data-cta-type].active` instead of `input[name="ctaType"]:checked`.
- **`flashCopyButton(btn, label, cls)`** updates `<span class="label">` if present (preserves the inline SVG); falls back to `textContent` for plain-text buttons (e.g. the modal's `#copyFromModal`). Without this, the first "Copied" / "Copy failed" flash would erase the new icons.
- **Viewport button query** repointed from `.vp-btn[data-vp]` to `.seg-control button[data-vp]`.
- **Test-data toggle** consolidated from two `.vp-btn[data-td]` buttons + `syncTestDataToggle()` into one `#testDataSwitch` element + `syncTestDataSwitch()` + `flipTestData()`.

### Removed
- `<h2>` headings throughout the form panel (`Template`, `Subject`, `Preheader`, `Body — above CTA`, `CTA`, `Body — below CTA`, `Test Data`) — replaced by `.seg-title` text inside cards. The orphan `<h2>Subject</h2>` (no associated input) is dropped entirely.
- Yellow `.note` callouts: the Subject "Reminder" and the Test Data "Preview only" explainer. Their information now lives in the `.seg-tag` pill and a single inline `.hint` line.
- CSS rules: `.radio-group`, `.viewport-toggle`, `.vp-btn` (+ hover/active variants), `.note`, global `h2` / `h2:first-of-type` / `.preview-header h2`. The modal's `<h2 id="htmlModalTitle">` is unaffected — `.modal-header h2` overrides text-transform and letter-spacing locally.
- `testDataButtons` query, `syncTestDataToggle()` function, the per-button event-binding loop, and the initial `syncTestDataToggle()` call.

## 2026-04-29 — Code cleanup pass

### Fixed
- **Phone auto-linker could silently skip matches.** `PHONE_REGEX` has the `/g` flag, which makes `.test()` stateful via `lastIndex`. Inside the `TreeWalker.acceptNode` callback, a successful `.test()` on one text node advanced `lastIndex` past the start of the next node — if that next node was shorter, its phone number was skipped. Now resets `PHONE_REGEX.lastIndex = 0` before each test.

### Removed (dead code)
- `.btn-secondary`, `.btn-secondary:hover`, `.btn-secondary.copied` CSS — no element in the markup ever had the class.
- `.btn-primary.error` and `.btn-primary.error:hover` CSS — the only `.btn-primary` is the modal's Copy button, and the modal flow never sets the `error` class (validation failure closes the modal; copy failure only flashes the label).
- Duplicate `escapeHtml` function — was byte-for-byte identical to `escapeXml`.

### Refactored
- Merged `escapeXml` and `escapeHtml` into a single `escapeHtml` helper. All 6 call sites updated.
- Extracted `wireSegControl(buttons, onChange)` to dedupe the active/aria-pressed wiring shared by the CTA-type and viewport segmented controls.

### Verified (no changes needed)
- MJML output already follows email-client best practices: explicit `margin` resets on paragraphs/lists, last-block margin zeroed to avoid doubling with `mj-text` padding, `target="_blank"` on web links but not `tel:` (iOS Mail breaks the dial intent on `_blank`), Quill's `<ol data-list="bullet">` quirk normalized to semantic `<ul>`/`<ol>`, and Apple format-detection meta + `a[x-apple-data-detectors]` overrides in place to stop iOS auto-linking dates/addresses with its own styles.
