---
id: TASK-052
idea: IDEA-011
status: approved
created: 2026-10-05T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - fixtures/SJ-Newsletter-100126.html   # reference only: SJ wraps each 660px white section in a td with background-color:#f1f1f1
  - .soloflow/active/ideas/IDEA-011.md
acceptance_criteria:
  - criterion: "SWEET_JAMES_PARTNER carries a hardcoded gutterColor next to contentWidth"
    verification: "grep -n \"gutterColor: '#f1f1f1',\" index.html returns exactly 1 match, located inside the SWEET_JAMES_PARTNER literal after the `contentWidth: 660,` line"
  - criterion: "Both partner builders paint the gutter from gutterColor; neither mj-body is white any more"
    verification: "grep -cF 'background-color=\"${SWEET_JAMES_PARTNER.gutterColor}\"' index.html returns 2; grep -cF '<mj-body width=\"${width}px\" background-color=\"#ffffff\">' index.html returns 0; every mj-section in buildPartnerHeaderMjml and buildPartnerFooterMjml still has background-color=\"#ffffff\""
  - criterion: "The header bottom border and the footer top border are gone"
    verification: "grep -n 'border-bottom=\"1px solid #C9D0DC\"' index.html returns 0; grep -n 'border-top=\"1px solid #C9D0DC\"' index.html returns 0"
  - criterion: "The header sentence renders in an inline-styled, table-cell note panel with the partner name bolded after escaping"
    verification: "grep -n 'function partnerSentenceHtml(sentence, name)' index.html returns 1; grep -cF '${escapeHtml(sentence)}' index.html returns 0; grep -cF 'partnerSentenceHtml(sentence, SWEET_JAMES_PARTNER.name)' index.html returns 1; buildPartnerHeaderMjml's second mj-section holds an mj-table whose single td carries bgcolor=\"#EEF2F7\" and style with background-color:#EEF2F7, border-left:3px solid (tpl accent = #20CE9C), font-size:14px and color (tpl ink = #0A1D40)"
  - criterion: "Marker classes and the disclaimer slot are preserved"
    verification: "grep -n 'css-class=\"kp-partner-header\"' index.html returns 1; grep -n 'css-class=\"kp-partner-footer\"' index.html returns 1; the 'Partner footer: standalone footer compiles with zero MJML warnings at 660px' row (which asserts PARTNER_DISCLAIMER_SLOT in the fragment) PASSes"
  - criterion: "Harness asserts the new shape (sentence helper, gutter, panel, removed borders) and the old whole-sentence includes() is replaced"
    verification: "The 'Partner header: fragment is body-only…' row checks includes(partnerSentenceHtml(SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.name)) and includes('<strong>' + escapeHtml(SWEET_JAMES_PARTNER.name) + '</strong>'); four new rows exist with labels starting 'Partner header: partnerSentenceHtml', 'Partner header: gray gutter', 'Partner header: note panel' (Section 21b) and 'Partner footer: gray gutter' (Section 21c), and all PASS"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including both 'standalone … compiles with zero MJML warnings at 660px' rows, the Sweet James fixture section (not SKIPPED) and every Section 16 'Documentation anchor drift guard' row"
  - criterion: "Visual check in the preview against the real fixture"
    verification: "In Partner newsletter mode, upload fixtures/SJ-Newsletter-100126.html. At desktop width the area left and right of the KP header and KP footer is #f1f1f1 and continuous with SJ's gray, the 660px header/footer columns are white, there is no gray band above the header or below the footer, the sentence sits in a pale blue-gray panel with a green left rule and 'Sweet James Accident Attorneys' in bold, and there is no thin gray rule under the header or above the footer. Repeat at the mobile viewport: the panel text wraps inside the panel."
  - criterion: "ARCHITECTURE.md Partner newsletter mode bullet describes the new header and footer"
    verification: "grep -c 'gutterColor' ARCHITECTURE.md returns >= 1; grep -c 'grep `function partnerSentenceHtml`' ARCHITECTURE.md returns 1; the bullet no longer says the header is the header row 'plus one sentence' without the panel; it states the footer has no top border"
  - criterion: "CODE-PATTERNS.md splice-the-body bullet documents that the wrapper div carries the gutter and that partner block styles must be inline"
    verification: "grep -n 'gutterColor' CODE-PATTERNS.md returns >= 1 match inside the 'Splice only the MJML body' bullet"
  - criterion: "README partner-mode bullets describe the note panel and gray background"
    verification: "grep -c 'note panel' README.md returns >= 1; the 'Keller Postman header' and 'Keller Postman footer' bullets mention the light-gray background around a white 660px column"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-05) and its body names: gutterColor #f1f1f1 on SWEET_JAMES_PARTNER for header and footer, white 660px sections unchanged, the note panel (#EEF2F7, 3px #20CE9C left rule on the cell, 14px #0A1D40, partner name bolded via partnerSentenceHtml), header bottom border and footer top border removed, harness row changes with the new total row count, and the Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: []
