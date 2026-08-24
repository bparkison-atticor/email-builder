---
id: TASK-040
sprint: SPRINT-010
epic: null
status: done
summary: "Humanized template errors now name their originating field (Preheader / CTA microcopy / CTA destination / body editors) via TEMPLATE_ERROR_SOURCES + attributeTemplateError, with a neutral 'Template' fallback that declines on ambiguity"
executor_loops: 1
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-040 — Done Report

## What shipped

- `humanizeTemplateError(message, field = 'Template')` — all 8 return branches interpolate the field; caller owns attribution.
- `TEMPLATE_ERROR_SOURCES` (5 entries; Quill entries expose `innerHTML + '\n' + getText()` so escaped tokens still match) + `attributeTemplateError(message)`: conservative needle regex (no newline spanning — Handlebars' caret-pointer line defeated the first version; requires ≥1 word char after `{{` — a bare `{{` needle self-matched everything), filters ALL sources and attributes only on exactly one hit, else `'Template'`. Ambiguity declines instead of guessing — the initial first-match-wins version misattributed when a merge token appeared in two fields (the ordinary personalized-email case); verifier caught it, fixed in 6297593.
- Both `applyTestData` catch arms wired: `humanizeTemplateError(e.message, attributeTemplateError(e.message))`.
- Fixtures: existing `Body copy: TypeError` row repurposed to pin field threading (Section 1 threads `fixture.field`); default-prefix row; microcopy-threading row; config-assertion row pinning `TEMPLATE_ERROR_SOURCES.length === 5` + labels (mutation-verified).
- Docs: CODE-PATTERNS entry rewritten (names both deciding constructs; CLOSE_BLOCK example explicitly labelled function-contract-only); README syntax-error paragraph updated with a live-captured example and the unclosed-block caveat; CHANGELOG entries; all comments corrected to the shipped exactly-one-hit semantics after code review caught the stale first-match header.

## Commits

- `b7eccd1` feat(TASK-040): attribute humanized template errors to their originating field
- `0eaf2bc` test(TASK-040): pin field threading and attribution-config guard
- `1f67f79` fix(TASK-040): stop attributeTemplateError's needle from spanning lines
- `1a44fe2` docs(TASK-040): document field-attributed template errors
- `6297593` fix(TASK-040): decline attribution when a token matches more than one field (verifier round)
- `23c91b3` docs(TASK-040): correct the unclosed-block example and document ambiguity decline (verifier round)
- `ebf97c0` docs(TASK-040): correct TEMPLATE_ERROR_SOURCES header to match exactly-one-hit semantics (code-review round)

## Verification

- Verifier: NEEDS_CHANGES (wrong-field attribution on duplicated tokens — regression vs pre-task for that class; stale contract comment; README promised an unproducible message) → all fixed → APPROVED on delta re-check with live re-runs of both ambiguity scenarios plus an over-declining probe (distinct tokens still attribute). Independent 20-shape Handlebars sweep confirmed real unclosed blocks are EOF-shaped — the plan's predicted "CTA microcopy: unclosed {{#if}} block" banner is unreachable; that pre-existing message-shape gap is FIND-SPRINT-010-24 (high), correctly split off.
- Code review: IMPROVEMENTS_NEEDED (comment-only: table header still documented removed first-match semantics) → fixed in ebf97c0, delta confirmed. Security cleared: field values are hard-coded literals; #warn renders via textContent; needle feeds literal includes(), no RegExp construction; extraction regex linear.
- Test-writer: NO_TESTS_NEEDED — interpolation mechanism pinned across three structurally different cases; the untested CLOSE_BLOCK unnamed arm is FIND-24's dead branch (pinning it would compound FIND-26's anti-pattern); direct attributeTemplateError fixtures would be vacuous without seeding five live editors.

## Findings

- Logged: FIND-SPRINT-010-24 (high — CLOSE_BLOCK branch dead vs real Handlebars EOF messages; unclosed blocks get the generic message), -25 (raw Lexical-error text reaches the banner, pre-existing), -26 (hand-written library-error strings in fixtures/ACs let dead branches go unnoticed), -27 (plan step 3 contradicted its own Hardest Decision clause), -28 (Button text + promo fields also reach Handlebars.compile but aren't attribution sources — scope decision), -29 (innerHTML+getText haystack expression repeated three times).
- Resolved: none.
