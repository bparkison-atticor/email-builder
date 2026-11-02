---
id: TASK-071
idea: IDEA-015
status: approved
created: 2026-11-02T12:00:00Z
files_owned:
  - index.html
  - css/styles.css
  - js/templates.js
  - README.md
  - CLAUDE.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/
  - Email Builder.bat
acceptance_criteria:
  - criterion: "Output, preview, warnings and form DOM unchanged"
    verification: "`node scripts/golden/golden.mjs check` exits 0 and `git status --porcelain -- scripts/golden/snapshots` prints nothing"
  - criterion: "Harness fully green, including every Section 16 row"
    verification: "`node scripts/golden/golden.mjs harness` exits 0 with fail 0, skip 0; total quoted in the CHANGELOG entry"
  - criterion: "CSS lives in css/styles.css, moved verbatim, loaded at the same cascade position"
    verification: "`grep -c '^<style>' index.html` returns 0; `grep -c '<link rel=\"stylesheet\" href=\"css/styles.css\">' index.html` returns 1 and that line comes after the quill.snow.css link and before </head>; `git show HEAD~1:index.html | sed -n '/^<style>/,/^<\\/style>/p' | sed '1d;$d' | diff --strip-trailing-cr - css/styles.css` prints nothing"
  - criterion: "Brand configs live in js/templates.js"
    verification: "`grep -c 'const templates = {' index.html` returns 0; `grep -c '^export const templates = {' js/templates.js` returns 1; js/templates.js also exports DEFAULT_UNSUBSCRIBE, DEFAULT_CTA_MICROCOPY_FONT_SIZE, DEFAULT_CTA_MICROCOPY_COLOR, turndownConfig and turndownConfigEs and keeps the TEMPLATE CONFIGS banner comment; it has no import statement; index.html's module script imports those names from './js/templates.js'"
  - criterion: "The anchor-drift guard scans every production file it can statically reach"
    verification: "Section 16 builds prodSrc from a static-import crawl starting at index.html (stylesheet <link href>, <script type=module src>, and `import ... from` / `import '...'` / `export ... from` with relative specifiers; https specifiers and dynamic import( are ignored); a new row 'Production sources discovered by static-import crawl (N): ...' PASSes with N >= PRODUCTION_SOURCE_FLOOR (3) and lists index.html, css/styles.css and js/templates.js; README's grep `const templates` and grep `TEMPLATE CONFIGS` rows PASS"
  - criterion: "Marketer-facing strings unchanged"
    verification: "The five #warn strings ending 'in index.html.' still read exactly as before (`git diff <task-base> -- index.html` removes none of them); the executor report logs them as a finding (they now point at the wrong file)"
  - criterion: "Docs describe the new layout in wording that stays true as Pass 2 adds modules"
    verification: "README.md Templates section points at js/templates.js (grep `const templates` kept) and its Files list describes index.html (markup), css/styles.css and js/ (ES modules, see ARCHITECTURE.md); CLAUDE.md Project Overview no longer says 'single-file' / 'lives in one file' and its Layout lists css/ and js/; CODE-PATTERNS.md File/Directory Conventions and the 'Single-file constraint' rule are rewritten as 'No build step: native ES modules under js/ plus css/styles.css; no bundler, no npm dependencies, CDN imports only'; the .seg-body entry location says css/styles.css; the Documentation Conventions paragraph says anchors must resolve in production source = index.html plus every file statically reachable from it; ARCHITECTURE.md Entry Points / Top-Level Layout / Major Components lead sentence updated; CHANGELOG.md top entry dated the commit day"
depends_on: [TASK-070]
estimated_complexity: medium
epic: es-module-split
test_strategy:
  needed: true
  justification: "The Section 16 guard changes how it collects production source; its new crawl row and every existing anchor row must pass."
  targets:
    - behavior: "Static-import crawl discovers index.html, css/styles.css, js/templates.js; prodSrc still excludes renderTestHarness's body and HTML comments; both 'Split proven' rows still PASS"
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

# Pass 2a: extract the stylesheet and the brand config module

## Objective

Move the inline `<style>` block into `css/styles.css` and the TEMPLATE CONFIGS block into `js/templates.js`, which the main module script imports. Rework the anchor-drift guard so production source is everything statically reachable from `index.html`. That makes the guard correct for every later Pass 2 step and ready for the lazily loaded harness in TASK-074. Zero behavior change.

## Implementation Steps

1. Baseline: run `node scripts/golden/golden.mjs check` (exit 0) and `node scripts/golden/golden.mjs harness`, and record the total.

2. Create `css/styles.css` (new file) containing exactly the lines between `<style>` and `</style>` (lines 34â€“664 at plan time), unchanged. Replace the whole `<style>â€¦</style>` block in `index.html` with `<link rel="stylesheet" href="css/styles.css">` at the same position: after the HOW TO RUN comment, after the `quill.snow.css` link, before `</head>`, so the cascade order is unchanged.
   - Module scripts wait for preceding stylesheets, so the CSS is applied before any script runs, as before.
   - The file's only non-ASCII characters are in comments and are UTF-8; module and CSS loading decode them correctly.

3. Create `js/templates.js` (new file). Move, in source order, the TEMPLATE CONFIGS banner comment, `DEFAULT_UNSUBSCRIBE`, the microcopy comment and the two `DEFAULT_CTA_MICROCOPY_*` constants, `turndownConfig`, `turndownConfigEs` and `templates`, adding `export` to each top-level declaration.
   - Before moving, confirm the block references no identifier declared elsewhere in `index.html`; if one turns up, stop and report it. The block was evaluated before everything after it, so a forward reference would already have been a TDZ error.
   - Add `import { DEFAULT_UNSUBSCRIBE, DEFAULT_CTA_MICROCOPY_FONT_SIZE, DEFAULT_CTA_MICROCOPY_COLOR, turndownConfig, turndownConfigEs, templates } from './js/templates.js';` directly under the `mjml2html` import in `index.html`.
   - Confirm nothing reassigns `templates` (`grep -nE '\btemplates\s*=[^=]' index.html`). Property mutation is fine.

