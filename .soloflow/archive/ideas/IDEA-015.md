---
id: IDEA-015
type: REFACTOR
status: answered
created: 2026-11-02T00:00:00Z
epics: [code-health, es-module-split]
slices:
  - title: "Golden-snapshot check for compiled HTML (lands first)"
    description: "Add a repeatable check that compiles every brand/template (including each layout variant: referral, letterhead, letterhead-SM, turndown A/B, newsletter, partner newsletter) with fixed deterministic inputs and compares the output to committed snapshots captured from the pre-refactor code. Reuse the headless Edge mechanism already used to run the 528-row Ctrl+Shift+T harness. Snapshots are captured once, before any cleanup, and committed."
    value_statement: "Gives both refactor passes an objective, byte-level 'zero behavior change' oracle that the existing harness alone (mostly predicate and fixture checks) does not provide."
  - title: "Pass 1: in-file cleanup (dedupe, dead code removal, regrouping)"
    description: "Scan the inline module and CSS in index.html for duplicate helpers and logic (for example the repeated per-layout builders and head/footer chrome in buildReferralMjml, buildLetterheadMjml, buildLetterheadSMMjml, buildTurndownMjml and buildNewsletterMjml), orphaned functions and CSS rules, and scattered related code. Consolidate and remove without changing behavior, staying inside the single file. Bugs found are logged as separate findings, not fixed. Each change is verified against the golden snapshots plus a green harness."
    value_statement: "Shrinks and simplifies the ~12,900-line file before it is split, so the split moves less code and the module boundaries are cleaner."
  - title: "Pass 2a: extract CSS and brand template configs"
    description: "Move the inline <style> block (index.html lines ~33-665, plus any further CSS up to ~1060) into a stylesheet, and the TEMPLATE CONFIGS block (~1198-2455) into a data ES module imported by the main script. These are the lowest-coupling, highest-line-count pieces."
    value_statement: "Removes roughly a third of the file with minimal logic risk, and makes adding a brand a change to a small data file."
  - title: "Pass 2b: split compile pipeline, editor UI and shared helpers into ES modules"
    description: "Split the remaining module into native ES modules (no bundler): MJML/Handlebars compile pipeline and layout builders, partner-newsletter pipeline, Quill/editor UI and render code, and shared helpers (humanizeTemplateError, module toggle factory, etc.). Requires replacing implicit module-scope sharing with explicit import/export."
    value_statement: "Gives each concern a file of manageable size, so future changes and reviews are scoped by module instead of by scrolling one file."
  - title: "Pass 2c: lazy-loaded dev-only test harness module"
    description: "Move renderTestHarness (~line 6237 onward), the fixture table (~5988) and the harness helpers into a dev module that is dynamically import()ed only when Ctrl+Shift+T is pressed (handler at ~line 12802). Rework the Section 16 anchor-drift guard, which today fetches 'index.html' and slices the harness out of production source by locating 'function renderTestHarness(', so that it scans the new production module files and no longer depends on the harness living inside the scanned file."
    value_statement: "Marketers no longer download or parse ~6,000 lines of test code, and the harness remains runnable by developers."
  - title: "Docs, launchers and bundle layout update for the multi-file app"
    description: "Update ARCHITECTURE.md, CODE-PATTERNS.md (the `grep index.html` conventions and anchor-drift needles), CLAUDE.md (Layout section and the humanizeTemplateError grep reference), README.md, and add a dated CHANGELOG.md entry in the same commit as the split. Update Email Builder.bat and EmailBuilder-Mac/ (Email Builder.command, README.txt, index.html snapshot) so the bundle ships the whole file tree instead of one file."
    value_statement: "Keeps the docs-ship-with-behavior convention true and keeps both launchers working once the app is no longer a single file."
