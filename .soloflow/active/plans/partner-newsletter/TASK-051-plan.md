---
id: TASK-051
idea: IDEA-010
status: approved
created: 2026-10-02T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
files_readonly:
  - CODE-PATTERNS.md   # no new shared utility or convention; nothing to correct
  - fixtures/SJ-Newsletter-100126.html
  - .soloflow/active/ideas/IDEA-010.md
acceptance_criteria:
  - criterion: "The four source problems from the idea are flagged on the fixture"
    verification: "Fixture row 'Fixture: lint flags the dev-bucket image, the generic tiktok.com link, the Sep26 campaign in an October 2026 issue, and the double slash' PASSes (lintPartnerSource run with issue date 2026-10-01 returns codes dev-image, generic-tiktok, campaign-month and double-slash)"
  - criterion: "Each lint rule has positive and negative coverage"
    verification: "Every row of harness section 'Partner newsletter â€” source lint' PASSes, including 'Lint: dev storage host flagged; production host not', 'Lint: tiktok.com home flagged; a profile URL not', 'Lint: campaign month mismatch flagged; matching month not', 'Lint: double slash in path flagged; https:// not', 'Lint: {{ in the source flagged', 'Lint: issue month from MMDDYY file name, else current month'"
  - criterion: "Lint is non-blocking and visible before copy"
    verification: "Partner mode with the fixture uploaded: #warn includes a line saying there are source warnings listed in the link report. Copy HTML opens the report with a 'Source warnings' list above the link table showing each warning, and whether its URL is still in the KP version. The report's Copy HTML still copies."
  - criterion: "Issue month comes from the uploaded file name and falls back to the current month"
    verification: "Upload fixtures/SJ-Newsletter-100126.html: the campaign warning says the issue month is October 2026 and that it came from the file name. Paste the same text instead (no file name): the message names the current month as the basis."
  - criterion: "The whole harness is green"
    verification: "After a fresh reload, Ctrl+Shift+T over http://127.0.0.1:8080 shows every row PASS, including Section 16 and all partner sections (fixture rows PASS, not SKIPPED)"
  - criterion: "No literal HTML comment delimiters are added"
    verification: "git diff <pre-task HEAD> -- index.html | grep -E '^[+].*(<!--|-->)' prints nothing"
  - criterion: "Docs ship in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the execution date and names source lint. ARCHITECTURE.md contains grep `function lintPartnerSource`, and its Data Model bullet mentions the uploaded file name used for the issue month (not persisted). The README partner section lists the five checks and says they never block copying."
  - criterion: "The Mac snapshot is byte-identical to root"
    verification: "(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash returns True"
depends_on: [TASK-050]
estimated_complexity: low
epic: partner-newsletter
test_strategy:
  needed: true
  justification: "Five independent heuristics, each needing a positive and a negative case, plus an issue-date derivation with a fallback."
  targets:
    - behavior: "lintPartnerSource: each of dev-image, generic-tiktok, campaign-month, double-slash and handlebars-braces fires on a positive input and stays quiet on a negative one; inOutput is computed against the final html"
      test_file: "index.html"
      type: unit
    - behavior: "partnerIssueDate: MMDDYY from a file name, invalid month rejected, fallback to the supplied now"
      test_file: "index.html"
      type: unit
    - behavior: "buildLinkReportHtml renders a Source warnings list when lint is non-empty and none when empty"
      test_file: "index.html"
      type: unit
    - behavior: "Fixture: the four idea-listed flags fire with issue date 2026-10-01"
      test_file: "index.html"
      type: integration
---

# Source-file lint flags for partner newsletters

## Objective

