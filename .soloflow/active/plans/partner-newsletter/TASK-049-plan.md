---
id: TASK-049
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
  - criterion: "Mailchimp artifacts are removed from the output"
    verification: "With the fixture loaded in partner mode, View HTML contains none of: 'campaign-archive.com', 'forward-to-friend.com', 'list-manage.com', 'MCE_TRACKING_PIXEL', '[UNIQID]', 'mceFooterSection' (Ctrl+F in the textarea). Fixture row 'Fixture: no Mailchimp artifacts or footer remain' PASSes."
  - criterion: "The KP footer is inserted with address, partner line and a working unsubscribe token"
    verification: "View HTML contains 'Keller Postman LLC', '150 North Riverside Plaza, Suite 4100, Chicago, IL 60606', 'Our partner firm: Sweet James Accident Attorneys' and href=\"{{{unsubscribe}}}\". The preview shows the KP footer after the newsletter body. With Test data on, the preview's Unsubscribe link points to #unsubscribe-preview."
  - criterion: "The SJ attorney-advertising disclaimer is kept verbatim, exactly once"
    verification: "Fixture row 'Fixture: SJ disclaimer present verbatim exactly once' PASSes (the disclaimer element string sliced from the source occurs exactly once in the output). Synthetic rows 'Partner footer: disclaimer inside the Mailchimp footer is carried verbatim' and 'Partner footer: disclaimer outside the footer stays in place and is not duplicated' PASS."
  - criterion: "Removal never breaks table structure or comment balance"
    verification: "Synthetic row 'Partner cleanup: a link alone in a table cell empties the cell but keeps it' and fixture row 'Fixture: conditional comment openers and closers stay balanced' PASS"
  - criterion: "Missing footer, missing disclaimer or leftover Mailchimp links block with humanized errors; leftover merge tags give a non-blocking notice"
    verification: "Synthetic rows 'Partner footer: missing mceFooterSection blocks', 'Partner footer: missing disclaimer blocks', 'Partner cleanup: leftover *|MERGE|* tags raise a notice, not an error' PASS. Every error starts 'Partner newsletter:' and contains no '<' or '>'."
  - criterion: "Removed links are recorded for the link report"
    verification: "Fixture row 'Fixture: removed Mailchimp links are recorded' PASSes (buildPartnerNewsletter(src).links has at least one record with status 'removed: Mailchimp' for each of campaign-archive.com and forward-to-friend.com)"
  - criterion: "The whole harness is green"
    verification: "After a fresh reload, Ctrl+Shift+T over http://127.0.0.1:8080 shows every row PASS, including Section 16 and all partner sections (fixture rows PASS, not SKIPPED)"
  - criterion: "No literal HTML comment delimiters are added"
    verification: "git diff <pre-task HEAD> -- index.html | grep -E '^[+].*(<!--|-->)' prints nothing"
  - criterion: "Docs ship in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the execution date and names the Mailchimp cleanup and KP footer. ARCHITECTURE.md contains grep `function swapPartnerFooter` and grep `function removeMailchimpArtifacts`. CODE-PATTERNS.md has an entry for grep `function findElementRange` including the td/comment-boundary rules. The README partner section lists what is removed and what the footer contains, including the 'SJ disclaimer only' compliance decision."
  - criterion: "The Mac snapshot is byte-identical to root"
    verification: "(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash returns True"
depends_on: [TASK-048]
estimated_complexity: high
epic: partner-newsletter
test_strategy:
  needed: true
  justification: "String-level element removal and footer replacement across tables and Outlook conditional comments, plus a compliance-critical verbatim carry. Every failure mode is silent in the output."
  targets:
    - behavior: "findElementRange: nesting, void tags, unbalanced returns null; findHtmlCommentRanges: plain, mso-conditional and downlevel-revealed comments"
      test_file: "index.html"
      type: unit
    - behavior: "findPartnerHrefs: positions, quote styles, the where classification (email / outlook-only / outlook-vml / comment), and that <link>/<base> are excluded"
      test_file: "index.html"
      type: unit
    - behavior: "removeMailchimpArtifacts: view-in-browser, forward-to-friend (HTML and VML copies), list-manage, tracking pixel; empty-wrapper climbing; the td rule; never crossing a comment boundary"
      test_file: "index.html"
      type: unit
    - behavior: "swapPartnerFooter: footer removed; KP footer after the last </center>; disclaimer carried verbatim or left in place; a '$&' in the disclaimer survives; missing footer or disclaimer errors"
      test_file: "index.html"
      type: unit
    - behavior: "Fixture: no artifacts; KP footer present; disclaimer once; comment balance; removed-link records"
      test_file: "index.html"
      type: integration
