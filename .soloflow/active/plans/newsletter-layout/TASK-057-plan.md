---
id: TASK-057
idea: IDEA-012
status: approved
created: 2026-10-12T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-012.md
  - C:/Users/brand/Downloads/lerner-rowe-direction-c-card-system.png   # stat strip (3 white cards, 4px yellow top) and promo band (with / without image)
acceptance_criteria:
  - criterion: "Stat strip and promo band are registry block types with pure builders"
    verification: "grep -c 'statStrip: {' index.html returns 1 and grep -c 'promoBand: {' index.html returns 1, inside `const NEWSLETTER_BLOCK_TYPES = {`; grep -c 'function buildNlStatStrip(tpl, props)' index.html returns 1; grep -c 'function buildNlPromoBand(tpl, props)' index.html returns 1"
  - criterion: "The stat strip uses mj-group so its cards stay on one row on mobile, with a mobile font step-down"
    verification: "grep -c '<mj-group>' index.html returns >= 1 inside buildNlStatStrip; grep -c 'nl-stat-num' index.html returns >= 2 (css-class plus the 480px media rule in buildNewsletterMjml's mj-style); harness row 'Newsletter stat strip: mj-group keeps the stat columns at their inline percentage width…' PASSes"
  - criterion: "The promo band image is optional by setting; an empty URL with the image setting on shows the 600x200 placeholder"
    verification: "harness rows for promo with image, without image and with an empty URL PASS; grep -c \"600, 200, 'Promo image 600&times;200'\" index.html returns 1"
  - criterion: "The contract fixture covers the new types"
    verification: "The Section 20g nlcIssue array contains a statStrip and a promoBand block; every 'Contract:' row still PASSes"
  - criterion: "New harness section, all rows passing"
    verification: "grep -c \"harnessSection(body, 'Newsletter layout — stat strip and promo band')\" index.html returns 1, directly after Section 20g; all 9 rows in the Test Strategy exist and PASS"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including Section 16 and the Sweet James fixture section"
  - criterion: "Visual check, desktop and mobile"
    verification: "Add a Stat strip ($1.1M / Raised in one day in Arizona, 6,250 / Backpacks donated, $500,000 / In Arizona nonprofit grants). At desktop width there are three white bordered cards with a 4px yellow top rule, 10px apart, flush with the other cards' edges. In the mobile viewport all three stay on one row, with no '$500,000' overflow or clipping. Clearing one pair leaves two equal-width cards. Add a Promo band with image (empty URL) and one without: the first shows a 600×200 placeholder under the yellow top border, the second only headline, line and button. #warn counts the promo placeholder in 'N blocks have no image'"
  - criterion: "Docs describe the two block types and the mj-group pattern"
    verification: "grep -c 'grep `function buildNlStatStrip`' CODE-PATTERNS.md returns 1, in a bullet under the NEWSLETTER_BLOCK_TYPES entry stating mj-group keeps columns side by side on mobile and that inner-border needs column padding; the ARCHITECTURE Newsletter layout bullet names Stat strip and Promo band; README's newsletter subsection describes both"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-12) and names: the stat strip (mj-group, 1–3 stats, mobile step-down), the promo band (imageMode, 600×200), the contract fixture extension, the new harness section with the new total row count, docs, Mac snapshot"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-056]
estimated_complexity: medium
epic: newsletter-layout
test_strategy:
  needed: true
  justification: "Adds two block types, one of which depends on mj-group output shape for its mobile behaviour (the answered question requires a harness fixture confirming it)."
  targets:
    - behavior: "Stat strip: 1–3 non-empty stat pairs, equal widths, escaped, card styling; all-empty strip omitted"
      test_file: "index.html"
      type: unit
    - behavior: "mj-group compiled shape keeps inline percentage widths (no stacking) and compiles with zero errors"
      test_file: "index.html"
      type: unit
    - behavior: "Promo band: imageMode image/none, placeholder at 600x200, omission and button rules"
      test_file: "index.html"
      type: unit
    - behavior: "Contract fixture extended; warnings count the promo placeholder"
      test_file: "index.html"
      type: unit
---

# Newsletter blocks: Stat strip (mj-group) and Promo band

## Objective

Add two Direction C blocks.
- **Stat strip:** up to three number + label cards (white, 1px border, 4px yellow top rule). The cards are wrapped in `mj-group` so they stay on one row on mobile, with a mobile font step-down so long numbers fit. A stat pair with both parts empty is dropped, and the rest share the width.
- **Promo band:** a white card with a 4px yellow top border. An `imageMode` setting picks with image (600×200, placeholder when the URL is empty) or no image. Below it come the headline, one plain line and an optional button.

Both are registry entries. The builder contract fixture from TASK-056 is extended to include them.

## Implementation Steps

0. **Pre-flight gates.** Same as TASK-053 step 0.

