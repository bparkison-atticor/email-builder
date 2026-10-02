---
id: TASK-050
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
  - criterion: "Allowlisted links get utm_source and utm_medium overwritten exactly once, utm_campaign filled only if missing, and other params untouched"
    verification: "Every row of the harness section 'Partner newsletter â€” UTM rewriting and link report' PASSes, including 'UTM: untagged link gets all four tags', 'UTM: existing utm_source overwritten, never duplicated', 'UTM: duplicate utm_source collapsed to one', 'UTM: partner utm_campaign kept', 'UTM: empty utm_campaign filled with kellerpostman_newsletter', 'UTM: other params (cpc=y) untouched and in place', 'UTM: &amp; separators preserved', 'UTM: raw & separators preserved', 'UTM: #fragment stays after the query'"
  - criterion: "Social, phone, mailto, third-party, unsubscribe and comment links are skipped byte-for-byte"
    verification: "Harness rows 'UTM: skip statuses for social, tel:, mailto:, third-party, {{{unsubscribe}}} and #anchor' and 'UTM: lookalike domains are not allowlisted' PASS. Fixture row 'Fixture: every non-sweetjames.com href is byte-identical to the source' PASSes."
  - criterion: "The Outlook-only and VML copies of each button are rewritten identically"
    verification: "Harness row 'UTM: mso-comment and VML hrefs rewritten exactly like the HTML copy' and fixture row 'Fixture: every sweetjames.com href (email, outlook-only, VML) carries exactly one utm_source=kellerpostman_newsletter and utm_medium=email and a utm_campaign' PASS"
  - criterion: "utm_content is derived from the nearest preceding section heading"
    verification: "Harness rows 'UTM: utm_content slug from the nearest preceding heading' and 'UTM: no heading before the link means no utm_content' PASS. In the fixture's View HTML, the scholarship 'Apply Today!' link carries utm_content equal to the slug of the heading above it (record the exact value in the done report)."
  - criterion: "Copy HTML in partner mode opens the link report, and only its Copy button copies"
    verification: "Partner mode with the fixture loaded: clicking Copy HTML opens #linkReportModal, listing one row per href occurrence plus each removed Mailchimp item, with columns Where / Status / Before / After and a summary line of counts. The clipboard is unchanged until the report's Copy HTML is clicked, which shows 'Copied' and puts the View HTML text on the clipboard. Esc and click-outside close the report. In the View HTML modal, its Copy HTML in partner mode closes that modal and opens the report. Template mode's Copy HTML behaves exactly as before."
  - criterion: "Report cells are escaped"
    verification: "Harness row 'Report: URLs are HTML-escaped and counts are correct' PASSes"
  - criterion: "The whole harness is green"
    verification: "After a fresh reload, Ctrl+Shift+T over http://127.0.0.1:8080 shows every row PASS, including Section 16 and all partner sections (fixture rows PASS, not SKIPPED)"
  - criterion: "No literal HTML comment delimiters are added"
    verification: "git diff <pre-task HEAD> -- index.html | grep -E '^[+].*(<!--|-->)' prints nothing"
  - criterion: "Docs ship in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the execution date and names UTM rewriting and the link report. ARCHITECTURE.md contains grep `function rewritePartnerLinks` and grep `id=\"linkReportModal\"`, and its Copy / output flow bullet describes the report gate. CODE-PATTERNS.md has a rewritePartnerUtm entry that says URLSearchParams/URL must not re-serialize partner hrefs. The README partner section documents the UTM rules, the utm_campaign fallback and the report."
  - criterion: "The Mac snapshot is byte-identical to root"
    verification: "(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash returns True"
depends_on: [TASK-049]
estimated_complexity: high
epic: partner-newsletter
test_strategy:
  needed: true
  justification: "Query-string surgery with many edge cases (duplicates, separators, fragments, lookalike hosts, mso/VML copies). The link report gates a send-to-list action."
  targets:
    - behavior: "rewritePartnerUtm input/expected table: untagged, overwrite, duplicate collapse, campaign keep/fill, utm_content keep/fill, other params, &amp; vs &, fragment"
      test_file: "index.html"
      type: unit
    - behavior: "classifyPartnerHref: allowlist incl. www subdomain; lookalikes rejected; social/tel/mailto/third-party/unsubscribe/anchor/unreadable statuses"
      test_file: "index.html"
      type: unit
    - behavior: "rewritePartnerLinks: mso + VML copies rewritten identically; comment hrefs skipped; heading-derived utm_content; bytes outside hrefs unchanged; records in document order"
      test_file: "index.html"
      type: unit
    - behavior: "buildLinkReportHtml: escaping, status labels, counts"
      test_file: "index.html"
      type: unit
    - behavior: "Fixture: all sweetjames.com hrefs tagged exactly once; non-allowlisted hrefs byte-identical; report covers every href"
      test_file: "index.html"
      type: integration
