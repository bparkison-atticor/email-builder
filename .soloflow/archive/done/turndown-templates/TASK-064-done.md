---
id: TASK-064
sprint: SPRINT-018
epic: turndown-templates
status: done
summary: "Turn-down Recipient toggle (A self / B on behalf): swaps panel rows and overwrites opening/scope/closing with the variant's defaults, clearing undo history"
executor_loops: 0
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-064 — Done

## What shipped
- `#recipientSeg` with `recipientToggle` (`createModuleToggle('turndownOnBehalf', …, persist=false)`), shown only for turn-down; state in `turndownOnBehalf` (session-only, never localStorage).
- `turndownVariantDefaults`, `applyTurndownVariantDefaults` (a real flip always overwrites opening/scope/closing per IDEA-014 Q1, then clears each editor's undo history), `onRecipientToggle`; `readTurndownContent().onBehalf` mirrors the toggle; `seedTurndownDefaults` seeds from the current variant.
- `templateFormLayout` / `syncTemplateFormLayout` gained `recipientSegHidden`; `PROD_NEEDLE_FLOORS` createModuleToggle floor → 7.
- Harness: section "Turn-down recipient toggle (A / B)" (7 rows) + 2 doc-anchor rows; `snapshotEditorHistory` harness helper so editor-mutating rows restore undo/redo stacks.
- Docs: CHANGELOG, ARCHITECTURE, README, CODE-PATTERNS.

## Commits
- 683b061 feat(TASK-064): turn-down Recipient toggle (A self / B on behalf) with swapped defaults
- 2ea586b fix(TASK-064): clear editor undo history on Recipient flip; fix ARCHITECTURE Sign-off clause
- c3dd837 test(TASK-064): preserve editor undo history across turn-down harness rows

## Verification
- Round 1 APPROVED (519/519): live CDP flip behaviour, Relationship row order, variant-B visual match at 640/320 vs template-B screenshots, no localStorage writes, preheader/Sign-off untouched by flips, variant persists across template switches (plan-sanctioned).
- After code review fix: APPROVED (519/519); Ctrl+Z after a flip no longer restores the other variant. Logged FIND-SPRINT-018-8 (harness restore left an undo entry injecting variant-A copy after a harness run).

## Code review
Round 1 IMPROVEMENTS_NEEDED: FIND-SPRINT-018-6 (undo after flip mixes variants) and FIND-SPRINT-018-7 (ARCHITECTURE Sign-off clause misattributed) — both fixed in 2ea586b. Cap reached (review_retry_max 1).

## Tests
TESTS_WRITTEN — c3dd837 fixes FIND-SPRINT-018-8 (harness rows restore editor history; new hygiene row) and corrects the applyTurndownVariantDefaults comment. Orchestrator re-run: 520/520 PASS, no console errors.

## Known behaviour (plan-sanctioned)
Flipping the Recipient toggle discards typed opening/scope/closing copy with no confirm, and undo cannot recover it (README documents this).