4. Update the HOW TO RUN / EDITING TEMPLATES HTML comment at the top of `index.html` to say brands are edited in `js/templates.js`. This is a comment only. Keep the "serve over http://" text.

5. Rework Section 16 (grep `const ANCHOR_FLOORS`) inside `renderTestHarness`.
   - **Crawl:** add an async `discoverProductionSources()` that fetches `index.html` (with `cache: 'no-store'`), then collects relative URLs from:
     - `<link rel="stylesheet" href="â€¦">`
     - `<script type="module" src="â€¦">`
     - in `index.html`'s inline module text and in each fetched `.js` file, `import â€¦ from 'â€¦'`, `import 'â€¦'` and `export â€¦ from 'â€¦'`, using a regex that requires whitespace after `import` so `import(` (dynamic) is never matched
   - **Resolution:** skip specifiers starting with `http:`, `https:` or `//`. Resolve each with `new URL(spec, fileUrl)` and record it relative to the page origin. Fetch recursively, de-duplicated, breadth-first, with a hard cap of 100 files. Tolerate CRLF.
   - **prodSrc:** for `index.html`, keep the existing `renderTestHarness` slicing (bounds row unchanged). Concatenate every discovered source in discovery order, separated by `\n`, then strip HTML comments as today. The two "Split proven" rows keep checking `src` (raw `index.html`) versus `prodSrc`.
   - **New row:** add `const PRODUCTION_SOURCE_FLOOR = 3;` and the row "Production sources discovered by static-import crawl (N): <paths>", which passes when N â‰¥ the floor and `index.html` is in the list. Update the row descriptions and the `failHint` so they say "production source" instead of "index.html". Keep needle extraction, `ANCHOR_FLOORS` and `PROD_NEEDLE_FLOORS` unchanged. Do not write needle literals in production files.

6. Leave the five marketer-facing warnings that say "â€¦in index.html." unchanged (`render()` Ã—3, `newsletterWarnings` Ã—2): zero behavior change. Report them as a finding.

7. **Docs, in the same commit, worded so they stay true as more modules arrive:**
   - **README.md:** in Templates, the map is in `js/templates.js` (keep grep `const templates` and grep `TEMPLATE CONFIGS`). The Files list says `index.html` is page markup, `css/styles.css` the styles, and `js/` holds the app as native ES modules, with ARCHITECTURE.md as the module map.
   - **CLAUDE.md:** update Project Overview and Layout the same way, and keep the `humanizeTemplateError` convention line (TASK-072 moves that function).
   - **CODE-PATTERNS.md:**
     - rewrite File/Directory Conventions (Naming, Barrels: "named exports; no barrels")
     - replace the "Single-file constraint" bullet with the no-build-step rule
     - change the `.seg-body` location to `css/styles.css`
     - change "Template config schema" to point at `js/templates.js`
     - make the Documentation Conventions anchor-resolution sentence say "production source: `index.html` plus every file statically reachable from it"
   - **ARCHITECTURE.md:** in Entry Points and Top-Level Layout add `css/styles.css` and `js/templates.js`, and change "All logic lives in index.html" under Major Components to name the module that holds each component (for now `js/templates.js` for Template configs, `index.html` for the rest).
   - **CHANGELOG.md:** add `## <date> â€” Refactor: stylesheet and brand configs extracted` with the new harness total.

8. Run the golden check (exit 0) and the harness (fail 0, skip 0). Commit as `refactor(TASK-071): extract css/styles.css and js/templates.js`.

## Acceptance Criteria

- PASS when the golden check is clean and the harness is green, including the new crawl row and every anchor row.
- PASS when the CSS is moved verbatim at the same cascade position.
- PASS when `templates` and the related constants are exported from `js/templates.js` and imported by `index.html`.
- PASS when the guard's crawl finds the three files.
- PASS when the marketer strings are untouched and logged as a finding.
- PASS when the docs are updated.

## Test Strategy

Change Section 16 in `index.html` as described. Then run `node scripts/golden/golden.mjs harness` and confirm exit 0 with every Section 16 row passing. The README rows `grep \`const templates\`` and `grep \`TEMPLATE CONFIGS\`` prove the crawl reaches `js/templates.js`. Run `node scripts/golden/golden.mjs check` and confirm exit 0; `form.html` proves the markup is untouched and the CSS link did not move anything.

## Hardest Decision

Building the import crawler now instead of a hand-maintained list of files. A list would need editing in every Pass 2 task and would drift. The crawl defines production as "reachable without a dynamic import", which is exactly the boundary TASK-074 needs for the lazily loaded harness, so the definition is settled once.

## Rejected Alternatives

- **Rewording the "edit â€¦ in index.html" warnings now:** a user-visible behavior change, so they are logged instead.
- **Splitting the CSS into several files:** out of scope; you decided to move the CSS only.
- **Directory listing for discovery:** `python -m http.server` and `npx serve` render listings differently, so it is unreliable.

## Lowest Confidence Area

The import regex. Multi-line `import { a,\n b } from './x.js'` must match (use `[\s\S]*?` between `import` and `from`, bounded by `;` or a newline), and comments containing `import â€¦ from` must not create bogus fetches; a 404 there should fail loudly with the URL. Keep the crawler strict and make the row print the list it found.
