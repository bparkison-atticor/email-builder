---
id: TASK-083
title: "Placeholder #warn lines point at js/templates.js, not index.html"
idea: SPRINT-011-019-proposal (B15)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - js/editor.js
  - js/layouts/newsletter.js
  - js/dev/harness.js
  - scripts/golden/snapshots/lernerRoweNewsletter--default/warn.txt
  - scripts/golden/snapshots/lernerRoweNewsletter--full/warn.txt
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - README.md
  - js/templates.js
  - "Claude Design Handoff - UI ENH-001/reference_current_index.html  # historical design reference, not production; intentionally excluded"
  - "EmailBuilder-Mac/js/editor.js  # bundle copy, refreshed at bundle time; intentionally excluded"
  - "EmailBuilder-Mac/js/layouts/newsletter.js  # bundle copy, refreshed at bundle time; intentionally excluded"
acceptance_criteria:
  - criterion: "No marketer-facing warning in js/ or in the golden snapshots says 'in index.html.'"
    verification: "grep -rn 'in index\\.html\\.' js/ scripts/golden/snapshots/ returns 0 matches"
  - criterion: "The five warnings name js/templates.js"
    verification: "grep -c 'in js/templates.js\\.' js/editor.js returns 3; grep -c 'in js/templates.js\\.' js/layouts/newsletter.js returns 2"
  - criterion: "Only the two newsletter warn.txt snapshots change, and only by that wording"
    verification: "Before recapture, node scripts/golden/golden.mjs check lists exactly lernerRoweNewsletter--default/warn.txt and lernerRoweNewsletter--full/warn.txt, and git diff --word-diff shows only 'index.html' -> 'js/templates.js'; after recapture, check prints 'Golden check clean.'"
  - criterion: "The newsletter warnings row pins the new file name; harness total unchanged"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0, total = T0"
  - criterion: "CHANGELOG entry"
    verification: "The first '## ' entry of CHANGELOG.md names TASK-083 and js/templates.js"
depends_on: []
estimated_complexity: low
epic: null
test_strategy:
  needed: true
  justification: "Marketer-facing strings change; the newsletter warning row is extended to pin the file name (the three render() strings have no placeholder template to trigger them and are pinned by grep)."
  targets:
    - behavior: "newsletterWarnings' placeholder-logo line ends with 'to this template in js/templates.js.'"
      test_file: "js/dev/harness.js"
      type: unit
---

# Placeholder #warn lines point at js/templates.js, not index.html

## Objective

Five `#warn` strings still tell the reader to edit templates "in index.html". Brand configs have lived in `js/templates.js` since the module split (FIND-SPRINT-019-19, 019-25):
- three in `render()` (`js/editor.js`, grep `Banner image URL is a placeholder`);
- two in `newsletterWarnings` (`js/layouts/newsletter.js`, grep `Masthead logo is a placeholder`).

This task rewords them and recaptures the two newsletter `warn.txt` snapshots that embed them. The doc-restructure half of B15 (the oversized ARCHITECTURE bullets) is out of scope.

## Implementation Steps

1. **Completeness gate (re-run before reporting COMPLETED).** Run `grep -rn 'in index\.html\.' . --exclude-dir=.git --exclude-dir=.soloflow`. At HEAD it matches `js/editor.js` (3), `js/layouts/newsletter.js` (2), the two `lernerRoweNewsletter` `warn.txt` snapshots, and the excluded `EmailBuilder-Mac/js/…` copies and `Claude Design Handoff - UI ENH-001/reference_current_index.html`. After the task, only the excluded files may match.

2. **Baseline.** Run `node scripts/golden/golden.mjs harness` (record T0) and `check` (clean).

3. **Edit the strings.**
   - `js/editor.js`, in `render()`:
     - `'Banner image URL is a placeholder — edit templates in index.html.'` → `'Banner image URL is a placeholder — edit templates in js/templates.js.'`
     - `'… add a hosted image URL to this template in index.html.'` → `'… in js/templates.js.'`
     - the referral pending-images template literal `… add hosted image URLs to this template in index.html.` → `… in js/templates.js.`
   - `js/layouts/newsletter.js`, in `newsletterWarnings`: the masthead-logo line and the social-icon template literal, `in index.html.` → `in js/templates.js.`
   
   Change nothing else in these strings.

4. **Harness.** In `js/dev/harness.js`, extend the row "Newsletter: newsletterWarnings lists the placeholder logo and \"No sections yet\" for an empty issue; nothing blocks". Add `&& w[0].endsWith('to this template in js/templates.js.')` to its check and update its description to mention the file name. Row count is unchanged.

5. **Golden.** Run `node scripts/golden/golden.mjs check`. It must list exactly the two `lernerRoweNewsletter` `warn.txt` files, with the word diff `index.html` → `js/templates.js` and nothing else. Then run `node scripts/golden/golden.mjs capture`, commit those two files with the code, and re-run `check` (clean). Run `harness`: total T0, fail 0, skip 0.

6. **`CHANGELOG.md`.** Add a new top entry `## <execution date> — Changed: placeholder warnings point at js/templates.js`. Name the five warnings, note that only the two newsletter `warn.txt` snapshots were recaptured, and that the harness total is unchanged.

## Acceptance Criteria

1. `grep -rn 'in index\.html\.' js/ scripts/golden/snapshots/` returns nothing.
2. The five strings say `in js/templates.js.`
3. Only the two newsletter `warn.txt` snapshots changed, by that wording only, and they are committed with the code.
4. The extended newsletter row passes; the harness total is unchanged.
5. The CHANGELOG entry exists.

## Test Strategy

One existing newsletter-warnings row is extended to assert the new suffix. The three `render()` strings cannot be triggered (no template ships a `REPLACE_` banner, letterhead logo or referral asset), so the grep AC pins them. The two golden `warn.txt` snapshots pin the newsletter strings end to end.

## Hardest Decision

Whether to fold in the B15 doc restructure. The three single-line ARCHITECTURE bullets are 4,400 to 6,000 characters each, and the user asked to include the restructure only if it is small. Restructuring them is a careful rewrite with anchor-guard exposure, not a string edit, so it is left out.

## Rejected Alternatives

- **Reword to a marketer-oriented sentence ("ask the Email Builder maintainer to add a hosted URL"):** the strings are deliberately maintainer-facing and the proposal names the file. Reconsider if marketers report confusion.
- **Add harness rows that stub a placeholder template to trigger the `render()` strings:** mutating `templates` and calling `render()` from a harness row is invasive for a three-string wording change.

## Lowest Confidence Area

- **Line wrapping in `warn.txt`.** `warn.txt` is the `#warn` textContent on one line, so the word diff should be exact. If `check` lists any other snapshot, stop: something besides these strings changed.
