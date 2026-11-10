---
id: IDEA-019
type: REFACTOR
status: answered
created: 2026-11-10T00:00:00Z
epics: []
slices:
  - title: "Vendor Handlebars and Quill (script and stylesheet) as local files"
    description: "Commit Handlebars 4.7.8 (handlebars.min.js) and Quill (quill.js plus quill.snow.css), with Quill frozen at the exact 2.x version jsDelivr serves at vendoring time. Point the three tags in index.html at the local copies. Both libraries are classic scripts that define the globals Handlebars and Quill, so the synchronous load order in <head> must be preserved. The mjml-browser import is left alone in this slice."
    value_statement: "Removes the floating quill@2 tag, so the editor can no longer change without a commit, and removes two jsDelivr runtime dependencies. This delivers value without waiting on the harder mjml-browser question."
  - title: "Vendor mjml-browser 4.15.3 and repoint the three imports"
    description: "Add a local copy of mjml-browser 4.15.3 that native ES modules can import with no build step, then replace the esm.sh import in js/editor.js, js/partner.js and js/dev/harness.js with a relative import of it. Compiled output must stay byte-identical to today's esm.sh-served build."
    value_statement: "Removes the last CDN dependency from the app and the harness. It is also the main technical risk, so it is its own slice."
  - title: "Manifest of vendored libraries with an automated integrity check"
    description: "Add a small manifest recording, for each vendored file, the library, exact version, source URL and SHA-256. Add an offline check that re-hashes the files and fails if any differs from the manifest. The check should fit the existing `node --test scripts/golden/*.test.mjs` suite. It can also fail if any jsDelivr or esm.sh address remains in app or test code."
    value_statement: "Catches an accidental edit or a bad copy of a vendored file, and keeps the CDN addresses from creeping back."
  - title: "Offline harness and golden check, with docs updated"
    description: "Confirm that `node scripts/golden/golden.mjs check` and `... harness` run with the network disconnected and that the golden snapshots are byte-identical to before. Fix any MIME or crawl issues the local files cause in scripts/golden/golden.mjs or the anchor drift guard in js/dev/harness.js. Update every doc and comment that describes the CDN arrangement. Add a dated CHANGELOG.md entry."
    value_statement: "Proves the stated outcome (offline, unchanged output) and stops CLAUDE.md, ARCHITECTURE.md, CODE-PATTERNS.md, README.md and code comments from describing a setup that no longer exists."
