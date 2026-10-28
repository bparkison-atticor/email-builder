---
id: TASK-062
sprint: SPRINT-018
epic: turndown-templates
status: done
summary: "Turn-down layout: buildTurndownMjml, brand-token panel config and the Lerner & Rowe (LR) - ENG - Turn Down entry"
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-062 — Done

## What shipped
- `lernerRoweTurnDown` template entry ("Lerner & Rowe (LR) - ENG - Turn Down", `layout: 'turndown'`) with `letterhead` chrome duplicated from LR v2 and a `turndown` object (panel tokens, rows with `onBehalfOnly`, status, preheader, `defaults.self` / `defaults.onBehalf` copy).
- Turn-down section in `index.html`: `isTurndownLayout`, `turndownPanelTokens`, `turndownScopeHtml`, `buildTurndownPanel`, `readTurndownContent`, `buildTurndownMjml`; `buildMjml()` dispatch; logo-placeholder warning covers turndown.
- `SAMPLE_TEST_DATA.InjuredParty` (Sofia / Child).
- Harness section "Turn-down layout — buildTurndownMjml (Lerner & Rowe)" (12 rows) + 4 Section 16 doc-anchor rows.
- Docs: CHANGELOG (2026-10-28), ARCHITECTURE, README, CODE-PATTERNS.

## Commits
- 2806a1b feat(TASK-062): add turndown layout, buildTurndownMjml and Lerner & Rowe Turn Down entry
- dbbc91a docs(TASK-062): correct harness row count in CHANGELOG

## Verification
- Round 1: NEEDS_CHANGES — CHANGELOG stated 397 rows (was 385); executor's headless script counted before async doc-guard sections rendered. Variant-A copy confirmed sourced verbatim from IDEA-014 line 156 and matches reference turndown-A/B-panel.html.
- Round 2: APPROVED — Ctrl+Shift+T harness 502/502 PASS (486 at base + 12 + 4), no console errors.

## Code review
CLEAN. Minor: scope-paragraph style duplicates mj-text defaults; panel tokens resolved twice per build; letterhead chrome now in three copies (FIND-SPRINT-018-2).

## Tests
NO_TESTS_NEEDED — the executor's 12 harness rows cover every test_strategy target.

## Findings
- FIND-SPRINT-018-1 (verifier): no canonical documented method for headless harness row counting.
- FIND-SPRINT-018-2 (code-reviewer): letterhead chrome triplicated; extract or pin with a parity row after TASK-063/064.

## Interim behaviour (until TASK-063)
`readTurndownContent` reads the hidden Sign-off field and the opening/closing editors are not seeded from `defaults`; TASK-063 covers form wiring.
