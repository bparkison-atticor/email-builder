---
id: IDEA-014
type: FEATURE
status: answered
created: 2026-10-28T00:00:00Z
epics: [turndown-templates]
slices:
  - title: "Turn-down layout skeleton + L&R entry (variant A, static copy)"
    description: "Add layout key 'turndown', isTurndownLayout(), a new template entry (e.g. lernerRoweTurnDown, 'Lerner & Rowe (LR) - ENG - Turn Down') and buildTurndownMjml. It reuses the L&R v2 letterhead chrome (header table, 2px/1px rules, sign-off, unsubscribe, disclosure) and renders opening / panel / closing rows. Panel is variant A (Case type, Injured party, Status) with the 4 class hooks and the 5 mobile rules inside the single max-width:480px block. buildMjml dispatches to it."
    value_statement: "Delivers a pasteable, mobile-stacking turn-down email for the self-recipient case, the most common variant, and establishes the reusable layout."
  - title: "Form wiring: hide CTA/headline/optional modules; editable opening, scope and closing copy seeded with defaults"
    description: "Extend templateFormLayout/syncTemplateFormLayout and applyTemplateLayout so the turndown layout hides CTA, Headline, Callout, Steps and Newsletter segments and shows body-above (opening), a new scope-paragraph field, body-below (closing) and Sign-off (seeded 'Take care,'). Seed default copy from the template entry (turndown.defaults). Relabel the body tags (e.g. 'opening' / 'closing')."
    value_statement: "Marketers can edit the copy that legitimately varies per send without touching the panel or chrome, and cannot accidentally add a CTA to a turn-down."
  - title: "Recipient toggle (A self / B on behalf) with Relationship row and swapped defaults"
    description: "Add a recipient toggle that adds/removes the Relationship row between Injured party and Status and swaps default copy for opening, scope, closing (and the title if applicable). Merge tokens stay raw ({{Client.FirstName}}, {{CaseType.FriendlyName}}, {{InjuredParty.First}}, {{InjuredParty.Relationship}})."
    value_statement: "One template entry covers both reference files (turndown-A / turndown-B) instead of two near-duplicate entries."
  - title: "Editable preheader seeded with the reference text"
    description: "Seed #preheader with 'This applies only to this case. Any other case or consultation with us is not affected.' when a turn-down template is selected and the field is empty (same policy as seedLetterheadDefaults). Emitted through the shared buildMjmlHeadPreamble / mj-preview path."
    value_statement: "Inbox preview text reinforces the scope message while remaining under marketer control."
  - title: "Brand-token config so the next brand is a config entry"
    description: "Move panel colors/fonts/labels onto the template entry (turndown.* mapping to letterhead.colors accent/canvas/muted/ink, panel label width, status copy, sign-off, signature lines) so a second brand adds only a template entry."
    value_statement: "Makes the next brand's turn-down template mostly configuration, as requested."
  - title: "Harness coverage + docs + reference fixtures"
    description: "Add Ctrl+Shift+T checks (picker entry, config shape, panel hooks, five mobile rules inside the single 480px block, variant B row order, form layout hiding, buildMjml dispatch). Add a dated CHANGELOG.md entry and update ARCHITECTURE.md bullets (Major Components, Data Model) in the same commit. Optionally commit the reference HTML/screenshots under fixtures/."
    value_statement: "Locks in structural parity and satisfies the CLAUDE.md docs-with-behavior convention."
