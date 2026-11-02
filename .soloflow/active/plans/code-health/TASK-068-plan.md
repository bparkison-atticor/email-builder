---
id: TASK-068
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - index.html
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/
  - scripts/golden/inputs/newsletter-full.json
  - ARCHITECTURE.md
  - .soloflow/active/findings/SPRINT-016-findings.md   # FIND-18, 29, 30, 44, 45 (applied); 25, 38, 39, 40 (output-changing, NOT applied)
acceptance_criteria:
  - criterion: "Output, preview, warnings and form DOM unchanged for every case, including the all-blocks newsletter"
    verification: "`node scripts/golden/golden.mjs check` exits 0 and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "Harness fully green"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; the total is quoted in the CHANGELOG entry"
  - criterion: "newsletterWarnings uses nlResolveBlock (FIND-SPRINT-016-30)"
    verification: "`grep -c '...def.defaults(), ...(b.props' index.html` returns 0 (was 3); newsletterWarnings calls nlResolveBlock in its empty-count, image-count and hasSocial checks"
  - criterion: "One trim helper and one link-pair helper (FIND-SPRINT-016-45)"
    verification: "`grep -c \"?? '').trim()\" index.html` returns 2 (was 19: classifyPartnerHref's own line plus the nlStr definition); `grep -c 'function nlStr(' index.html` and `grep -c 'function nlLink(' index.html` each return 1; nlButton and nlTextLink both call nlLink"
  - criterion: "Article side layouts and social row sizing are declared once (FIND-SPRINT-016-18 part 1, FIND-SPRINT-016-29 part 1)"
    verification: "In buildNlArticle the 268x179 slot is built only inside the side-layout branch, and the imageLeft/imageRight columns are produced by one code path that swaps column order; buildNlSocialRow declares ICON and GAP constants and computes the table width as n.social.length * (ICON + 2 * GAP)"
  - criterion: "Newsletter pure region reads in build order (FIND-SPRINT-016-44)"
    verification: "From `function isNewsletterLayout` onward the order is: destination/Moosend config, link helpers (nlHref, NL_DOT, nlLinkList, NL_GAP), block helpers (nlStr, nlLink, nlImage, nlSlot, nlButton, nlTextLink, nlTextStack), block builders in registry order starting with buildNlSectionHeader, NEWSLETTER_BLOCK_TYPES, nlBlockIsEmpty and nlResolveBlock, buildNewsletterBlock / buildNewsletterMjml / newsletterWarnings, list operations, then draft schema/serialize/parse/humanize; `let newsletterBlocks` and readNewsletterContent stay where they are"
  - criterion: "Docs and changelog"
    verification: "CODE-PATTERNS.md 'nlImage / nlButton' entry mentions nlLink and nlStr (grep `function nlLink`), and its 'Use it for' list includes buildNlCtaBand and buildNlTrustBand; CHANGELOG.md top entry dated the commit day says 'no output change'"
depends_on: [TASK-067]
estimated_complexity: medium
epic: code-health
test_strategy:
  needed: false
  justification: "Pure refactor with no signature change visible to harness rows; the golden newsletter --default/--full cases (every block type, all article layouts, both promo image modes, an empty block) are the byte oracle, and the existing harness newsletter sections (20d-20j) are run, not modified."
prerequisites:
  - check: "test -f \"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe\" || test -f \"/c/Program Files/Microsoft/Edge/Application/msedge.exe\" || test -n \"$EDGE_PATH\""
    fix: "Install Microsoft Edge, or set EDGE_PATH"
    description: "The golden check and harness run in headless Edge."
    blocking: true
  - check: "curl -sfI https://esm.sh/mjml-browser@4.15.3 >/dev/null"
    fix: "Restore internet access"
    description: "The app compiles with CDN-loaded MJML."
    blocking: true
---

# Pass 1b: newsletter region dedupe and reorder

## Objective

Apply the newsletter findings that do not change output: route `newsletterWarnings` through `nlResolveBlock`, add `nlStr` / `nlLink` helpers that replace 18 copies of the trim expression and two copies of the label/URL guard, build the article side layouts and the social-row width once, and reorder the pure newsletter region into build order. Output stays byte-identical. The findings that would change output (598px widths, style tokens, `nlCard`, emptiness rules) are out of scope.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. **FIND-016-30:** in `newsletterWarnings` (grep `function newsletterWarnings`), replace the three inline `{ ...def.defaults(), ...(b.props || {}) }` merges with `nlResolveBlock(b)`:
   - empty count: `r && r.empty`
   - image count: `r && r.def.imageUrls && !r.empty && r.def.imageUrls(r.props).some(...)`
   - hasSocial: `b && b.type === 'socialRow' && r && !r.empty`

   This is equivalent because `nlResolveBlock` returns `null` for an unknown or missing type and otherwise does the same merge.

