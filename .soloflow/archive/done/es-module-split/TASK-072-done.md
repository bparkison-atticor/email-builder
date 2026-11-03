---
id: TASK-072
sprint: SPRINT-019
epic: es-module-split
status: done
summary: "Pure code split verbatim into 8 ES modules (js/helpers, compile, preview, partner, layouts/referral|letterhead|turndown|newsletter); layered acyclic imports; PRODUCTION_SOURCE_FLOOR 11; sanitizeLinkUrl extracted; let-alias stubs for harness"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-072 — Split pure code into js/ modules

## Commits
- ad2c097 refactor(TASK-072): split pure code into js/ modules
- 67c6cb6 test: helpers.test.mjs (sanitizeLinkUrl, escapeHtml) via node:test

## Outcome
- Golden check clean (87); harness 548/548/0/0; crawl row "(11): index.html, css/styles.css, js/templates.js, js/compile.js, js/helpers.js, js/layouts/letterhead.js, js/layouts/newsletter.js, js/layouts/referral.js, js/layouts/turndown.js, js/partner.js, js/preview.js".
- `node --test scripts/golden/helpers.test.mjs` 7/7; normalize 5/5.

## Deviations
- nlHref depended on inline PassthroughLink.sanitize → body extracted unchanged into pure sanitizeLinkUrl (js/helpers.js); class delegates.
- Harness copy-gate rows reassign buildPartnerNewsletter / withPreviewLinkHandler → index.html imports *Module and declares `let` aliases (documented in CODE-PATTERNS "Module layering").

## Verification
- Verifier APPROVED first try (line-multiset proof of verbatim move; free-variable scan; layering; exactly-once export check). Code review CLEAN. Test-writer added Node unit tests.

## Findings
- Logged: FIND-SPRINT-019-24..27 (stale "in index.html" comments/strings, preview.js comment delimiters, ARCHITECTURE entry-point list), -28 (medium: let-alias stubs break when callers move to js/editor.js in TASK-073), -29 (wide export surface; mutable partnerFragmentCache / LINK_SCHEME_ALLOWLIST exported)