open_questions:
  - question: "When the marketer flips the A/B recipient toggle after editing copy, should edited opening/scope/closing be overwritten with the other variant's defaults, or kept?"
    context: "Existing seeding (seedLetterheadDefaults, seedReferralDefaults) only fills EMPTY fields so it never overwrites typed copy. The variant swap is the opposite requirement: the A and B defaults differ in wording ('your' vs 'for {{InjuredParty.First}}'). Keeping edited copy could leave variant-A wording under a B panel."
    candidates:
      - "Always overwrite all copy fields with the new variant's defaults on flip"
      - "Overwrite only fields still equal to the previous variant's default; keep edited ones"
      - "Overwrite after a confirm prompt if any field was edited"
      - "Never overwrite; flip only changes the panel row and shows a hint to review copy"
    answer: "Always overwrite all copy fields with the new variant's defaults on flip"
  - question: "Should the A/B toggle state and edited copy persist in localStorage?"
    context: "Per ARCHITECTURE.md, form field values (preheader, signoff, headline, callout copy) are NOT persisted; only module toggles (createModuleToggle, 'emailBuilder.module.*' keys) and test data are. A toggle built with createModuleToggle persists by default (persist = true) unless disabled. Persisting a recipient variant across sessions could surprise a marketer. Any new read/write of localStorage also triggers the CLAUDE.md docs rule."
    candidates:
      - "Do not persist; variant resets to A on load (matches other form state)"
      - "Persist the variant toggle only (createModuleToggle default); copy not persisted"
      - "Persist both variant and edited copy"
    answer: "Do not persist; variant resets to A on load (matches other form state)"
  - question: "Should the recipient control be implemented with the existing createModuleToggle factory or a new two-state control?"
    context: "Memory note says module toggles must be a reusable factory/class (IDEA-003, CTA-first). The recipient choice is a binary toggle but not a module enable/disable, so it may not fit createModuleToggle (index.html ~line 10602) semantics."
    candidates:
      - "Reuse createModuleToggle with relabeled on/off meaning"
      - "Segmented two-option control (radio-style) added as a new small helper"
      - "Extend createModuleToggle to support labeled two-state mode"
    answer: "Reuse createModuleToggle with relabeled on/off meaning"
  - question: "How does the editable scope paragraph handle bold? The reference wraps the first sentence in <strong>."
    context: "Body editors are Quill fields converted by richTextToMjText (~line 3285), which supports bold. The scope paragraph needs its own editing surface inside the panel (custom padding 14px 0 0 0, rule above). A plain textarea cannot carry <strong>; a third Quill instance can but adds weight."
    candidates:
      - "Third Quill editor (bold supported), seeded with the <strong> first sentence"
      - "Plain textarea; the builder auto-bolds the first sentence"
      - "Plain textarea with two fields: bold lead sentence + remainder"
    answer: "Third Quill editor (bold supported), seeded with the <strong> first sentence"
  - question: "Should the <title> follow the variant ('Update on your {{CaseType.FriendlyName}} case' vs '...case for {{InjuredParty.First}}')?"
    context: "buildMjmlHeadPreamble emits no mj-title, so current letterhead output has MJML's default empty title. The reference files set a title per variant. Needs a decision whether to add mj-title for this layout only."
    candidates:
      - "Emit mj-title per variant from template defaults, not editable"
      - "Emit a fixed mj-title and ignore the variant"
      - "Do not emit a title (match current letterhead output)"
    answer: "Do not emit a title (match current letterhead output)"
  - question: "The reference uses a hidden preheader <span> right after <body>; the builder's shared path emits <mj-preview>. Is mj-preview acceptable for 'structural parity'?"
    context: "buildMjmlHeadPreamble renders mj-preview, which MJML compiles into an equivalent hidden div with padding. The spec's 'only three things changed' list names a span with zwnj/nbsp padding. Using the shared path is simpler and keeps one preheader mechanism."
    candidates:
      - "Use mj-preview (shared path); parity is functional, not tag-level"
      - "Add a turn-down-specific raw span after <body>"
    answer: "Use mj-preview (shared path); parity is functional, not tag-level"
  - question: "Should the reference HTML files and screenshots be committed to the repo (e.g. fixtures/) and should the Ctrl+Shift+T harness gain a turn-down parity check against them?"
    context: "The attachments are not in the repo. fixtures/ currently holds only SJ-Newsletter-100126.html and is not shipped in the Mac bundle. A fixture-based check could compare structure (hooks, rows, rules) but the acceptance bar is explicitly not byte-identical."
    candidates:
      - "Commit both HTML files to fixtures/ and add a structural parity harness check"
      - "Commit files for reference only; harness checks assert against config/MJML strings"
      - "Do not commit them; harness checks only"
    answer: "Do not commit them; harness checks only"
  - question: "Should the new layout duplicate the letterhead chrome into a dedicated turndown builder, or should buildLetterheadMjml be refactored into a shared chrome helper?"
    context: "buildLetterheadSMMjml's comment says it duplicates the head/header/body of buildLetterheadMjml on purpose so L&R v2 output can never change (IDEA-013 Q1). The memory note says new brand = new layout key, not a clone. Duplicating again adds a third near-copy; extracting a shared chrome helper risks L&R v2 byte changes."
    candidates:
      - "Duplicate chrome into buildTurndownMjml (precedent from IDEA-013)"
      - "Extract shared header/rules/footer helpers, with a harness check that v2 output is unchanged"
    answer: "Duplicate chrome into buildTurndownMjml (precedent from IDEA-013)"
  - question: "The preview's test data has no InjuredParty.* fields (grep of index.html for 'InjuredParty' returns nothing). How should the preview supply sample values for the panel tokens?"
    context: "Values are Handlebars tokens ({{CaseType.FriendlyName}}, {{InjuredParty.First}}, {{InjuredParty.Relationship}}) rendered raw; the Test data card / preview must supply sample data for them or they render empty. Missing fields may also trigger humanizeTemplateError paths."
    candidates:
      - "Add InjuredParty.First / InjuredParty.Relationship sample values to the default test data"
      - "Leave test data alone; marketer adds the fields in the Test data card"
    answer: "Add InjuredParty.First / InjuredParty.Relationship sample values to the default test data"
  - question: "Does the Mac bundle snapshot (EmailBuilder-Mac/index.html) need a refresh as part of this change?"
    context: "CLAUDE.md says the snapshot must be manually refreshed before zipping; unclear whether this is part of the feature commit or a release step."
    candidates:
      - "No; release step, done separately before zipping"
      - "Yes; refresh the snapshot in the feature's final commit"
    answer: "No; release step, done separately before zipping"
