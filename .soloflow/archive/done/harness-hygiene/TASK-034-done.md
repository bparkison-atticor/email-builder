---
id: TASK-034
sprint: SPRINT-010
epic: harness-hygiene
status: done
summary: "Stopped the Ctrl+Shift+T harness from stealing focus into the hidden CTA microcopy editor; closeLinkModal now cancels its pending focus timer"
executor_loops: 0
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-034 — Done Report

## What shipped

- **Production fix:** `linkFocusTimer` module state added next to the link-dialog state; `openLinkModal` assigns its trailing 50ms `setTimeout` id to it; `closeLinkModal` runs `clearTimeout(linkFocusTimer); linkFocusTimer = null;` as its first statements. Escape within 50ms of opening the link dialog no longer yanks focus into a `display:none` input.
- **Guard fix:** the last `MICROCOPY_DOM_GUARDS` entry ("Toolbar-handler loop wires the link button") snapshots `linkDestination.value` and the active link-type button (via the existing `getLinkType()` helper) before invoking the real production handler, and in a `finally` calls `closeLinkModal()` first (so even a throwing handler closes the modal, resets `ownerEditor`/`ownerRange`, and cancels the timer), then restores the snapshots and calls `updateLinkFields()`. Guard `description` documents exactly what it restores.
- **Focus hand-off:** the Ctrl+Shift+T keydown handler focuses `#testHarnessClose` immediately after `panel.classList.add('visible')`.

## Commits

- `42ca0d3` — fix(TASK-034): cancel pending link-dialog focus timer on close
- `e6a15ba` — fix(TASK-034): stop the 4th MICROCOPY_DOM_GUARDS entry from stealing focus
- `2aad55d` — fix(TASK-034): restore modal state on throw path and reuse getLinkType() (code-review round; resolves FIND-SPRINT-010-1)

## Verification

- Verifier verdict: APPROVED_WITH_DEFERRED (static verification of all 5 acceptance criteria; `node --check` on the extracted module script; independent Section 16 anchor-drift re-run — all floors pass).
- Code review: IMPROVEMENTS_NEEDED (throw-path restore gap, helper reuse) → fixes applied in `2aad55d` → re-verified APPROVED → re-review CLEAN.
- Test-writer: NO_TESTS_NEEDED — the reworked guard is itself the test surface; timer cancellation is deliberately manual (synchronous harness cannot observe a cancelled 50ms timer).

## Deferred (queued in human-review-queue.md, bucket: testing)

- [high] Live browser walkthrough: activeElement after Ctrl+Shift+T + stray-keystroke check; link-dialog state round-trip through a harness open; Escape-within-50ms; full-panel all-rows-PASS sweep.
- [medium] Red/green sensitivity check on the toolbar-override loop (guard row FAIL when `ctaMicrocopyQuill` removed, PASS after revert).

## Findings

- Logged: FIND-SPRINT-010-1 (unused priorFocus — resolved by 2aad55d), FIND-SPRINT-010-2 (doc-convention trigger-list narrower than headline; CHANGELOG gap for user-facing fixes), FIND-SPRINT-010-3 (seg-button activation loop now has three hand-rolled copies; no programmatic setter to reuse).
