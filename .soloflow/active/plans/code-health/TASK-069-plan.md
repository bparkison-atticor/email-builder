---
id: TASK-069
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - index.html
  - CODE-PATTERNS.md
  - ARCHITECTURE.md
  - CHANGELOG.md
files_readonly:
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/
  - fixtures/SJ-Newsletter-100126.html
  - .soloflow/active/findings/SPRINT-014-findings.md   # FIND-14(2), 18, 19, 20, 24(2,4), 26 (shared parts only); 15, 16, 22, 23, 25 are bugs, NOT fixed
acceptance_criteria:
  - criterion: "Partner output, link report and warnings unchanged; every other case unchanged"
    verification: "`node scripts/golden/golden.mjs check` exits 0 (partner--sj-fixture compiled.html, preview.html, warn.txt and linkreport.html included) and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "Harness fully green, including every partner section and the Sweet James fixture section"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; total quoted in the CHANGELOG entry"
  - criterion: "One compile-and-cache path for the partner header and footer (FIND-SPRINT-014-26, shared parts)"
    verification: "`grep -c 'function compilePartnerFragment(' index.html` returns 1; `grep -cE '^let partner(Header|Footer)Cache' index.html` returns 0; getPartnerHeaderHtml and getPartnerFooterHtml still exist and are one-statement wrappers; `grep -cF '<mj-attributes><mj-all font-family=\"${REFERRAL_SANS}\" /></mj-attributes>' index.html` returns 1 (was 2: the shell now comes from wrapPartnerMjml)"
  - criterion: "The partner marker regex is declared once"
    verification: "`grep -cF 'kp-partner-(header|footer)' index.html` returns 1 (was 2), inside a non-global `const PARTNER_MARKER_RE`"
  - criterion: "Duplicated slicing, host parsing and defaults are shared (FIND-SPRINT-014-14 part 2, 014-20, 014-24 parts 2 and 4)"
    verification: "`grep -c 'function pnElementInnerRange(' index.html` returns 1 and both the removal-range expansion and the disclaimer carry call it; `grep -c 'function pnHrefHost(' index.html` returns 1 and both isMailchimpArtifactHref and classifyPartnerHref call it (lintPartnerSource's regex hostOf is untouched); `grep -c \"partnerIssueDate('', new Date())\" index.html` returns 1 (was 2); the tiktok path in lintPartnerSource is computed once"
  - criterion: "One copy gate for partner mode (FIND-SPRINT-014-18)"
    verification: "`grep -c 'function validatePartnerCopy(' index.html` returns 1; `grep -cF \"showCopyError('Paste or upload the partner newsletter')\" index.html` returns 1 (was 2); `grep -cF 'Can\\u2019t copy yet' index.html` returns 1 (was 2); openLinkReport and runPartnerCopyAction both call validatePartnerCopy"
  - criterion: "Stale Escape-chain comment fixed (FIND-SPRINT-014-19)"
    verification: "The comment above the #testHarness branch of the Escape chain says it never stacks with linkModal, linkReportModal or htmlModal"
  - criterion: "Docs and changelog"
    verification: "CODE-PATTERNS.md findElementRange entry names pnElementInnerRange among the companions; ARCHITECTURE.md Partner newsletter mode bullet says header and footer are compiled through compilePartnerFragment (memoized); CHANGELOG.md top entry dated the commit day says 'no output change'"
depends_on: [TASK-068]
estimated_complexity: medium
epic: code-health
test_strategy:
  needed: false
  justification: "Pure refactor; the golden partner case (real Sweet James fixture: unwrap, header, Mailchimp cleanup, footer swap, UTM rewrite, lint, link report) is the byte oracle, and harness Sections 21-22 are run, not modified. No harness row reads the removed cache variables (verified at plan time)."
prerequisites:
  - check: "test -f \"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe\" || test -f \"/c/Program Files/Microsoft/Edge/Application/msedge.exe\" || test -n \"$EDGE_PATH\""
    fix: "Install Microsoft Edge, or set EDGE_PATH"
    description: "The golden check and harness run in headless Edge."
    blocking: true
  - check: "curl -sfI https://esm.sh/mjml-browser@4.15.3 >/dev/null"
    fix: "Restore internet access"
    description: "The partner header/footer compile with CDN-loaded MJML."
    blocking: true
---

# Pass 1c: partner pipeline dedupe

## Objective

Remove the copy-paste duplication in the partner newsletter pipeline: the cloned header/footer compile-and-cache functions and their MJML shell, the duplicated marker regex, the twice-written td inner-range slicing, two host parsers, the double issue-date default, the repeated tiktok path computation, and the duplicated copy gate between `openLinkReport` and `runPartnerCopyAction`. Output and behavior stay identical. The partner bugs logged in SPRINT-014 stay unfixed.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. **FIND-014-26 (shared parts only):** add `const partnerFragmentCache = {}` and `function compilePartnerFragment(key, buildMjmlFn, isOk, errorCode)`. It returns the cached `{ html, error }` when present. Otherwise it runs `mjml2html(buildMjmlFn(), { validationLevel: 'soft' })`, then `extractMjmlBodyFragment`, then caches `{ html, error: '' }` if `isOk(html)` holds, else `{ html: '', error: humanizePartnerError(errorCode) }`. It catches any exception and caches the error result without the exception text.
   - Rewrite `getPartnerHeaderHtml` with `isOk = html => !!html` and code `'header-compile-failed'`, and `getPartnerFooterHtml` with `isOk = html => html.includes(PARTNER_DISCLAIMER_SLOT)` and code `'footer-compile-failed'`, each as a single `return compilePartnerFragment(...)`. Delete both `let â€¦Cache` variables.
   - Add `function wrapPartnerMjml(width, sectionsMjml)` for the shared `<mjml><mj-head>â€¦REFERRAL_SANSâ€¦</mj-head><mj-body width=â€¦ background-color=gutterColor>â€¦</mj-body></mjml>` shell, byte-identical, and use it in `buildPartnerHeaderMjml` and `buildPartnerFooterMjml`.
   - Do not change `buildPartnerFooterMjml`'s signature or the `parts` contract of `buildPartnerNewsletter`; both are behavior or interface changes.