assumptions:
  - assumption: "The builder pattern for the new layout follows isLetterheadLayout / isLetterheadSMLayout / isNewsletterLayout: a layout key, an isXLayout predicate, a branch in buildMjml (~line 3569), and a branch in templateFormLayout (~line 10670)."
    confidence: high
    validation: "Confirmed in index.html: buildMjml dispatches on layout, templateFormLayout returns a per-layout segment-visibility object, newsletter layout already hides CTA/headline/signoff/callout/steps."
  - assumption: "Seeded defaults follow the fill-only-if-empty policy (seedLetterheadDefaults ~line 10750), so the A/B swap needs a distinct mechanism."
    confidence: high
    validation: "Read seedLetterheadDefaults and seedReferralDefaults; both skip non-empty fields."
  - assumption: "Form copy fields (preheader, signoff, body editors) are not persisted to localStorage, so editable turn-down copy will not persist unless explicitly added."
    confidence: high
    validation: "ARCHITECTURE.md line ~44 states DOM form values are not persisted; only toggles and test data use localStorage."
  - assumption: "Panel markup can be emitted inside an <mj-table> (as buildLetterheadHeaderTable does) with raw tr/td carrying class hooks and inline styles, and mj-style can carry the extra five mobile rules in the same 480px media block."
    confidence: medium
    validation: "buildLetterheadHeaderTable already emits raw tds in mj-table and buildLetterheadMjml has an mj-style with a 480px media query. Verify the rendered HTML retains class attributes on tds and that nested tables with display:block override work in MJML output; compare at 320px."
  - assumption: "Opening and closing copy can reuse the existing Quill body-above / body-below editors (bodyAboveQuill, bodyBelowQuill) and richTextToMjText, with body-label tags changed for this layout."
    confidence: medium
    validation: "readLetterheadContent already reads both Quill roots. Seeding Quill with default HTML needs the Quill API (clipboard.dangerouslyPasteHTML) rather than .value; confirm how existing code sets Quill contents (e.g. draft restore ~line 10954)."
  - assumption: "The L&R v2 chrome colors map to the spec: accent #FFF200, canvas #F4F2EE, muted #6b6b6b, ink #000."
    confidence: high
    validation: "Confirmed in lernerRoweV2.letterhead.colors (index.html ~lines 1631-1636)."
  - assumption: "Sign-off defaults differ from the v2 letterhead ('Take care,' vs 'Sincerely,'), so turndown config needs its own signoff seed rather than inheriting the letterhead key."
    confidence: high
    validation: "lernerRoweV2.letterhead.signoff is 'Sincerely,'; seedLetterheadDefaults only seeds when the field is empty, so a prior value would block the 'Take care,' seed on template switch (an existing behavior to be aware of)."
  - assumption: "Raw merge tokens survive the MJML compile and the Handlebars-based preview/test-data pipeline unchanged."
    confidence: medium
    validation: "Other templates already ship raw {{CaseType.FriendlyName}} / {{Client.Email}} tokens. InjuredParty.* is not in the default test data (grep confirmed) — see open question."
  - assumption: "Spanish (ESP) turn-down, CTA, headline and other optional modules are out of scope and nothing else in the app should change."
    confidence: high
    validation: "Stated in the clarification transcript."
