---
id: IDEA-012
type: FEATURE
status: answered
created: 2026-10-12T00:00:00Z
epics: [newsletter-layout]
slices:
  - title: "Newsletter layout shell and fixed wrapper"
    description: "Add layout: 'newsletter' with isNewsletterLayout(), a newsletter config object on the first entry (Lerner & Rowe newsletter), and a pure buildNewsletterMjml(tpl, content) fed by readNewsletterContent(), dispatched from buildMjml(). Wrapper renders the utility row (*|ARCHIVE|* plus an editable Spanish URL), masthead band with optional issue label, the 11-state top nav, and the legal footer (bottom nav, multi-state disclaimer, 5 office links, 'Lawyer Advertising Material', *|UNSUB|*, copyright/site/phone). templateFormLayout() hides the CTA and both body segments, and adds a newsletter segment. Config holds the state/office URLs, a placeholder black-band logo and the 7 social icon placeholders."
    value_statement: "Produces a valid, Moosend-ready newsletter frame with all compliance and footer content, even with zero blocks."
  - title: "Block list engine (add, remove, reorder, duplicate)"
    description: "In-memory ordered array of {id, type, props}. An 'Add section' control with a type picker. Per-block cards with move up/down, remove and duplicate. The form is rendered from the array. One Quill instance is created per rich-text field on mount and dropped on removal or re-render. Preview re-renders on every change."
    value_statement: "Lets the marketer assemble a different section order each month, which is the core reason for this layout."
  - title: "Article block (4 layouts), section header, intro letter"
    description: "Article is one block type with a layout setting (image top 598x336, image left 268x179, image right, compact no image), plus kicker, headline, rich-text body, and an optional button or text link. Section header is a yellow bar with a label. Intro letter has a hero (600x338), eyebrow, headline and two rich-text paragraphs. Image URLs are pasted. An empty URL gives the dashed placeholder at block size in preview and output, with a non-blocking 'N blocks have no image' warning."
    value_statement: "Covers the bulk of a monthly issue's content and proves the block engine end to end."
  - title: "Harness tests for the pure builder"
    description: "Add Ctrl+Shift+T fixtures for block ordering, empty-block omission, escaping, *|ARCHIVE|*/*|UNSUB|* passing through untouched, and placeholder rendering. Also check the MJML compiles with no errors, following the compileLh / compileReferral pattern."
    value_statement: "Locks the pure-builder contract before more block types pile on."
  - title: "Stat strip and promo band"
    description: "Stat strip has 3 x number + label, grouped so they stay on one row on mobile. Promo band has an optional 600x200 image, headline, line and button."
    value_statement: "Adds the two data-and-offer blocks, with the mobile-grouping constraint isolated in one slice."
  - title: "CTA band, social row, trust band"
    description: "Yellow CTA band (headline, line, button). Social row (headline, line, 7 fixed icon links from config). Black trust band (tagline, 2 proof points, button, fixed phone)."
    value_statement: "Completes the Direction C block set so an entire issue can be built."
  - title: "Draft save/load as JSON"
    description: "Download the block array, wrapper overrides (issue label, Spanish URL) and preheader as a JSON file. Upload to restore it, with schema-version and unknown-type validation and a humanized error."
    value_statement: "Lets a marketer resume or reuse a multi-section newsletter even though email content is otherwise session-only."
  - title: "Docs and Mac bundle refresh"
    description: "In the same commits as each behavior change: dated CHANGELOG entries, ARCHITECTURE.md (Major Components and Data Model, including the new JSON file and the in-memory block array), CODE-PATTERNS.md, the README template schema, and a refresh of EmailBuilder-Mac/index.html from the root index.html."
    value_statement: "Meets the repo's 'behavior changes ship with their docs' convention."