3. Hoist `const PARTNER_MARKER_RE = /\bkp-partner-(header|footer)\b/;` as a non-global regex, so `.test` stays stateless. Use it in `injectPartnerHeader` and `pnExpandRemovalRange`.

4. **FIND-014-14 part 2:** add `function pnElementInnerRange(s, el)`, returning `{ start, end }` for a td/th's inner content (the open-tag length via the sticky `PN_TAG_SRC` exec, and the end via `s.lastIndexOf('<', el.end - 1)`). Call it from `pnExpandRemovalRange` and from the disclaimer carry in `swapPartnerFooter`. Leave part 1 (the `footer-unsafe` code) alone; it is a message change.

5. **FIND-014-20:** add `function pnHrefHost(value, { httpOnly = false } = {})`. It replaces `&amp;` with `&`, trims, parses with `new URL`, and returns the lowercase hostname, or `''` on failure or when `httpOnly` is set and the protocol is not http(s).
   - Before writing it, read both call sites (`isMailchimpArtifactHref`, `classifyPartnerHref`) and reproduce their exact current semantics: `isMailchimpArtifactHref` trims and has no protocol check; `classifyPartnerHref` trims `v` earlier and rejects non-http(s). If the two cannot share one helper without a behavior difference, keep them separate and say why in the report.
   - Do not fold `lintPartnerSource`'s regex `hostOf` in: FIND-014-24 part 1 notes it parses differently, so merging it would change lint results.

6. **FIND-014-24:**
   - Part 2: compute the tiktok `path` once in `lintPartnerSource` and reuse it.
   - Part 4: in `buildPartnerNewsletter`, pass `opts.issue` straight to `lintPartnerSource`, which already applies `issue || partnerIssueDate('', new Date())`.
   - Do not touch parts 1, 3 and 5 (the parsing and regex bugs).

7. **FIND-014-18:** add `function validatePartnerCopy()`. When the partner source is empty, it runs `markInvalid(els.partnerSource)`, calls `showCopyError('Paste or upload the partner newsletter')` and returns `false`. Otherwise it calls `render()`; if `!lastHtml || !lastPartnerResult`, it calls `showCopyError('Canâ€™t copy yet â€” see the message above the preview')` and returns `false`; otherwise it returns `true`.
   - `openLinkReport` becomes `clearAllInvalid(); if (!validatePartnerCopy()) return; â€¦`.
   - `runPartnerCopyAction` becomes `if (!validatePartnerCopy()) return 'validation-failed'; return copyTextToClipboard(lastHtml);`.
   - Equivalence: `renderPartnerNewsletter` assigns `lastPartnerResult` before `lastHtml` and clears `lastHtml` in its catch, so a non-empty `lastHtml` implies `lastPartnerResult` is set, and the added check never changes `runPartnerCopyAction`'s result. The double render on a report-gated copy stays as it is (behavior identical).

8. **FIND-014-19:** fix the Escape-chain comment.

9. **Docs:**
   - CODE-PATTERNS.md: add `pnElementInnerRange` to the `findElementRange` companions.
   - ARCHITECTURE.md: the Partner newsletter mode bullet replaces the two "memoized" mentions with `compilePartnerFragment` (grep `function compilePartnerFragment`).
   - CHANGELOG.md: add `## <date> â€” Refactor: partner pipeline dedupe`.

10. Run the golden check (exit 0) and the harness (fail 0, skip 0). Commit as `refactor(TASK-069): partner pipeline dedupe`.

## Acceptance Criteria

- PASS when the golden check is clean (including the partner link report) and the harness is green.
- PASS when the cache, shell, regex, slicing, host, default and copy-gate duplicates fall to the stated counts.
- PASS when the docs and CHANGELOG are updated.

## Test Strategy

Run `node scripts/golden/golden.mjs check` and confirm exit 0; the partner case covers the full pipeline on the real fixture. Run `node scripts/golden/golden.mjs harness` and confirm exit 0; Sections 21â€“22 cover header/footer compile, splice, cleanup, UTM and lint edge cases. No harness edits.

## Hardest Decision

`pnHrefHost`. The two existing parsers differ in protocol handling, and a third (`hostOf`) differs in userinfo handling, which is a logged bug. Only the first two are unified, behind an explicit option, and the executor may decline if exact equivalence can't be shown.

## Rejected Alternatives

- **Fixing the parts contract (FIND-014-26) or adding the `footer-unsafe` code (FIND-014-14 part 1):** both are behavior or interface changes.
- **Folding `hostOf` into the shared helper:** it would change lint results for `@`-hosts.

## Lowest Confidence Area

`validatePartnerCopy` sits on the copy path, which the golden check does not exercise for the clipboard branch; only the link-report open is captured. Its correctness rests on the equivalence argument in step 7 and the harness partner rows.
