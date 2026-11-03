---
id: TASK-078
title: "Partner pipeline: comment-aware layout anchors and a whitespace-tolerant disclaimer carry"
idea: SPRINT-011-019-proposal (B1)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - js/partner.js
  - js/dev/harness.js
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - README.md
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - js/editor.js
  - fixtures/SJ-Newsletter-100126.html
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/partner--sj-fixture/compiled.html
  - .soloflow/active/findings/SPRINT-014-findings.md
acceptance_criteria:
  - criterion: "The header anchor and the footer anchor come from one comment-aware helper"
    verification: "grep -c 'export function pnFindLayoutAnchors' js/partner.js returns 1; grep -n 'const centerRe = /<center' js/partner.js returns 0 matches; injectPartnerHeader and swapPartnerFooter both call pnFindLayoutAnchors (grep -c 'pnFindLayoutAnchors(' js/partner.js returns at least 3: the definition plus two calls)"
  - criterion: "A document whose only <center> before the content sits inside an Outlook conditional comment is refused with header-anchor-missing and left unchanged"
    verification: "The new harness row 'Partner header: a <center> inside an Outlook comment is not an anchor (header-anchor-missing)' passes"
  - criterion: "The disclaimer matcher tolerates &nbsp;, &#160;, &#xa0;, <br> and runs of whitespace between the two words"
    verification: "grep -c 'disclaimerMatcher: /attorney advertising/i' js/partner.js returns 0; the harness rows for the &nbsp; + heading case and the <br> case pass"
  - criterion: "A disclaimer that is an inline element inside a footer td holding other visible text is carried alone, not with the whole cell"
    verification: "The new harness row 'Partner footer: an inline disclaimer in a shared td is carried without the rest of the cell' passes (output contains the span once and no 'Copyright')"
  - criterion: "A footer removal that would cut an Outlook comment reports footer-unsafe, not footer-missing"
    verification: "grep -c \"'footer-unsafe':\" js/partner.js returns 1; grep -c \"fail('footer-unsafe')\" js/partner.js returns 1; the humanizePartnerError coverage row includes 'footer-unsafe' and passes"
  - criterion: "Callers that pass only some of the four parts keys get the real header or footer for the missing ones"
    verification: "grep -c \"'footerError' in parts\" js/partner.js returns 0; the new harness row 'Partner: parts with only footer keys still get the real KP header' passes"
  - criterion: "Matcher change verified differentially (CLAUDE.md rule)"
    verification: "The TASK-078 done report contains the Step 2 table (input, old matches, new matches, changed?) in which the fixture and every existing harness string are unchanged and only the listed probe rows changed"
  - criterion: "Sweet James fixture output is byte-identical"
    verification: "node scripts/golden/golden.mjs check exits 0 and prints 'Golden check clean.'"
  - criterion: "Harness green with exactly seven new rows"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0 and total = T0 + 7 (T0 recorded in Step 1)"
  - criterion: "Docs describe the new anchor, matcher, carry and guard"
    verification: "grep -c 'first `<center` outside comments' ARCHITECTURE.md returns 1; grep -c 'exactly once when the source has it once' ARCHITECTURE.md returns 1; grep -c 'footer-unsafe' ARCHITECTURE.md returns at least 1; grep -c 'footer-unsafe' README.md returns 0 and README's 'What blocks Copy' bullet mentions the Outlook-layout case; the first '## ' entry of CHANGELOG.md names TASK-078"
depends_on: []
estimated_complexity: medium
epic: null
test_strategy:
  needed: true
  justification: "Changes what injectPartnerHeader, swapPartnerFooter, the disclaimer matcher and buildPartnerNewsletter accept and return for the same inputs; the partner sections of the harness pin each path."
  targets:
    - behavior: "Header anchor skips <center> and <body> inside comments; only-in-comment centers give header-anchor-missing; pnFindLayoutAnchors offsets"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "&nbsp; and <br> disclaimers are matched and carried alongside a short heading; inline-run carry inside a shared td"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "parts merge: footer-only parts get the real header; footer-unsafe in humanizePartnerError coverage"
      test_file: "js/dev/harness.js"
      type: integration