open_questions:
  - question: "How is mjml-browser 4.15.3 vendored as something a native ES module can import with no build step?"
    context: "Today it is consumed as an ES module default export that esm.sh transforms from the npm package on the fly. Not yet checked: whether the npm package ships a single self-contained browser bundle, whether that bundle is UMD (sets a global, no default export) or ESM, and whether esm.sh's output pulls in further sub-requests. If the only available bundle is UMD, the import sites need a different shape. If esm.sh output is saved, it may be several files."
    candidates:
      - "Use the package's own prebuilt browser bundle (e.g. the dist/ file jsDelivr serves) if it exposes a default ESM export"
      - "Save the esm.sh-generated ESM output (and any sub-modules it imports) as local files"
      - "Use a UMD bundle loaded by a classic <script> that sets a global, and read mjml2html from that global in the three modules"
    answer: "Decide after research. The npm package contents have not been inspected yet; the research step establishes which builds exist, then the approach is chosen."
  - question: "Where do the vendored files live, and under what names?"
    context: "scripts/package-mac.py mirrors only index.html, the favicons, css/ and js/. Files under css/ or js/ ship in the Mac bundle automatically; files elsewhere (e.g. a top-level vendor/ folder) need the script changed or the bundle's index.html will reference files it lacks. Placement also decides whether the harness anchor drift guard sees them. golden.mjs serves a fixed MIME table, so a new extension would be served as application/octet-stream."
    candidates:
      - "js/vendor/ for scripts and css/vendor/ for the stylesheet (ships in the Mac bundle with no script change)"
      - "A single top-level vendor/ folder, with APP_DIRS in scripts/package-mac.py extended"
    answer: "js/vendor/ for scripts and css/vendor/ for the stylesheet (both folders already ship in the Mac bundle, so scripts/package-mac.py needs no change)."
  - question: "Does a large minified vendored file in the static-import closure break or weaken the anchor drift guard?"
    context: "js/dev/harness.js crawls the static-import closure of index.html (stylesheet links, module script src, relative import/export-from specifiers) and treats it as production source, with PRODUCTION_SOURCE_FLOOR = 16 (checked at js/dev/harness.js:1711). A vendored mjml-browser reached by a relative import, or local script and stylesheet references, could enter that set and be scanned for documentation anchors, producing false drift findings or inflating the count."
    candidates:
      - "Exclude the vendor folder from the crawl explicitly"
      - "Leave the crawl as is if it already ignores or tolerates these files (needs a harness run to confirm)"
    answer: "Exclude the vendor folder from the harness crawl explicitly, so library text never counts as production source when doc anchors are matched."
  - question: "Where does the manifest live and in what format, and how does the check report failure?"
    context: "Project style is no package manager and offline `node --test` files under scripts/golden/. The manifest must hold version, source URL and SHA-256 per file. It also needs to be readable by the check without extra dependencies."
    candidates:
      - "vendor/manifest.json (or alongside the files) checked by a new scripts/golden/vendor.test.mjs"
      - "A manifest checked by a standalone node script, with the test suite only calling it"
    answer: "A manifest.json alongside the vendored files, checked by a new scripts/golden/vendor.test.mjs that runs in the existing offline test suite."
  - question: "Which exact Quill 2.x version does jsDelivr serve for quill@2 at vendoring time?"
    context: "The floating tag resolves to the latest 2.x. Pinning it is required, but the exact number is only known when the file is fetched. It should be recorded in the manifest and in ARCHITECTURE.md (which currently says 'Quill 2')."
    answer: "Pin 2.0.3. jsDelivr resolved quill@2 to 2.0.3 on 2026-11-10; vendor exactly 2.0.3 even if a newer 2.x appears before the work is done."
  - question: "Do the vendored copies need their licence notices kept alongside them?"
    context: "Quill, Handlebars and MJML are open source, but whether committing copies requires keeping licence or copyright notice files (or the banner comments in the minified files) was not checked. For client-facing work this should be settled before committing."
    candidates:
      - "Keep the licence banners inside the files and add a LICENSES note in the vendor folder"
      - "Keep the files as downloaded (banners intact) and add nothing else"
    answer: "Keep the licence banners inside the files and add a LICENSES note in the vendor folder with each library's licence text."
  - question: "Should the EmailBuilder-Mac bundle and the Claude Design Handoff reference HTML be touched?"
    context: "EmailBuilder-Mac/ is a generated copy that still contains the CDN addresses; package-mac.py refreshes it. Claude Design Handoff - UI ENH-001/reference_current_index.html also contains jsDelivr and esm.sh addresses but is a non-production design reference. The brief says 'no jsDelivr or esm.sh address remains in app or test code'. The user's standing preference is not to be reminded about refreshing the Mac bundle."
    candidates:
      - "Leave both alone; the done check scans app and test code only, excluding EmailBuilder-Mac/ and the design handoff folder"
      - "Leave the Mac bundle to its normal refresh but update the handoff reference file's addresses"
    answer: "Leave both alone. The done check scans app and test code only and excludes EmailBuilder-Mac/ and the design handoff folder."