estimated_complexity: medium
epic: null
test_strategy:
  needed: true
  justification: "Changes the compiled markup of the partner header and footer, adds a pure escaping helper, and breaks an existing harness assertion (the whole escaped sentence no longer appears contiguously). The in-app Ctrl+Shift+T harness is the project's only test surface."
  targets:
    - behavior: "partnerSentenceHtml escapes the whole sentence, then bolds the first escaped occurrence of the name; no-op when absent or empty; $ sequences stay literal"
      test_file: "index.html"
      type: unit
    - behavior: "Header fragment: outermost element carries background-color:#f1f1f1, sections stay #ffffff at max-width:660px, no #C9D0DC anywhere"
      test_file: "index.html"
      type: unit
    - behavior: "Header fragment: exactly one note-panel td with inline background-color:#EEF2F7, border-left:3px solid #20CE9C, font-size:14px, color:#0A1D40 and the bolded sentence; no <style>"
      test_file: "index.html"
      type: unit
    - behavior: "Existing 'fragment is body-only…' row asserts the bolded sentence instead of the contiguous escaped sentence"
      test_file: "index.html"
      type: unit
    - behavior: "Footer fragment: gray gutter, white 660px section, no #C9D0DC, MJML source has no border-top, disclaimer slot intact"
      test_file: "index.html"
      type: unit
    - behavior: "Documentation anchor drift guard resolves the new ARCHITECTURE anchor `function partnerSentenceHtml`"
      test_file: "index.html"
      type: integration
---

# Partner header/footer: gray gutter and tinted note panel for the sharing sentence

## Objective

Make the Keller Postman header and footer that wrap a Sweet James partner newsletter blend into SJ's layout.
- Paint the area outside their 660px white column with SJ's gutter gray, `#f1f1f1`. The value is hardcoded as `SWEET_JAMES_PARTNER.gutterColor`.
- Replace the plain 15px sharing sentence and its 1px bottom rule with an Outlook-safe tinted note panel: a table cell with background `#EEF2F7`, a 3px `#20CE9C` left border and 14px `#0A1D40` text. The partner name is bolded after escaping.
- Remove the footer's 1px top rule.

Ship the harness updates, a dated CHANGELOG entry, the ARCHITECTURE/CODE-PATTERNS/README corrections and the Mac snapshot refresh in the same commit, per the project's docs-with-behavior rule.

## Implementation Steps

0. **Pre-flight gates.**
   - Run `git status --porcelain -- index.html EmailBuilder-Mac/index.html CHANGELOG.md ARCHITECTURE.md README.md CODE-PATTERNS.md`. If it prints anything, STOP and report BLOCKED. Pre-existing uncommitted work in owned files must be committed by the user first. Do not stash, revert or commit it yourself.
   - Run `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` and record the result for step 9.

1. **Add the gutter field (index.html, `const SWEET_JAMES_PARTNER`).**
   - Directly after the `contentWidth: 660,` line, insert a two-to-three-line `//` comment and then `gutterColor: '#f1f1f1',`.
   - The comment should say this is the background outside the 660px column of the KP header and footer, and that it matches the gray Sweet James paints around its own sections (the `mceSection` cells).
   - Also extend the `headerSentence` comment to say the sentence is plain text and the partner name inside it is bolded by `partnerSentenceHtml`. Write the bare name only, never `function partnerSentenceHtml`, because production comments must not contain doc-anchor needles.