---

# Partner pipeline: comment-aware layout anchors and a whitespace-tolerant disclaimer carry

## Objective

`injectPartnerHeader` (`js/partner.js`, grep `function injectPartnerHeader`) finds its anchor with a comment-blind `/<center\b/gi`, while the footer scan in `swapPartnerFooter` skips comments. As a result, the KP header can land inside an Outlook VML button and no error fires (FIND-SPRINT-014-25). `SWEET_JAMES_PARTNER.disclaimerMatcher` is a bare `/attorney advertising/i`, so a disclaimer written `Attorney&nbsp;Advertising` or `Attorney<br>advertising` is not matched. If a short "ATTORNEY ADVERTISING" heading is also in the footer, only that heading is carried and the legally required text is dropped silently (FIND-SPRINT-014-11a). This task makes both anchors come from one comment-aware helper and makes the matcher tolerate whitespace. It also carries an inline disclaimer without the rest of a shared footer cell (014-10), names the comment-overlap failure correctly (014-14), and makes `parts` defaults apply to header keys too (014-26). The Sweet James fixture output must not change.

## Implementation Steps

1. **Baseline.** Run `node scripts/golden/golden.mjs harness` and record the total as T0 (expect fail 0, skip 0). Run `node scripts/golden/golden.mjs check` (expect clean). Record the base commit SHA. Locate code by grep anchor, not line number.

2. **Differential matcher check (scratch, not committed).** In your session scratchpad, write `diff-disclaimer.mjs`. It defines `OLD = /attorney advertising/gi` and `NEW = /attorney(?:\s|&nbsp;|&#160;|&#xa0;|<br\s*\/?>)+advertising/gi`. For each corpus string it prints the list of `[index, match]` pairs for both regexes and whether they differ. The corpus is:
   - the full text of `fixtures/SJ-Newsletter-100126.html`;
   - every string literal in `js/dev/harness.js` that contains `ttorney` (copy them: `PC_DISC`, `'<p>This is attorney advertising.</p>'`, `'<p>Attorney Advertising</p>'`, the comment/alt "sneaky" input, the `$&` disclaimer, the "matching cell" input);
   - probes: `Attorney&nbsp;Advertising`, `Attorney&#160;Advertising`, `Attorney&#xA0;Advertising`, `Attorney<br>advertising`, `Attorney<br/>Advertising`, `Attorney <br /> Advertising`, `Attorney\nAdvertising`, `Attorney  Advertising`, `Attorney Advertising`, `ATTORNEY ADVERTISING`, `attorneyadvertising`, `Attorney-Advertising`, `Attorney &amp; Advertising`.
   
   Expected: the fixture and every harness string are unchanged. These probes change from no match to a match: the four `&nbsp;`/`&#160;`/`&#xA0;`/` ` forms, the three `<br>` forms, `\n` and the double space. The last three probes match under neither. Run it after Step 3 and paste the table into the done report. Any unexpected change is a regression: stop and fix it.