assumptions:
  - assumption: "Quill and Handlebars can be served from local files with no change to behaviour, because both are classic scripts that set globals and the synchronous <script src> order in <head> is kept."
    confidence: high
    validation: "Read js/preview.js header comment and js/editor.js top-level Quill use; run the golden check and harness before and after."
  - assumption: "The golden snapshots stay byte-identical after vendoring, provided the vendored mjml-browser build is the same code esm.sh serves for 4.15.3."
    confidence: medium
    validation: "Hash-compare the esm.sh output against the candidate local build, then run `node scripts/golden/golden.mjs check` before and after. The baseline was not confirmed in the earlier session (headless Edge returned no output)."
  - assumption: "A usable self-contained mjml-browser build exists that native ES modules can import without a bundler."
    confidence: low
    validation: "Inspect the npm package contents on jsDelivr (dist/ and package.json main/module/exports fields), and the esm.sh response and its sub-requests."
  - assumption: "The golden check, the browser harness and the app can all run offline once the three libraries are local, i.e. nothing else in them needs the network."
    confidence: medium
    validation: "Grep js/dev/harness.js and scripts/golden/golden.mjs for other https:// fetches (the grep for jsdelivr and esm.sh found only the mjml-browser import in js/dev/harness.js); run both with the network disconnected. The harness also fetches fixtures/ locally, which is fine."
  - assumption: "Placing vendored files under css/ and js/ makes them ship in the Mac bundle with no change to scripts/package-mac.py (APP_DIRS = css, js)."
    confidence: high
    validation: "Read scripts/package-mac.py."
  - assumption: "The Google Fonts links inside the referral email output and the SendGrid-hosted image URLs in the brand templates are email content, not app dependencies, and stay unchanged."
    confidence: high
    validation: "Already settled by the user in the clarification; confirm that the grep for jsdelivr and esm.sh shows no remaining address in js/templates.js or js/layouts/*.js."
  - assumption: "Committing copies of Quill, Handlebars and mjml-browser is licence-compatible for this private tool."
    confidence: medium
    validation: "Read the licence text in each package (all believed to be permissive/open source) and decide whether notice files are needed."
  - assumption: "CODE-PATTERNS.md's 'CDN-first dependencies' rule (new libraries loaded via <script src> or esm.sh, no npm install) will need rewording to match vendoring."
    confidence: high
    validation: "Read CODE-PATTERNS.md lines 226-227; they currently say 'CDN imports (esm.sh) only' and 'CDN-first dependencies'."
  - assumption: "Existing offline tests that reference the CDN (for example the 'captured' note in scripts/golden/inputs/testdata-asts.json mentioning the jsdelivr dist file) are provenance notes, not loads, and do not count as 'jsDelivr address in test code' that must be removed."
    confidence: medium
    validation: "Decide the scope of the 'no address remains' scan; the note is a description string, not a URL fetch."
research_recommendation: recommended
research_rationale: "How to obtain a no-build ES-module-importable mjml-browser 4.15.3 (UMD vs ESM, esm.sh sub-requests) and the exact Quill 2.x version and licence terms depend on external package contents that cannot be checked from the codebase."
---

# Vendor the three runtime libraries

## Raw Input

vendor the three libraries

(Clarified brief synthesis: Stop loading the app's three runtime libraries from third-party CDNs and serve them from files committed to the repo: Quill (both its script and its `quill.snow.css` stylesheet), Handlebars 4.7.8 and mjml-browser 4.15.3. Quill currently floats on `quill@2`; it is to be frozen at the exact 2.x version jsDelivr serves at vendoring time so behaviour and output do not change. Alongside the files, add a small manifest that records each library's exact version, source URL and SHA-256, plus an automated check that the vendored files still match the manifest. The work is done when, with the network disconnected, the app loads, previews and copies HTML; the Ctrl+Shift+T harness and the golden check also run without internet; the golden snapshots are byte-identical before and after; and no jsDelivr or esm.sh address remains in app or test code. The app must stay no-build with no installed dependencies. Out of scope: a refresh or upgrade script, upgrading any library version, the Google Fonts links emitted inside the referral email itself, and the SendGrid-hosted image URLs in the brand templates.)

## Grounding

Third-party runtime loads found by grep (searching outside .soloflow):

- `index.html:10` loads `https://cdn.jsdelivr.net/npm/quill@2/dist/quill.snow.css` (floating major).
- `index.html:11` loads `https://cdn.jsdelivr.net/npm/quill@2/dist/quill.js` (floating major, no integrity attribute).
- `index.html:12` loads `https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.min.js`.
- `import mjml2html from 'https://esm.sh/mjml-browser@4.15.3';` at `js/editor.js:2`, `js/partner.js:1` and `js/dev/harness.js:3`.
- `index.html:26` HOW TO RUN comment: "Requires internet — Quill, MJML, and esm.sh load from CDN at runtime."
- `css/styles.css` has no `@import`, `@font-face` or `url(` loads.

Copies and references that are not app code:

- `EmailBuilder-Mac/index.html`, `EmailBuilder-Mac/js/editor.js`, `EmailBuilder-Mac/js/partner.js` and `EmailBuilder-Mac/js/dev/harness.js` carry the same addresses. They are the generated Mac bundle, refreshed by `scripts/package-mac.py`.
- `Claude Design Handoff - UI ENH-001/reference_current_index.html` (lines 7, 8, 487) is a non-production design reference.
- `scripts/golden/inputs/testdata-asts.json:2` mentions the jsdelivr dist file in a "captured" provenance note (a description string, not a load).