2. **Add the pure helper (index.html).** Place it between `const PARTNER_HEADER_LABEL_STYLE = …;` and `function buildPartnerHeaderMjml`:
   ```js
   // Pure. The header sentence as HTML: the whole sentence is escaped first,
   // then the first occurrence of the escaped partner name is wrapped in a
   // strong element. No match, or an empty name, returns the escaped sentence
   // unchanged. Slice concatenation, not .replace, so $ sequences stay literal.
   function partnerSentenceHtml(sentence, name) {
     const s = escapeHtml(sentence);
     const n = escapeHtml(name);
     if (!n) return s;
     const i = s.indexOf(n);
     if (i === -1) return s;
     return s.slice(0, i) + '<strong>' + n + '</strong>' + s.slice(i + n.length);
   }
   ```
   Do not write an HTML comment opener or closer anywhere (see CODE-PATTERNS "no literal comment delimiters").

3. **Rewrite `buildPartnerHeaderMjml(tpl, sentence, width)` (index.html).** Keep the signature unchanged.
   - Add `const c = tpl.referral.colors;` at the top.
   - Change `<mj-body width="${width}px" background-color="#ffffff">` to `<mj-body width="${width}px" background-color="${SWEET_JAMES_PARTNER.gutterColor}">`.
   - Leave the first section (`css-class="kp-partner-header"`, padding, `background-color="#ffffff"`, `buildReferralHeaderTable(tpl, PARTNER_HEADER_LABEL_STYLE)`) byte-identical.
   - Change the second section's open tag to `<mj-section padding="4px 40px 20px 40px" background-color="#ffffff">`. That removes the `border-bottom` attribute.
   - Replace its `mj-text` with:
     ```
     <mj-table padding="0" cellpadding="0" cellspacing="0" width="100%">
       <tr>
         <td bgcolor="#EEF2F7" style="background-color:#EEF2F7;border-left:3px solid ${c.accent};padding:14px 18px;font-family:${REFERRAL_SANS};font-size:14px;line-height:21px;color:${c.ink};">${partnerSentenceHtml(sentence, SWEET_JAMES_PARTNER.name)}</td>
       </tr>
     </mj-table>
     ```
     For kpSweetJamesReferral, `c.accent` is `#20CE9C` and `c.ink` is `#0A1D40`. These are exactly the user's values, and the harness pins the literals. Every panel style must be inline on the td. Do not add an `mj-style`, an `mj-class` or a `css-class` for the panel, because the head is never spliced.
   - Update the comment block above `PARTNER_HEADER_LABEL_STYLE` / `buildPartnerHeaderMjml`, which currently reads "then one plain sentence". It should say the header row is followed by the sharing sentence in a tinted note panel with the partner name bolded, and that both sections are white at the content width on the `gutterColor` gutter.

4. **Rewrite `buildPartnerFooterMjml(tpl, width)` (index.html).** Keep the signature unchanged.
   - Change the mj-body to `background-color="${SWEET_JAMES_PARTNER.gutterColor}"`.
   - Delete ` border-top="1px solid #C9D0DC"` from the `kp-partner-footer` section. Keep its `css-class`, its padding, `background-color="#ffffff"` and all three `mj-text` blocks byte-identical, including `${PARTNER_DISCLAIMER_SLOT}`.
   - Do not touch `getPartnerFooterHtml`, `swapPartnerFooter` or `injectPartnerHeader`. The `kp-partner-(header|footer)` marker guard depends on the class names.

