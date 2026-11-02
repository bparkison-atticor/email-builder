---
id: TASK-072
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - index.html
  - js/helpers.js
  - js/compile.js
  - js/preview.js
  - js/partner.js
  - js/layouts/referral.js
  - js/layouts/letterhead.js
  - js/layouts/turndown.js
  - js/layouts/newsletter.js
  - CODE-PATTERNS.md
  - ARCHITECTURE.md
  - CLAUDE.md
  - CHANGELOG.md
files_readonly:
  - js/templates.js
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/
  - README.md
acceptance_criteria:
  - criterion: "Output, preview, warnings and form DOM unchanged"
    verification: "`node scripts/golden/golden.mjs check` exits 0 and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "Harness fully green; the crawl finds every new module"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; the crawl row lists index.html, css/styles.css, js/templates.js and the eight new files, and PRODUCTION_SOURCE_FLOOR is raised to 11; total quoted in the CHANGELOG entry"
  - criterion: "Pure code left index.html"
    verification: "`grep -cE '^function (escapeHtml|richTextToMjText|createModuleToggle|humanizeTemplateError|wireSegControl|buildCtaBlock|buildStandardMjml|buildReferralMjml|buildLetterheadMjml|buildLetterheadSMMjml|buildTurndownMjml|buildNewsletterMjml|parseNewsletterDraft|buildPartnerNewsletter|injectPreviewStyle|gmailDarkTransform|buildTestDataContext)\\(' index.html` returns 0; each of those names is declared exactly once across js/ as `export function`"
  - criterion: "Modules are layered and acyclic"
    verification: "`grep -n '^import' js/*.js js/layouts/*.js` shows: helpers.js no local imports; compile.js only ./helpers.js and ./templates.js; preview.js only ./helpers.js; layouts/*.js only ../helpers.js, ../compile.js, ../templates.js, plus turndown.js -> ./letterhead.js; partner.js only ./helpers.js, ./compile.js, ./templates.js, ./layouts/referral.js and the esm.sh mjml-browser URL; no js/ file imports from index.html or from a file that imports it"
  - criterion: "Moved modules hold no DOM-bound app state"
    verification: "`grep -nwE 'els|bodyAboveQuill|bodyBelowQuill|ctaMicrocopyQuill|turndownScopeQuill|ctaToggle|promoToggle|recipientToggle|render|scheduleRender' js/helpers.js js/compile.js js/preview.js js/partner.js js/layouts/*.js` returns no code lines (comment-only hits are listed and justified in the report)"
  - criterion: "Docs point at the new locations"
    verification: "Every CODE-PATTERNS.md 'Location:' line for a moved symbol names its js/ file (e.g. '`js/helpers.js` â€” grep `function wireSegControl`'); CLAUDE.md's humanizeTemplateError convention says js/helpers.js; ARCHITECTURE.md Major Components names the module for each moved component; CHANGELOG.md top entry dated the commit day lists the eight modules"
depends_on: [TASK-071]
estimated_complexity: high
epic: es-module-split
test_strategy:
  needed: true
  justification: "PRODUCTION_SOURCE_FLOOR in Section 16 must rise to the new file count; everything else is verified by the golden check and the unchanged harness, which now reaches moved code through imports."
  targets:
    - behavior: "Crawl row lists all 11 production files and PASSes with PRODUCTION_SOURCE_FLOOR = 11"
      test_file: "index.html"
      type: integration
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

# Pass 2b-1: move the pure code into ES modules

## Objective

Move every pure top-level binding, meaning one that touches no app DOM element, Quill instance, toggle or module-scope `let`, out of `index.html` into native ES modules: shared helpers, the compile core, one module per layout, the partner pipeline, and the pure preview transforms. The remaining inline script imports what it uses. Stateful UI code and the harness stay inline for TASK-073 and TASK-074. Zero behavior change.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. **Classification rule.** A top-level binding may move only if its function body or initializer references no binding that stays inline: `els`, any `document.getElementById`-backed const, the Quill instances, the toggles, `render` / `scheduleRender`, `openLinkModal`, or any module-scope `let`. Global `document` / `window` / `Handlebars` / `Quill` APIs are fine. A function that fails the rule stays inline even if it is listed below; report it.