---

# UTM rewriting for allowlisted partner links and the link report before copy

## Objective

For every `sweetjames.com` href in the partner output, wherever it appears (plain HTML, the Outlook-only copy inside `<!--[if mso]>`, or a VML `v:roundrect`):
- set `utm_source=kellerpostman_newsletter`, overwriting any existing value and never duplicating it;
- set `utm_medium=email`;
- keep the partner's `utm_campaign`, filling `kellerpostman_newsletter` only when it is missing or empty;
- fill `utm_content` with a slug of the nearest preceding section heading when none is present;
- leave every other parameter, the separator style (`&amp;` vs `&`) and the fragment untouched.

Social, `tel:`, `mailto:`, third-party, unsubscribe and anchor links are skipped. Copy HTML in partner mode then opens a link report with one row per link occurrence (where, status or skip reason, before, after), including TASK-049's removed Mailchimp items. Only the report's own Copy button writes to the clipboard.

## Implementation Steps

0. **Pre-flight.** Clean-tree check on the owned files, and record Mac snapshot parity.

1. **Fixture survey.** List every href in the fixture with its `where` (from TASK-049's `findPartnerHrefs`), its existing utm params and its `cpc`-style params. Identify the heading markup that precedes each content block, and the "Apply Today!" link. Record all of this in the done report.
   - If headings are not `<h1>`â€“`<h6>`, set `PARTNER_HEADING_RE` (step 4) to the construct the fixture actually uses, for example a bold `mceText` paragraph class, and document it.

2. **Config.**
   - Extend `SWEET_JAMES_PARTNER` with `domains: ['sweetjames.com']` and `utm: { source: 'kellerpostman_newsletter', medium: 'email', campaignFallback: 'kellerpostman_newsletter' }`. Comment that the fallback came from a tentative answer (IDEA-010 Q2).
   - Add `const PARTNER_SOCIAL_DOMAINS = ['instagram.com', 'facebook.com', 'fb.com', 'youtube.com', 'youtu.be', 'x.com', 'twitter.com', 'linkedin.com', 'tiktok.com'];`.

3. **Pure `classifyPartnerHref(value)`** returns a status string. Check in this order:
   - contains `{{` â†’ `'skipped: unsubscribe'` if it contains `unsubscribe`, else `'skipped: merge field'`
   - starts `#` â†’ `'skipped: anchor'`
   - `tel:` â†’ `'skipped: phone'`
   - `mailto:` â†’ `'skipped: mailto'`
   - otherwise decode `&amp;` to `&` and run `new URL()` in try/catch â†’ `'skipped: unreadable URL'` on failure
   - hostname equals or `.`-suffix-matches an allowlisted domain â†’ `'rewrite'`
   - matches a social domain the same way â†’ `'skipped: social'`
   - else `'skipped: third-party'`
   
   Hosts like `sweetjames.com.evil.test` and `notsweetjames.com` must not match. `URL` is used only to read the hostname, never to rebuild the href.

4. **Pure `rewritePartnerUtm(href, contentLabel)` (string surgery only; never URLSearchParams or URL serialization).**
   1. `sep` is `'&amp;'` if the href contains `&amp;`, else `'&'` if it contains a raw `&`, else `'&amp;'`.
   2. Split off the fragment at the first `#`, then the query at the first `?`.
   3. `pairs = query.split(/&amp;|&/).filter(p => p !== '')`. Compare keys case-insensitively on the text before the first `=`.
   4. `utm_source` and `utm_medium` are **overwrite**: replace the first occurrence in place and drop later duplicates, or append if absent.
   5. `utm_campaign` is **fill**: keep the first non-empty occurrence and drop duplicates; if absent or empty, set the fallback in the first occurrence's position, or append.
   6. `utm_content` is **fill** with `contentLabel`, only when `contentLabel` is non-empty.
   7. Append missing keys in this order: source, medium, campaign, content.
   8. Rebuild as `path + (pairs.length ? '?' + pairs.join(sep) : '') + fragment`.
   
   The double slash in a path (e.g. `â€¦2026//?utm`) is preserved, because TASK-051 lints it.

5. **Headings and slugs.**
   - `const PARTNER_HEADING_RE = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi` (or the fixture-derived construct). Create a fresh copy per call.
   - `function findNearestHeading(html, offset)` returns the text of the last heading whose start is before `offset`, or `''`. Extract text with `new DOMParser().parseFromString(inner, 'text/html').body.textContent`. This reads only and never serializes output; comment that.
   - `function slugifyPartnerLabel(text)`: lowercase, drop `'` and `â€™`, turn runs of non-`[a-z0-9]` into `_`, trim `_`, take the first 50 characters, trim `_` again.

6. **Pure `rewritePartnerLinks(html)`** returns `{ html, links }`.
   - Iterate `findPartnerHrefs(html)` in document order.
   - A `'comment'` occurrence gets status `'skipped: inside comment'`.
   - Otherwise, when classify returns `'rewrite'`, set `after = rewritePartnerUtm(value, slugifyPartnerLabel(findNearestHeading(html, attrStart)))` and status `'rewritten'`, or `'unchanged (already tagged)'` when `after === value`.
   - Every other status keeps `after = value`.
   - Rebuild the document by concatenating untouched slices and the new values at `[valueStart, valueEnd)`.
   - Each record is `{ before, after, status, where, label }`.

7. **Pipeline.**
   - In `buildPartnerNewsletter`, run `rewritePartnerLinks` after `swapPartnerFooter` and before the leftover guards.
   - `links` = removed records (from TASK-049) followed by rewrite records.
   - Update the shape comment.

8. **Link report modal (markup after `#htmlModal`, no HTML comment).**
   - `<div class="modal-overlay" id="linkReportModal" role="dialog" aria-modal="true" aria-labelledby="linkReportTitle">`, using the existing `.modal` shell:
     - header `<h2 id="linkReportTitle">Check links before copying</h2>` plus `#linkReportClose`;
     - `<div class="modal-body" id="linkReportBody">`;
     - footer with `<span class="modal-meta" id="linkReportMeta">`, a Cancel button `#linkReportCancel`, and `<button class="btn-primary" id="linkReportCopy">Copy HTML</button>`.
   - CSS: `#linkReportModal .modal-body { flex-direction: column; overflow-y: auto; }`, plus a compact table style (12px, `word-break: break-all` on URL cells, a status pill with a neutral background, and a muted row style for skipped items).

9. **Pure `buildLinkReportHtml(links)`** returns `{ html, summary }`.
   - It builds a `<table>` with columns #, Where, Status, Before, After.
   - Where labels: emailâ†’"Email", outlook-onlyâ†’"Outlook-only copy", outlook-vmlâ†’"Outlook button (VML)", commentâ†’"Inside a comment".
   - After is shown as "â€”" when unchanged, and as "(removed)" for removed items.
   - Every cell value goes through `escapeHtml`.
   - `summary` reads `${n} links Â· ${r} rewritten Â· ${s} skipped Â· ${m} removed`.

10. **Wiring.**
    - `function openLinkReport()`:
      - Run the same validation as `runPartnerCopyAction` without copying: empty source â†’ `markInvalid` + `showCopyError`; `render()` then `!lastHtml` â†’ `showCopyError`.
      - Fill the body and meta from `lastPartnerResult.links`, then add `.visible`.
    - Copy button listener: when `partnerMode`, call `openLinkReport()` and return. Template mode is unchanged.
    - `#linkReportCopy` click: `const r = await runCopyAction();`, then flash 'Copied' or 'Copy failed' on that button with `flashCopyButton`.
    - Cancel, close and click-outside close the report.
    - `copyFromModal` click in partner mode: `closeHtmlModal(); openLinkReport();` and return.
    - Escape chain: check `linkReportModal` before `htmlModal`.
    - Change the main button's `title` or `aria` description to "Review links, then copy" only in partner mode (optional; keep the label "Copy HTML").

11. **Harness: new section** `harnessSection(body, 'Partner newsletter â€” UTM rewriting and link report')`, before the fixture section.
    - A `renderHarnessRows` table over `rewritePartnerUtm` (`input`, optional `label`, `expected`), with `opts.json: true` so separators are visible:
      - 'UTM: untagged link gets all four tags'
      - 'UTM: existing utm_source overwritten, never duplicated'
      - 'UTM: duplicate utm_source collapsed to one'
      - 'UTM: partner utm_campaign kept'
      - 'UTM: empty utm_campaign filled with kellerpostman_newsletter'
      - 'UTM: existing utm_content kept'
      - 'UTM: other params (cpc=y) untouched and in place'
      - 'UTM: &amp; separators preserved'
      - 'UTM: raw & separators preserved'
      - 'UTM: #fragment stays after the query'
      - 'UTM: double slash in path preserved'
    - Then predicate rows:
      - 'UTM: allowlist accepts sweetjames.com and www.sweetjames.com'
      - 'UTM: lookalike domains are not allowlisted'
      - 'UTM: skip statuses for social, tel:, mailto:, third-party, {{{unsubscribe}}} and #anchor'
      - 'UTM: mso-comment and VML hrefs rewritten exactly like the HTML copy' (synthetic doc with `PN_C`/`PN_E`)
      - 'UTM: hrefs inside a plain comment are skipped'
      - 'UTM: <link href> in the head is not reported'
      - 'UTM: utm_content slug from the nearest preceding heading'
      - 'UTM: no heading before the link means no utm_content'
      - 'UTM: bytes outside href values are unchanged'
      - 'Report: URLs are HTML-escaped and counts are correct'
      - 'Report: #linkReportModal, #linkReportCopy and #linkReportCancel exist'

12. **Harness: fixture rows:**
    - 'Fixture: every sweetjames.com href (email, outlook-only, VML) carries exactly one utm_source=kellerpostman_newsletter and utm_medium=email and a utm_campaign'
    - 'Fixture: every non-sweetjames.com href is byte-identical to the source'
    - 'Fixture: report has one record per href in the output plus the removed items'
    - 'Fixture: params other than utm_* are preserved on every rewritten link'

13. **Docs.**
    - **ARCHITECTURE.md**
      - Partner bullet: UTM stage (grep `function rewritePartnerLinks`), the rules, and the heading-derived `utm_content`.
      - UI controls bullet: the link report modal (grep `id="linkReportModal"`).
      - Copy / output flow bullet: in partner mode, Copy HTML (main and View HTML modal) opens the report; only `#linkReportCopy` calls `runCopyAction()`.
    - **CODE-PATTERNS.md**: Shared Utilities entry for `rewritePartnerUtm` (grep `function rewritePartnerUtm`). Partner hrefs are rewritten by string surgery: never rebuild them with `URL`/`URLSearchParams`, which re-encode values and reorder params. Document the separator-style rule and the overwrite/fill semantics.
    - **README.md** partner section: the UTM rules (including the `kellerpostman_newsletter` campaign fallback, flagged as provisional), which links are skipped, and how to read the report.
    - **CHANGELOG.md**: top entry `## <date> â€” Added: UTM rewriting and link report for partner newsletters`, plus the Mac snapshot note.

14. **Finish.** Refresh the Mac snapshot, run the full harness in Template mode plus the manual checks, and commit `feat(TASK-050): partner UTM rewriting and link report before copy`.

### Invariants
- Same four invariants as TASK-047.
- Only href attribute values change. Every other byte of the document is identical, and the harness row 'UTM: bytes outside href values are unchanged' enforces it.

## Acceptance Criteria

1. The UTM edge-case table PASSes in full.
2. Skips are byte-for-byte and lookalikes are rejected.
3. mso, VML and HTML copies are rewritten identically, and the fixture row PASSes.
4. `utm_content` comes from the nearest heading, and the fixture value is recorded.
5. Copy is gated by the report in partner mode (main button and View HTML modal), and template mode is unchanged.
6. Report cells are escaped.
7. The full harness is green.
8. The diff adds no comment delimiters.
9. The docs greps pass and the CHANGELOG entry is present.
10. The Mac snapshot hash equals root.

## Test Strategy

- One `renderHarnessRows` input/expected table for `rewritePartnerUtm`, with JSON rendering so `&` vs `&amp;` is visible.
- Predicate rows for classification, document-level rewriting (mso/VML parity, comments, `<link>`, headings, byte-identity) and report escaping and DOM presence.
- Four fixture rows assert the real export end to end.
- The clipboard is never exercised in the harness. Copy gating is a manual AC.

## Hardest Decision

Rewriting query strings by hand rather than with `URL`/`URLSearchParams`. The platform API is the obvious choice, but it re-encodes values (spaces, `+`, `%` sequences), normalizes `&amp;` and can reorder params. That violates "leave other params untouched", and it would make the HTML copy and the VML copy of the same button diverge if they were encoded differently. The custom splitter only ever touches the four `utm_*` keys and preserves each href's own separator style.

The second decision was keeping an existing partner `utm_content` (fill-only). It mirrors the `utm_campaign` rule and avoids clobbering the partner's own labels, at the cost of mixed labelling if the partner tags some links.

## Rejected Alternatives

- **A global regex replace of `utm_source=â€¦`.** Rejected because it cannot handle absent, duplicate or empty params, or append order.
- **De-duplicating mso and VML rows in the report.** Rejected because the marketer should see that both copies were rewritten. A "Where" column is clearer.
- **A per-link manual utm_content field.** Rejected because the answered question chose heading-derived labels. It could be added to the report later.
- **Overwriting partner utm_content.** Rejected for the reason given above. Flip it if Sweet James asks for KP-only labels.

## Lowest Confidence Area

- **Heading detection.** If the fixture's section titles are not `h` tags, `PARTNER_HEADING_RE` must be adapted in step 1, and some links (e.g. the header logo link) may get no label.
- **Mixed separators** inside one href are normalized to the dominant style. This is semantically equal but not byte-equal, and is assumed rare.
- **The campaign fallback value was a tentative answer.** It lives in one constant.
