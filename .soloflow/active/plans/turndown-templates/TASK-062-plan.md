---
id: TASK-062
idea: IDEA-014
status: approved
created: 2026-10-28T00:00:00Z
files_owned:
  - index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/archive/ideas/IDEA-014.md
acceptance_criteria:
  - criterion: "A template entry keyed lernerRoweTurnDown with name 'Lerner & Rowe (LR) - ENG - Turn Down' and layout 'turndown' exists in the templates map and appears in the picker"
    verification: "grep -c \"Lerner & Rowe (LR) - ENG - Turn Down\" index.html returns >= 1; the new Ctrl+Shift+T row 'lernerRoweTurnDown is in the template picker ...' shows PASS"
  - criterion: "isTurndownLayout(tpl) exists, is true only for layout 'turndown', and isLetterheadLayout(templates.lernerRoweTurnDown) is false"
    verification: "grep -c \"function isTurndownLayout\" index.html returns 1; the harness row asserting the layout predicates shows PASS"
  - criterion: "buildTurndownMjml(tpl, content) is pure and compiles with zero MJML errors for both onBehalf false (A) and onBehalf true (B)"
    verification: "grep -c \"function buildTurndownMjml\" index.html returns 1; harness row 'compiles with zero MJML errors (A and B)' shows PASS"
  - criterion: "The panel emits exactly the 4 class hooks: one class=\"lh-panel\" td, one 'lh-lbl lh-first' td, lh-lbl on every label td (3 for A, 4 for B), lh-val on every value td (3 for A, 4 for B), the 4px bar td, label width 104 via width attr and inline style, the 1px rule row and the scope row; the classes survive into the compiled HTML"
    verification: "Harness row 'panel hooks' shows PASS (it counts the hooks in the MJML string and in mjml2html(...).html)"
  - criterion: "The MJML contains exactly one max-width:480px media block; it holds the existing .lh-pad rule followed by the 5 turn-down rules in spec order"
    verification: "Harness row 'five mobile rules inside the single 480px block' shows PASS"
  - criterion: "Variant B adds the Relationship row ({{InjuredParty.Relationship}}) between Injured party and Status; variant A has no Relationship row"
    verification: "Harness row 'variant B row order' shows PASS"
  - criterion: "Output has no mj-button, no mj-title, no promo JSON-LD; merge tokens stay raw; disclosure and unsubscribe are identical to lernerRoweV2; sign-off block is Take care, / The Lerner & Rowe Team / Lerner & Rowe Injury Attorneys / auto-linked 844-977-1900"
    verification: "Harness rows 'no CTA / title / promo, raw tokens' and 'chrome + footer match LR v2' show PASS"
  - criterion: "Panel colours, fonts, label width, row labels/values and status copy come from the template entry: spread-forced overrides of letterhead.colors and turndown.panel change the emitted values"
    verification: "Harness row 'brand tokens are config-only' shows PASS"
  - criterion: "buildMjml() dispatches a turndown template to buildTurndownMjml; L&R v2 output is unchanged"
    verification: "Harness rows 'buildMjml dispatch' and 'L&R v2 MJML carries no turn-down hooks' show PASS, and every pre-existing row in sections 'Letterhead layout — buildLetterheadSMMjml (Sweeney Merrigan)' and 'Letterhead template — Lerner & Rowe (LR) v2' still shows PASS"
  - criterion: "SAMPLE_TEST_DATA contains InjuredParty.First 'Sofia' and InjuredParty.Relationship 'Child'"
    verification: "grep -n \"InjuredParty\" index.html shows the SAMPLE_TEST_DATA key; harness row 'SAMPLE_TEST_DATA seeds InjuredParty' shows PASS"
  - criterion: "The whole Ctrl+Shift+T harness has zero FAIL rows, including the Documentation anchor drift guard and the 'README documents every key used by the templates map' row"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T, confirm no row reads FAIL"
  - criterion: "Docs ship in the same commit: dated CHANGELOG.md entry; ARCHITECTURE.md Template configs + MJML build pipeline + Test data substitution bullets updated; README.md Templates section documents `turndown` and the new entry; CODE-PATTERNS.md richTextToMjText fontFamily caller list includes buildTurndownMjml"
    verification: "grep -c \"Turn Down\" CHANGELOG.md >= 1; grep -c \"buildTurndownMjml\" ARCHITECTURE.md >= 1; grep -c '`turndown`' README.md >= 1; grep -c \"buildTurndownMjml\" CODE-PATTERNS.md >= 1"