3. **FIND-016-45:** add `function nlStr(v) { return String(v ?? '').trim(); }` and `function nlLink(label, url)`, which returns `null` unless both trimmed values are non-empty, otherwise `{ text, href: nlHref(raw), isPhone: /^tel:/i.test(href) }`.
   - Use `nlLink` in `nlButton` and `nlTextLink`.
   - Replace every `String(<expr> ?? '').trim()` in the newsletter region with `nlStr(<expr>)`, including `nlBlockIsEmpty` and the stat strip map.
   - Do not touch `String(x || '')` forms; they treat `0` and `false` differently.
   - Leave `classifyPartnerHref`'s line alone; it belongs to the partner region.
   - Do not change `nlBlockIsEmpty`'s rule (FIND-016-16/23/40 are behavior changes).

4. **FIND-016-18 part 1:** in `buildNlArticle`, build the `268Ã—179` slot only in the `imageLeft` / `imageRight` branch, and produce the two 50% columns from one code path (`[imgCol, textCol]`, reversed for `imageRight`), with the `0 10px 0 0` / `0 0 0 10px` padding chosen by position. The output must be byte-identical. Leave part 2 (the placeholder palette) alone; it is a config change.

5. **FIND-016-29 part 1:** in `buildNlSocialRow`, declare `const ICON = 40, GAP = 2;`. Use `ICON` for both helper sizes, `padding:0 ${GAP}px` for the cell, and `n.social.length * (ICON + 2 * GAP)` for the width. Leave part 2 (the `social` contract) alone.

6. **FIND-016-44:** reorder the pure newsletter region into the order given in the AC. Function declarations are hoisted, so their order is free. A top-level `const` whose initializer reads another top-level `const` must stay below it (for example `MOOSEND_PREVIEW_TAGS` after the two tag constants). Leave `let newsletterBlocks` and `readNewsletterContent` in place; TASK-073 moves them.

7. **Do not apply** FIND-016-25 (598px images), 016-38 (`nlCard`), 016-39 (style tokens), 016-40 (field groups and emptiness) or 016-16/23/24/31â€“37: each changes output or behavior. Report any bug you find as a finding.

8. **Docs:**
   - CODE-PATTERNS.md: in the `nlImage` / `nlButton` entry, mention `nlLink` / `nlStr` and add `buildNlCtaBand` and `buildNlTrustBand` to "Use it for" (FIND-016-43 item 3, a pure doc fix).
   - CHANGELOG.md: add `## <date> â€” Refactor: newsletter helpers and reading order`.

9. Run the golden check (exit 0) and the harness (fail 0, skip 0). Commit as `refactor(TASK-068): newsletter helpers and reading order`.

## Acceptance Criteria

- PASS when the golden check is clean and the harness is green.
- PASS when the merge count is 0 and the trim-expression count is 2.
- PASS when `nlStr` and `nlLink` exist and are used by `nlButton` and `nlTextLink`.
- PASS when the article and social-row dedupes are in place.
- PASS when the region follows the stated order.
- PASS when the docs and CHANGELOG are updated.

## Test Strategy

Run `node scripts/golden/golden.mjs check` and confirm exit 0; `lernerRoweNewsletter--full` exercises every block type and layout. Run `node scripts/golden/golden.mjs harness` and confirm exit 0. No harness edits.

## Hardest Decision

Where to stop. Several SPRINT-016 findings bundle dedupe with visual corrections (FIND-38 `nlCard` would move the social row from a bordered `mj-section` to a wrapper). Only changes the golden check can prove byte-identical are taken; the rest stay queued.

## Rejected Alternatives

- **Applying FIND-016-38/39 now:** they change compiled output, which violates the zero-behavior-change rule.
- **Moving `let newsletterBlocks` beside `nlEditors` (FIND-44's last clause):** TASK-073 moves it into `js/state.js`, so moving it now would only add churn.

## Lowest Confidence Area

The `nlStr` sweep. Any expression that today is `String(x ?? '')` without `.trim()`, or `String(x || '')`, must not be converted. Check each replacement individually rather than with a blind regex. The golden check catches output changes, but `nlBlockIsEmpty` also drives `#warn`, which is only covered through `warn.txt`.
