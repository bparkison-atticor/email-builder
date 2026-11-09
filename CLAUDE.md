# CLAUDE.md

Guidance for Claude Code (claude.ai/code) working in this repo.

## Project Overview

Email Builder is a browser app (`index.html` plus `css/styles.css` and native ES modules under `js/`) that compiles MJML templates into SendGrid-ready HTML. Marketers pick a brand template, write copy, configure a CTA, and copy the finished HTML to paste into SendGrid's Code Editor. There is no build step and there are no installed dependencies: the browser loads the page, the stylesheet and the modules directly, and the libraries come from a CDN.

## Stack & Tooling

- **Language(s):** JavaScript (ES modules, browser), HTML, CSS
- **Package manager:** _none_ — all dependencies loaded from CDN at runtime
- **Test:** `node --test scripts/golden/*.test.mjs` (offline unit tests; no Edge or network), `node scripts/golden/golden.mjs check` (compiled output + form DOM vs committed snapshots) and `node scripts/golden/golden.mjs harness` (Ctrl+Shift+T panel; needs Edge and internet)
- **Type-check:** _n/a_
- **Lint:** _n/a_
- **Dev / build:** `python -m http.server 8080 --bind 127.0.0.1` or `npx serve . -l tcp://127.0.0.1:8080`

## Layout

- `index.html` — page markup plus one `<script type="module" src="js/editor.js">` (no inline application script)
- `css/styles.css` — the app's styles (linked from `index.html`)
- `js/` — ES modules loaded from `index.html` via `js/editor.js` (the application: DOM wiring, editors, `render`; `js/state.js` holds the cross-module `state` and the harness `hooks`; `js/templates.js` holds the brand configs; `js/helpers.js`, `js/compile.js`, `js/preview.js`, `js/testdata.js`, `js/partner.js` and `js/layouts/*.js` hold the pure code); see ARCHITECTURE.md for the module map
- `js/dev/` — dev-only Ctrl+Shift+T harness (`harness.js`), lazily `import()`ed on the first keypress; never statically imported
- `Email Builder.bat` — Windows launcher: starts the local HTTP server and opens the browser
- `EmailBuilder-Mac/` — zip-and-go Mac bundle (`Email Builder.command` launcher + a folder copy of `index.html`, `css/`, `js/` and the favicons); `python scripts/package-mac.py` refreshes it and writes `dist/EmailBuilder-Mac.zip`
- `fixtures/` — sample partner newsletter files fetched by the Ctrl+Shift+T harness (not shipped in the Mac bundle)
- `README.md` — user-facing workflow documentation
- `CHANGELOG.md` — change history
- `Claude Design Handoff - UI ENH-001/` — mid-fidelity React/JSX design references (not production code)

## Reference

- **Architecture & system design** → [ARCHITECTURE.md](ARCHITECTURE.md)
- **Code patterns & conventions** → [CODE-PATTERNS.md](CODE-PATTERNS.md)

## Conventions

- **Library errors must be humanized before display.** Never show raw exception messages from Handlebars, MJML, or other CDN libraries to the user. Use a named function (following the `humanizeTemplateError` pattern in `js/helpers.js` — grep `function humanizeTemplateError`) that pattern-matches known error shapes and returns plain-English action-oriented messages. Line numbers that refer to compiled HTML the marketer never sees must be stripped. Compiler tokens (`CLOSE_BLOCK`, `EOF`, `ID`) must be translated to concrete instructions.

- **Behavior changes ship with their docs, in the same task.** If a change alters a shared helper's signature or what it accepts, rejects or returns for the same inputs, adds or removes a UI control, or changes what reads/writes `localStorage`, the task must also add a dated CHANGELOG.md entry and correct the affected ARCHITECTURE.md bullet (*Major Components / Layers* or *Data Model*); separate `fix`/`test`/`docs` commits are fine. The Ctrl+Shift+T anchor-drift guard will not catch stale prose — see "Documentation Conventions" in [CODE-PATTERNS.md](CODE-PATTERNS.md).

- **Matching-predicate changes are verified differentially.** When changing a regex, boundary assertion, sanitiser or comparator (e.g. `PHONE_REGEX`, `BULLET_PREFIX`, `sanitizeLinkUrl`), run the old and new forms side by side over one shared input corpus, not just the bug-report inputs, and measure (don't assume) what an assertion like `\b` or a lookbehind matches.

_`/sf:compound` will append sprint-derived learnings to this section over
time. Keep entries terse — detailed implementation patterns belong in
`CODE-PATTERNS.md`, not here._