5. **Update the harness (index.html, inside `renderTestHarness`).**
   - **Section 21b, row 'Partner header: fragment is body-only and carries both logos, the sentence and the kp-partner-header marker':**
     - Replace `&& h.html.includes(escapeHtml(SWEET_JAMES_PARTNER.headerSentence))` with `&& h.html.includes(partnerSentenceHtml(SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.name)) && h.html.includes('<strong>' + escapeHtml(SWEET_JAMES_PARTNER.name) + '</strong>')`.
     - Add a sentence to its description saying the partner name is bolded inside the escaped sentence.
   - **Section 21b, insert three rows directly after that row:**
     - **`'Partner header: partnerSentenceHtml bolds the escaped name once and keeps the rest escaped'`.** The check returns true only if all of these hold:
       - `partnerSentenceHtml('Shared by Tom & Co <x>.', 'Tom & Co') === 'Shared by <strong>Tom &amp; Co</strong> &lt;x&gt;.'`
       - `partnerSentenceHtml('No name & here', 'Sweet James') === escapeHtml('No name & here')`
       - `partnerSentenceHtml('A b', '') === 'A b'`
       - `partnerSentenceHtml('X and X', 'X') === '<strong>X</strong> and X'`
       - `partnerSentenceHtml('Pay $& now', '$&') === 'Pay <strong>$&amp;</strong> now'`
       - Description: escape first, bold the first match only, no-op when absent, replacement patterns literal.
     - **`'Partner header: gray gutter from SWEET_JAMES_PARTNER.gutterColor, white 660px sections, no divider rule'`.** With `h = getPartnerHeaderHtml().html`, all of these must hold:
       - `SWEET_JAMES_PARTNER.gutterColor === '#f1f1f1'`
       - `/^\s*<div\b[^>]*background-color:#f1f1f1/i.test(h)`
       - `h.includes('max-width:660px')`
       - `h.includes('background-color:#ffffff')`
       - `!h.includes('#C9D0DC')`
       - `!buildPartnerHeaderMjml(phTpl, SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.contentWidth).includes('border-bottom')`
       - Description: the body fragment's outer wrapper div is what paints edge to edge, so it carries the gutter, and the sections stay white.
     - **`'Partner header: note panel is one inline-styled table cell holding the bolded sentence'`.** With `h` as above, all of these must hold:
       - `const tds = h.match(/<td\b[^>]*background-color:#EEF2F7[^>]*>/gi) || [];`
       - `tds.length === 1`
       - `tds[0].includes('bgcolor="#EEF2F7"')`
       - `tds[0].includes('border-left:3px solid #20CE9C')`
       - `tds[0].includes('font-size:14px')`
       - `tds[0].includes('color:#0A1D40')`
       - The text right after that tag starts with `partnerSentenceHtml(SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.name)`. Check it with `h.slice(h.indexOf(tds[0]) + tds[0].length).startsWith(...)`.
       - `!/<style\b/i.test(h)`
       - Description: Outlook-safe left rule on the cell, all styles inline because head styles are never spliced.
       - Match on the `#EEF2F7` background, not on the border. The header row's divider td also has `border-left:3px solid #20CE9C`.
   - **Section 21c, insert one row directly after `'Partner footer: standalone footer compiles with zero MJML warnings at 660px'`:**
     - **`'Partner footer: gray gutter, white 660px section, no top rule'`.** With `f = getPartnerFooterHtml().html`, all of these must hold:
       - `/^\s*<div\b[^>]*background-color:#f1f1f1/i.test(f)`
       - `f.includes('max-width:660px')`
       - `f.includes('background-color:#ffffff')`
       - `!f.includes('#C9D0DC')`
       - `!buildPartnerFooterMjml(phTpl, SWEET_JAMES_PARTNER.contentWidth).includes('border-top')`
       - `f.includes(PARTNER_DISCLAIMER_SLOT)`
   - **If MJML 4.15.3's actual wrapper or section markup differs** from `<div style="background-color:#f1f1f1;"…` / `max-width:660px` (inspect `getPartnerHeaderHtml().html` in the console), adapt the regex to the real compiled shape. Keep the intent: gutter on the outermost element, white on the sections. Report the adaptation as a declared deviation.
   - Do not edit any other harness row. The fixture rows (`class="kp-partner-header"` count, header splice parity, `class="kp-partner-footer"` position) must keep passing unchanged.

6. **Run and inspect.**
   - Serve: `python -m http.server 8080 --bind 127.0.0.1`. Open `http://127.0.0.1:8080/` and press Ctrl+Shift+T.
   - Every row must PASS. Section 16 and the Sweet James fixture section must run, not SKIP. Record the total row count for the CHANGELOG.
   - Do the visual check from the acceptance criteria: Partner newsletter mode, upload `fixtures/SJ-Newsletter-100126.html`, check desktop and mobile viewports. In View HTML, confirm the panel td's inline style.

