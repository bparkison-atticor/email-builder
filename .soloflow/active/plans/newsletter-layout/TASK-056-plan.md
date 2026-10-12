---
id: TASK-056
idea: IDEA-012
status: approved
created: 2026-10-12T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-012.md
  - CODE-PATTERNS.md   # Harness section renderers contract
acceptance_criteria:
  - criterion: "A builder-contract harness section exists, after the block sections and before the partner sections"
    verification: "grep -c \"harnessSection(body, 'Newsletter layout — builder contract')\" index.html returns 1; it sits after the Section 20f harnessSection call and before '// --- Section 21'"
  - criterion: "The contract rows cover ordering, empty-block omission, escaping, Moosend tag passthrough, placeholder rendering, purity and compile health"
    verification: "grep -c \"label: 'Contract: \" index.html returns >= 8 and includes rows whose labels start 'Contract: ordering', 'Contract: empty-block omission', 'Contract: escaping', 'Contract: Moosend tags', 'Contract: placeholders', 'Contract: purity', 'Contract: full issue compiles' and 'Contract: no SendGrid tokens'; all PASS"
  - criterion: "Production code is not changed; only renderTestHarness gains rows"
    verification: "`git diff -U0 index.html` hunks all fall between the line holding `function renderTestHarness(` and that function's closing column-0 `}`; `git diff --stat` lists only index.html, EmailBuilder-Mac/index.html and CHANGELOG.md"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including the 'renderTestHarness bounds resolved' row, every Section 16 row and the Sweet James fixture section"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-12), titled as a harness-only change, names the new section and each contract row, the new total row count and the Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-055]
estimated_complexity: low
epic: newsletter-layout
test_strategy:
  needed: true
  justification: "This task is the test slice: it locks the pure-builder contract across block types before phase 2 adds five more."
  targets:
    - behavior: "Ordering: a mixed issue renders blocks in array order; reordering the array reorders the MJML"
      test_file: "index.html"
      type: unit
    - behavior: "Empty-block omission: all-empty blocks vanish (no card, no gap); partially filled blocks keep only their filled parts"
      test_file: "index.html"
      type: unit
    - behavior: "Escaping: every plain-text field and the wrapper fields are HTML-escaped; rich fields keep their markup"
      test_file: "index.html"
      type: unit
    - behavior: "Moosend tags pass through escapeHtml, nlHref, richTextToMjText and mjml2html unchanged; preview mapping only touches hrefs"
      test_file: "index.html"
      type: unit
    - behavior: "Placeholders render at size in compiled output for every empty image slot; the count matches newsletterWarnings"
      test_file: "index.html"
      type: unit
    - behavior: "Purity and compile health: the builder does not mutate content; the full issue compiles with zero MJML errors and carries no {{ tokens"
      test_file: "index.html"
      type: unit
---

# Harness contract tests for the pure newsletter builder

## Objective

Lock the `buildNewsletterMjml(tpl, content)` contract with one cross-cutting harness section before phase 2 adds five more block types. The contract covers:
- block ordering
- empty-block omission
- escaping
- `*|ARCHIVE|*` / `*|UNSUB|*` (and any `*|TAG|*` in a body link) passing through untouched
- placeholder rendering at size
- builder purity
- a full mixed issue compiling with zero MJML errors

This follows the `compileLh` / `compileReferral` pattern. The section is designed so TASK-057 and TASK-058 extend its shared fixture with their block types. This task changes harness code only.

## Implementation Steps

0. **Pre-flight gates.**
   - `git status --porcelain -- index.html EmailBuilder-Mac/index.html CHANGELOG.md` must print nothing. If it does, STOP and report BLOCKED.
   - Record the Mac hash parity.

1. **Shared fixture (index.html, inside `renderTestHarness`, new block `// --- Section 20g: Newsletter layout — builder contract ---` directly after Section 20f).**
   - `const nlcTpl = templates.lernerRoweNewsletter;`
   - `const nlcBlock = (type, props, id) => ({ id, type, props: { ...NEWSLETTER_BLOCK_TYPES[type].defaults(), ...props } });`
   - `const nlcIssue = () => [...]` returns a fresh array each call:
     - `sectionHeader` 'NlcHdrA';
     - `introLetter` (eyebrow 'NlcEyebrow', headline 'NlcIntro', para1Html `<p>NlcP1 <a href="*|FNAME|*">tag link</a></p>`, para2Html `<p>NlcP2</p>`, heroUrl '');
     - four articles, one per layout (headlines 'NlcTop', 'NlcLeft', 'NlcRight', 'NlcCompact'; top with an https image, left and right with empty images; compact with `linkStyle: 'link'`, linkLabel 'NlcLink', linkUrl `*|ARCHIVE|*`);
     - `sectionHeader` 'NlcHdrB'.
   - Add the comment `// TASK-057 / TASK-058: append one block of each new type here` (bare words only, no anchors).
   - `const nlcContent = (blocks = nlcIssue(), extra = {}) => ({ preheader: 'NlcPre', promoJsonLd: '', issueLabel: 'NlcIssue', spanishUrl: 'https://example.com/es', year: 2026, blocks, ...extra });`
   - `const nlcMjml = (c = nlcContent()) => buildNewsletterMjml(nlcTpl, c);`
   - `const compileNl = (c = nlcContent()) => mjml2html(nlcMjml(c), { validationLevel: 'soft' });`
   - `const nlcOrder = (s, needles) => needles.every((n, i) => i === 0 || s.indexOf(needles[i - 1]) < s.indexOf(n)) && needles.every(n => s.includes(n));`