open_questions:
  - question: "What module boundaries and file layout should Pass 2 use?"
    context: "The brief proposes CSS, brand configs, compile pipeline, editor UI, shared helpers and a dev harness. The code is one large module with shared top-level state, so the editor UI, render() and the compile pipeline are likely tightly coupled through module-scope variables. The exact split and any shared-state module (or state-passing convention) must be decided; it is the task-refiner's job but changes slice sizing."
    candidates:
      - "Coarse split: styles.css, templates.js (data), compile.js, editor.js, helpers.js, dev/harness.js"
      - "Finer split: one module per layout builder (referral, letterhead, turndown, newsletter, partner) plus the coarse set"
      - "Split only the three low-risk pieces first (CSS, brand data, harness) and defer the logic split to a later idea"
    answer: "Finer split — one module per layout builder (referral, letterhead, turndown, newsletter, partner) plus the coarse set"
  - question: "How should the golden snapshots be stored and compared?"
    context: "No test runner or package manager exists (CLAUDE.md: no test command). The check must run headless via Edge and survive both passes, including after the split where index.html no longer contains the code. The comparison can live in the dev harness or in an external script."
    candidates:
      - "New section in the Ctrl+Shift+T harness comparing against committed snapshot files fetched over HTTP"
      - "Standalone script (headless Edge dump-dom) that writes compiled HTML to files and diffs them against committed snapshots with git"
      - "Hash-only snapshots (one SHA per brand/template) stored in a single JSON file"
    answer: "Standalone script — headless Edge dump-dom writes compiled HTML to files; diffed against committed snapshots with git"
  - question: "Which brand/template/input matrix defines 'every brand/template'?"
    context: "Compiled output depends on content (headline, body, CTA, sign-off, optional modules, turndown A/B variant, newsletter blocks, partner newsletter with fixtures/SJ-Newsletter-100126.html, dark/test-data preview modes). Snapshot coverage determines how strong the zero-change guarantee is."
    candidates:
      - "Each template with its seeded defaults only"
      - "Seeded defaults plus a fixed 'fully populated, all modules on' input per template"
      - "Defaults, fully populated, and each layout-specific variant (turndown A/B, newsletter block types, partner mode)"
    answer: "Defaults, fully populated, and each layout-specific variant (turndown A/B, newsletter block types, partner mode)"
  - question: "How should the in-flight snapshot handle non-deterministic output (timestamps, random IDs, MJML-generated ids)?"
    context: "A byte-level comparison fails on any date or random token in compiled HTML. Any such source needs to be found and pinned or normalized, otherwise the oracle is flaky."
    candidates:
      - "Audit output for non-determinism and stub the sources (Date, Math.random) in the snapshot run"
      - "Normalize known volatile tokens with regex before comparing"
    answer: "Normalize known volatile tokens with regex before comparing"
  - question: "How should the Mac bundle and the Windows launcher handle the multi-file layout?"
    context: "EmailBuilder-Mac currently holds a snapshot copy of index.html plus a .command launcher; Email Builder.bat starts an HTTP server at the project root. After the split, modules must be served over http:// (ES module imports fail from file://)."
    candidates:
      - "Bundle becomes a folder copy of index.html plus assets/modules directories"
      - "Mac launcher serves the repo root directly and the separate snapshot copy is dropped"
      - "Keep the snapshot approach but generate it with a small copy script"
    answer: "Folder copy — bundle becomes a folder copy of index.html plus assets/modules directories"
  - question: "Should the dead-code scan apply to the CSS as well, and how is 'unused' proven for selectors referenced dynamically?"
    context: "Classes are built in JS strings and templates, and the harness queries some of them, so static grep is unreliable for CSS. A removal that drops a dynamically-applied class would change the UI without altering compiled email HTML, so the golden snapshots would not catch it."
    candidates:
      - "Remove CSS only when the class string appears nowhere in index.html JS or HTML (exact-match grep)"
      - "Leave CSS untouched in Pass 1; only move it in Pass 2"
      - "Verify with a manual UI walkthrough per removed rule group"
    answer: "Leave CSS untouched in Pass 1; only move it in Pass 2"
  - question: "How will UI-identical behavior be verified, given the golden snapshot only covers compiled email HTML?"
    context: "The brief requires UI to be identical too, but the oracle covers compiled output. UI regressions (event wiring, rendering, Quill setup) are covered only by the harness and manual use. The refactor touches render(), the module toggle factory and form-layout code."
    candidates:
      - "Harness plus a documented manual smoke checklist per pass"
      - "Add a DOM-snapshot comparison of the rendered form per template to the golden check"
      - "Harness only"
    answer: "Add a DOM-snapshot comparison of the rendered form per template to the golden check"