3. **`js/partner.js` edits.**
   - **Matcher.** Set `disclaimerMatcher: /attorney(?:\s|&nbsp;|&#160;|&#xa0;|<br\s*\/?>)+advertising/i`. Extend its comment by one sentence: Mailchimp's editor may join the two words with `&nbsp;` or a line break, so any run of whitespace, those entities or `<br>` counts. `pnCollectDisclaimerHits` already adds the `g` flag; leave that as is.
   - **Layout anchors.** Add `export function pnFindLayoutAnchors(s, comments)` just above `injectPartnerHeader`. It returns `{ bodyOpenEnd, firstCenter, lastCenterCloseEnd, bodyClose }`, every value `-1` when absent. Every tag considered must satisfy `pnCommentAt(comments, index) === -1`.
     - `bodyOpenEnd`: the end of the first `<body\b[^>]*>` outside comments.
     - `bodyClose`: the index of the last `</body\s*>` outside comments.
     - `firstCenter`: the index of the first `<center\b` outside comments at or after `bodyOpenEnd` and before `bodyClose` (or before `s.length` when `bodyClose` is -1).
     - `lastCenterCloseEnd`: the end of the last `</center\s*>` outside comments before `bodyClose` (or `s.length`), with no lower bound, which matches today's footer scan.
     
     Write a short comment saying the header and the footer must use the same comment rule, so both read their anchors here (FIND-SPRINT-014-25).
   - **`injectPartnerHeader`.** Keep the `PARTNER_MARKER_RE` refusal first. Then `const a = pnFindLayoutAnchors(s, findHtmlCommentRanges(s));`:
     - `a.bodyOpenEnd === -1` → `not-a-document`;
     - `a.firstCenter === -1` → `header-anchor-missing`;
     - otherwise splice at `a.firstCenter` with slice concatenation as today.
     
     Update the comment above the function to say "the first `<center` outside comments after the first `<body>` outside comments".
   - **`swapPartnerFooter`.**
     - Replace the inline `bodyRe`/`centerRe` loops at the end with `const a = pnFindLayoutAnchors(s, findHtmlCommentRanges(s)); const bodyClose = a.bodyClose === -1 ? s.length : a.bodyClose; const at = a.lastCenterCloseEnd === -1 ? bodyClose : a.lastCenterCloseEnd;`. Output must be byte-identical for every input where the old code found the same tags.
     - Change `if (merged.some(r => pnPartialCommentOverlap(...))) return fail('footer-missing');` to `return fail('footer-unsafe');`.
   - **Error message.** Add to `PARTNER_ERROR_MESSAGES`, after `footer-missing`: `'footer-unsafe': 'Partner newsletter: Mailchimp\'s footer couldn\'t be removed without breaking the Outlook layout of this file. Don\'t send it; tell the Email Builder maintainer.'` (plain English, prefixed, no angle brackets).
   - **Inline-run carry.** In `pnCollectDisclaimerHits`, the climb loop sets `r = enc` until it reaches `p`/`div`/`td`. When the element reached is a `td`, `r` is not the raw match range (that is, `r` is an element directly inside the td), and `pnIsVisuallyEmpty(s.slice(inner.start, r.start) + s.slice(r.end, inner.end))` is false (where `inner = pnElementInnerRange(s, enc)`), push `{ index: m.index, el: { start: r.start, end: r.end, tag: r.tag } }` instead of the td. Otherwise keep today's behaviour. Bare text directly in a td still carries the whole cell inner. Record that limitation in the function comment. Update the comment above the function: "the innermost p/div/td around it, or the inline element directly inside a td that holds other visible content".
   - **Parts merge.** In `buildPartnerNewsletter`, add `const PARTNER_PART_KEYS = ['headerHtml', 'headerError', 'footerHtml', 'footerError'];` above the function and as its first statement `const p = PARTNER_PART_KEYS.every(k => k in parts) ? parts : { ...defaultPartnerParts(), ...parts };`. Replace every `parts.` read with `p.`. Delete the two `'footerError' in parts` / `'footerHtml' in parts` lines and read `p.footerError` / `p.footerHtml`. Update the shape comment: "A parts object missing any key gets the memoized header or footer for it."
   - Do not write the literal text `function pnFindLayoutAnchors` (or any other `function <name>` grep needle) in a comment.