Load-order and global dependencies (from the brief; verify when implementing):

- Quill and Handlebars are classic scripts that define the globals `Quill` and `Handlebars`. `js/preview.js` registers Handlebars helpers at module evaluation and relies on the synchronous `<script src>` in `<head>` having loaded first. `js/editor.js` uses `Quill.import('formats/link')` and `new Quill(...)` at module top level.
- mjml-browser is consumed as an ES module default export served by esm.sh, which transforms the npm package on the fly.

Harness and tooling:

- `js/dev/harness.js` is loaded only through a dynamic `import('./dev/harness.js')` on Ctrl+Shift+T. Its anchor drift guard crawls the static-import closure of index.html and has `PRODUCTION_SOURCE_FLOOR = 16` (line 1711; the floor check is at line 1715). Whether a vendored file inside that closure breaks or weakens the guard has not been checked.
- `scripts/golden/golden.mjs` serves the repo root with a fixed MIME table (.html, .js, .mjs, .css, .json, .svg, .png; anything else is application/octet-stream) and drives headless Edge. CLAUDE.md documents `node scripts/golden/golden.mjs check` and `... harness` as needing Edge and internet, and `node --test scripts/golden/*.test.mjs` as the offline unit tests.
- `scripts/package-mac.py` mirrors `APP_FILES = ["index.html", "favicon.svg", "favicon-32.png", "favicon-180.png"]` and `APP_DIRS = ["css", "js"]`.

Docs and comments that state the CDN arrangement and would become wrong:

- `CLAUDE.md`: "Package manager: none — all dependencies loaded from CDN at runtime"; "the libraries come from a CDN"; the test line saying the golden check and harness need internet.
- `ARCHITECTURE.md:50` lists mjml-browser 4.15.3 on esm.sh (and, per the brief, Quill 2 on jsDelivr, and omits Handlebars); `ARCHITECTURE.md:85` says "CDN imports stay (`esm.sh`)". It also carries the rule "keep Handlebars at 4.7.7 or later".
- `CODE-PATTERNS.md:226-227`: "CDN imports (`esm.sh`) only" and a "CDN-first dependencies" rule that says new libraries load via `<script src>` or esm.sh.
- `README.md` and the `sanitizeLinkUrl` comment in `js/helpers.js` ("the quill@2 CDN tag floats"), per the brief.

Conventions that apply: CLAUDE.md requires behaviour/dependency changes to ship with a dated CHANGELOG.md entry and the corrected ARCHITECTURE.md bullet in the same task. The app must stay no-build with no installed dependencies.

Working-tree state: uncommitted edits to `js/templates.js`, `js/layouts/letterhead.js`, their tests and the docs (two new Sweet James transactional templates with no snapshots yet), plus an uncommitted `.soloflow/active/ideas/IDEA-018.md`. The golden check and browser harness could not be run in the earlier session, so the "before" snapshot baseline is unconfirmed.

Motivation: the compiled HTML goes to law-firm clients; a CDN outage stops the tool and a changed CDN response would alter output; the floating `quill@2` tag means the editor can change without a commit.

## Slices

1. **Vendor Handlebars and Quill (script and stylesheet).** Commit Handlebars 4.7.8 and Quill at the exact 2.x version jsDelivr serves at vendoring time. Repoint the three tags in index.html and keep the synchronous load order. Independent value: the floating Quill tag is gone and two CDN dependencies are removed.
2. **Vendor mjml-browser 4.15.3 and repoint the three imports.** Replace the esm.sh import in `js/editor.js`, `js/partner.js` and `js/dev/harness.js` with a local import. This is the main technical risk (see open questions) and is isolated so slice 1 is not blocked by it.
3. **Manifest and integrity check.** A manifest with version, source URL and SHA-256 per vendored file, and an offline check (ideally within `node --test scripts/golden/*.test.mjs`) that re-hashes the files. It can also assert that no jsDelivr or esm.sh address remains in app or test code.
4. **Offline verification and docs.** Run the golden check and harness with the network disconnected, confirm byte-identical snapshots, fix any MIME or anchor-guard consequences, and update CLAUDE.md, ARCHITECTURE.md (including adding Handlebars to the dependency list), CODE-PATTERNS.md, README.md, the index.html HOW TO RUN comment, the `sanitizeLinkUrl` comment, and add a CHANGELOG.md entry.