1. **Mobile style (grep `function buildNewsletterMjml`).** Inside the existing 480px media rule, add:
   ```css
   .nl-stat-num div { font-size: 20px !important; }
   .nl-stat-label div { font-size: 9px !important; letter-spacing: 1px !important; }
   ```

2. **Stat strip (`function buildNlStatStrip(tpl, props)`).**
   - `stats = [1, 2, 3].map(i => ({ n: trim(props['stat' + i + 'Number']), l: trim(props['stat' + i + 'Label']) })).filter(s => s.n || s.l)`, with `k = stats.length`.
   - Width = `k === 3 ? '33.33%' : k === 2 ? '50%' : '100%'`.
   - Column padding by position, so the outer edges align with the other cards and the gaps are about 10px:
     - k = 3: `0 7px 0 0` / `0 3px` / `0 0 0 7px`;
     - k = 2: `0 5px 0 0` / `0 0 0 5px`;
     - k = 1: `0`.
   - Output `<mj-section padding="0"><mj-group>`, then one column per stat: `<mj-column width="${w}" padding="${pad}" inner-background-color="${c.card}" inner-border-top="4px solid ${c.accent}" inner-border-left="1px solid ${c.cardBorder}" inner-border-right="1px solid ${c.cardBorder}" inner-border-bottom="1px solid ${c.cardBorder}" vertical-align="top">` holding:
     - the number, when present: `<mj-text css-class="nl-stat-num" align="center" padding="20px 10px 4px 10px" font-size="30px" font-weight="700" line-height="1.2" color="${c.ink}">`;
     - the label, when present: `<mj-text css-class="nl-stat-label" align="center" padding="0 10px 20px 10px" font-size="11px" letter-spacing="1.5px" text-transform="uppercase" line-height="1.5" color="${c.muted}">`.
   - Then `</mj-group></mj-section>`. All text is escaped.
   - **Fallback if `inner-border-*` raises an MJML soft-validation error:** drop the `inner-border-*` attributes and draw the rules inside the column (an `mj-divider` 4px accent at the top, with column `border` 1px). Declare the deviation.
   - Registry entry `statStrip`:
     - `label: 'Stat strip'`;
     - defaults with six empty strings;
     - `textFields` all six;
     - `fields`: six `text` fields labelled 'Stat 1 number', 'Stat 1 label', and so on, with the hint "Keep numbers short (e.g. $1.1M) — all three stay on one row on phones."

3. **Promo band (`function buildNlPromoBand(tpl, props)`).**
   - `<mj-wrapper padding="0" border-top="4px solid ${c.accent}" border-left="1px solid ${c.cardBorder}" border-right="1px solid ${c.cardBorder}" border-bottom="1px solid ${c.cardBorder}" background-color="${c.card}">`.
   - When `props.imageMode === 'image'`: `<mj-section padding="0"><mj-column>${nlSlot(nlImage(props.imageUrl, props.imageAlt || props.headline, 600, 200, 'Promo image 600&times;200'))}</mj-column></mj-section>`.
   - Then `<mj-section padding="26px 30px 26px 30px" css-class="nl-pad"><mj-column>` with:
     - the headline, when present: `<mj-text padding="0 0 10px 0" font-size="24px" font-weight="700" line-height="1.25" color="${c.ink}">`;
     - the line, when present: `<mj-text padding="0 0 6px 0" font-size="16px" color="${c.ink}">`;
     - `nlButton(props.buttonLabel, props.buttonUrl, tpl, { align: 'left' })`.
   - Registry entry `promoBand`:
     - `label: 'Promo band'`;
     - defaults `{ imageMode: 'image', imageUrl: '', imageAlt: '', headline: '', line: '', buttonLabel: '', buttonUrl: '' }`;
     - `textFields: ['headline', 'line', 'buttonLabel']`;
     - `imageUrls: p => p.imageMode === 'image' ? [p.imageUrl] : []`;
     - `fields`: imageMode `select` `[['image','With image (600×200)'],['none','No image']]`, imageUrl / imageAlt with `showWhen: p => p.imageMode === 'image'`, headline, line, buttonLabel, buttonUrl.

4. **Contract fixture (Section 20g).** Append `nlcBlock('statStrip', { stat1Number: 'NlcS1', stat1Label: 'one', stat2Number: 'NlcS2', stat2Label: 'two', stat3Number: 'NlcS3', stat3Label: 'three' }, 'k1')` and `nlcBlock('promoBand', { imageMode: 'image', imageUrl: '', headline: 'NlcPromo', line: 'x', buttonLabel: 'Go', buttonUrl: 'https://x.test' }, 'k2')` to `nlcIssue()`. Update rows 1 and 8 expectations: the ordering needles and the placeholder count become 4, including a 600-wide promo placeholder.