2. **Rows.** Add `harnessSection(body, 'Newsletter layout — builder contract')`, then `renderPredicateFixtures(body, [...])` with these labels:
   1. `Contract: ordering — a mixed issue renders blocks in array order, and reversing the array reverses the output`
   2. `Contract: empty-block omission — an all-empty block of every type leaves no card and no extra gap`. Insert an all-defaults block of each registered type and compare with the base issue: the `mj-spacer` count is unchanged and the MJML string is equal.
   3. `Contract: empty-block omission — a block with only a headline keeps the card and drops kicker, body and link`
   4. `Contract: escaping — every plain-text field and the issue label are HTML-escaped`. Loop over every type's non-rich `textFields`. Set each to `<x>"&'`, render a one-block issue, and assert `&lt;x&gt;&quot;&amp;&#39;` is present and no raw `<x>`. Use the same probe for `issueLabel`.
   5. `Contract: escaping — rich fields keep bold, italic, lists and links`
   6. `Contract: Moosend tags — *|ARCHIVE|*, *|UNSUB|* and a *|FNAME|* body link survive mjml2html unchanged`. On `compileNl().html`: `href="*|ARCHIVE|*"` appears twice (utility row and the compact link); `*|UNSUB|*` and `*|FNAME|*` once each as hrefs.
   7. `Contract: Moosend tags — moosendPreviewLinks maps only the two wrapper tags; *|FNAME|* stays`
   8. `Contract: placeholders — each empty image slot renders its dashed placeholder at size and the count equals newsletterWarnings`. Placeholder tables: hero 600, left 268, right 268. The compiled html has 3 `2px dashed #9A968E`, plus the dashed yellow masthead placeholder while the logo is `REPLACE_`. The warning says 3 blocks.
   9. `Contract: purity — buildNewsletterMjml does not mutate content and is deterministic`. Use a deep-frozen `nlcContent()` (freeze blocks and props). Two calls give equal strings.
   10. `Contract: full issue compiles with zero MJML errors`
   11. `Contract: no SendGrid tokens — the compiled issue contains no {{ and no {{{unsubscribe}}}`

3. **Guards.**
   - Nothing inside `renderTestHarness` may start a line at column 0. The template literals in the fixtures must be indented.
   - No literal HTML comment delimiters.
   - Do not touch production code. If a row exposes a production bug, report it as a finding and STOP. Do not fix it here.

4. **Run** the harness over HTTP. All rows must PASS. Record the total row count.

5. **CHANGELOG.md.** New top entry `## 2026-10-12 — Tests: newsletter builder contract` (commit day), listing the rows, the new total and the Mac snapshot refresh.

6. **Mac snapshot** refresh plus the hash check.

7. **Commit.** `test(TASK-056): newsletter builder contract harness section`.

## Acceptance Criteria

1. The contract section exists in the right position. PASS = the grep returns 1 and the position is correct.
2. At least 8 `Contract:` rows with the named prefixes exist and all PASS.
3. Production code is unchanged. PASS = the diff hunks fall only inside `renderTestHarness`.
4. The full harness is green over HTTP.
5. The CHANGELOG entry is dated and complete.
6. The Mac hash matches.

## Test Strategy

The whole task is test code: the rows in step 2, all `renderPredicateFixtures` no-argument predicates over pure calls (`buildNewsletterMjml`, `mjml2html`, `moosendPreviewLinks`, `newsletterWarnings`). They need no DOM state and no mocks. Row 4 iterates `NEWSLETTER_BLOCK_TYPES`, so TASK-057 and TASK-058 get escaping coverage for their new types automatically. Rows 2 and 8 are written so new types only need appending to `nlcIssue`.

## Hardest Decision

Whether a test-only task earns its own slot, given that TASK-053 to TASK-055 already test their own units. It does, because the idea makes "lock the pure-builder contract before more block types pile on" an explicit slice. A registry-iterating section is the one place where cross-type guarantees (escaping every text field, omission leaving no gap) are asserted once, generically, rather than re-asserted per type.

## Rejected Alternatives

- **Folding the contract rows into TASK-055.** That task is already high complexity, and the contract rows would then not iterate a stable registry.
- **Byte-snapshot of the whole issue MJML.** It is brittle against intentional style tweaks and catches nothing the targeted rows miss.

## Lowest Confidence Area

The exact `href="*|ARCHIVE|*"` count in compiled output depends on whether mjml-browser duplicates any link inside Outlook conditional markup. It should not for `mj-text` content. If it does, assert presence plus "equal to the MJML source count" instead, and declare the adaptation.
