---
id: TASK-067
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
  - CLAUDE.md
  - .soloflow/active/findings/SPRINT-018-findings.md   # FIND-2 (letterhead chrome triplicated), FIND-10 (dead tpl param)
  - .soloflow/active/findings/SPRINT-017-findings.md   # FIND-3 (LR v2 lost body-logic coverage)
acceptance_criteria:
  - criterion: "Compiled output, preview, warnings and form DOM are unchanged for every case"
    verification: "`node scripts/golden/golden.mjs check` exits 0 and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "The Ctrl+Shift+T harness is fully green"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0 and skip 0; total = pre-task total + the Section 16 rows for the new doc anchors, and that total is quoted in the CHANGELOG entry"
  - criterion: "The letterhead-family chrome exists once"
    verification: "`grep -c 'lh-pad > table > tbody > tr > td { padding-left: 20px' index.html` returns 2 (was 4: the shared constant plus the existing harness literal); `grep -c 'const signatureLines = sigLines.map' index.html` returns 2 (was 4: buildReferralMjml's own plus the shared helper); `grep -c 'function buildLetterheadTopSections(' index.html`, `grep -c 'function buildLetterheadSignature(' index.html` and `grep -c 'const LETTERHEAD_PAD_RULE' index.html` each return 1; buildLetterheadMjml, buildLetterheadSMMjml and buildTurndownMjml each call buildLetterheadTopSections and buildLetterheadSignature"
  - criterion: "The standard layout has a pure builder like the other layouts"
    verification: "`grep -c 'function buildStandardMjml(tpl, content)' index.html` and `grep -c 'function readStandardContent()' index.html` each return 1; buildMjml ends with `return buildStandardMjml(tpl, readStandardContent());` and contains no `<mjml>` literal; buildPromoJsonLd() is called exactly once per standard-layout buildMjml call"
  - criterion: "readTurndownContent drops its dead parameter (FIND-SPRINT-018-10)"
    verification: "`grep -nE 'readTurndownContent\\([^)]' index.html` returns nothing (definition, buildMjml dispatch and both harness rows use `readTurndownContent()`)"
  - criterion: "Docs describe the new shared helpers"
    verification: "CODE-PATTERNS.md has a 'Letterhead chrome helpers' entry with anchors grep `function buildLetterheadTopSections`, grep `function buildLetterheadSignature` and grep `const LETTERHEAD_PAD_RULE`, stating purity, the indentation contract and the three callers; CODE-PATTERNS buildCtaBlock / richTextToMjText / buildMicrocopyBlock entries name buildStandardMjml (not buildMjml) as the standard-layout caller; ARCHITECTURE.md MJML build pipeline bullet names buildStandardMjml (grep `function buildStandardMjml`, fed by readStandardContent()); CHANGELOG.md top entry dated the commit day says 'no output change' and gives the harness total"
depends_on: [TASK-066]
estimated_complexity: medium
epic: code-health
test_strategy:
  needed: true
  justification: "Pure refactor. The golden check is the byte-level oracle; two existing harness rows must change because readTurndownContent loses its parameter."
  targets:
    - behavior: "Rows 'readTurndownContent(...).scopeHtml mirrors the scope editor' and 'readTurndownContent().onBehalf mirrors the toggle' call readTurndownContent() with no argument and still pass"
      test_file: "index.html"
      type: unit
prerequisites:
  - check: "test -f \"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe\" || test -f \"/c/Program Files/Microsoft/Edge/Application/msedge.exe\" || test -n \"$EDGE_PATH\""
    fix: "Install Microsoft Edge, or set EDGE_PATH"
    description: "The golden check and harness run in headless Edge."
    blocking: true
  - check: "curl -sfI https://esm.sh/mjml-browser@4.15.3 >/dev/null"
    fix: "Restore internet access"
    description: "The app compiles with CDN-loaded MJML; without it every golden case fails."
    blocking: true
---

# Pass 1a: share the letterhead chrome and make the standard layout builder pure

## Objective

The letterhead chrome is hand-copied three times (FIND-SPRINT-018-2, FIND-SPRINT-017-3): the 480px `.lh-pad` rule, the header-plus-double-divider sections, and the sign-off/signature block in `buildLetterheadMjml`, `buildLetterheadSMMjml` and `buildTurndownMjml`. Replace the copies with shared pure helpers. Also extract the standard layout from the DOM-reading `buildMjml()` into a pure `buildStandardMjml(tpl, content)` fed by `readStandardContent()`, matching the other five layouts, and drop `readTurndownContent`'s dead parameter. Output stays byte-identical, as proven by the golden check. This removes duplication before Pass 2 moves these builders into `js/layouts/` and `js/compile.js`.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (it must exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. Directly after `buildLetterheadHeaderTable` (grep `function buildLetterheadHeaderTable`), add three shared pieces:
   - **`const LETTERHEAD_PAD_RULE`:** the `.lh-pad > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; }` line exactly as it appears inside the three `<mj-style>` blocks, at its current 8-space indentation.
   - **`function buildLetterheadTopSections(tpl, sidePad)`:** returns the two `<mj-section â€¦ css-class="lh-pad">` blocks (the header row via `buildLetterheadHeaderTable(tpl)`, then the 2px ink / 1px accent dividers), byte-identical to the three copies. Use the existing convention: either the first line is unindented and later lines carry their absolute indentation (as `buildMjmlHeadPreamble` does), or the block is fully indented and interpolated at column 0. Pick one and document it.
   - **`function buildLetterheadSignature(tpl, signoff, color)`:** returns the optional sign-off `mj-text`, the 20px bold signature `mj-text` (with `color`) and the `signatureLines` block, exactly as each builder emits them today. The current code computes `signaturePad` from `signoff` and the number of `signatureLines`; keep that inside the helper.