4. **Harness, `js/dev/harness.js`.** Add seven rows and change one. Use the existing `PN_C`/`PN_E`, `PH_STUB`, `PC_DOC`, `PC_FOOT`, `PC_DISC`, `PC_FOOTER_STUB`, `PC_PARTS`, `pcMso` helpers and import `pnFindLayoutAnchors` on the `../partner.js` import line.
   - **Section 21a**, row "humanizePartnerError covers every code…": add `'footer-missing'`, `'footer-unsafe'` and `'disclaimer-missing'` to the code list (no row-count change).
   - **Section 21b (KP header)**, after "missing <center> blocks…":
     1. `Partner header: a <center> inside an Outlook comment is not an anchor (header-anchor-missing)`. Input `'<!DOCTYPE html><html><head><title>T</title></head><body><div style="display:none">Pre</div><div>' + PN_C + '[if mso]><v:roundrect><center>Btn</center></v:roundrect><![endif]' + PN_E + '<p>Body</p></div></body></html>'`. Expect `error === humanizePartnerError('header-anchor-missing')` and `html === input`.
     2. `Partner header: a commented-out <center> before the layout is skipped`. Input `'<!DOCTYPE html><html><head></head><body><div style="display:none">Pre</div>' + PN_C + ' <center>old</center> ' + PN_E + '<center><p>real</p></center></body></html>'`. Expect error `''`, the stub immediately followed by `'<center><p>real'`, and the comment byte-identical.
     3. `Partner scan: pnFindLayoutAnchors ignores <body>, <center> and </center> inside comments`. Build one string with a commented `<body>`, a real `<body class="b">`, a commented `<center>`, a real `<center>…</center>` and a commented `</center>` before `</body>`. Assert each returned offset equals the `indexOf`-computed position of the real tag, and that a string with no `<center>` returns `firstCenter === -1` and `lastCenterCloseEnd === -1`.
   - **Section 21c (Mailchimp cleanup and KP footer)**, after "a matching cell containing a matching paragraph is carried once":
     4. `Partner footer: an &nbsp; disclaimer is carried alongside a short heading`. Footer `PC_FOOT('<p>Address</p><p>ATTORNEY ADVERTISING</p><p>Attorney&nbsp;Advertising. Prior results do not guarantee a similar outcome.</p>')` with `PC_PARTS`. Expect error `''`, the tail after the last `</center>` containing both `<p>` elements in order, and no `Address`.
     5. `Partner footer: a disclaimer split by <br> is found`. Footer `PC_FOOT('<p>Address</p><p>Attorney<br>advertising. Prior results do not guarantee a similar outcome.</p>')`. Expect error `''` (it was `disclaimer-missing` before) and the `<p>` carried once.
     6. `Partner footer: an inline disclaimer in a shared td is carried without the rest of the cell`. Footer `PC_FOOT('<span style="font-size: 8px">' + PC_DISC + '</span><br>Copyright 2026 Sweet James. 123 Main St.')`. Expect error `''`, the span once in the tail, and `!r.html.includes('Copyright')`.
     7. `Partner: parts with only footer keys still get the real KP header`. Call `buildPartnerNewsletter(PC_DOC('<p>Body</p>' + PC_FOOT('<p>' + PC_DISC + '</p>')), { footerHtml: PC_FOOTER_STUB, footerError: '' })`. Expect error `''`, `html.includes('class="kp-partner-header"')` and `!html.includes('undefined')`.

5. **Gates.** Run `node scripts/golden/golden.mjs check` (must be clean, so `partner--sj-fixture` is byte-identical) and `node scripts/golden/golden.mjs harness` (T0 + 7, fail 0, skip 0). Then run the Step 2 differential.