---

# Mailchimp artifact removal and KP footer swap

## Objective

Make the partner output sendable from KP's SendGrid account:
- Remove Mailchimp-only artifacts: the "View this email in your browser" campaign-archive link, the "Refer a Friend" forward-to-friend link (which carries `[UNIQID]`), any list-manage link, and the `MCE_TRACKING_PIXEL` comment.
- Remove the `mceFooterSection` (Sweet James copyright, opt-in text, SJ address, and list-manage unsubscribe/preferences links).
- Insert a KP footer, compiled from MJML at 660px, immediately after the partner layout's last `</center>`. It contains Keller Postman LLC, the Chicago address, "Our partner firm: Sweet James Accident Attorneys", the SJ attorney-advertising disclaimer carried verbatim (answered decision: SJ disclaimer only), and `{{{unsubscribe}}}` via `DEFAULT_UNSUBSCRIBE`.

Every removed link is recorded for TASK-050's link report.

## Implementation Steps

0. **Pre-flight.** Clean-tree check on the owned files, and record Mac snapshot parity.

1. **Fixture survey.** Building on TASK-047's done-report notes, record:
   - (a) every `campaign-archive.com`, `forward-to-friend.com` and `list-manage.com` href with its owning tag (`<a>` or `v:roundrect`) and whether it sits inside an mso comment;
   - (b) the tag carrying `mceFooterSection` and its extent;
   - (c) the exact disclaimer element and its distinctive phrase, and whether it is inside the footer;
   - (d) residual `*|â€¦|*` tags outside comments.
   
   If (b) or (c) cannot be found, STOP and report BLOCKED.

2. **Partner config.** Extend `SWEET_JAMES_PARTNER` with:
   - `disclaimerMatcher`, defaulting to `/attorney advertising/i`. Replace it with the fixture's actual distinctive phrase if that phrase isn't present, and comment where it came from.
   - `footerLinesHtml`: exactly the three `<p>` lines (KP name in bold `#0A1D40` 14px, the address, the partner line), styled like `kpSweetJamesReferral.disclosureHtml`'s first three lines. Do not include its `{{Client.Email}}` line.

3. **Pure scanning helpers.**
   - `findHtmlCommentRanges(html)` returns `[{ start, end, conditional }]`.
     - Each range runs from an opener (`'<!' + '--'`) to the first following closer (`'--' + '>'`), using `indexOf` with composed constants.
     - `conditional` is true when the comment body starts with `[if`.
     - A downlevel-revealed opener such as `<!--[if !mso]><!-->` closes immediately, so its revealed content is correctly not inside any range.
   - `findElementRange(html, openIndex)` returns `{ start, end, tag }` or `null`.
     - Read the tag name at `openIndex`.
     - Void tags, or a tag ending `/>`, end after its `>`.
     - Otherwise scan forward counting `<tag\b` opens and `</tag\s*>` closes, case-insensitively, until depth 0.
     - Return `null` if unbalanced.
   - `findEnclosingElement(html, start, end)` returns the nearest element whose range strictly contains `[start, end)`: walk backwards over `<` positions that start an opening tag and test each with `findElementRange`.
   - `findPartnerHrefs(html)` returns `[{ attrStart, valueStart, valueEnd, value, tag, where }]`.
     - Use a fresh `/\bhref\s*=\s*(["'])([\s\S]*?)\1/gi` per call.
     - `tag` is the owning tag name (scan back to the last `<` before the attribute).
     - Skip owners `link` and `base`.
     - `where` is `'comment'` if inside a non-conditional comment range; `'outlook-vml'` if inside a conditional range and the tag starts with `v:`; `'outlook-only'` if inside a conditional range otherwise; else `'email'`.
     - TASK-050 reuses this function.