3. Rewrite the three builders to use the helpers:
   - `buildLetterheadMjml` passes `c.ink`.
   - `buildLetterheadSMMjml` and `buildTurndownMjml` pass `text` (`c.text || c.ink`).

   Do not merge the parts that differ: the SM footer, the turn-down panel and canvas footer, the letterhead canvas unsubscribe/disclosure footer, the `mj-attributes` blocks (turn-down has no `mj-button`), and the extra SM and turn-down media rules. Replace the "duplicated on purpose so Lerner & Rowe v2 output can never change" comments, above `buildLetterheadSMMjml` and in the turn-down section header, with: the chrome is shared through these helpers and byte-identity is guarded by the golden snapshots (FIND-SPRINT-018-2, FIND-SPRINT-017-3).

4. Standard layout. Add `function readStandardContent()` beside `readLetterheadContent` (grep `function readLetterheadContent`). It returns `{ preheader: (els.preheader.value || '').trim(), promoJsonLd: buildPromoJsonLd(), cta: readCtaContent(), bodyAboveHtml: bodyAboveQuill.root.innerHTML, bodyBelowHtml: bodyBelowQuill.root.innerHTML }`. `buildPromoJsonLd()` stages `promoJsonError`, so it must still run exactly once per compile.

   Add the pure `function buildStandardMjml(tpl, content)` directly after `buildCtaBlock` (grep `function buildCtaBlock`). Its body is the current standard-layout tail of `buildMjml`, with every DOM read replaced by `content.*` and `buildCtaBlock(content.cta, tpl)` used. `buildMjml` keeps its five layout branches and ends with `return buildStandardMjml(tpl, readStandardContent());`.

5. FIND-SPRINT-018-10: change `function readTurndownContent(tpl)` to `function readTurndownContent()`. Update the `buildMjml` dispatch line and the two harness rows that pass `templates.lernerRoweTurnDown` (grep `readTurndownContent(templates`).

6. Look for other compile-path duplication, such as repeated `bodyOpts` literals or identical sections across builders. Extract a helper only when it has two or more callers and the output stays byte-identical. List everything you considered and left in your report. If you find bugs, report them as findings; do not fix them.

7. Docs, in the same commit:
   - **CODE-PATTERNS.md:** add the "Letterhead chrome helpers" entry from the AC. In the `buildCtaBlock`, `richTextToMjText` (Canonical example) and `buildMicrocopyBlock` entries, replace "buildMjml" as the standard-layout caller with `buildStandardMjml`; `buildMicrocopyBlock` is called from `buildCtaBlock`.
   - **ARCHITECTURE.md:** the MJML build pipeline bullet names `buildStandardMjml` and `readStandardContent()`.
   - **CHANGELOG.md:** add `## <date> â€” Refactor: shared letterhead chrome and a pure standard-layout builder` with a "no output change" line and the harness total.

8. Run the golden check (exit 0, no snapshot diff) and harness mode (fail 0, skip 0). Never edit `scripts/golden/snapshots/`; if the check fails, fix the code.

9. Commit as `refactor(TASK-067): share letterhead chrome, pure standard-layout builder`.

## Acceptance Criteria

- PASS when the golden check is clean and the harness is fully green, with the new total in the CHANGELOG.
- PASS when the duplicated chrome literals fall to the stated counts and the three helpers exist with three callers.
- PASS when `buildMjml` delegates the standard layout to `buildStandardMjml(tpl, readStandardContent())`.
- PASS when no `readTurndownContent(` call passes an argument.
- PASS when the docs describe the helpers and the new builder.

## Test Strategy

The oracle is `node scripts/golden/golden.mjs check`: run it and confirm exit 0. The letterhead, letterhead-SM, turn-down A/B and standard full/variant cases cover every changed builder byte for byte. Update the two `readTurndownContent` harness rows to the no-argument call, then run `node scripts/golden/golden.mjs harness` and confirm exit 0. No new harness rows are needed: sharing the code restores LR v2's body-logic coverage by construction (FIND-SPRINT-017-3), and the golden cases pin every letterhead variant.

## Hardest Decision

Deduplicating code that IDEA-013 Q1 copied on purpose. That copy existed to stop L&R v2 output from ever changing. The golden snapshot now enforces that guarantee byte for byte, so shared helpers keep the same protection and remove the drift risk. Parts whose bytes differ stay separate, so every unification is mechanical.

## Rejected Alternatives

- **Parameterize one generic `buildLetterheadFamilyMjml` with layout flags:** this merges structurally different documents (the SM in-card footer, the turn-down panel), would become a flag maze, and is easy to get wrong.
- **Leave the copies and add parity harness rows (FIND-018-2's fallback):** that keeps three copies that must be edited by hand.
- What would change this: if any helper needs a flag just to reproduce one caller's bytes, inline that piece back into the caller instead.

## Lowest Confidence Area

Indentation and newline placement around `${signoffLine}` and `${signatureLines}`. The builders join these with literal newlines in different spots, so the helper's exact leading and trailing whitespace is the likeliest source of a one-byte golden diff. Compare the compiled output, not only the MJML.
