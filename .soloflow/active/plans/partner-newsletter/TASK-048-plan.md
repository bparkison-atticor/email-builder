---
id: TASK-048
idea: IDEA-010
status: approved
created: 2026-10-02T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - fixtures/SJ-Newsletter-100126.html
  - .soloflow/active/ideas/IDEA-010.md
acceptance_criteria:
  - criterion: "The referral header is extracted into a shared helper with byte-identical referral output"
    verification: "View HTML text for 'NDC WK - ENG - Referral' and 'Keller Postman (KP) - ENG - Referral', captured after a fresh reload with no typing before the edit and again after it, is byte-identical (PowerShell Get-FileHash equality on the saved files). grep -c 'function buildReferralHeaderTable(tpl)' index.html returns 1. Harness row 'Partner header: buildReferralMjml embeds buildReferralHeaderTable verbatim (NDC and KP)' PASSes."
  - criterion: "The KP header compiles standalone at 660px as a body-only fragment"
    verification: "Harness rows 'Partner header: standalone header compiles with zero MJML warnings at 660px' and 'Partner header: fragment is body-only and carries both logos, the sentence and the kp-partner-header marker' PASS"
  - criterion: "The header is spliced after the hidden preheader and immediately before the first <center>, with no other byte changed"
    verification: "Harness rows 'Partner header: inserted after the hidden preheader and immediately before <center>', 'Partner header: everything outside the insertion point is byte-identical', and fixture rows 'Fixture: KP header inserted once, after the preheader, before the first <center>' and 'Fixture: header splice changes nothing else' PASS"
  - criterion: "A missing anchor or an already-processed file blocks with a humanized error"
    verification: "Harness rows 'Partner header: missing <center> blocks with a plain-English error' and 'Partner header: already-processed input is refused' PASS. Manually, pasting the fixture with every '<center' renamed to '<section' shows a #warn message starting 'Partner newsletter:' with no '<' or '>', and Copy HTML is blocked."
  - criterion: "The preview shows the KP header above the Sweet James newsletter"
    verification: "Upload the fixture in partner mode. The preview shows the KP logo | divider | 'In partnership with' + Sweet James logo row and the sharing sentence above the newsletter, in both the Desktop and Mobile viewports. View HTML contains the sentence text exactly once."
  - criterion: "The whole harness is green"
    verification: "After a fresh reload, Ctrl+Shift+T over http://127.0.0.1:8080 shows every row PASS, including Section 16 and both existing referral sections (18 and 20)"
  - criterion: "No literal HTML comment delimiters are added"
    verification: "git diff <pre-task HEAD> -- index.html | grep -E '^[+].*(<!--|-->)' prints nothing"
  - criterion: "Docs ship in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the execution date and names the KP header. ARCHITECTURE.md contains grep `function injectPartnerHeader` and its MJML pipeline bullet names buildReferralHeaderTable. CODE-PATTERNS.md has a Shared Utilities entry for grep `function buildReferralHeaderTable` and a gotcha about not carrying MJML head styles (grep `function extractMjmlBodyFragment`). The README partner section describes the header and the missing-anchor error."
  - criterion: "The Mac snapshot is byte-identical to root"
    verification: "(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash returns True"
depends_on: [TASK-047]
estimated_complexity: medium
epic: partner-newsletter
test_strategy:
  needed: true
  justification: "Refactors a shared builder under a byte-parity requirement and adds a string splice whose failure mode (wrong anchor, double insert, collateral edits) is silent without tests."
  targets:
    - behavior: "buildReferralMjml output contains buildReferralHeaderTable(tpl) verbatim for NDC and KP (plus the manual before/after View HTML hash check)"
      test_file: "index.html"
      type: unit
    - behavior: "buildPartnerHeaderMjml compiles with zero errors at width 660px; the extracted fragment has no html/head/body/style tags, has both logo URLs, the sentence and class kp-partner-header"
      test_file: "index.html"
      type: unit
    - behavior: "injectPartnerHeader: placement after the preheader and before <center; byte-identity outside the insertion; a missing anchor and the already-processed guard give humanized errors"
      test_file: "index.html"
      type: unit
    - behavior: "Fixture: header injected exactly once at the right spot; removing it restores the unwrapped fixture byte-for-byte"
      test_file: "index.html"
      type: integration