assumptions:
  - assumption: "Native ES module imports work in the app's runtime because it is always served over a local http:// server (Email Builder.bat, Email Builder.command, README 'How to run')."
    confidence: high
    validation: "Confirm both launchers use an HTTP server and that no documented workflow opens index.html via file://. The anchor-drift guard already states it cannot run from file://."
  - assumption: "The current script is already `<script type=\"module\">` (index.html line 1075) and the app has no inline on*= handlers, so extracting code into modules does not need window-global exposure for HTML attributes."
    confidence: high
    validation: "Grep for onclick/onchange/oninput attributes found none; also check dynamically built HTML strings for event attributes."
  - assumption: "Handlebars and Quill remain CDN `<script src>` globals loaded synchronously in <head> (lines 11-12) before the module runs, so split modules can keep using those globals, and MJML is loaded separately by the module code."
    confidence: medium
    validation: "Read the script header around lines 1075-1100 to confirm how MJML is imported and whether any load order assumption must be preserved when moving code."
  - assumption: "The Section 16 anchor-drift guard in renderTestHarness fetches 'index.html' and relies on slicing the harness out of that file by finding 'function renderTestHarness(' and the first '\\n}'; it will break on the split and must be redesigned, not just patched."
    confidence: high
    validation: "Read the guard at index.html ~7536-7640 and the ANCHOR_FLOORS values (README 2, CODE-PATTERNS 18, ARCHITECTURE 4, CLAUDE 1)."
  - assumption: "index.html is CRLF; moved code must preserve or normalize line endings consistently so snapshots and the guard (which avoids /^\\}$/m for this reason) are not disturbed."
    confidence: medium
    validation: "Check .gitattributes/autocrlf and the line endings of the new files."
  - assumption: "A deterministic headless Edge run can load the app and exercise the compile functions for every template; the prior 528-row harness run proves the mechanism works."
    confidence: medium
    validation: "Locate how the previous headless run was invoked (CHANGELOG and SPRINT-018 findings mention it) and confirm it can also dump compiled HTML."
  - assumption: "The harness (~7,000 lines of the file, from ~5988 to ~7600+) calls production functions directly via module scope; moving it to a lazily imported module requires those functions to be exported."
    confidence: high
    validation: "List the production symbols referenced from renderTestHarness and from fixtures such as buildPartnerNewsletter, buildMjml and richTextToMjText."
  - assumption: "Existing findings may already catalogue duplication and dead code, and can seed Pass 1 targets."
    confidence: low
    validation: "Review .soloflow/active/findings/SPRINT-0xx-findings.md for redundancy-related entries before scanning."
  - assumption: "Features that read the page's own source (anchor drift guard, any 'view source' style code) are the only places that depend on code living in index.html."
    confidence: low
    validation: "Grep for fetch('index.html') and any other self-referencing reads."
research_recommendation: not_needed
research_rationale: "Native ES modules without a build step and headless-browser snapshot checks are well understood, and all open questions are answerable from the codebase and user decisions."
---

# Code Cleanup and ES Module Split (Zero Behavior Change)

## Raw Input

> i'd like to scan the app and see if there's a need to clean up any code. eliminate redundancies, modularize things, etc.

Clarified synthesis: Refactor the Email Builder app (`index.html`, ~12,900 lines) in two zero-behavior-change passes. Pass 1 (cleanup) removes redundancy and dead code inside the single file. Pass 2 (split) breaks the app into native ES modules (CSS, brand configs, compile pipeline, editor UI, shared helpers, and a lazy-loaded dev-only harness) with no bundler. A golden-snapshot check of compiled HTML for every brand/template must land before Pass 1. Success per pass: the Ctrl+Shift+T harness fully green plus all golden snapshots matching. Bugs found are logged as findings, not fixed. Docs, launchers and the Mac bundle layout update with the split. Out of scope: `fixtures/` content and `Claude Design Handoff - UI ENH-001/`.

## Grounding

Project layout (from directory listing): `index.html` is the entire app; also `Email Builder.bat`, `EmailBuilder-Mac/` (contains `Email Builder.command`, `README.txt`, a snapshot `index.html`), `fixtures/SJ-Newsletter-100126.html`, README.md, CHANGELOG.md, ARCHITECTURE.md, CODE-PATTERNS.md.

Structure of `index.html` (line numbers from grep, approximate):
- Lines 11-12: Quill and Handlebars loaded as synchronous CDN `<script src>` globals.
- Lines 33-665: inline `<style>` (the brief estimates CSS runs to ~1060 including further blocks).
- Line 1064: hidden Developer test harness container; line 1075: `<script type="module">` begins.
- Lines 1198-2455: `TEMPLATE CONFIGS` brand data block ("edit brand assets here").
- Lines 2455-3517: partner newsletter pipeline (`buildPartnerHeaderMjml` 2559, Mailchimp cleanup and KP footer 2635, `buildPartnerFooterMjml` 2904, UTM rewriting and link report 3113, source lint 3290, `buildPartnerNewsletter` 3411).
- Lines 3518-4300: Quill editors, link modal, link helpers, `buildMicrocopyBlock` (4159), `buildMjmlHeadPreamble` (4191), `buildCtaBlock` (4233), `buildMjml` (4245).
- Lines 4304-5678: per-layout MJML builders: referral (`buildReferralMjml` 4433), letterhead (`buildLetterheadMjml` 4623, `buildLetterheadSMMjml` 4704), turn-down (`buildTurndownMjml` 4928), newsletter (`buildNewsletterMjml` 5576, plus ~8 `buildNl*` helpers). These are the likeliest sites of cross-layout duplication for Pass 1.
- Lines 5679-5960: Gmail promo JSON-LD helpers (`buildPromoJsonLd` 5717), test data (`buildTestDataContext` 5804), `humanizeTemplateError` (5959).
- Lines 5988-~7600+: fixture table and `renderTestHarness` (6237); Section 16 anchor drift guard starts around 7536.
- Lines ~11124-12800: render(), partner render, module toggle factory (11949), newsletter block forms, raw HTML modal, link report.
- Line 12802: Ctrl+Shift+T keydown handler.