Catch partner-side mistakes before they reach KP's list. Non-blocking warnings are computed on the unwrapped partner source:
- an image hosted on a dev or staging storage bucket (the sample's footer logo on `sawa-dev-2-storage-bucket.storage.googleapis.com`);
- a generic `tiktok.com` link with no profile path;
- a `utm_campaign` month token that doesn't match the issue month (`Sep26` in an October issue);
- a double slash inside a URL path (`sweet-james-scholarship-2026//?utmâ€¦`);
- an addition beyond the idea: any `{{`/`}}` in the source, which SendGrid would try to interpret as a merge field.

Each warning notes whether the offending URL survives into the KP version. Warnings appear as a one-line notice in `#warn` and as a list at the top of the link report. They never block copying.

## Implementation Steps

0. **Pre-flight.** Clean-tree check on the owned files, and record Mac snapshot parity.

1. **Fixture survey.** Confirm the four expected problems exist in the fixture and record their exact URLs.
   - Confirm whether the dev-bucket image sits inside the removed Mailchimp footer. This determines `inOutput`.
   - If any of the four is absent, keep the rule but note the absence in the done report and drop that clause from the fixture row. Do not invent a match.

2. **Issue date.**
   - `function partnerIssueDate(fileName, now)` returns `{ year, month, basis }`.
   - Match `/(\d{2})(\d{2})(\d{2})(?!\d)/` against `fileName` as MMDDYY. Accept it only when the month is 1â€“12 and the day is 1â€“31; then `basis: 'file name ' + fileName`.
   - Otherwise return `now`'s year and month with `basis: 'current month (no date in a file name)'`.
   - State: add `let partnerFileName = '';`. Set it on upload (TASK-047's FileReader onload) and clear it on a manual `#partnerSource` input. It is not persisted.

3. **Pure `lintPartnerSource(sourceHtml, outputHtml, issue)`** returns `[{ code, message, url, inOutput }]`. Every message is plain English and starts `Sweet James file: `.
   - **`dev-image`.** Look at each `src=` and `background=` attribute value (fresh regex per call). If any hostname token from splitting on `.` and `-` is in `['dev', 'staging', 'stage', 'test', 'qa', 'sandbox']`, flag it.
     - Message: "an image is hosted on a development server (<host>) and may disappear. Ask Sweet James to host it on their live site."
   - **`generic-tiktok`.** An href whose hostname is `tiktok.com` or `www.tiktok.com` and whose pathname is `''` or `'/'`.
     - Message: "the TikTok link goes to tiktok.com's home page, not Sweet James's profile."
   - **`campaign-month`.** For each allowlisted (sweetjames.com) href in the SOURCE, read the `utm_campaign` value. Match `/(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*[-_ ]?(\d{2}(?:\d{2})?)?/i`. Flag once per distinct campaign value when the month differs from `issue.month`, or when the year is given and `(year % 100)` differs from `issue.year % 100`.
     - Message: "campaign tag <value> points to <Month YYYY> but this issue is <Month YYYY> (<basis>)."
   - **`double-slash`.** Any http(s) href whose path part, after the authority and before `?`/`#`, contains `//`.
     - Message: "a link has a double slash in its address (<url>), which may break on Sweet James's site."
   - **`handlebars-braces`.** The source contains `{{` or `}}`.
     - Message: "the file contains {{ or }}, which SendGrid will try to treat as a merge field. Ask Sweet James to remove them."
   - **`inOutput`.** True when `outputHtml.includes(url)`. For campaign values, use the original href. When false, append " (Not in the Keller Postman version â€” removed with the Mailchimp footer.)" or " (Not in the Keller Postman version.)".
   - Deduplicate by `code + url`. mso, VML and HTML copies of the same href count once.

4. **Pipeline.**
   - Change the signature to `buildPartnerNewsletter(source, parts = defaultPartnerParts(), opts = {})`.
   - When the pipeline has no blocking error, compute `lint = lintPartnerSource(sourceHtml, html, opts.issue || partnerIssueDate('', new Date()))` and add it to the returned shape (`lint: []` on error or empty).
   - `renderPartnerNewsletter` passes `{ issue: partnerIssueDate(partnerFileName, new Date()) }`. When `lint.length`, push a notice: "Partner newsletter: N things in Sweet James's file look wrong. They're listed at the top of the link report (Copy HTML) and don't block copying."

5. **Report.**
   - Extend `buildLinkReportHtml(links, lint = [])`. When `lint` is non-empty, prepend `<h3>Source warnings</h3><ul>â€¦</ul>`, with every message escaped.
   - `openLinkReport` passes `lastPartnerResult.lint`.
   - The summary gains `Â· ${lint.length} source warnings` when non-zero.

6. **Harness: new section** `harnessSection(body, 'Partner newsletter â€” source lint')`, before the fixture section. Predicate rows:
   - 'Lint: dev storage host flagged; production host not'
   - 'Lint: tiktok.com home flagged; a profile URL not'
   - 'Lint: campaign month mismatch flagged; matching month not'
   - 'Lint: double slash in path flagged; https:// not'
   - 'Lint: {{ in the source flagged'
   - 'Lint: inOutput false when the URL was removed from the output'
   - 'Lint: mso/VML duplicates of one href produce one warning'
   - 'Lint: issue month from MMDDYY file name, else current month' (`partnerIssueDate('SJ-Newsletter-100126.html', new Date(2026, 0, 15))` gives month 10, year 2026; `partnerIssueDate('', new Date(2026, 0, 15))` gives month 1; `'x-139926.html'` falls back)
   - 'Report: source warnings list rendered only when lint is non-empty'

7. **Harness: fixture row** 'Fixture: lint flags the dev-bucket image, the generic tiktok.com link, the Sep26 campaign in an October 2026 issue, and the double slash'. Build with `opts.issue = { year: 2026, month: 10, basis: 'test' }` and assert the four codes are present. Drop a clause only if step 1 proved that problem absent, and say so in the row's description.

8. **Docs.**
   - **ARCHITECTURE.md**
     - Partner bullet: lint stage (grep `function lintPartnerSource`), non-blocking, surfaced in `#warn` and the report.
     - Data Model: the uploaded file name (session state, not persisted) feeds the issue month.
   - **README.md** partner section: the five checks, the issue-month basis, and "never blocks copying".
   - **CHANGELOG.md**: top entry `## <date> â€” Added: source lint for partner newsletters`, plus the Mac snapshot note.
   - CODE-PATTERNS.md needs no change: no new shared utility or convention.

9. **Finish.** Refresh the Mac snapshot, run the full harness in Template mode plus the manual checks, and commit `feat(TASK-051): non-blocking source lint for partner newsletters`.

### Invariants
- Same four invariants as TASK-047.
- Lint never sets `error` and never changes `html`.

## Acceptance Criteria

1. The four idea-listed flags fire on the fixture.
2. Every lint rule has passing positive and negative rows.
3. Lint is visible in `#warn` and the report, and copying still works.
4. The issue month comes from the file name on upload and from the current month on paste.
5. The full harness is green.
6. The diff adds no comment delimiters.
7. The docs greps pass and the CHANGELOG entry is present.
8. The Mac snapshot hash equals root.

## Test Strategy

- One synthetic predicate section with positive and negative rows per rule, plus issue-date derivation and report rendering.
- One fixture row asserting the four problems from the idea, using an explicit issue date so it does not depend on the date the harness runs.

## Hardest Decision

Where the "issue month" comes from. The partner HTML carries no reliable date. Comparing campaign tokens against each other misses a file whose campaigns are uniformly stale. A required "issue month" field adds friction for a non-blocking hint. The file-name MMDDYY convention (`SJ-Newsletter-100126`) is used when present, with the current month as an explicitly labelled fallback. That costs nothing for the common upload path and stays honest about its basis on paste.

## Rejected Alternatives

- **Making lint blocking.** Rejected because the idea specifies non-blocking, and the marketer can't fix partner files in this tool.
- **Auto-fixing the double slash or the campaign month.** Rejected because silently changing partner analytics or URLs is worse than flagging them. Ask the partner.
- **A generic dev-host list (only `storage.googleapis.com`).** Rejected because it is too narrow. Token matching on host labels generalizes to S3 and other buckets.

## Lowest Confidence Area

- **Dev-host token matching** could false-positive a legitimate host with a `test` or `qa` label. It is non-blocking, so the cost is noise.
- **The campaign-month regex** recognizes month-name tokens (`Sep26`, `October2026`) only, not numeric `10-26`. Extend it if the fixture uses numeric campaigns.
- **The `{{` check** is an addition beyond the idea's four flags; drop it if unwanted.