4. **Pure `removeMailchimpArtifacts(html)`** returns `{ html, removed }`.
   - `const MAILCHIMP_ARTIFACT_HOSTS = ['campaign-archive.com', 'forward-to-friend.com', 'list-manage.com']`. Matching is by hostname equality or `.`-suffix, after decoding `&amp;` and parsing with `new URL` in try/catch, via `function isMailchimpArtifactHref`.
   - Loop, recomputing hrefs after every removal (cap 50 iterations):
     1. Take the first artifact href. Its initial range is its owning element's `findElementRange`.
     2. Expand outward with `findEnclosingElement` while the enclosing element's tag is in `REMOVABLE_WRAPPER_TAGS` (a, span, strong, em, b, i, u, font, p, div, center excluded, table, tbody, tr, td, th) and its content outside the current range is "visually empty" (after stripping tags, comment ranges, whitespace, `&nbsp;`, `&#160;`, `&zwnj;`, `&#847;` and U+200C/U+00A0, nothing remains, and it contains no `<img`).
     3. Never expand to the body, a `<center>`, or anything containing `kp-partner-header`.
     4. If the candidate is a `td`/`th` whose parent `tr` is not itself removable, stop and remove only the cell's inner content (keep the cell).
     5. Never produce a range that partially overlaps any comment range.
     6. Before removing, record every artifact href inside the final range as `{ before: value, after: '', status: 'removed: Mailchimp', where }`.
   - Then remove `MCE_TRACKING_PIXEL` comments with a regex like `/<!-{2}\s*MCE_TRACKING_PIXEL\s*-{2}>/g` (do not write the literal delimiters) and record `{ before: '(Mailchimp tracking pixel placeholder)', after: '', status: 'removed: Mailchimp', where: 'comment' }`.

5. **Footer MJML (pure).** `buildPartnerFooterMjml(tpl, width)` uses the same head as the header plus `<mj-body width="${width}px" background-color="#ffffff">`. It has one `<mj-section css-class="kp-partner-footer" padding="24px 40px 32px 40px" background-color="#ffffff" border-top="1px solid #C9D0DC">` containing, in this order:
   1. `mj-text` (13px, line-height 1.6, `colors.muted`) with `SWEET_JAMES_PARTNER.footerLinesHtml`.
   2. `mj-text` (12px, line-height 1.6, `colors.muted`) containing exactly the token `EB_SJ_DISCLAIMER_SLOT`.
   3. `mj-text` (12px, `#6b6b6b`) with `${DEFAULT_UNSUBSCRIBE}`.
   
   Add a memoized `getPartnerFooterHtml()` that mirrors `getPartnerHeaderHtml` and uses the error code `footer-compile-failed`.

6. **Pure `swapPartnerFooter(html, footerHtml)`** returns `{ html, removed, disclaimerHtml, error }`.
   - Find every element whose class token list includes `mceFooterSection`. If there are none, return the `footer-missing` error.
   - Find the disclaimer: the first `disclaimerMatcher` match outside comment ranges, then the innermost enclosing `p`/`div`/`td`. Use the element string, or a `td`'s inner content. If there is none, return the `disclaimer-missing` error.
   - Record every href inside the footer ranges as `removed: Mailchimp`.
   - Remove the footer ranges, last to first. A `td` footer keeps the cell and only its inner content is removed.
   - Set `slotContent` to `disclaimerHtml` if the disclaimer was inside a footer range; otherwise to `''`, so it stays in place and is not duplicated.
   - Build `kpFooter = footerHtml.replace('EB_SJ_DISCLAIMER_SLOT', () => slotContent)`. The function replacer is mandatory: a `$&` in partner text must survive.
   - Insert `kpFooter` immediately after the last case-insensitive `</center>` before `</body>`, falling back to immediately before `</body>`.