6. **Docs, same task.**
   - **`ARCHITECTURE.md`, Partner newsletter bullet:**
     - Replace "inserted immediately before the first `<center` after `<body>`" with "inserted immediately before the first `<center` outside comments after the first `<body>` outside comments (`pnFindLayoutAnchors`, which the footer splice also uses)".
     - Replace "so it appears exactly once" with "so it appears exactly once when the source has it once".
     - After "found with `SWEET_JAMES_PARTNER.disclaimerMatcher`" add "(whitespace-tolerant: `&nbsp;`, `&#160;` or `<br>` may join the two words)".
     - Add one sentence: an inline disclaimer (a `span` directly inside a footer cell that holds other text) is carried alone.
     - Add `footer-unsafe` to the guard list in the sentence "(`footer-missing`, `disclaimer-missing`, `mailchimp-link-left`)" with "a footer that could not be removed without cutting an Outlook comment".
   - **`CODE-PATTERNS.md`, `findElementRange` section:** in the "Disclaimer choice" bullet add the inline-run rule and that bare text directly in a td still carries the whole cell. In "Comment-boundary rule" say that such a footer removal blocks with `footer-unsafe`. Name `pnFindLayoutAnchors` in the Companions sentence as "the comment-aware body/center anchors shared by the header and footer splices". Add no new grep anchor.
   - **`README.md`, "What blocks Copy" bullet:** add "or a Mailchimp footer that can't be removed without breaking the Outlook layout".
   - **`CHANGELOG.md`:** new top entry `## <execution date> — Fixed: partner header anchor and disclaimer carry` with `### Fixed` covering each change, the differential result, the seven new harness rows and new total, and the golden check being clean (fixture output unchanged).

## Acceptance Criteria

1. One helper (`pnFindLayoutAnchors`) supplies both anchors, and the comment-blind `centerRe` is gone.
2. A center found only inside a comment gives `header-anchor-missing` with the input unchanged.
3. The matcher tolerates `&nbsp;`/`&#160;`/`&#xa0;`/`<br>`/whitespace runs; the bare literal is gone.
4. An inline disclaimer in a shared td is carried without the rest of the cell.
5. `footer-unsafe` exists and is returned for the comment-overlap case.
6. Footer-only parts get the real header; the `in parts` special case is gone.
7. The done report carries the differential table, with only the listed probes changed.
8. The golden check is clean.
9. The harness shows T0 + 7, fail 0, skip 0.
10. ARCHITECTURE, CODE-PATTERNS, README and CHANGELOG are updated as specified.

## Test Strategy

Seven new `renderPredicateFixtures` rows (three in Section 21b, four in 21c) plus a widened code list in the 21a humanize coverage row, as listed in Step 4. Each row builds its own synthetic document from the existing fixture helpers and calls the pure function, so no live state is touched. The golden `partner--sj-fixture` case is the regression lock for real Mailchimp output. The Step 2 differential is done-report evidence for the matcher.

## Hardest Decision

How far to take the disclaimer carry. The proposal also suggested a non-blocking notice when the carried disclaimer is under about 80 characters. That collides with the harness's own `PC_DISC` (about 49 visible characters), which would make the existing merge-tag row see two notices. It also rests on a guess about disclaimer length. The plan fixes the two concrete drop paths instead: the matcher that misses `&nbsp;`/`<br>`, and the whole-cell carry for an inline span. It changes `pnCollectDisclaimerHits` only, so dedupe, nesting and slicing in `pnFooterDisclaimerHits`/`swapPartnerFooter` keep working unchanged.

## Rejected Alternatives

- **Short-disclaimer notice in `result.notices`:** conflicts with existing fixtures and the threshold is a guess. Reconsider if a real export carries a heading-only disclaimer through the new matcher.
- **Carry the text run between block boundaries for bare text in a td:** `<br>` and inline links inside the disclaimer make the boundary ambiguous. Reconsider with a real export that does this.
- **Dedupe on `(element, holder)` (014-11c):** needs two footer sections sharing one wrapper, which Mailchimp does not emit.
- **Make `unwrapPartnerHtml`/`extractMjmlBodyFragment` comment-aware too:** the second only reads trusted MJML output. For the first, a commented `<body` before the real one would only cause a passthrough that the header step then rejects.

## Lowest Confidence Area

- **`footer-unsafe` reachability.** `pnFindFooterRanges` and `pnExpandRemovalRange` already avoid partial comment overlaps, so no synthetic input may reach the guard; it is pinned only through the message coverage row. If the executor finds a live repro, add it as a row and note it.
- **Bare-text disclaimers in a shared td** still carry the whole cell (unchanged behaviour), and this is documented.
- **Byte-identity of the footer insertion point** relies on `lastCenterCloseEnd` keeping today's "no lower bound" rule. The golden fixture is the check.
