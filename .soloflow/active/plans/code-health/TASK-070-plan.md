---
id: TASK-070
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
  - .soloflow/active/findings/SPRINT-018-findings.md   # FIND-4, 5, 11
  - .soloflow/active/findings/SPRINT-010-findings.md   # quillSearchText suggestion (TEMPLATE_ERROR_SOURCES)
acceptance_criteria:
  - criterion: "Output, preview, warnings and form DOM unchanged"
    verification: "`node scripts/golden/golden.mjs check` exits 0 and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "Harness fully green"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; total quoted in the CHANGELOG entry"
  - criterion: "Dead production code is removed; harness-only code is reported, not removed"
    verification: "The executor report lists every removed top-level binding with its pre-removal whole-file reference count (1 = declaration only), and every binding referenced only from the harness block, listed but kept; CSS is byte-identical: `git diff <task-base> -- index.html` touches no line between `<style>` and `</style>`"
  - criterion: "CTA and Promo applicability come from templateFormLayout (FIND-SPRINT-018-4)"
    verification: "`grep -cE '!isTurndownLayout\\(tpl\\)|&& !turndown|!referral && !newsletter && !turndown' index.html` returns 0 (was 4); render() and runCopyAction derive promo applicability from `!templateFormLayout(tpl, calloutEnabled, stepsEnabled).promoSegHidden` and CTA applicability from `.ctaSegHidden`"
  - criterion: "One sanitizing mount expression (FIND-SPRINT-018-5)"
    verification: "`grep -c 'function setRichEditorHtml(q, html, source' index.html` returns 1; `grep -cF 'q.setContents(q.clipboard.convert({ html: String(' index.html` returns 1 (was 2); createRichEditor calls setRichEditorHtml(q, opts.html, 'silent')"
  - criterion: "TEMPLATE_ERROR_SOURCES uses one Quill text helper"
    verification: "`grep -c 'function quillSearchText(' index.html` returns 1; `grep -cF \".root.innerHTML + '\\n' +\" index.html` returns 0 (was 3)"
  - criterion: "The dev harness is one contiguous block at the end of the module script"
    verification: "In `grep -nE '^(async )?function |^(const|let) ' index.html`, the last four entries are `const HUMANIZE_FIXTURES`, `const SAFE_ATTR_FIXTURES`, `const LINK_SANITIZE_FIXTURES` and `function renderTestHarness`, and every other top-level declaration has a lower line number; the block sits after the final init call sequence (loadTestData() ... render();) under one banner comment"
  - criterion: "Harness section markers no longer collide (FIND-SPRINT-018-11)"
    verification: "`grep -cE 'Section 20c-2|Section 20c-3' index.html` returns 0; the two turn-down form/recipient markers read Section 20c4 and Section 20c5"
  - criterion: "Docs and changelog"
    verification: "CODE-PATTERNS.md createRichEditor entry documents setRichEditorHtml(q, html, source = 'api'); CODE-PATTERNS humanizeTemplateError Attribution bullet mentions quillSearchText; CHANGELOG.md top entry dated the commit day lists the removed bindings and says 'no output change'"
depends_on: [TASK-069]
estimated_complexity: medium
epic: code-health
test_strategy:
  needed: true
  justification: "Two harness marker comments are renumbered (comment-only); the rest is verified by the golden check and an unchanged, green harness."
  targets:
    - behavior: "Section markers 20c-2/20c-3 renamed to 20c4/20c5 (comments only; no row change)"
      test_file: "index.html"
      type: unit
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

# Pass 1d: dead code, UI predicate dedupe and harness regrouping

## Objective

Finish Pass 1:
- remove unreferenced production code (JavaScript only; CSS is untouched by your decision)
- derive CTA and Promo applicability from `templateFormLayout` instead of four hand-written gates
- give `setRichEditorHtml` a `source` parameter so the sanitizing mount exists once
- add `quillSearchText` for the three attribution entries
- move the dev harness (its three fixture tables and `renderTestHarness`) into one contiguous block at the end of the module script, so Pass 2 can cut production and harness apart cleanly

Zero behavior change.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. **Dead-code scan (JavaScript only).**
   - Write a throwaway script in the session scratchpad, not in the repo. It lists every top-level binding in the module script (`function`, `async function`, `const`, `let`, `class`) and counts word-boundary occurrences of each name across all of `index.html`, both script and markup.
   - Remove a binding only when its count is 1 (the declaration) and no doc anchor names it (check the grep-backtick needles in README.md, CODE-PATTERNS.md, ARCHITECTURE.md and CLAUDE.md).
   - Re-run after each removal round, since removals can orphan more code.
   - Also list bindings referenced only from inside the harness block. Report them; do not remove them, because that would drop test coverage.
   - Do not touch CSS rules or HTML markup.