5. **Harness.** Add `// --- Section 20h: Newsletter layout — stat strip and promo band ---` and `harnessSection(body, 'Newsletter layout — stat strip and promo band')` with the rows in the Test Strategy. There are no column-0 lines inside `renderTestHarness`.

6. **Run** the harness over HTTP (all PASS, record the count) and the desktop and mobile visual check.

7. **Docs.**
   - **CODE-PATTERNS.md**, `NEWSLETTER_BLOCK_TYPES` entry: add a bullet "Side-by-side on mobile: `mj-group`". `buildNlStatStrip` (grep `function buildNlStatStrip`) wraps its columns in `mj-group`, so they keep their inline percentage width under the 480px breakpoint instead of stacking. Outlook desktop gets a nested table. `inner-border-*` / `inner-background-color` only apply when the column has padding. Size text down with a `css-class` plus a media rule, not by changing the desktop size.
   - **ARCHITECTURE.md**, Newsletter layout bullet: add Stat strip and Promo band.
   - **README.md**, newsletter subsection: Stat strip (up to three, empty pairs dropped, one row on phones) and Promo band (with or without image).

8. **CHANGELOG.md.** New top entry `## 2026-10-12 — Added: newsletter Stat strip and Promo band blocks` (commit day).

9. **Mac snapshot** refresh plus the hash check.

10. **Commit.** `feat(TASK-057): newsletter stat strip and promo band blocks`.

## Acceptance Criteria

1. The registry entries and builders exist. PASS = the greps return 1.
2. `mj-group` and the mobile class rule exist, and the mj-group row PASSes.
3. Promo image modes and the placeholder rows PASS. PASS = the size call grep returns 1.
4. The contract fixture includes both types, and the contract rows PASS.
5. The new harness section exists and its 9 rows PASS.
6. The full harness is green over HTTP.
7. The desktop and mobile visual check passes.
8. The docs are updated (CODE-PATTERNS anchor, ARCHITECTURE, README).
9. The CHANGELOG is complete.
10. The Mac hash matches.

## Test Strategy

Add a new section, `Newsletter layout — stat strip and promo band` (Section 20h), with these rows:

1. `Newsletter stat strip: three filled stats render three mj-columns at 33.33% inside one mj-group, escaped`
2. `Newsletter stat strip: an all-empty pair is dropped and the rest share the width (2 → 50%, 1 → 100%)`
3. `Newsletter stat strip: an all-empty strip is omitted`
4. `Newsletter stat strip: cards carry the white fill, 1px #E5E5E5 sides and 4px #FFF200 top`. Check the MJML attributes.
5. `Newsletter stat strip: mj-group keeps the stat columns at their inline percentage width on mobile and compiles with zero MJML warnings`. On compiled html: `mj-outlook-group-fix` is present, and each of the three stat column divs carries an inline `width:33.33%` (or MJML's exact percentage string). Inspect `compileNl` output for a one-strip issue and pin the real shape. If MJML 4.15.3 differs, adapt the regex to the actual markup and declare it. The intent is that the columns are not forced to 100% under 480px.
6. `Newsletter stat strip: the 480px media rule steps .nl-stat-num down to 20px`
7. `Newsletter promo band: with image renders the 600x200 slot under the yellow top border; empty URL renders the placeholder`
8. `Newsletter promo band: no-image mode renders no slot and is not counted by the image warning`
9. `Newsletter promo band: empty headline, line or button drop out; button needs label and URL; all-empty band omitted`

The contract rows (Section 20g) are re-run with the extended fixture. Row 4 (escaping) covers the new text fields automatically.

## Hardest Decision

Equal-width cards with gaps inside `mj-group`. `mj-group` gives the required one-row-on-mobile behaviour (the answered question) but no gutter. Positional column padding (7/3/7 or 5/5) with `inner-*` borders and fill reproduces the design's separate cards. It keeps the strip's outer edges flush with the full-width cards, at the cost of inner cards a few pixels narrower than the outer ones. That is invisible at these sizes.

## Rejected Alternatives

- **A hand-written table** like the referral steps. CODE-PATTERNS says "Do not write raw `<table>` email HTML by hand" for layout. `mj-group` is the MJML-native answer, and Outlook gets a nested table anyway.
- **Always rendering three columns, with empty ones blank.** That leaves a hollow card. "Drop only the empty parts" points to removing the pair.
- **A placeholder for a no-image promo band.** The design has an explicit no-image variant, so the image is a setting, and only "with image" plus an empty URL shows a placeholder.

## Lowest Confidence Area

- **`inner-border-*` support and rendering in mjml-browser 4.15.3, and Outlook desktop's handling of inner borders.** The fallback is in step 2.
- **Fit of '$500,000' at 20px bold in a 110px column at 375px width.** The visual check decides. If it overflows, drop the mobile size to 18px.