research_recommendation: not_needed
research_rationale: "Everything needed is in index.html (existing letterhead builder, layout dispatch, form-layout function) and the attached spec; the open questions are product/UX decisions, not external ecosystem knowledge."
---

# Turn-Down Template Layout (Lerner & Rowe first)

## Raw Input

> we're adding a new turn down template set for the builder. starting with lerner and rowe. please see attached documentation

Attached (not in the repo): a README spec "Turn-down email — Direction 2a (Panel)", `turndown-A-panel.html`, `turndown-B-panel.html`, and four screenshots at 640px / 320px. The spec states that three things changed from `letterhead-lernerrowe.html`: (1) a hidden preheader span after `<body>`; (2) the first row of the main content column replaced by three rows (opening paragraphs, summary panel, closing paragraphs); (3) six CSS rules appended inside the letterhead's existing `@media only screen and (max-width:480px)` block. The panel is a 4px `#FFF200` bar cell plus an `lh-panel` `#F4F2EE` cell, label/value rows (`lh-lbl`/`lh-first`/`lh-val`), a 1px black rule, and a scope paragraph; five mobile rules stack label over value. File A = recipient is the injured party (Case type, Injured party, Status); file B = on behalf (adds Relationship). Merge tokens stay raw (`{{Client.FirstName}}`, `{{CaseType.FriendlyName}}`, `{{InjuredParty.First}}`, `{{InjuredParty.Relationship}}`, `{{Client.Email}}`, `{{{unsubscribe}}}`).

### Panel spec (from attached README)

- Outer table: 4px td `bgcolor="#FFF200"` (bar) + td `class="lh-panel" bgcolor="#F4F2EE"` padding 20px.
- Label td: `class="lh-lbl"` (+ `lh-first` on first), `width="104"` + `style="width:104px"`, Arial 13px/1.4 #6b6b6b, vertical-align top. First label padding `4px 12px 0 0`; subsequent `14px 12px 0 0`.
- Value td: `class="lh-val"`, Georgia 19px bold, line-height 1.4, #000. First value padding 0; subsequent `10px 0 0 0`. Status value: Georgia 17px, normal weight, line-height 1.5, "We are unable to assist with this case".
- Rule row: `padding:18px 0 0 0`, div `border-top:1px solid #000000`. Scope row: `padding:14px 0 0 0`, body style, first sentence in `<strong>`.
- Body wrapper rows: opening `0 0 20px 0`; panel `0 0 24px 0`; closing `0 0 16px 0`. Body text Georgia 17px/1.55 #000, paragraphs margin `0 0 16px 0` (last 0).
- Mobile rules, appended inside the existing single `max-width:480px` block:
  ```css
  td.lh-panel { padding: 16px 16px 16px 16px !important; }
  td.lh-lbl, td.lh-val { display: block !important; width: 100% !important; }
  td.lh-lbl { padding: 12px 0 0 0 !important; }
  td.lh-first { padding-top: 0 !important; }
  td.lh-val { padding: 2px 0 0 0 !important; }
  ```