3. **Module map.** Create each file new, export every top-level binding, and move code verbatim except for adding `export` and `import`:
   - **`js/helpers.js`:** `escapeHtml`, `phoneDigits`, `buildLinkHref`, `PHONE_REGEX`, `autoLinkPhones`, `stripQuillEmptyParagraphs`, `hasRichHtml`, `richTextToMjText` (plus its private constants), `plainTextLength`, `wireSegControl`, `readStoredValue`, `writeStoredValue`, `createModuleToggle`, `humanizeTemplateError`, `isValidPhone`, `isHttpsUrl`, `validatePromoFields`.
   - **`js/compile.js`:** `DEFAULT_FONT`, `REFERRAL_SERIF`, `REFERRAL_SANS` (shared font stacks, so `referralPlaceholder`'s default argument needs no layout import), `isPlaceholderAsset`, `referralPlaceholder`, `referralImage`, `buildMjmlHeadPreamble`, `buildMicrocopyBlock`, `ctaButtonPadding`, `buildCtaBlock`, `buildStandardMjml`, `serializePromoCard`, `humanizePromoError`.
   - **`js/layouts/referral.js`:** `isReferralLayout`, `referralModuleAvailability`, `referralSectionsShown`, `referralAssetUrls`, `buildReferralHeaderTable`, `buildReferralMjml`.
   - **`js/layouts/letterhead.js`:** `LETTERHEAD_SERIF`, `isLetterheadLayout`, `isLetterheadSMLayout`, `buildLetterheadHeaderTable`, `LETTERHEAD_PAD_RULE`, `buildLetterheadTopSections`, `buildLetterheadSignature`, `buildLetterheadMjml`, `buildLetterheadSMMjml`, `buildLetterheadBadgeRow`.
   - **`js/layouts/turndown.js`:** `isTurndownLayout`, `turndownPanelTokens`, `turndownScopeHtml`, `buildTurndownPanel`, `turndownVariantDefaults`, `buildTurndownMjml`.
   - **`js/layouts/newsletter.js`:** the whole pure newsletter region as ordered by TASK-068 (destination/Moosend config, `nl*` helpers and builders, `NEWSLETTER_BLOCK_TYPES`, emptiness, list ops, draft schema, parse and humanize, `buildNewsletterBlock`, `buildNewsletterMjml`, `newsletterWarnings`). This excludes `let newsletterBlocks` and `readNewsletterContent`.
   - **`js/partner.js`:** `SWEET_JAMES_PARTNER` through `buildPartnerNewsletter`, including `compilePartnerFragment` and its module-local cache. It needs its own `import mjml2html from 'https://esm.sh/mjml-browser@4.15.3';` (same URL, so the same module instance).
   - **`js/preview.js`:** the Handlebars helper shims (`isMissingChip`, `isTruthy` and the `registerHelper` calls), `TEST_DATA_STORAGE_KEY`, `SAMPLE_TEST_DATA`, `buildTestDataContext` (and `INTERNAL_KEYS`), `resolveTokenPath`, `safeAttrHtml`, `PREVIEW_LINK_HANDLER`, `withPreviewLinkHandler`, `injectPreviewStyle`, the three dark transforms, the color helpers and constants, `detectAuthorDarkScheme`, `DARK_MODE_TRANSFORMS`, `DARK_MODE_CLIENT_NOTES`.
     - Do not move `applyTestData`, `applyDarkMode`, `TEMPLATE_ERROR_SOURCES` or `attributeTemplateError`. They read or write module `let`s or Quill instances and move in TASK-073.
     - The Handlebars registration now runs when `preview.js` evaluates, which is still before any render.
   - **Where to place a constant:** put it in the lowest module that needs it. If two siblings need it, put it in `compile.js` or `helpers.js`, never in one layout imported by another, except `turndown.js` â†’ `letterhead.js` for the header table and chrome helpers.

4. **Imports into `index.html`.** For each new module's export list, import into the inline script every name that occurs as a whole word in the remaining inline source and is not declared there. Use a throwaway scratchpad script for this, not committed. Over-importing is harmless; importing a name the inline script also declares is a SyntaxError, so check for that. Keep the `mjml2html` import inline, because the harness and `render()` use it.

5. **Order, TDZ and cycles.** Only `const` data and function declarations move, so module evaluation runs no app code. Confirm the import graph is the one in the AC, with no cycles. Turn-down is the only layout that imports another layout.

6. **Section 16:** set `PRODUCTION_SOURCE_FLOOR = 11`. The crawl must list all eight new files. No needle changes: `export function X` still contains `function X`, and `export const X` still contains `const X`.

7. **Docs:**
   - **CODE-PATTERNS.md:** rewrite each moved symbol's "Location" line to its file, keeping the grep anchor. This covers `wireSegControl`, `buildCtaBlock`, `buildReferralHeaderTable`, `findElementRange`, `rewritePartnerUtm`, `stripQuillEmptyParagraphs`, `richTextToMjText`, `buildMicrocopyBlock`, `autoLinkPhones`, `buildTestDataContext`, `humanizeTemplateError`, `createModuleToggle`, `parseNewsletterDraft`, `NEWSLETTER_BLOCK_TYPES`, `nlImage` / `nlButton`, `readStoredValue`, `injectPreviewStyle` and the letterhead chrome helpers. Add a short "Module layering" bullet under Recurring Patterns giving the import rules from the AC.
   - **CLAUDE.md:** the `humanizeTemplateError` convention points at `js/helpers.js`.
   - **ARCHITECTURE.md:** name the module in each Major Components bullet.
   - **CHANGELOG.md:** add `## <date> â€” Refactor: pure code split into ES modules`.

8. Run the golden check (exit 0) and the harness (fail 0, skip 0). Commit as `refactor(TASK-072): split pure code into js/ modules`.

## Acceptance Criteria

- PASS when the golden check is clean and the harness is green, with the crawl listing 11 files.
- PASS when the listed functions are gone from `index.html` and declared once in `js/`.
- PASS when the import graph is layered and acyclic.
- PASS when the moved modules reference no app DOM state.
- PASS when the docs are updated.

## Test Strategy

Raise `PRODUCTION_SOURCE_FLOOR` in Section 16 (`index.html`). Run `node scripts/golden/golden.mjs harness` and confirm exit 0: every harness row reaches moved code through the inline script's imports, so a missing import shows up as a throwing row. Run `node scripts/golden/golden.mjs check` and confirm exit 0.

## Hardest Decision

Splitting the pure code from the stateful code into separate tasks. Pure modules can be extracted with no state redesign. The `let`s the harness writes force the `state` object in TASK-073, and doing both at once would put two risky changes in one diff.

## Rejected Alternatives

- **A `buildMjml` dispatcher in `compile.js`:** it reads the DOM and would create a `compile.js` â†” layouts cycle, so it stays in the editor with the readers.
- **`referralPlaceholder` / `referralImage` in `referral.js`:** letterhead and newsletter use them, so that would create cross-layout imports.
- **Barrel files:** they hide the layering.

## Lowest Confidence Area

Hidden impurity. A function that looks pure but reads an inline `let` or const (for example via a default argument or a closure over `els`) throws `ReferenceError` only when called. Golden cases and harness rows call nearly all builders, but rarely used error paths (partner compile failure, draft error messages) may not run. The AC grep is the static backstop.