open_questions:
  - question: "How should existing SendGrid-oriented UI behave for a Moosend template?"
    context: "The preheader hint says 'Subject line is set in SendGrid' (index.html:661). The preview runs applyTestData() (Handlebars token resolution), and the Mailchimp-merge-tag notice mentions SendGrid. This output goes to Moosend, where *|TAG|* tokens must survive and a Handlebars pass must not touch them. Nothing is said about whether the hint, the test-data panel or the paste destination text should change."
    candidates:
      - "Leave the hints as they are; only confirm *|..|*, which Handlebars ignores, survives"
      - "Make the hint text depend on a per-template destination field (sendgrid | moosend)"
      - "Hide the test-data panel for newsletter templates"
    answer: "Destination-aware hints via a per-template destination field (sendgrid | moosend) that drives the preheader and copy hints; for Moosend/newsletter templates the test-data panel is hidden as well."
  - question: "Which pre-copy validations apply to this layout?"
    context: "runCopyAction() validates required fields and the CTA module is hidden for this layout. Decide whether anything is required (preheader, at least one block, no empty headline) and whether placeholder logo/icon assets block the copy. Letterhead has a placeholder-logo check at index.html:8072 that could be the model."
    candidates:
      - "Non-blocking warnings only, matching the 'N blocks have no image' rule"
      - "Block copy on a placeholder wrapper logo or icons, warn on blocks"
      - "Require at least one block plus a preheader"
    answer: "Warnings only. Nothing blocks Copy HTML; placeholder images, placeholder wrapper assets and empty blocks each add a non-blocking line to #warn."
  - question: "What happens when a block has required text empty (headline, button label without URL, etc.)?"
    context: "'Empty-block omission' is a test target but the omission rule per block type is not defined. Options include omitting the whole block when all props are empty, omitting only empty sub-elements, or omitting a button when either label or URL is missing."
    candidates:
      - "Omit the block only if all text props are empty; omit a sub-element when its own value is empty"
      - "Omit the block if its primary field (headline or label) is empty"
    answer: "Drop only the empty parts. A block is omitted only when every text field is empty; inside a block an empty kicker, headline or body is left out; a button renders only when both label and URL are set."
  - question: "Is the stat strip's mobile grouping achieved with an mj-group, and is Outlook desktop rendering acceptable?"
    context: "'Stay on one row on mobile' implies mj-group or a table. This must be verified against mjml-browser 4.15.3 output, and compared with the table-based referral builders that avoid mj-section for Outlook fidelity."
    answer: "Resolved by Claude: use mj-group (a core MJML component bundled in mjml-browser; Outlook desktop gets a nested table). Confirm with a harness fixture in the stat-strip slice."
  - question: "Where does the state-nav and office-link URL config live and is per-issue override needed?"
    context: "Config defaults to lernerandrowe.com per the settled facts. Open point is whether any URL besides 'Ver en Español' and the issue label is editable in the form, and whether that override is saved in the draft JSON."
    candidates:
      - "Only the Spanish URL and issue label are editable; the rest is config"
      - "Add an advanced 'wrapper overrides' group for all nav URLs"
    answer: "Resolved from the user's earlier direction: only the Spanish URL and the issue label are editable in the form; all state-nav and office URLs stay in template config. Both editable fields are saved in the draft JSON."
  - question: "What is the draft JSON schema and versioning policy, and should loading replace or merge?"
    context: "Drafts are the only persistence for email content. A schema version field and a rule for blocks of unknown type or malformed props are needed so old drafts do not break after block types change."
    candidates:
      - "{version, templateKey, preheader, wrapper, blocks[]}; load replaces everything after a confirm"
      - "Same schema; load appends blocks to the current list"
    answer: "Schema {version, templateKey, preheader, wrapper, blocks[]}. Load replaces template, preheader, wrapper fields and the whole block list; a confirm dialog appears only when the current block list is non-empty. Unknown block types or malformed props are rejected with a humanized error."
  - question: "Does the block list need undo, a collapse/expand per card, or drag reordering?"
    context: "Brief specifies move up/down only. A 10 to 15 block form with a Quill editor per rich-text field gets long, and the brief does not say whether cards collapse."
    candidates:
      - "Move up/down only; cards always expanded"
      - "Move up/down plus collapse/expand per card"
    answer: "Move up/down, remove and duplicate only. Cards are always expanded; no collapse, undo or drag."
  - question: "What rich-text subset applies per field (bold/italic/link, lists?) and are Handlebars tokens still allowed?"
    context: "richTextToMjText(html, tpl, opts) is shared with the body editors. The Quill link allowlist (LINK_SCHEME_ALLOWLIST) must also accept Moosend *|TAG|* links, if marketers will put tags in body links. Check how that sanitizer treats '*|'."
    answer: "Resolved from code: PassthroughLink.sanitize (index.html:2650) returns any schemeless value raw, so *|TAG|* links pass through untouched. Rich-text fields use the existing richToolbar subset (bold, italic, link, ordered/bullet lists) through a shared Quill factory. Handlebars tokens still pass the sanitizer but are not used for Moosend output."
  - question: "Is the Moosend archive link (*|ARCHIVE|*) acceptable in the in-app preview?"
    context: "withPreviewLinkHandler intercepts clicks in the preview iframe. The tag will appear as a literal href; confirm the preview should neutralize or annotate it rather than navigate."
    answer: "Resolved from code: the preview would window.open the literal tag (index.html:7444-7455). Preview-only substitution maps *|ARCHIVE|* and *|UNSUB|* to an inert '#moosend-preview' anchor, the same approach as the seeded '#unsubscribe-preview'. Copied HTML keeps the raw tags."