- `<title>` A: "Update on your {{CaseType.FriendlyName}} case"; B: "Update on the {{CaseType.FriendlyName}} case for {{InjuredParty.First}}".
- Sign-off: "Take care," / "The Lerner & Rowe Team" / "Lerner & Rowe Injury Attorneys" / "844-977-1900".

### Default copy — A (self)

- Opening: "Dear {{Client.FirstName}}," / "Thank you for contacting Lerner & Rowe about your {{CaseType.FriendlyName}} case. After reviewing the information you provided, we are not able to take on this case."
- Scope (in panel): "**This decision applies only to the case above.** If you have another case with Lerner & Rowe, or have requested a consultation about a different matter, those are not affected."
- Closing: "This does not mean you don't have a valid claim. Every firm uses its own criteria to decide which cases it can take, and we encourage you to speak with another attorney for a second opinion." / "Please be aware that legal claims are subject to strict time limits, and depending on your situation, those deadlines may be short. If you want to pursue this matter, we encourage you to contact another attorney as soon as possible so you do not lose any rights you may have." / "If you have questions about this message, call us at (844) 977-1900." (tel link) / "Thank you again for considering Lerner & Rowe." / "*This message is general information and is not legal advice about your situation.*"

### Default copy — B (on behalf)

Same as A except: opening "…about the {{CaseType.FriendlyName}} case for {{InjuredParty.First}}. After reviewing the information provided, we are not able to take on this case."; scope "…If you or {{InjuredParty.First}} have another case with Lerner & Rowe, …"; closing "This does not mean {{InjuredParty.First}} doesn't have a valid claim. …" and "…depending on the situation, those deadlines may be short. … as soon as possible so that no rights are lost."

## Clarified Synthesis (canonical ask)

Add a new reusable "turn-down" template layout with Lerner & Rowe as the first brand entry (e.g. "Lerner & Rowe (LR) - ENG - Turn Down"). It reuses the L&R v2 letterhead chrome and replaces the body row with editable opening copy, a hardcoded summary panel (editable scope paragraph), and editable closing copy. A recipient toggle switches variant A / B and swaps default copy for opening, scope, closing and title. Panel colors and fonts come from brand tokens on the template entry. Preheader seeded with the reference text but editable; sign-off editable, seeded "Take care,"; CTA, headline and other optional modules hidden. Success = structural parity with the reference files and visual match to the 640px/320px screenshots, not byte-identical. Spanish out of scope. CHANGELOG and ARCHITECTURE updated in the same change.

### Clarification transcript

- Q: How much should the marketer be able to edit? A: Body copy above and below the panel is editable. The panel stays hardcoded except for the "This decision applies..." scope paragraph (editable).
- Q: How should variants A and B appear? A: One template entry + a toggle.
- Q: How much should this prepare for other brands? A: Reusable turn-down layout (new layout key, brand tokens on the entry).
- Q: Acceptance bar? A: Structural parity, not byte-identical.
- Q: In scope? A: Editable preheader, editable sign-off, hide CTA/headline/modules. Spanish out.

## Grounding

All in `index.html` unless noted.