7. **Docs.**
   - **ARCHITECTURE.md**, *Major Components / Layers*, "Partner newsletter mode" bullet:
     - Correct "the header is the `kpSweetJamesReferral` header row plus one sentence, compiled standalone at 660px". It should say the row is followed by the marketer-editable sentence in a tinted note panel: a single inline-styled table cell, `#EEF2F7`, 3px accent left rule. The partner name is bolded after escaping by `partnerSentenceHtml()` (grep `function partnerSentenceHtml`).
     - Say both sections are white at 660px on a gray gutter, `SWEET_JAMES_PARTNER.gutterColor`, painted by the body fragment's wrapper div.
     - In the footer sentence ("compiled standalone at 660px from MJML by `getPartnerFooterHtml()` (memoized, same body-fragment rule as the header)"), add: same gray gutter, no top rule.
     - The Data Model needs no change: there is no new state and `localStorage` is untouched.
   - **CODE-PATTERNS.md**, "Splice only the MJML body, never its head styles" bullet: append one sentence. Because only the body is spliced, its outer wrapper div is what paints edge to edge, so it carries mj-body's `background-color`. That is how the partner header and footer get their gray gutter (`SWEET_JAMES_PARTNER.gutterColor`). Every other style these blocks need, such as the note panel, must be inline.
   - **README.md**, "Partner newsletter mode":
     - In the **Keller Postman header** bullet, say the sentence appears in a light blue-gray note panel with a green left rule, with "Sweet James Accident Attorneys" in bold.
     - Say the header sits on the same light-gray background as the Sweet James layout, with a white 660px column.
     - In the **Keller Postman footer** bullet, say the footer sits on the same light-gray background around a white 660px column.
     - Use the phrase `note panel` at least once.

8. **CHANGELOG.md.** Insert a new top entry above `## 2026-10-03 — Added: source lint for partner newsletters`, headed `## 2026-10-05 — Changed: partner header/footer blend into the Sweet James layout` (use the actual commit date). Under `### Changed`:
   - `SWEET_JAMES_PARTNER` gains `gutterColor` (`#f1f1f1`). `buildPartnerHeaderMjml` and `buildPartnerFooterMjml` use it as the mj-body background, so the area outside the 660px column is gray like SJ's. The sections stay white and there is no extra vertical gray. Both signatures are unchanged.
   - The header sentence is now a tinted note panel: a table cell with `#EEF2F7` background, a 3px `#20CE9C` left border and 14px `#0A1D40` text. The partner name is bolded by the new pure `partnerSentenceHtml(sentence, name)` (escape first, then wrap the first escaped match, no-op when absent). It replaces the 15px sentence and its 1px `#C9D0DC` bottom rule.
   - The footer's 1px `#C9D0DC` top rule is removed.
   - Harness: the body-only header row now asserts the bolded sentence, plus four new rows (sentence helper, header gutter, note panel, footer gutter). Give the new total row count.
   - Docs: ARCHITECTURE.md, CODE-PATTERNS.md and README.md corrected.
   - The Mac snapshot (`EmailBuilder-Mac/index.html`) is refreshed from root.

9. **Refresh the Mac snapshot.**
   - If step 0 showed parity, copy root `index.html` over `EmailBuilder-Mac/index.html` and re-run the hash comparison. It must return True.
   - If step 0 showed divergence, still copy from root (CHANGELOG precedent, 2026-10-03: "This also brings in earlier unrefreshed changes"), say so in the CHANGELOG bullet, and report the pre-existing divergence as a finding.

10. **Commit.** Use the message `feat(TASK-052): partner header/footer gray gutter and sentence note panel`. Touch only the six owned files.

### Invariants: do not violate
- `css-class="kp-partner-header"` and `css-class="kp-partner-footer"`, `PARTNER_DISCLAIMER_SLOT`, `DEFAULT_UNSUBSCRIBE`, `footerLinesHtml`, `PARTNER_HEADER_LABEL_STYLE` and `buildReferralHeaderTable` output are unchanged. Referral-template output stays byte-identical.
- `extractMjmlBodyFragment`, `getPartnerHeaderHtml`, `getPartnerFooterHtml`, `injectPartnerHeader` and `swapPartnerFooter` are not edited.
- The width stays at `contentWidth` (660). No gray padding above the header or below the footer.

## Acceptance Criteria

1. `gutterColor: '#f1f1f1',` sits in `SWEET_JAMES_PARTNER` after `contentWidth`. PASS = exactly one grep match in that position.
2. Both mj-bodies use `${SWEET_JAMES_PARTNER.gutterColor}` and no white partner mj-body remains. PASS = the counts are 2 and 0; the sections are still `#ffffff`.
3. The header `border-bottom` and footer `border-top` (`#C9D0DC`) are gone. PASS = both greps return 0.
4. The note panel is an mj-table td with inline `#EEF2F7` (`bgcolor` and style), a 3px `#20CE9C` left border, 14px and `#0A1D40`. The sentence goes through `partnerSentenceHtml`. PASS = the greps match as specified.
5. The marker classes and the disclaimer slot survive. PASS = the greps return 1 each and the footer compile row PASSes.
6. The harness row is updated and the four new rows exist and PASS.
7. The full harness is green over HTTP, with Section 16 and the fixture section executed.
8. The visual check passes on desktop and mobile against the SJ fixture.
9. The ARCHITECTURE bullet is corrected and carries the `function partnerSentenceHtml` anchor and `gutterColor`.
10. The CODE-PATTERNS splice bullet documents the gutter and the inline-only rule.
11. README mentions the note panel and the gray background for both header and footer.
12. The CHANGELOG top entry is dated the commit day and has the listed content.
13. The Mac snapshot hash equals the root hash.