assumptions:
  - assumption: "The 'newsletter' layout can follow the letterhead/referral pattern: a new isNewsletterLayout() predicate, a tpl.newsletter config object, a dispatch line in buildMjml() before the standard path, and a new branch in templateFormLayout()."
    confidence: high
    validation: "Confirmed at index.html:3313-3317 (dispatch) and 8387-8407 (templateFormLayout, which today special-cases only referral and headline/signoff for letterhead). templateFormLayout will need new return fields (e.g. newsletterSegHidden) and the sync function at ~8411 needs a matching els entry."
  - assumption: "Per-block Quill instances can be created and destroyed without a global registry change. Only three Quill editors exist today (bodyAboveQuill, bodyBelowQuill, ctaMicrocopyQuill), constructed with new Quill('#id', ...) at index.html:2668-2691, so a reusable factory must be extracted that applies the same PassthroughLink patch, toolbar and modules."
    confidence: medium
    validation: "Read the Quill construction at index.html:2660-2700 and check what is configured globally (formats, clipboard, paste handling, change listeners that call render())."
  - assumption: "buildNewsletterMjml can stay pure if readNewsletterContent() snapshots the block array and Quill innerHTML, mirroring readLetterheadContent() and readReferralContent()."
    confidence: high
    validation: "Check index.html:3416 and 3624 to confirm the content-snapshot contract the harness fixtures feed."
  - assumption: "Moosend tags *|ARCHIVE|* and *|UNSUB|* are plain text in an href and pass through escapeHtml() and mjml2html() unchanged, since the characters * | contain nothing escapable."
    confidence: medium
    validation: "Add a harness fixture and diff compiled output. Also check whether mjml-browser or any post-compile step (e.g. Outlook conditionals, applyTestData Handlebars compile) alters them, and whether the Mailchimp merge-tag detector near index.html:2231 (which flags *|MERGE|* in partner mode) is partner-mode-only."
  - assumption: "referralImage/referralPlaceholder can be reused for arbitrary sizes (598x336, 268x179, 600x200, 600x338) even though they carry the REFERRAL_SANS font constant and a pale blue (#EEF1F6) fill."
    confidence: medium
    validation: "Both take width/height and a style options object (border, color, round, fluid), so sizes work. Placeholder fill color and font are hardcoded and may not suit the LR black/yellow card design, so a small parameterization or wrapper may be needed (the placeholder carries a trusted-HTML label)."
  - assumption: "buildCtaBlock(cta, tpl) can be reused for in-block buttons if each block's button is mapped to {on, text, href, isPhone, microcopyHtml} and the template supplies ctaBackgroundColor/ctaTextColor."
    confidence: medium
    validation: "buildCtaBlock reads tpl.ctaBackgroundColor and tpl.ctaTextColor (index.html:3302-3311) and emits an mj-button. Yellow CTA band and black trust band likely need inverted per-block colors, so a per-block color override or a dedicated button builder may be required."
  - assumption: "createModuleToggle (index.html:8319) is usable for optional per-block parts (e.g. article button) with persist: false, since toggle ids are tied to localStorage keys emailBuilder.module.<id> and per-block instances must not persist."
    confidence: medium
    validation: "Factory signature takes (id, label, defaultOn, onChange, persist); instance-per-block is fine with persist false. Check that nothing else needs the toggle registered globally and that the 'six module toggles' count in docs is not asserted by the harness."
  - assumption: "The existing 'localStorage / session-only' rule means JSON draft files are the only new persistence and no localStorage keys are added."
    confidence: high
    validation: "Matches the brief. If the block list were also autosaved, CLAUDE.md's docs rule and ARCHITECTURE Data Model bullets would need further updates."
  - assumption: "The Ctrl+Shift+T harness fixtures are plain in-file functions run from the harness table (index.html ~4065) and can accept new pure-builder tests in the style of compileLh/compileReferral."
    confidence: high
    validation: "Harness helper patterns at index.html:5828 and 6155 show mjml2html(builder(tpl, content), { validationLevel: 'soft' }). Also check the anchor-drift guard around index.html:5751-5763, which parses README/ARCHITECTURE anchors and may need new 'grep' anchors to resolve."
  - assumption: "A single index.html remains workable at this size. The block editor adds substantial JS to a file that is already roughly 8,800 lines, with no build step."
    confidence: medium
    validation: "Consistent with CLAUDE.md ('entire app lives in one file'). A split would contradict project conventions, so none is proposed."
  - assumption: "Mac bundle snapshot (EmailBuilder-Mac/index.html) must be manually refreshed from root index.html in the same commits."
    confidence: high
    validation: "Documented in CLAUDE.md Layout section."
  - assumption: "Library errors for the draft loader (JSON.parse failures) and any mjml compile errors must go through a humanize function per the CLAUDE.md convention, not show raw messages."
    confidence: high
    validation: "Follow humanizeTemplateError (index.html:4036) and the render() error path near index.html:8057."