depends_on: []
estimated_complexity: high
epic: turndown-templates
test_strategy:
  needed: true
  justification: "New pure builder, new config shape, new dispatch branch and a shared test-data seed change; the Ctrl+Shift+T harness is the only test surface and must pin structural parity with the reference files."
  targets:
    - behavior: "Picker entry, layout predicates, config shape (letterhead + turndown objects, defaults.self / defaults.onBehalf with openingHtml/scopeHtml/closingHtml strings)"
      test_file: "index.html"
      type: unit
    - behavior: "buildTurndownMjml A and B: zero MJML errors, panel hooks and counts in MJML and compiled HTML, single 480px block with the 5 rules in order, B row order, no mj-button/mj-title/promo, raw tokens, LR v2 chrome/footer parity"
      test_file: "index.html"
      type: unit
    - behavior: "Brand tokens: spread-forced letterhead.colors / turndown.panel / turndown.rows overrides change output (config-only second brand)"
      test_file: "index.html"
      type: unit
    - behavior: "buildMjml dispatch for lernerRoweTurnDown (template value swapped and restored, no change event) and LR v2 MJML free of turn-down hooks"
      test_file: "index.html"
      type: integration
    - behavior: "SAMPLE_TEST_DATA.InjuredParty.First / Relationship are non-empty strings"
      test_file: "index.html"
      type: unit
---

# Turn-down layout: builder, brand-token config and Lerner & Rowe entry

## Objective

Add a reusable `'turndown'` layout and its first brand entry, `lernerRoweTurnDown` ("Lerner & Rowe (LR) - ENG - Turn Down"). It is built by a new pure `buildTurndownMjml(tpl, content)` that copies the L&R v2 letterhead chrome (header row, 2px/1px rules, sign-off block, canvas unsubscribe and disclosure). The old body row becomes three parts: the opening copy, the summary panel (4px bar, `lh-panel` cell, label/value rows, 1px rule, scope paragraph) and the closing copy. The 5 mobile rules go inside the single existing 480px media block. Every panel colour, font, label, row and default copy string lives on the template entry, so a second brand needs only a new entry. This task covers the pure builder, config, dispatch and sample test data. Form wiring (TASK-063) and the recipient toggle (TASK-064) follow; until then the builder takes the scope paragraph from config and always renders variant A from the live form.

## Implementation Steps

Working-tree note: `index.html`, `ARCHITECTURE.md`, `CHANGELOG.md` and `README.md` have uncommitted user edits. Do not revert, reformat or drop them. Find code by grep anchors, never by line number.