Out of scope: a refresh or upgrade script, upgrading any library version, the Google Fonts links emitted inside the referral email, and the SendGrid-hosted image URLs in the brand templates.

## Open Questions

1. **How is mjml-browser 4.15.3 vendored as a native-ES-module-importable file with no build step?** Whether the npm package ships a self-contained browser bundle, whether it is UMD or ESM, and whether esm.sh's output pulls in sub-requests are all unchecked. Candidates: the package's own prebuilt bundle; saved esm.sh output (possibly several files); a UMD bundle on a classic script tag read via a global.
   **Answer:** Decide after research. The npm package contents have not been inspected yet; the research step establishes which builds exist, then the approach is chosen.
2. **Where do the vendored files live?** Under `css/` and `js/` they ship in the Mac bundle automatically; elsewhere `scripts/package-mac.py` must change. golden.mjs's MIME table must serve whatever extensions are used.
   **Answer:** js/vendor/ for scripts and css/vendor/ for the stylesheet (both folders already ship in the Mac bundle, so scripts/package-mac.py needs no change).
3. **Does a large minified vendored file in the static-import closure break or weaken the anchor drift guard** (`PRODUCTION_SOURCE_FLOOR = 16`, production-source scan)? Needs a harness run or a code read to confirm, and may need an explicit exclusion.
   **Answer:** Exclude the vendor folder from the harness crawl explicitly, so library text never counts as production source when doc anchors are matched.
4. **Where does the manifest live, in what format, and how does the check report failure?** Candidates: a JSON manifest with a new `scripts/golden/vendor.test.mjs`; or a standalone node script called by the suite.
   **Answer:** A manifest.json alongside the vendored files, checked by a new scripts/golden/vendor.test.mjs that runs in the existing offline test suite.
5. **Which exact Quill 2.x version does jsDelivr serve for `quill@2` at vendoring time?** Known only when fetched; it must be recorded in the manifest and ARCHITECTURE.md.
   **Answer:** Pin 2.0.3. jsDelivr resolved quill@2 to 2.0.3 on 2026-11-10; vendor exactly 2.0.3 even if a newer 2.x appears before the work is done.
6. **Are licence notices required alongside the committed copies?** Not checked.
   **Answer:** Keep the licence banners inside the files and add a LICENSES note in the vendor folder with each library's licence text.
7. **Should the EmailBuilder-Mac bundle and the Claude Design Handoff reference HTML be touched?** Both contain CDN addresses; the Mac bundle is generated and the handoff file is a non-production reference. This decides the scope of the "no address remains" scan.
   **Answer:** Leave both alone. The done check scans app and test code only and excludes EmailBuilder-Mac/ and the design handoff folder.

## Assumptions

- Quill and Handlebars can be served locally with no behaviour change if the synchronous load order in `<head>` is kept. Confidence: high. Validate by reading `js/preview.js` and the top of `js/editor.js`, then running the golden check and harness.
- Golden snapshots stay byte-identical, provided the vendored mjml-browser is the same code esm.sh serves for 4.15.3. Confidence: medium. Validate by hash-comparing builds and running `node scripts/golden/golden.mjs check` before and after (the baseline is unconfirmed).
- A usable self-contained mjml-browser build exists that native ES modules can import without a bundler. Confidence: low. Validate by inspecting the npm package and the esm.sh response.
- The golden check, harness and app need no other network resources. Confidence: medium. Validate by grepping for other `https://` fetches and running both with the network disconnected.
- Files under `css/` and `js/` ship in the Mac bundle without changing `scripts/package-mac.py`. Confidence: high. Validate by reading that script.
- The Google Fonts links in the referral email and the SendGrid image URLs are email output and stay unchanged. Confidence: high. Already settled in the clarification.
- Committing the three libraries is licence-compatible for this private tool. Confidence: medium. Validate by reading each package's licence.
- CODE-PATTERNS.md's "CDN-first dependencies" rule needs rewording. Confidence: high. Validate by reading `CODE-PATTERNS.md` lines 226-227.
- The "captured via jsdelivr" note in `scripts/golden/inputs/testdata-asts.json` is a provenance string, not a load, and does not count as a CDN address left in test code. Confidence: medium. Validate by settling the scope of the final address scan.
