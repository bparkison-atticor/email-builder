---
sprint: SPRINT-013
pending_count: 4
last_updated: "2026-10-03T01:03:31.297Z"
---
# Findings Queue

SPRINT-013 started with missing infra: playwright, maestro; tests deferred.
TASK-047 gated: failing blocking prereq (Sweet James sample fixture fixtures/SJ-Newsletter-100126.html must be tracked so run branches and worktrees contain it).

## FIND-SPRINT-013-1
- **type:** scope_deviation
- **source:** TASK-041 (executor)
- **severity:** low
- **status:** resolved
- **location:** CHANGELOG.md
- **description:** required to meet AC: project CLAUDE.md requires CHANGELOG entry and ARCHITECTURE correction when localStorage access changes
- **resolved_by:** verifier — AC-prescribed: project CLAUDE.md "Behavior changes ship with their docs, in the same commit" is a standing requirement for any change to what reads/writes localStorage; the CHANGELOG entry is mandatory for this task

## FIND-SPRINT-013-2
- **type:** scope_deviation
- **source:** TASK-041 (executor)
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md
- **description:** required to meet AC: project CLAUDE.md requires CHANGELOG entry and ARCHITECTURE correction when localStorage access changes
- **resolved_by:** verifier — AC-prescribed: project CLAUDE.md "Behavior changes ship with their docs, in the same commit" requires correcting the affected ARCHITECTURE.md Major Components bullet when localStorage access changes (plan listed ARCHITECTURE.md as files_readonly, which conflicts with the convention — see FIND-SPRINT-013-3)

## FIND-SPRINT-013-3
- **source:** TASK-041 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/active/plans/TASK-041-plan.md
- **description:** The TASK-041 plan put ARCHITECTURE.md in files_readonly and left CHANGELOG.md out of files_owned, even though the change clearly triggers the CLAUDE.md "Behavior changes ship with their docs" convention because it changes how localStorage is read and written. The executor had to log two scope_deviation findings to follow a project-mandated rule. Plans whose diff touches a shared helper, a UI control, or localStorage access should own CHANGELOG.md and ARCHITECTURE.md from the start.
- **suggested_action:** Add a planner rule (planner prompt or CODE-PATTERNS.md "Documentation Conventions"): when a plan triggers the CLAUDE.md docs convention, list CHANGELOG.md and ARCHITECTURE.md under files_owned.
- **resolved_by:** 

## FIND-SPRINT-013-4
- **source:** TASK-041 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** resolved
- **location:** index.html:5701
- **description:** Plan step 4 told the executor to write "(grep `function readStoredValue`)" in the createModuleToggle header comment. The executor wrote "(see function readStoredValue)". Either form puts a doc-anchor needle literal in a PRODUCTION comment, which the Section 16 drift-guard comment in index.html explicitly forbids because it lets the anchor match itself and stay green forever. `function readStoredValue` now occurs twice in prodSrc: the definition and this comment. The existing precedent at index.html:2859 deliberately splits the needle across a line break to avoid this. Planners are not aware of the rule.
- **suggested_action:** Document the rule in CODE-PATTERNS.md "Documentation Conventions" (production comments that cross-reference a function must not contain the exact `function <name>` needle; split it or name the function without the `function ` prefix). Planners should stop prescribing that form.
- **resolved_by:** verifier — status-sync: TASK-041 (commit 2c55c5b reworded the comment to "(see the readStoredValue helper)"; function readStoredValue now occurs once in prodSrc). The planner-side lesson (do not prescribe needle literals in production comments) remains a candidate for CODE-PATTERNS.md Documentation Conventions.

## FIND-SPRINT-013-5
- **source:** TASK-041 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** CHANGELOG.md:3-5
- **description:** The TASK-041 entry is titled "Fixed: app no longer dies when browser storage throws" but files its bullets under `### Changed`. Elsewhere in the file, entries titled "Fixed: ..." use a `### Fixed` subheading (see the 2026-09-18 phone-number entry at CHANGELOG.md:100-102). This is a cosmetic inconsistency in the change history.
- **suggested_action:** Rename the `### Changed` subheading under the 2026-10-02 storage-hardening entry to `### Fixed`. Optionally move the harness bullet to its own `### Added` subheading.
- **resolved_by:** 

## FIND-SPRINT-013-6
- **source:** SPRINT-013 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:3760-3842
- **description:** Storage-hardening fixtures repeat the same stub-and-probe boilerplate three times — each fixture hand-rolls: `const origGet = Storage.prototype.getItem; try { Storage.prototype.getItem = function () { throw new Error('storage blocked'); }; let threw = false; try { localStorage.getItem('x'); } catch { threw = true; } if (!threw) return false; ... } finally { Storage.prototype.getItem = origGet; }` (fixture 2 does the same for setItem). Any future storage fixture will copy it a fourth time, and a mistake in the restore path would leak a throwing Storage.prototype into the live app session after Ctrl+Shift+T.

Suspected tasks: TASK-041
- **suggested_action:** Add a small harness-local helper inside renderTestHarness, e.g. `withThrowingStorage(method, fn)`, that stubs Storage.prototype[method], verifies the stub took effect (returns false if not), runs fn, and restores in finally. Rewrite the three STORAGE_HARDENING_FIXTURES checks to use it. Keep direct localStorage calls (per the CODE-PATTERNS gotcha that harness probes bypass the helpers).
- **resolved_by:** 

## FIND-SPRINT-013-7
- **source:** SPRINT-013 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:3842
- **description:** loadTestData fixture is rendered under the wrong harness section — `renderPredicateFixtures(body, STORAGE_HARDENING_FIXTURES);` runs directly after the `harnessSection(body, 'Module toggle factory — persistence opt-out')` fixtures with no section header of its own. The third fixture ('readStoredValue: loadTestData falls back to the SAMPLE_TEST_DATA seed...') covers loadTestData, not the toggle factory, so a FAIL shows up under a misleading header. CHANGELOG.md:7 also records the fixtures as living under that section.

Suspected tasks: TASK-041
- **suggested_action:** Give the storage fixtures their own `harnessSection(body, 'Storage helpers — readStoredValue / writeStoredValue')` before rendering STORAGE_HARDENING_FIXTURES (with the matching section-number comment). Mention the new section in the next CHANGELOG entry that touches the harness. Do not rewrite the existing 2026-10-02 entry.
- **resolved_by:** 