1. **Template entry.** In `index.html`, inside `const templates` and directly after the `lernerRoweV2` entry (grep `lernerRoweV2: {`), add `lernerRoweTurnDown`:
   - `name: "Lerner & Rowe (LR) - ENG - Turn Down"`, `layout: 'turndown'`, plus a short comment saying the chrome is duplicated from the LR v2 letterhead and the panel comes from `turndown`.
   - `ctaBackgroundColor "#FFF200"`, `ctaTextColor "#000000"`, `ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE`, `ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR` (kept for shape parity; no CTA renders), and `unsubscribeHtml: DEFAULT_UNSUBSCRIBE`.
   - `disclosureHtml`: byte-identical copy of `lernerRoweV2.disclosureHtml`.
   - `letterhead`: same `colors` (ink `#000000`, accent `#FFF200`, muted `#6b6b6b`, canvas `#F4F2EE`), `logoUrl`, `logoAlt`, `logoWidth` 200, `logoHeight` 72, `logoPlaceholder` "LR logo", `logoHref`, `contactLabel` "Call Now" and `phone` "844-977-1900" as `lernerRoweV2`, but `signoff: "Take care,"`, `signature: "The Lerner & Rowe Team"`, `signatureLines: ["Lerner & Rowe Injury Attorneys", "844-977-1900"]`.
   - `turndown`:
     - `panel: { labelWidth: 104 }`. Comment that the optional `barColor`, `background`, `labelColor`, `valueColor`, `ruleColor`, `labelFont` and `valueFont` fall back to `letterhead.colors` accent / canvas / muted / ink / ink, `DEFAULT_FONT` and `LETTERHEAD_SERIF`. Do not reference those constants in the literal: they are declared after the templates map.
     - `rows: [{ label: "Case type", value: "{{CaseType.FriendlyName}}" }, { label: "Injured party", value: "{{InjuredParty.First}}" }, { label: "Relationship", value: "{{InjuredParty.Relationship}}", onBehalfOnly: true }]`
     - `status: { label: "Status", text: "We are unable to assist with this case" }`
     - `preheader: "This applies only to this case. Any other case or consultation with us is not affected."`
     - `defaults: { self: { openingHtml, scopeHtml, closingHtml }, onBehalf: { … } }`, where each value is Quill-shaped HTML (`<p>…</p>` paragraphs, `&amp;` for &, `<strong>` lead sentence in scope, `<em>` on the last closing paragraph, the phone as plain text "(844) 977-1900", which `autoLinkPhones` links).
   - Copy text, verbatim from IDEA-014 "Default copy — A" and "Default copy — B":
     - A opening: `<p>Dear {{Client.FirstName}},</p><p>Thank you for contacting Lerner &amp; Rowe about your {{CaseType.FriendlyName}} case. After reviewing the information you provided, we are not able to take on this case.</p>`
     - A scope: `<p><strong>This decision applies only to the case above.</strong> If you have another case with Lerner &amp; Rowe, or have requested a consultation about a different matter, those are not affected.</p>`
     - A closing: the five paragraphs from the spec, the last as `<p><em>This message is general information and is not legal advice about your situation.</em></p>`.
     - B: opening "…about the {{CaseType.FriendlyName}} case for {{InjuredParty.First}}. After reviewing the information provided, we are not able to take on this case."; scope "…If you or {{InjuredParty.First}} have another case with Lerner &amp; Rowe, …"; closing paragraph 1 "This does not mean {{InjuredParty.First}} doesn't have a valid claim. …"; paragraph 2 "…depending on the situation, those deadlines may be short. … as soon as possible so that no rights are lost."; paragraphs 3–5 as A.
     - Optional reference: `C:\Users\brand\Downloads\Email template variations\export\2a\turndown-B-panel.html`, if present.