3. **FIND-018-4.**
   - In `render()`, compute `const layout = templateFormLayout(tpl, calloutEnabled, stepsEnabled);` once. Replace `promoJsonError && !isTurndownLayout(tpl)` with `promoJsonError && !layout.promoSegHidden`, and `promoToggle.isOn() && !isTurndownLayout(tpl)` with `promoToggle.isOn() && !layout.promoSegHidden`.
   - In `runCopyAction`, compute the same `layout` for the selected template. `const ctaOn = !layout.ctaSegHidden && ctaToggle.isOn();` and the promo gate becomes `promoToggle.isOn() && !layout.promoSegHidden`. Keep the `referral`, `newsletter` and `turndown` locals only where they are still used (the body and referral checks).
   - Equivalence, from `templateFormLayout` at plan time: `promoSegHidden` is true only for turn-down, and `ctaSegHidden` is true exactly for turn-down, newsletter and referral.

4. **FIND-018-5:** change `setRichEditorHtml(q, html)` to `setRichEditorHtml(q, html, source = 'api')`, and make `createRichEditor`'s mount call `setRichEditorHtml(q, opts.html, 'silent')`. Before changing it, confirm that the current inline expression and the helper's body differ only in `opts.html` versus `html` and in the source. Leave the harness rows that inline `clipboard.convert` alone; the harness is moving.

5. **SPRINT-010 suggestion:** add `function quillSearchText(quill) { return quill.root.innerHTML + '\n' + quill.getText(); }` beside `TEMPLATE_ERROR_SOURCES`, carrying the "either representation can match" comment, and use it in the three entries.

6. **Harness regrouping.** Cut the block from `const HUMANIZE_FIXTURES` (grep `const HUMANIZE_FIXTURES`) through the closing brace of `renderTestHarness` and paste it unchanged at the end of the module script, after the final init sequence that ends with `render();` and before `</script>`, under a banner comment such as `// ===== DEV TEST HARNESS (Ctrl+Shift+T) =====`. Production code that followed the old block (`resolveTokenPath`, `safeAttrHtml`, `applyTestData`, the preview helpers, the dark-mode transforms â€¦) then sits directly after `humanizeTemplateError`. Keep the Ctrl+Shift+T keydown listener where it is.
   - Why this is safe: the moved bindings are only read when `renderTestHarness` runs on a keypress, after the whole module has evaluated.
   - Keep `renderTestHarness` byte-identical and at column 0. The Section 16 guard slices from `function renderTestHarness(` to the first `\n}`, and the bounds row must still pass.

7. **FIND-018-11:** rename the comments `Section 20c-2: Turn-down form` and `Section 20c-3: Turn-down recipient toggle` to `Section 20c4` and `Section 20c5`.

8. Report any bug you find as a finding; do not fix it.

9. **Docs:**
   - CODE-PATTERNS.md: update the `createRichEditor` entry with the new `setRichEditorHtml` signature and the fact that the mount uses it, and mention `quillSearchText` in the `humanizeTemplateError` Attribution bullet.
   - ARCHITECTURE.md: change it only if a removed binding was named there.
   - CHANGELOG.md: add `## <date> â€” Refactor: dead code, layout-derived CTA/Promo gates, harness block regrouped` with the removed-binding list.

10. Run the golden check (exit 0) and the harness (fail 0, skip 0). Commit as `refactor(TASK-070): dead code, CTA/Promo gates, harness regrouped`.

## Acceptance Criteria

- PASS when the golden check is clean and the harness is green.
- PASS when the report lists removed and harness-only bindings and no CSS line changed.
- PASS when the four layout gates are gone, in favor of `templateFormLayout`.
- PASS when the mount expression appears once and `quillSearchText` exists.
- PASS when the harness is the last contiguous block of the script.
- PASS when the markers are renamed.
- PASS when the docs and CHANGELOG are updated.

## Test Strategy

Run `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`; both must exit 0. The only harness-file edits are the two renamed comments. The copy-validation change (step 3) has no golden coverage; the existing `runCopyAction` / promo harness rows plus the equivalence argument carry it.

## Hardest Decision

Moving about 5,000 harness lines in Pass 1. It is a large diff, but it is a pure move with no evaluation-order risk, and it turns TASK-073's "everything except the harness" into one contiguous cut instead of two, which lowers risk in the riskiest Pass 2 task.

## Rejected Alternatives

- **Removing harness-only helpers as dead code:** it would reduce test coverage.
- **A full regroup of the whole script into future-module order now:** Pass 2 moves each region into its own file anyway, so doing it here would move the same code twice.

## Lowest Confidence Area

The dead-code count treats any textual occurrence as a reference. A name that appears only in a comment or a string would be wrongly kept (safe), and a name built dynamically (`window[name]`, `els[name]`) would be wrongly flagged as dead (unsafe). Scan the candidates for dynamic access before removing them.