## Test Strategy

All tests are in-app Ctrl+Shift+T fixtures in `index.html` (`renderTestHarness`):
- **Section 21b, "Partner newsletter — KP header":** rewrite one assertion in the existing body-only row and add three rows (the `partnerSentenceHtml` unit cases, the header gutter and white sections, and the note panel's inline-styled cell).
- **Section 21c, "Partner newsletter — Mailchimp cleanup and KP footer":** add one row (footer gutter, no top rule, slot intact).
- **Section 16 anchor-drift guard:** it picks up the new ARCHITECTURE anchor `function partnerSentenceHtml` automatically. `ANCHOR_FLOORS` only rises, so no floor edit is needed.

No mocking is needed. The rows use the real memoized `getPartnerHeaderHtml()` / `getPartnerFooterHtml()` and the existing `phTpl`. Run over HTTP so Section 16 and the fixture section execute.

## Hardest Decision

How to paint the gutter. The white band exists because only the body fragment is spliced. MJML's outer wrapper div carries mj-body's `background-color` edge to edge, outside SJ's own `#f1f1f1` section cells, and SJ's `<body>` itself is `#ffffff`. Setting mj-body to `gutterColor` while every mj-section keeps `#ffffff` reproduces SJ's structure (a gray outer area around a 660px white cell) with a one-attribute change per builder. It also needs no change to extraction, splicing, the disclaimer slot or the marker guard.

Second: bolding by escape-then-wrap (the user's answer). The helper is a separate pure function so it can be unit-tested and so the harness can recompute the exact expected markup.

## Rejected Alternatives

- **Full-width `mj-wrapper`/`mj-section` with a gray background, or a hand-written `<table width="100%" bgcolor>` around the fragment.** This is more robust in Outlook desktop, which favours table and td backgrounds over div backgrounds. But it changes the fragment's outer shape and adds nesting the user didn't ask for. Switch to it if the real-client Outlook test shows the div gutter is dropped. That failure only falls back to today's white look, so nothing breaks.
- **Hardcoding `#20CE9C` / `#0A1D40` in the panel.** The values equal the kpSweetJamesReferral `accent` / `ink` tokens, and the builder already reads `tpl.referral.colors`. Using the tokens avoids duplicating hex. The harness pins the literals, so a token change is caught.
- **Bolding with `.replace(name, '<strong>$&</strong>')`.** Rejected. The project rule is slice concatenation and function replacers wherever `$` sequences could matter.
- **An `mj-text` containing a raw table, or `mj-raw`.** `mj-table` is the pattern `buildReferralHeaderTable` already uses, and it is valid under soft validation inside `mj-column`.
- **Splitting into three tasks.** Every slice must edit `index.html`, and harness, docs and snapshot must ship in the same commit as the behavior change. Three tasks would be strictly serial with no benefit.

## Lowest Confidence Area

- **Outlook desktop and the div background.** Outlook desktop's handling of `background-color` on the spliced wrapper div is unverified. If it is dropped, the gutter falls back to SJ's white body, which is today's look. The existing TASK-048 human-review test send should add a check: gray gutter visible around the KP header and footer in Outlook, and the panel's left rule and tint render. Part (c) of that review item ("white full-width band") becomes stale with this task and needs rewording outside this task's files.
- **Exact MJML 4.15.3 output shape.** The gutter rows assume the fragment starts with the wrapper div and that the sections carry `max-width:660px` / `background-color:#ffffff`. Step 5 allows a declared adaptation if the compiled markup differs.
- **Two stacked green rules.** The new panel's 3px green left rule sits under the header row's 3px green divider, offset horizontally. Judge the result in the visual check. The fix, if needed, is padding, not a structural change.