- `lernerRoweV2` template entry (~line 1613): `layout: 'letterhead'`, `letterhead.colors` = ink #000000, accent #FFF200, muted #6b6b6b, canvas #F4F2EE (the tokens the panel needs); logoUrl/logoWidth/logoHeight, phone "844-977-1900", `signoff: "Sincerely,"`, `signature: "The Lerner & Rowe Team"`, signatureLines, plus top-level `unsubscribeHtml` (DEFAULT_UNSUBSCRIBE) and `disclosureHtml`.
- `buildLetterheadMjml(tpl, content)` (~line 3946): the chrome to mirror. Its `mj-style` already holds the single `@media only screen and (max-width:480px)` block with the `.lh-pad` rule (~line 3972); the body is a `mj-section` with padding `28px 32px 36px 32px` that renders headline, body-above, CTA, body-below, sign-off, signature, signature lines. `buildLetterheadSMMjml` duplicates this chrome on purpose to keep L&R v2 output stable (IDEA-013 Q1).
- `buildLetterheadHeaderTable(tpl)` (~line 3912): raw `<tr><td>` inside `<mj-table>`, the precedent for emitting raw table markup with inline styles.
- `readLetterheadContent()` (~line 3895): the only DOM read for the letterhead path. A turn-down equivalent would add scope and recipient variant.
- `buildMjmlHeadPreamble(preheader, promoJsonLd)` (~line 3515): emits `<mj-preview>` (not a raw span); shared by all layouts. No `mj-title` emitted.
- `buildMjml()` (~line 3569): layout dispatch; the turn-down branch goes here.
- `templateFormLayout(tpl, calloutOn, stepsOn)` (~line 10670), `syncTemplateFormLayout()` (~10703), `applyTemplateLayout()` (~10722): decide which segments show. The newsletter branch already hides CTA/callout/steps/headline/signoff.
- `seedLetterheadDefaults(l)` (~line 10750) and `seedReferralDefaults` (~10756): fill-only-if-empty seeding; `#signoffSeg` (~888); `#headlineSeg` (~764); `#preheader` (~692, maxlength 150).
- `richTextToMjText` (~3285), `buildCtaBlock` (~3557), `escapeHtml` (~3148): reusable helpers.
- `createModuleToggle(id, label, defaultOn, onChange, persist = true)` (~10602) and `readStoredValue/writeStoredValue` (~10260).
- Harness: Ctrl+Shift+T sections, e.g. 20b (letterhead SM), 20c (L&R v2, ~7486), 19 (templateFormLayout). `fixtures/SJ-Newsletter-100126.html` is the only existing fixture.
- Docs: `ARCHITECTURE.md` and `CHANGELOG.md`.

## Slices

1. **Turn-down layout skeleton + L&R entry (variant A, static copy).**
2. **Form wiring and editable copy.**
3. **Recipient toggle (A/B).**
4. **Editable preheader seeded with the reference text.**
5. **Brand-token config.**
6. **Harness checks, docs, fixtures.**

## Open Questions

1. Behavior of edited copy when the A/B toggle flips (overwrite vs keep).
   **Answer:** Always overwrite all copy fields with the new variant's defaults on flip
2. Persistence of toggle state and copy in localStorage.
   **Answer:** Do not persist; variant resets to A on load (matches other form state)
3. Toggle implementation: createModuleToggle vs a new two-state control.
   **Answer:** Reuse createModuleToggle with relabeled on/off meaning
4. Scope paragraph bold handling (Quill vs textarea with auto-bold).
   **Answer:** Third Quill editor (bold supported), seeded with the <strong> first sentence
5. `<title>` following the variant.
   **Answer:** Do not emit a title (match current letterhead output)
6. mj-preview vs the spec's hidden preheader span.
   **Answer:** Use mj-preview (shared path); parity is functional, not tag-level
7. Whether to commit reference HTML/screenshots to fixtures/ and add a parity harness check.
   **Answer:** Do not commit them; harness checks only
8. Duplicate chrome (IDEA-013 precedent) vs extract shared helpers.
   **Answer:** Duplicate chrome into buildTurndownMjml (precedent from IDEA-013)
9. Test data coverage for InjuredParty.* tokens.
   **Answer:** Add InjuredParty.First / InjuredParty.Relationship sample values to the default test data
10. Mac bundle snapshot refresh.
   **Answer:** No; release step, done separately before zipping

## Assumptions

See frontmatter `assumptions` for confidence and validation notes.