7. **Leftover guards (pure).**
   - `findMailchimpLeftovers(html)`: any remaining artifact-host href gives the error `mailchimp-link-left` (blocking).
   - `/\*\|[A-Z0-9_:]{1,60}\|\*/gi` and `[UNIQID]` outside comment ranges give a notice `merge-tags-left` (non-blocking), listing up to 3 examples, e.g. "Partner newsletter: 2 leftover Mailchimp merge tags (*|MC:SUBJECT|*, â€¦) will show as literal text in SendGrid."
   - Add the messages to `PARTNER_ERROR_MESSAGES`:
     - `footer-missing`: "couldn't find Mailchimp's footer section, so Sweet James's unsubscribe links can't be removed safely. Re-export the newsletter from Mailchimp, or ask Sweet James for the original file."
     - `disclaimer-missing`: "couldn't find Sweet James's attorney-advertising disclaimer. It must be included when Keller Postman sends this. Ask Sweet James to confirm it is in this month's file."
     - `mailchimp-link-left`: "a Mailchimp link is still in the email after cleanup. Don't send it; tell the Email Builder maintainer."
     - `footer-compile-failed` (wording as for the header).
     
     The merge-tag notice text is assembled from parts, not taken from the table.

8. **Pipeline order** in `buildPartnerNewsletter`: unwrap, then not-a-document check, then header, then `removeMailchimpArtifacts`, then `swapPartnerFooter`, then leftover guards.
   - `links` = artifact records followed by footer records.
   - `notices` gains the merge-tag notice.
   - `defaultPartnerParts()` adds `footerHtml`/`footerError`.
   - The already-processed guard also checks `kp-partner-footer`.

9. **Harness: new synthetic section** `harnessSection(body, 'Partner newsletter â€” Mailchimp cleanup and KP footer')`, before the fixture section. Use single-line synthetic docs with `PN_C`/`PN_E`. Predicate rows:
   - 'Partner scan: findElementRange handles nesting, void tags and unbalanced input'
   - 'Partner scan: comment ranges classify mso conditionals and downlevel-revealed blocks correctly'
   - 'Partner scan: findPartnerHrefs reports where (email / outlook-only / outlook-vml / comment) and skips <link>'
   - 'Partner cleanup: view-in-browser link and its now-empty paragraph are removed'
   - 'Partner cleanup: forward-to-friend removed from both the HTML and the VML copy'
   - 'Partner cleanup: a link alone in a table cell empties the cell but keeps it'
   - 'Partner cleanup: removal never crosses a comment boundary'
   - 'Partner cleanup: list-manage link outside the footer is removed'
   - 'Partner cleanup: tracking pixel comment removed'
   - 'Partner cleanup: leftover *|MERGE|* tags raise a notice, not an error'
   - 'Partner footer: KP footer after the last </center> with address, partner line and {{{unsubscribe}}}'
   - 'Partner footer: disclaimer inside the Mailchimp footer is carried verbatim'
   - 'Partner footer: disclaimer outside the footer stays in place and is not duplicated'
   - "Partner footer: a '$&' inside the disclaimer survives the slot replacement"
   - 'Partner footer: standalone footer compiles with zero MJML warnings at 660px'
   - 'Partner footer: missing mceFooterSection blocks'
   - 'Partner footer: missing disclaimer blocks'

10. **Harness: fixture rows** (pushed into the fixture `fixtures` array):
    - 'Fixture: no Mailchimp artifacts or footer remain'
    - 'Fixture: KP footer present with address, partner line and {{{unsubscribe}}}'
    - 'Fixture: SJ disclaimer present verbatim exactly once' (slice the disclaimer from the source with the same matcher and enclosing-element logic, then count it in the output)
    - 'Fixture: conditional comment openers and closers stay balanced' (count of `PN_C + '[if'` equals count of `'<![endif]' + PN_E`)
    - 'Fixture: removed Mailchimp links are recorded'
    - 'Fixture: pipeline reports no error'
    
    TASK-047's row with the same name already exists. Keep a single instance of it.