---

# KP header injection (standalone 660px MJML fragment spliced before `<center>`)

## Objective

Make the partner output identifiable as coming from Keller Postman. The kpSweetJamesReferral co-branded header (KP logo | accent divider | "In partnership with" + Sweet James logo) is compiled as a standalone MJML document at 660px with one plain sentence saying KP is sharing its partner firm's newsletter. Only the body fragment is extracted, and it is spliced into the partner string immediately before the first `<center>` that follows `<body>`, which places it after the hidden preheader divs. A missing anchor blocks Copy with a humanized error. The header markup is extracted from `buildReferralMjml` into a shared pure helper without changing referral output by a single byte.

## Implementation Steps

0. **Baseline before any edit.**
   - Run a clean-tree check on the owned files (as in TASK-047 step 0) and record Mac snapshot parity.
   - Serve the app and reload. Select **NDC WK - ENG - Referral** without typing, open View HTML, and save the textarea text to the scratchpad as `ndc-before.html`.
   - Repeat for **Keller Postman (KP) - ENG - Referral** and save it as `kp-before.html`.
   - The headless-Chrome method used in SPRINT-012 is also acceptable.

1. **Extract `buildReferralHeaderTable(tpl)` (pure), placed directly above `buildReferralMjml`.**
   - Move the logo block into it: the explanatory comment, `logoH`, `partnerLogoH`, `logo`, `partnerLogo`, and the `const c = r.colors` they need.
   - Move the `<mj-table padding="0" cellpadding="0" cellspacing="0"> â€¦ </mj-table>` literal into it as well.
   - Return the literal with its first line unindented and every following line at its current absolute indentation. This is the same convention as `buildMjmlHeadPreamble`.
   - In `buildReferralMjml`, replace those lines with `          ${buildReferralHeaderTable(tpl)}` at the same 10-space position. Keep `logoH`/`partnerLogoH` out of `buildReferralMjml` only if nothing else there reads them (today nothing does).
   - Do not change any attribute, whitespace or order.

2. **Extend `SWEET_JAMES_PARTNER`** with:
   - `headerTemplateKey: 'kpSweetJamesReferral'`
   - `headerSentence: 'Keller Postman is sharing this newsletter from our partner firm, Sweet James Accident Attorneys.'`
   - `contentWidth: 660`
   
   Comment that the sentence is marketer-editable copy.

3. **Pure `buildPartnerHeaderMjml(tpl, sentence, width)`** returns a full MJML document with these parts:
   - `<mj-head>` contains only `<mj-attributes><mj-all font-family="${REFERRAL_SANS}" /></mj-attributes>`. No `mj-font`, `mj-style` or preview.
   - `<mj-body width="${width}px" background-color="#ffffff">`.
   - Section 1: `<mj-section css-class="kp-partner-header" padding="24px 40px 8px 40px" background-color="#ffffff">`, with one `mj-column` containing `${buildReferralHeaderTable(tpl)}`.
   - Section 2: `<mj-section padding="4px 40px 20px 40px" background-color="#ffffff" border-bottom="1px solid #C9D0DC">`, with `<mj-text padding="0" font-size="15px" line-height="1.5" color="${tpl.referral.colors.ink}">${escapeHtml(sentence)}</mj-text>`.

4. **Pure `extractMjmlBodyFragment(html)`** returns the inner content of the first `<bodyâ€¦>â€¦</body>`, or `''` when there is none. Comment why: MJML's head `<style>` (body reset and `p { margin:13px 0 }`) would restyle the partner's own content, so only the body is spliced.

5. **Memoized compile.**
   - `let partnerHeaderCache = null; function getPartnerHeaderHtml()` returns `{ html, error }`.
   - In a try block: `const out = mjml2html(buildPartnerHeaderMjml(templates[SWEET_JAMES_PARTNER.headerTemplateKey], SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.contentWidth), { validationLevel: 'soft' })`, giving `{ html: extractMjmlBodyFragment(out.html), error: '' }`.
   - On catch, return `{ html: '', error: humanizePartnerError('header-compile-failed') }`.
   - Never surface the MJML exception text.