2. **Turn-down section.** Add a `// --- Turn-down layout (templates with layout: 'turndown') ---` section directly after `function buildLetterheadBadgeRow` and before the newsletter section (grep `// --- Newsletter layout`). Never write literal HTML-comment delimiters in script source (CODE-PATTERNS gotcha). It holds:
   - `function isTurndownLayout(tpl) { return !!tpl && tpl.layout === 'turndown'; }`
   - `function turndownPanelTokens(tpl)`: pure. Resolves `{ bar, background, label, value, rule, labelFont, valueFont, labelWidth }` from `tpl.turndown.panel || {}`, falling back to `tpl.letterhead.colors` accent / canvas / muted / ink / ink, `DEFAULT_FONT`, `LETTERHEAD_SERIF` and 104.
   - `function turndownScopeHtml(html, tpl, k)`: pure. Returns `''` when `!hasRichHtml(html)`. Otherwise:
     - It calls `richTextToMjText(html, tpl, { padding: '0', blockMargin: 16, convertTypedBullets: false })`.
     - It takes the inner HTML between the first `>\n` and the last `\n        </mj-text>`, trimmed.
     - It returns `<div style="font-family:${k.valueFont};font-size:17px;line-height:1.55;text-align:left;color:${k.value};">${inner}</div>`.
     - Comment why: the scope paragraph sits inside raw panel table markup, where `<mj-text>` is not allowed.
   - `function buildTurndownPanel(tpl, scopeHtml, onBehalf)`: pure. Returns an `<mj-table padding="0 0 24px 0" cellpadding="0" cellspacing="0">` string, using the same first-line-unindented contract as `buildLetterheadHeaderTable`:
     - One outer `<tr>` holding `<td width="4" bgcolor="${k.bar}" style="width:4px;background-color:${k.bar};font-size:0;line-height:0;">&nbsp;</td>` and `<td class="lh-panel" bgcolor="${k.background}" style="background-color:${k.background};padding:20px 20px 20px 20px;">`.
     - Inside the panel cell, a `<table cellpadding="0" cellspacing="0" border="0" width="100%" role="presentation" style="width:100%;">` with one `<tr>` per row: `turndown.rows` filtered by `onBehalf || !row.onBehalfOnly`, then the `status` row.
     - Label td: `class="lh-lbl lh-first"` on row 0, else `class="lh-lbl"`; `width="${k.labelWidth}"`; style `width:${k.labelWidth}px;padding:${first ? '4px 12px 0 0' : '14px 12px 0 0'};vertical-align:top;font-family:${k.labelFont};font-size:13px;line-height:1.4;color:${k.label};`.
     - Value td: `class="lh-val"`, style `padding:${first ? '0' : '10px 0 0 0'};vertical-align:top;font-family:${k.valueFont};` followed by `font-size:19px;font-weight:700;line-height:1.4;` for field rows or `font-size:17px;line-height:1.5;` for the status row, then `color:${k.value};`.
     - Labels and values pass through `escapeHtml`.
     - When `turndownScopeHtml` is non-empty, append the rule row `<tr><td colspan="2" style="padding:18px 0 0 0;"><div style="border-top:1px solid ${k.rule};font-size:0;line-height:0;">&nbsp;</div></td></tr>` and the scope row `<tr><td colspan="2" style="padding:14px 0 0 0;">${scope}</td></tr>`. An empty scope drops both rows.
   - `function readTurndownContent(tpl)`: the only DOM read. Returns `{ preheader: (els.preheader.value || '').trim(), signoff: (els.signoff.value || '').trim(), openingHtml: bodyAboveQuill.root.innerHTML, scopeHtml: tpl.turndown.defaults.self.scopeHtml, closingHtml: bodyBelowQuill.root.innerHTML, onBehalf: false }`. Comment that TASK-063 and TASK-064 replace the scope and onBehalf sources.
   - `function buildTurndownMjml(tpl, content)`: pure. Duplicate the head and body of `buildLetterheadMjml` on purpose; do NOT edit `buildLetterheadMjml`, `buildLetterheadSMMjml` or `buildLetterheadHeaderTable`. Differences:
     - `buildMjmlHeadPreamble(content.preheader, '')`: never promo JSON-LD; no `mj-title`.
     - The `mj-style` holds one `@media only screen and (max-width:480px) {` block with the existing `.lh-pad > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; }` rule, then these five lines in this order:
       - `td.lh-panel { padding: 16px 16px 16px 16px !important; }`
       - `td.lh-lbl, td.lh-val { display: block !important; width: 100% !important; }`
       - `td.lh-lbl { padding: 12px 0 0 0 !important; }`
       - `td.lh-first { padding-top: 0 !important; }`
       - `td.lh-val { padding: 2px 0 0 0 !important; }`
     - `mj-attributes`: the `mj-all` serif and the `mj-text` 17px/1.55 ink defaults (the `mj-button` default may be dropped).
     - The body section `padding="28px 32px 36px 32px" css-class="lh-pad"` renders: `richTextToMjText(content.openingHtml, tpl, { fontSize: '17px', color: c.ink, padding: '0 0 20px 0', blockMargin: 16 })`, then the panel at 10-space indent, then `richTextToMjText(content.closingHtml, tpl, { fontSize: '17px', color: c.ink, padding: '0 0 16px 0', blockMargin: 16 })`, then the sign-off line, signature and signature lines exactly as `buildLetterheadMjml` builds them.
     - No headline and no CTA. The canvas unsubscribe and disclosure sections are identical to `buildLetterheadMjml`.