11. **Docs.**
    - **ARCHITECTURE.md** partner bullet: cleanup stage (grep `function removeMailchimpArtifacts`), footer swap (grep `function swapPartnerFooter`), KP footer composition and placement, disclaimer carry, link records, blocking vs non-blocking guards.
    - **CODE-PATTERNS.md**: Shared Utilities entry for grep `function findElementRange`, with `findEnclosingElement`/`findHtmlCommentRanges`/`findPartnerHrefs` named in prose. Cover the td-keeps-cell rule, the no-comment-boundary rule, the visually-empty definition, and the function-replacer gotcha for partner text.
    - **README.md** partner section: what is removed, footer contents, "SJ disclaimer only (verbatim) plus KP address/partner line" as the compliance decision, and which problems block Copy.
    - **CHANGELOG.md**: new top entry `## <date> â€” Added: Mailchimp cleanup and KP footer on partner newsletters`, plus the Mac snapshot note.

12. **Finish.** Refresh the Mac snapshot, run the full harness in Template mode plus the manual partner checks, and commit `feat(TASK-049): strip Mailchimp artifacts and swap in the KP footer`.

### Invariants
- Same four invariants as TASK-047.
- Removal and insertion use slice concatenation at computed offsets. There is no global regex `.replace` over the document, except the tracking-pixel comment regex.

## Acceptance Criteria

1. None of the six artifact strings remain, and the fixture row PASSes.
2. The KP footer is present with the address, partner line and `{{{unsubscribe}}}`, and it resolves in preview.
3. The SJ disclaimer appears verbatim exactly once, and the two synthetic placement rows PASS.
4. The cell is kept and comment balance holds.
5. The three blocking errors are humanized, and leftover merge tags only raise a notice.
6. Removed links are recorded with status 'removed: Mailchimp'.
7. The full harness is green.
8. The diff adds no comment delimiters.
9. The docs greps pass and the CHANGELOG entry is present.
10. The Mac snapshot hash equals root.

## Test Strategy

- One synthetic harness section with 17 predicate rows covering the scanners, each removal rule, the footer swap and every error path. Synthetic docs are single-line and built with `PN_C`/`PN_E`.
- Six fixture rows in the async section assert the end-to-end result against the real Sweet James export: artifacts gone, footer present, disclaimer once, comment balance, records, no error.
- No mocking is needed.

## Hardest Decision

Where the KP footer goes, and how much to remove around each artifact.
- **Footer placement.** Inserting the footer inside the partner's table at the old footer position would need to know whether `mceFooterSection` is a `td`, a `tr` or a `table`, because MJML's div-based fragment is only valid in some of those contexts. Placing it after the last `</center>` mirrors the header (before the first `<center>`). It is structurally valid whatever the partner's markup is.
- **Removal extent.** Removing only the `<a>` leaves empty padded rows. Climbing blindly breaks tables. The rule is: climb only through visually-empty wrappers, keep any `td` whose row survives, and never straddle a comment. That is the narrowest rule that leaves no visible gap and no broken structure.

## Rejected Alternatives

- **Regex-deleting known Mailchimp blocks by class name (`mcnTextBlock`, etc.).** Rejected because class names differ between Mailchimp's classic and new builders. This changes if a second month's export shows stable block wrappers.
- **Keeping the partner's footer and only swapping links.** Rejected because the footer carries SJ's address and opt-in text, which are wrong for a KP send.
- **Passing the disclaimer through MJML.** Rejected because MJML could re-indent it. The slot token plus a function replacer keeps it byte-verbatim.
- **Making a missing disclaimer a warning.** Rejected because compliance requires it (answered question 1). Revisit if marketers need to send while SJ fixes the file.

## Lowest Confidence Area

- The "visually empty" climbing rule depends on the fixture's real markup around the two Mailchimp links. The step 1 survey and the fixture rows are the check.
- `disclaimerMatcher` is a guess until step 1 confirms the phrase.
- Mailchimp may wrap the footer in mso conditionals that `findElementRange`'s tag counting treats unevenly. The comment-balance fixture row will catch this.
- Placing the footer after `</center>` may show the partner's body background between the newsletter and the footer.