6. **Pure `injectPartnerHeader(html, headerHtml)`** returns `{ html, error }`:
   - If `/\bkp-partner-header\b/.test(html)`, return the `already-processed` error.
   - Find `/<body\b[^>]*>/i`. If it is missing, return `not-a-document`.
   - Find the first `/<center\b/i` at or after the end of the body open tag (use a `/gi` regex with `lastIndex` set, freshly constructed per call). If it is missing, return `header-anchor-missing`.
   - Otherwise return `html.slice(0, i) + headerHtml + html.slice(i)` (slice concatenation, no `.replace`).

7. **Humanizer codes.** Add these to `PARTNER_ERROR_MESSAGES`:
   - `header-anchor-missing`: "couldn't find where the Keller Postman header goes. This file doesn't have the usual Sweet James layout (the newsletter should sit in a centered block right after the hidden preview text). Re-export it from Mailchimp, or ask Sweet James for the original file."
   - `already-processed`: "this file already has the Keller Postman header. It looks like output copied from this tool. Paste the original Sweet James file instead."
   - `header-compile-failed`: "the Keller Postman header couldn't be built. This is a problem in the app, not in your file. Tell the Email Builder maintainer."

8. **Pipeline.**
   - Change the signature to `buildPartnerNewsletter(source, parts = defaultPartnerParts())`, where `function defaultPartnerParts()` returns `{ headerHtml, headerError }` from `getPartnerHeaderHtml()`.
   - After the not-a-document check: if `parts.headerError`, set the error. Otherwise run `injectPartnerHeader` and adopt its html, or its error.
   - Update the shape comment.

9. **Harness: new synthetic section** `harnessSection(body, 'Partner newsletter â€” KP header')`, inserted after the ingest section and before the fixture section. It uses `PN_C`/`PN_E` and a stub header `'<div class="kp-partner-header">HDR</div>'` for the splice rows. Predicate rows:
   - 'Partner header: buildReferralMjml embeds buildReferralHeaderTable verbatim (NDC and KP)'
   - 'Partner header: standalone header compiles with zero MJML warnings at 660px' (errors length is 0 and the MJML includes `width="660px"`)
   - 'Partner header: fragment is body-only and carries both logos, the sentence and the kp-partner-header marker' (no `<html`, `<head`, `<body`, `<style`; includes the KP `logoUrl`, `partnerLogoUrl`, the escaped sentence, and `class="kp-partner-header"`)
   - 'Partner header: inserted after the hidden preheader and immediately before <center>'
   - 'Partner header: everything outside the insertion point is byte-identical' (`out.replace(stub, '') === input`, using a function replacer is unnecessary here because the stub is a literal)
   - 'Partner header: missing <center> blocks with a plain-English error' (starts 'Partner newsletter:' and has no `[<>]`)
   - 'Partner header: already-processed input is refused'

10. **Harness: fixture rows** (push into the Section 'Partner newsletter â€” Sweet James fixture' `fixtures` array). Test the stage in isolation so later tasks' transforms don't invalidate it:
    - 'Fixture: KP header inserted once, after the preheader, before the first <center>': with `u = unwrapPartnerHtml(src).html` and `h = getPartnerHeaderHtml().html`, `injectPartnerHeader(u, h)` has no error. `class="kp-partner-header"` occurs exactly once. The insertion index is greater than the index of the first `display:none` after `<body` and equals the index of the first `<center` in `u`.
    - 'Fixture: header splice changes nothing else' (`out.html.slice(0, i) + out.html.slice(i + h.length) === u`).