research_recommendation: not_needed
research_rationale: "Layout pattern, Quill, MJML and the harness are all in-repo; the only external check (mj-group behavior in mjml-browser 4.15.3, Moosend tag passthrough) can be verified directly with harness fixtures."
---

# Lerner & Rowe monthly newsletter layout (block-based, Moosend)

## Raw Input

> Lerner & Rowe monthly newsletter layout for the Email Builder, sent out of Moosend (not SendGrid). Add a generic `layout: 'newsletter'` template kind (first entry: Lerner & Rowe newsletter) built as a fixed wrapper plus repeatable, reorderable content blocks the marketer adds via an "Add section" button, because the number and order of sections changes every month. Design is settled: Claude Design "Direction C: Card system" (reference PNG at C:\Users\brand\Downloads\lerner-rowe-direction-c-card-system.png; summary in project memory `lr-newsletter-design`). Off-white canvas, white bordered cards, black #000306 masthead band with the logo, yellow #FFF200 accents, letter-spaced caps kickers, Arial stack.
>
> Fixed wrapper (template config, not blocks): utility row (View in browser = Moosend `*|ARCHIVE|*`, editable "Ver en Español" URL), masthead with optional per-issue label, top state nav (11 states, URLs in config), legal footer with bottom nav, multi-state disclaimer, 5 office links, "Lawyer Advertising Material", Moosend `*|UNSUB|*`, copyright/site/phone.
>
> Repeatable block types: section header (yellow bar + label), intro letter (hero 600x338, eyebrow, headline, 2 paragraphs rich text), article (ONE block with a layout setting: image top 598x336 / image left 268x179 / image right / compact no image; kicker, headline, body rich text, optional button label + URL or text link), stat strip (3 x number + label, grouped so they stay on one row on mobile), promo band (optional 600x200 image, headline, line, button), yellow CTA band (headline, line, button), social row (headline, line, 7 fixed icon links), black trust band (tagline, 2 proof points, button, fixed phone).
>
> Architecture: follow the existing layout pattern (pure `buildNewsletterMjml(tpl, content)` fed by a content snapshot, dispatched from `buildMjml()`; `templateFormLayout()` hides the standard Body/CTA segments for this layout). Block state is an in-memory ordered array of {id, type, props}; the form is rendered from that array with per-block cards (move up/down, remove, duplicate) and a Quill editor created per rich-text field on mount and dropped on removal; reuse `richTextToMjText`, `buildCtaBlock`, `referralImage`/`referralPlaceholder`, `createModuleToggle`. Images are URLs pasted by the marketer (no upload); an empty URL renders the dashed placeholder in preview AND output at the block's size, plus a non-blocking "N blocks have no image" warning. Black-band logo and the 7 social icons start as placeholder assets in config.
>
> Also: draft save/load of the newsletter as a JSON file download/upload (no backend; email content is otherwise session-only).
>
> Harness (Ctrl+Shift+T) tests for the pure builder: block ordering, empty-block omission, escaping, Moosend tags pass through untouched, placeholder rendering. Docs in the same commits: CHANGELOG, ARCHITECTURE (Major Components + Data Model), CODE-PATTERNS, README template schema, Mac bundle snapshot refresh.
>
> Suggested phasing: (1) layout + wrapper + block list add/remove/reorder/duplicate + Article (all 4 layouts) + section header + intro letter + harness tests; (2) stat strip, promo band, CTA band, social row, trust band; (3) draft save/load JSON.
>
> Out of scope: SendGrid tokens, image upload, any backend, changes to the existing LR promo templates.
>
> Additional settled facts (treat as answered, do not raise as open questions): the Moosend tags in use are exactly `*|ARCHIVE|*` and `*|UNSUB|*` (confirmed from the live campaign HTML); "Update preferences" is dropped; missing images and assets keep a placeholder; state and office URLs live in config and default to lernerandrowe.com; the existing Oct 8 letterhead work is already committed on main (7d45ad6).