Anchor-drift guard: `ANCHOR_FLOORS = { 'README.md': 2, 'CODE-PATTERNS.md': 18, 'ARCHITECTURE.md': 4, 'CLAUDE.md': 1 }` at ~line 7554. It fetches the docs plus `'index.html'` over HTTP, slices out the harness body by locating `function renderTestHarness(` and the first `\n}` after it, and asserts every doc needle still resolves in production source. It depends on the harness living inside the scanned file and on index.html being CRLF.

Docs referencing `index.html` by name: README.md (5 mentions), plus CLAUDE.md, ARCHITECTURE.md, CODE-PATTERNS.md and 130+ historical `.soloflow` files (historical files need no change).

No inline event-handler attributes were found, which lowers the cost of extracting modules.

Prior art: IDEA-014 (turn-down template) and other archived ideas in `.soloflow/archive/ideas/` show the expected format. Recent commits (turn-down for every tenant, ESP turn-down) increased layout-builder surface, so duplication is probable.

## Slices

1. **Golden-snapshot check (first).** Capture pre-refactor compiled HTML for every brand/template, using the headless Edge approach used for the 528-row harness. Commit the snapshots. Provides the zero-change oracle for the rest.
2. **Pass 1 cleanup.** Dedupe layout builders, helpers and CSS; remove dead code; regroup. Single file only. Verify after each logical change with harness plus snapshots. Log discovered bugs as findings.
3. **Pass 2a: CSS and brand configs.** Lowest-risk extraction, largest line reduction.
4. **Pass 2b: logic modules.** Compile pipeline, partner pipeline, editor UI, shared helpers with explicit imports/exports.
5. **Pass 2c: lazy dev harness.** `import()` on Ctrl+Shift+T; rework the anchor-drift guard to scan the new production files.
6. **Docs, launchers, Mac bundle.** ARCHITECTURE.md, CODE-PATTERNS.md, CLAUDE.md, README.md, CHANGELOG.md, `Email Builder.bat`, `EmailBuilder-Mac/`, all in the same commit as the split.

## Open Questions

1. What module boundaries and file layout should Pass 2 use?
   **Answer:** Finer split — one module per layout builder (referral, letterhead, turndown, newsletter, partner) plus the coarse set

2. How should the golden snapshots be stored and compared?
   **Answer:** Standalone script — headless Edge dump-dom writes compiled HTML to files; diffed against committed snapshots with git

3. Which brand/template/input matrix defines 'every brand/template'?
   **Answer:** Defaults, fully populated, and each layout-specific variant (turndown A/B, newsletter block types, partner mode)

4. How should the in-flight snapshot handle non-deterministic output (timestamps, random IDs, MJML-generated ids)?
   **Answer:** Normalize known volatile tokens with regex before comparing

5. How should the Mac bundle and the Windows launcher handle the multi-file layout?
   **Answer:** Folder copy — bundle becomes a folder copy of index.html plus assets/modules directories

6. Should the dead-code scan apply to the CSS as well, and how is 'unused' proven for selectors referenced dynamically?
   **Answer:** Leave CSS untouched in Pass 1; only move it in Pass 2

7. How will UI-identical behavior be verified, given the golden snapshot only covers compiled email HTML?
   **Answer:** Add a DOM-snapshot comparison of the rendered form per template to the golden check

## Assumptions

- ES modules work because the app is always served over http:// (high; check launchers and README).
- The script is already `type="module"` and there are no inline `on*=` handlers (high; grep found none).
- Handlebars and Quill stay CDN globals; MJML load path needs confirming (medium).
- The anchor-drift guard must be redesigned, not patched, because it fetches and slices a single `index.html` (high).
- CRLF line endings must be handled consistently in new files (medium).
- Headless Edge can dump compiled HTML for every template (medium).
- Harness code uses production functions via module scope and needs exports once lazy-loaded (high).
- Prior findings may list duplication targets for Pass 1 (low; review `.soloflow/active/findings/`).
- Only the drift guard and similar self-reads depend on code living in `index.html` (low; grep for `fetch('index.html')`).
