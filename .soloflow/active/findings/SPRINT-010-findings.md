---
sprint: SPRINT-010
pending_count: 2
last_updated: "2026-08-24T15:40:15.786Z"
---
# Findings Queue

SPRINT-010 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-010-1
- **source:** TASK-034 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** index.html:3411
- **description:** `const priorFocus = document.activeElement;` in the "Toolbar-handler loop wires the link button" guard is declared but never read — the `finally` block deliberately hands focus to `#testHarnessClose` instead of restoring `priorFocus`, and the only other mentions of the name are in the two comments at lines 3427 and 3429. The plan prescribed capturing it (step 3), so this is plan-inherited rather than executor error, but a reader grepping `priorFocus` finds a snapshot that is never consumed and has to read the whole comment block to learn it is intentionally discarded. The guard's `description` string also advertises that it "snapshots document.activeElement", which is literally true but functionally inert.
- **suggested_action:** Either drop the declaration and reword the comment/description to say focus is *not* snapshotted (it is unconditionally handed to the overlay), or keep it and add `void priorFocus;`-style justification. Prefer dropping it — there is no scenario in the current design where the value would be used.
- **resolved_by:** TASK-034

## FIND-SPRINT-010-2
- **source:** TASK-034 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **description:** CLAUDE.md's "Behavior changes ship with their docs, in the same commit" convention has a headline that is broader than its trigger list. The list fires only on (a) a shared helper's *signature* changing, (b) a UI control being added/removed, (c) a change to what reads/writes `localStorage`. TASK-034 changed the observable behavior of two shared helpers (`closeLinkModal` now cancels a pending focus timer; the Ctrl+Shift+T handler now moves focus to `#testHarnessClose`) and fixed a real user-facing defect (Escape within 50ms of opening the link dialog yanked focus into a `display:none` input) while hitting none of the three triggers — so no CHANGELOG entry was required and none was written, even though the repo's own history logs comparable fixes (TASK-033's "### Fixed" entry, commit 341b5e1). Compounding this, the plan's `files_owned` was `[index.html]` only, so an executor who *did* want to add a CHANGELOG bullet would have had to log a scope deviation to do it.
- **suggested_action:** Either widen the trigger list to "a shared helper's signature **or observable behavior** changes", or add an explicit carve-out saying behavior-only fixes are exempt. Whichever way it lands, the planner should add `CHANGELOG.md` to `files_owned` on any task whose triggers fire, so the convention is reachable without a scope deviation.
- **resolved_by:** 

## FIND-SPRINT-010-3
- **source:** TASK-034 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1352 (openLinkModal) and index.html:1454 (wireSegControl)
- **description:** The four-line "activate exactly one segment button" block — `forEach` over the buttons, `classList.toggle('active', isActive)`, `setAttribute('aria-pressed', String(isActive))` — now exists in three places: inside `wireSegControl`'s click handler, inside `openLinkModal`'s pre-populate step, and (new in TASK-034) inside the link-handler guard's `finally` restore. CODE-PATTERNS.md lists `wireSegControl` as the shared utility for `.seg-control` groups, but it only wires *click* handlers and exposes no programmatic setter, so every caller that needs to set the active segment from code hand-rolls the same loop. The two pre-existing copies are outside the TASK-034 diff, so the extraction cannot be done from inside this task's scope.
- **suggested_action:** Extract `setActiveSegment(buttons, value)` next to `wireSegControl`, have `wireSegControl`'s click handler call it with the clicked button's value, and replace the `openLinkModal` and guard copies with calls. Add the new helper to CODE-PATTERNS.md's `wireSegControl` entry in the same commit.
- **resolved_by:** 