3. **Dispatch.** In `function buildMjml()`, add `if (isTurndownLayout(tpl)) return buildTurndownMjml(tpl, readTurndownContent(tpl));` immediately after the referral branch.
4. **Logo warning.** In `function render()`, change the logo-placeholder condition to `(isLetterheadLayout(tpl) || isTurndownLayout(tpl)) && isPlaceholderAsset(tpl.letterhead.logoUrl)`.
5. **Test data.** In `const SAMPLE_TEST_DATA`, add `InjuredParty: { First: "Sofia", Relationship: "Child" }` after `Case`. Do not change `loadTestData`.
6. **Harness.** Add a section with `harnessSection(body, 'Turn-down layout — buildTurndownMjml (Lerner & Rowe)')`, placed right after the KLG ESP v2 section (before `// --- Section 20d`), using `renderPredicateFixtures`. Build content fixtures `tdA = { preheader: '', signoff: 'Take care,', openingHtml: tpl.turndown.defaults.self.openingHtml, scopeHtml: tpl.turndown.defaults.self.scopeHtml, closingHtml: tpl.turndown.defaults.self.closingHtml, onBehalf: false }` and `tdB`, the same from `defaults.onBehalf` with `onBehalf: true`. Rows:
   1. Picker entry exact label, `isTurndownLayout` true, `isLetterheadLayout` false, `templateDestination` 'sendgrid'.
   2. Config shape: `letterhead` + `turndown`; `rows` / `status` / `preheader` strings; both defaults objects have three non-empty string props; `letterhead.signoff === 'Take care,'`.
   3. A and B compile with `errors.length === 0`.
   4. Panel hooks, in the MJML and in the compiled html: `class="lh-panel"` ×1; `class="lh-lbl lh-first"` ×1; `class="lh-lbl` ×3 for A and ×4 for B; `class="lh-val"` ×3 for A and ×4 for B; `width="104" style="width:104px;`; the 4px `#FFF200` bar; the 1px `#000000` rule row.
   5. `(m.match(/max-width:480px/g)||[]).length === 1` and the block contains the `.lh-pad` rule then the five rule strings, at strictly increasing indexOf.
   6. B: `>Injured party<` < `>Relationship<` < `>Status<` and `{{InjuredParty.Relationship}}` present; A has no `Relationship`.
   7. No `<mj-button href=`, no `mj-title`, no `application/ld+json`; `{{Client.FirstName}}`, `{{CaseType.FriendlyName}}`, `{{InjuredParty.First}}` raw; scope `<strong>` present; an empty scope drops the rule row and the scope row.
   8. Chrome: `border-top="5px solid #000000"`; 2px ink then 1px accent rule; `tpl.disclosureHtml === templates.lernerRoweV2.disclosureHtml`; `{{{unsubscribe}}}` ×1; sign-off order Take care, < The Lerner &amp; Rowe Team < Lerner &amp; Rowe Injury Attorneys; logo the only `<img`.
   9. Brand tokens: a spread-forced template with `letterhead.colors.accent '#123456'`, `turndown.panel { background: '#ABCDEF', labelWidth: 120 }` and a renamed row label emits those values and compiles clean.
   10. `buildMjml` dispatch: set `els.template.value = 'lernerRoweTurnDown'` and check the output includes `lh-panel`; restore in `finally`; no change event.
   11. `buildLetterheadMjml(templates.lernerRoweV2, lhContent)` contains no `lh-panel` / `lh-lbl` and exactly one `max-width:480px`.
   12. `SAMPLE_TEST_DATA.InjuredParty.First === 'Sofia' && SAMPLE_TEST_DATA.InjuredParty.Relationship === 'Child'`.
7. **Docs (same commit).**
   - `CHANGELOG.md`: prepend a dated entry `## <today> — New template: Lerner & Rowe (LR) - ENG - Turn Down (turndown layout)` with Added bullets for the entry, the builder, the panel, the brand tokens, the test-data seed (users with saved test data must add `"InjuredParty": { "First": "Sofia", "Relationship": "Child" }` themselves) and the harness rows with the new total. Add a note that the Mac bundle snapshot is not refreshed.
   - `ARCHITECTURE.md`:
     - Template configs bullet: a sentence on `layout: 'turndown'` (`lernerRoweTurnDown`) carrying `letterhead` + `turndown`, `isTurndownLayout()` (grep `function isTurndownLayout`), and `isLetterheadLayout()` staying false for it.
     - MJML build pipeline bullet: `buildTurndownMjml` (grep `function buildTurndownMjml`) fed by `readTurndownContent()`, its panel from `buildTurndownPanel` (grep `function buildTurndownPanel`); fix the "all five share" count.
     - Test data substitution bullet: name `SAMPLE_TEST_DATA` (grep `const SAMPLE_TEST_DATA`) as the first-run seed, now including `InjuredParty`.
   - `README.md` Templates section:
     - `letterhead` bullet: "required when `layout` is `'letterhead'`, `'letterheadSM'` or `'turndown'`".
     - `layout` bullet: add a `'turndown'` sentence.
     - New bullet `` `turndown` `` documenting `panel`, `rows` (with `onBehalfOnly`), `status`, `preheader` and `defaults.self` / `defaults.onBehalf`.
     - A paragraph for the LR Turn Down entry.
   - `CODE-PATTERNS.md` (`richTextToMjText` entry): add `buildTurndownMjml` to the `fontFamily` "only callers" sentence, and note in the same entry that `turndownScopeHtml` slices its output.