11. **Docs.**
    - **ARCHITECTURE.md**
      - Partner bullet: header compiled standalone at 660px from the kpSweetJamesReferral config, body fragment only, spliced before the first `<center>` (grep `function injectPartnerHeader`), memoized, with the already-processed guard.
      - MJML pipeline bullet: `buildReferralMjml` now gets its header row from `buildReferralHeaderTable(tpl)`, which is shared with the partner header.
    - **CODE-PATTERNS.md**
      - Shared Utilities entry `buildReferralHeaderTable` (grep `function buildReferralHeaderTable`): purpose, the first-line-unindented contract, the byte-parity guarantee, both callers.
      - A gotcha under it or under the partner pattern: when splicing MJML output into foreign HTML, use only the body fragment (grep `function extractMjmlBodyFragment`) and never the head styles.
    - **README.md**: partner section describes the header, the sentence, and the error when the layout anchor is missing.
    - **CHANGELOG.md**: new top entry `## <date> â€” Added: KP header on partner newsletters`. Mention the helper extraction with "NDC and KP referral output byte-identical" and the Mac snapshot.

12. **Parity check.** Recapture `ndc-after.html` and `kp-after.html` exactly as in step 0 and compare hashes. Both must be equal. If not, fix the extraction. Do not adjust the baseline.

13. **Finish.** Refresh the Mac snapshot (TASK-047 step 15 rule), run the full harness in Template mode, do the manual partner checks, and commit `feat(TASK-048): KP header injection for partner newsletters`.

### Invariants
- Same four invariants as TASK-047: no comment-delimiter literals, no column-0 harness lines, function replacers for partner text, template-mode export unchanged.
- The header fragment is computed once per page load (memoized). `render()` must not call `mjml2html` per keystroke in partner mode.

## Acceptance Criteria

1. Referral output is byte-identical before and after the extraction (hash check), the helper exists, and its harness row PASSes.
2. The standalone header compiles cleanly at 660px and the fragment is body-only with both logos, the sentence and the marker.
3. The splice is correctly placed, the rest of the document is byte-identical, and both fixture rows PASS.
4. A missing anchor or an already-processed file gives a 'Partner newsletter:' message with no brackets, and Copy is blocked.
5. The preview visibly shows the header in both viewports, and the sentence appears once in View HTML.
6. The full harness is green, including Section 16 and the referral sections.
7. The diff adds no comment delimiters.
8. The docs greps pass and the CHANGELOG entry is present.
9. The Mac snapshot hash equals root.

## Test Strategy

- Add one synthetic harness section, 'Partner newsletter â€” KP header', with seven predicate rows. Use a stub header string for the splice rows so they test placement and byte-identity independently of MJML output.
- Add two fixture rows inside the async fixture section. They test `injectPartnerHeader` directly on the unwrapped fixture, so TASK-049/050 transforms cannot break them.
- Referral byte-parity is proven by the before/after View HTML hash comparison, with the permanent "embeds verbatim" row as its regression lock. Existing Sections 18 and 20 (width/height, palette, footer) must stay green.

## Hardest Decision

Where the header lives in the partner document, and what gets carried with it. Splicing the full MJML document, or its head `<style>`, would restyle the partner's own content: MJML resets `p` margins and `body`. So only the body fragment is spliced. That costs the `ref-partner-label` mobile media query, which is acceptable: the label stays 13px on phones. The anchor is "first `<center` after `<body`". In Mailchimp exports this is the outer layout wrapper, and the preheader divs precede it by construction, so "after the preheader, before `<center>`" is one search rather than two fragile ones.

## Rejected Alternatives

- **Hand-written header `<table>`.** Rejected because CODE-PATTERNS mandates MJML for layout and it would fork the header markup from the referral template.
- **Calling `buildReferralMjml` and cutting its output.** Rejected because the referral wrapper adds the stripe borders and 600px width. A shared `buildReferralHeaderTable` keeps a single source of truth.
- **Inserting inside `<center>` (inside the partner's 660 table).** Rejected because it would require knowing the partner's table structure. Revisit if Outlook desktop renders a visible gap between the header and the partner layout.

## Lowest Confidence Area

- Visual fit. The header is 660px wide on white over the partner's body background, and Outlook desktop may render a seam. Check in Outlook during verification if possible.
- Interpolating a multi-line return value must reproduce the original whitespace exactly. The hash check is the gate.
- Header sentence wording is marketer copy and may need sign-off.
- The Sweet James logo remains hotlinked from sweetjames.com (FIND-SPRINT-012-7).