## Grounding

All paths are in `C:\Users\brand\Documents\Claude Apps\EmailBuilder\`.

- `index.html:1146` `const templates` is the per-brand map. Existing `layout:` entries: `'referral'` at lines 1188 and 1292, `'letterhead'` at 1492 and 1535 (`sweeneyMerrigan`, `lernerRoweV2`). Each layout entry carries its own config object (`referral`, `letterhead`).
- `index.html:3313-3317` `buildMjml()`: reads `templates[els.template.value]`, then dispatches `isReferralLayout` then `isLetterheadLayout` to a pure builder fed by a content reader. The newsletter dispatch goes here.
- `index.html:3377` `isReferralLayout`, `3618` `isLetterheadLayout`: the predicate pattern to copy.
- `index.html:3416` `readReferralContent()` and `3624` `readLetterheadContent()`: DOM-to-snapshot readers. `3496` `buildReferralMjml(tpl, content)` and `3675` `buildLetterheadMjml(tpl, content)`: the pure builders. `3263` `buildMjmlHeadPreamble(preheader, promoJsonLd)` is shared by all layouts.
- `index.html:3382` `isPlaceholderAsset(url)`: true for empty or `REPLACE_`-prefixed URLs. This is the existing placeholder predicate and fits "empty URL means placeholder".
- `index.html:3435` `referralPlaceholder(label, width, height, {border, round, color, fluid})` and `3444` `referralImage(url, alt, width, height, fluid)`: image and placeholder helpers. Placeholder background (#EEF1F6) and font (`REFERRAL_SANS`) are hardcoded.
- `index.html:3302` `buildCtaBlock(cta, tpl)`: emits `mj-button` using `tpl.ctaBackgroundColor`/`ctaTextColor`; `3033` `richTextToMjText(html, tpl, opts)`; `2896` `escapeHtml`.
- `index.html:2668-2691`: the three Quill instances (`bodyAboveQuill`, `bodyBelowQuill`, `ctaMicrocopyQuill`). Per-block editors need a factory extracted from this setup (link sanitizer `PassthroughLink`, `LINK_SCHEME_ALLOWLIST` per ARCHITECTURE.md).
- `index.html:8319` `createModuleToggle(id, label, defaultOn, onChange, persist = true)`: storage keys `emailBuilder.module.<id>`, the `persist` flag lets per-block toggles avoid localStorage.
- `index.html:8387` `templateFormLayout(tpl, calloutOn, stepsOn)` (pure), `8411` `syncTemplateFormLayout()`, `8428` `applyTemplateLayout()`, `8438` `seedLetterheadDefaults`: form-segment control to extend for the newsletter.
- `index.html:8057` render path (`mjml2html` then errors), `8072` the letterhead placeholder-logo check in render: the model for the non-blocking "N blocks have no image" warning via `#warn`.
- `index.html:4036` `humanizeTemplateError`: required for the draft loader and any library error, per CLAUDE.md.
- `index.html:996-1008` harness container and the `mjml2html` import; harness fixture table starts ~`4065`. Existing compile helpers: `compileReferral` (5828) and `compileLh` (6155) call `mjml2html(builder(...), { validationLevel: 'soft' })`. Anchor-drift fixtures around 5751-5763 check the docs' grep anchors, so new docs anchors need to resolve.
- `index.html:661`: the preheader hint says 'Subject line is set in SendGrid, not here'. `index.html:7403` `applyTestData` runs a Handlebars pass in preview. Both are SendGrid-flavored and sit on the newsletter path.
- `ARCHITECTURE.md` sections: Major Components / Layers (line 21; already documents referral and letterhead layout, pipeline, UI controls) and Data Model (line 43). Both need updating per the CLAUDE.md docs convention. `CODE-PATTERNS.md`, `README.md`, `CHANGELOG.md` also need entries.
- `EmailBuilder-Mac/index.html`: the manually refreshed snapshot copy (`EmailBuilder-Mac/` also holds `Email Builder.command` and `README.txt`).
- Prior idea/epic history lives in `.soloflow/` (e.g. `.soloflow/archive/ideas/IDEA-003.md` for module-toggle). Project memory notes the module toggle must stay a reusable factory and that new brands should try new header layouts.