8. Open the harness and confirm zero FAIL rows, the doc anchor guard and the README key guard included.

## Acceptance Criteria

- The picker shows "Lerner & Rowe (LR) - ENG - Turn Down" (key `lernerRoweTurnDown`, layout `'turndown'`).
- `isTurndownLayout` exists; `isLetterheadLayout` is false for the entry.
- A and B compile with zero MJML errors.
- The panel carries all 4 class hooks with the counts above, in both the MJML and the compiled HTML.
- There is exactly one 480px media block, holding the `.lh-pad` rule plus the 5 rules in order.
- B inserts Relationship between Injured party and Status; A has none.
- No CTA, title or promo; tokens stay raw; the footer and disclosure match L&R v2; the sign-off block reads Take care, / The Lerner & Rowe Team / Lerner & Rowe Injury Attorneys / 844-977-1900.
- Panel tokens are config-driven (forced overrides change the output).
- `buildMjml` dispatches correctly; L&R v2 output and its harness rows are unchanged.
- `SAMPLE_TEST_DATA` has the `InjuredParty` values.
- The whole harness has zero FAIL rows.
- CHANGELOG, ARCHITECTURE, README and CODE-PATTERNS are updated as listed.

## Test Strategy

All tests are Ctrl+Shift+T harness rows in `index.html`, in one new section of `renderPredicateFixtures` rows (step 6). Fixtures are built from the live config, plus spread-forced templates for the brand-token and empty-scope rows, so they survive copy edits. The dispatch row swaps `els.template.value` and restores it in `finally` without firing a change event (same as the existing SM/LRv2 dispatch row). Existing rows that must keep passing:
- Newsletter "other templates show Body / hide #newsletterSeg"
- the destination row
- Section 16 README key guard and anchor guard
- Sections 20b / 20c

## Hardest Decision

How to put rich scope copy inside raw panel table markup. `richTextToMjText` returns an `<mj-text>`, which MJML does not allow inside `<mj-table>`. Two options: give the shared helper a new "bare" option, or slice its output in a local wrapper. I chose the wrapper (`turndownScopeHtml`). The shared helper's byte-parity fixtures and its documented 8-option contract stay untouched, and the slice relies on the exact wrapper format those fixtures already pin.

## Rejected Alternatives

- **Extract shared chrome helpers from `buildLetterheadMjml`:** rejected by decision 8. It risks changing L&R v2 bytes.
- **Make `'turndown'` part of `isLetterheadLayout`:** rejected. It would route turn-down through the letterhead form branch (CTA shown, headline shown) and `seedLetterheadDefaults`, and blur dispatch order. Worth revisiting only if a third letterhead-family layout appears.
- **A `richTextToMjText` `bare` option:** would be reasonable if a second raw-HTML caller appears.
- **Hardcode the panel, then refactor it into tokens later (slice 5 as a separate task):** rejected as double work in the same function.

## Lowest Confidence Area

- **mjml-browser 4.15.3 and the nested table:** whether it passes the nested `<table role="presentation">` and `colspan` cells through `mj-table` untouched. The SM badge row is the precedent, and the harness checks classes in the compiled HTML.
- **Header bytes:** the reference header bytes (13px / 16px) differ from today's `buildLetterheadHeaderTable` (16px / 19px). Parity here is structural on purpose.