## Slices

1. **Newsletter layout shell and fixed wrapper.** New `isNewsletterLayout`, `tpl.newsletter` config (colors #000306, #FFF200, off-white canvas, Arial stack, logo placeholder, 7 social icon placeholders, 11 state nav items, 5 office links, disclaimer text, copyright/site/phone), `buildNewsletterMjml(tpl, content)` and `readNewsletterContent()`. The wrapper alone must compile with zero blocks. `templateFormLayout()` hides CTA and both body segments.
2. **Block list engine.** Array of `{id, type, props}`; add-section picker; card chrome (move up/down, remove, duplicate); per-field Quill mount and teardown; re-render hooks.
3. **Article (4 layouts), section header, intro letter.** Article layout setting: image-top 598x336, image-left 268x179, image-right, compact (no image). Optional button (label+URL) or text link. Intro letter hero 600x338. Empty image URL gives a dashed placeholder at block size in preview and output, with a non-blocking count warning.
4. **Harness tests.** Block ordering, empty-block omission, escaping, Moosend tag passthrough, placeholder rendering, MJML compile with no errors.
5. **Stat strip and promo band.** Strip keeps 3 columns on one row on mobile. Promo image optional at 600x200.
6. **CTA band, social row, trust band.** Yellow CTA band; social row with 7 fixed icons; black trust band with fixed phone.
7. **Draft save/load JSON.** Download/upload with version field and validation; humanized errors.
8. **Docs and Mac bundle.** Done in the same commits as the behavior they describe.

Phasing per the brief: (1) slices 1-4; (2) slices 5-6; (3) slice 7. Slice 8 runs throughout.

## Open Questions

1. **SendGrid-flavored UI on a Moosend template.** The preheader hint (line 661), the Handlebars test-data pass in preview (`applyTestData`, 7403), and SendGrid references in notices may mislead or interfere. Candidates: leave as is; per-template destination field; hide test-data panel.
   **Answer:** Destination-aware hints via a per-template `destination` field (`sendgrid` | `moosend`) that drives the preheader and copy hints; for Moosend/newsletter templates the test-data panel is hidden as well.
2. **Pre-copy validation.** Which of preheader, at least one block, placeholder wrapper assets block copy versus warn. Candidates: warnings only; block on placeholder wrapper assets; require preheader plus one block.
   **Answer:** Warnings only. Nothing blocks Copy HTML; placeholder images, placeholder wrapper assets and empty blocks each add a non-blocking line to `#warn`.
3. **Empty-block omission rule.** Needed to define the harness test. Candidates: omit if all text props empty; omit if the primary field is empty.
   **Answer:** Drop only the empty parts. A block is omitted only when every text field is empty; inside a block an empty kicker, headline or body is left out; a button renders only when both label and URL are set.
4. **Stat strip mobile grouping.** `mj-group` versus a table; verify in mjml-browser 4.15.3 and acceptable Outlook rendering.
   **Answer:** Resolved by Claude: use `mj-group` (core MJML component bundled in mjml-browser; Outlook desktop gets a nested table). Confirm with a harness fixture in the stat-strip slice.
5. **Which wrapper URLs are editable.** Only the Spanish URL and issue label, or all nav URLs, and whether overrides are saved in the draft.
   **Answer:** Resolved from the user's earlier direction: only the Spanish URL and the issue label are editable; all state-nav and office URLs stay in template config. Both editable fields are saved in the draft JSON.
6. **Draft JSON schema, versioning, load semantics.** Replace versus append; unknown-type handling.
   **Answer:** Schema `{version, templateKey, preheader, wrapper, blocks[]}`. Load replaces template, preheader, wrapper fields and the whole block list; a confirm dialog appears only when the current block list is non-empty. Unknown block types or malformed props are rejected with a humanized error.
7. **Block-card ergonomics.** Move up/down only versus collapse/expand; long forms with many Quill instances.
   **Answer:** Move up/down, remove and duplicate only. Cards are always expanded; no collapse, undo or drag.
8. **Rich-text subset and tag-safe links.** Whether `*|TAG|*` can appear in body links, and how the `LINK_SCHEME_ALLOWLIST` sanitizer treats it.
   **Answer:** Resolved from code: `PassthroughLink.sanitize` (index.html:2650) returns any schemeless value raw, so `*|TAG|*` links pass through untouched. Rich-text fields use the existing `richToolbar` subset (bold, italic, link, ordered/bullet lists) through a shared Quill factory. Handlebars tokens still pass the sanitizer but are not used for Moosend output.
9. **Preview behavior for `*|ARCHIVE|*`.** How `withPreviewLinkHandler` should treat the literal tag href when clicked.
   **Answer:** Resolved from code: the preview would `window.open` the literal tag (index.html:7444-7455). Preview-only substitution maps `*|ARCHIVE|*` and `*|UNSUB|*` to an inert `#moosend-preview` anchor, the same approach as the seeded `#unsubscribe-preview`. Copied HTML keeps the raw tags.

## Assumptions

- Layout pattern (predicate, config, dispatch, `templateFormLayout`) carries over directly. Confidence: high. Validated by reading `buildMjml` and `templateFormLayout`.
- Per-block Quill needs a factory extracted from the three hard-coded constructors. Confidence: medium. Validate against lines 2660-2700 and their change listeners.
- `buildNewsletterMjml` stays pure via a snapshot reader. Confidence: high.
- Moosend tags survive escapeHtml and mjml2html unchanged. Confidence: medium. Validate with a harness fixture and check post-compile steps (Handlebars test-data pass, link handler, partner-mode-only Mailchimp merge-tag notice).
- `referralImage`/`referralPlaceholder` work at the new sizes, but placeholder fill color and font are hardcoded to the referral look. Confidence: medium. May need a small parameterization.
- `buildCtaBlock` reuse needs per-block color inversion for the yellow and black bands. Confidence: medium.
- `createModuleToggle` with `persist: false` serves per-block optional parts. Confidence: medium.
- JSON drafts are the only new persistence; no new localStorage keys. Confidence: high.
- Harness fixtures can take new pure-builder tests in the compileLh/compileReferral style, and docs anchors must satisfy the anchor-drift guard. Confidence: high.
- Single-file `index.html` stays the architecture despite growth. Confidence: medium.
- Mac bundle snapshot refresh is manual and required. Confidence: high.
- Library errors (draft JSON parse, MJML) must be humanized. Confidence: high.
