---
sprint: SPRINT-013
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Integration Tests

Delegated to sf:integration-tester. The checks were static and node-based only, with no browser, so the in-page Ctrl+Shift+T harness was not executed.

- **Status:** ALL_PASS. 6 checks, 6 passed, 0 failed.

1. **Syntax check: PASS.** The single `<script type="module">` block in index.html passes `node --check` at HEAD and at base f458c08.
2. **Anchor-drift guard simulation: PASS.** Harness Section 16 was re-implemented in node and run at HEAD and at base.
   - The harness body is 109840 chars at HEAD against 104096 at base. The floor is 20000.
   - Anchor counts per doc, HEAD against base: CODE-PATTERNS.md 33 (was 30), ARCHITECTURE.md 9 (was 8), README.md 6, CLAUDE.md 1. All meet their floors.
   - All 37 unique needles resolve, up from 35. The two new ones are `function readStoredValue` and `function writeStoredValue`. 0 needles are unresolved.
   - `createModuleToggle('` has 6 production call sites, which meets the floor of 6.
   - The split-proof rows still pass.
   - The new probe names `__harnessProbeD` and `__harnessProbeE` appear only in the harness body, so they do not inflate production counts.
3. **Docs cross-check: PASS.**
   - CHANGELOG.md has an entry dated 2026-10-02.
   - ARCHITECTURE.md was corrected in the UI controls bullet.
   - CODE-PATTERNS.md has a new readStoredValue/writeStoredValue section and a persistence gotcha.
   - No existing anchor broke.
4. **Raw localStorage in production code: PASS.**
   - The only direct calls in production are the two helper bodies (index.html lines 5450 and 5458) and the `emailBuilder.testDataEnabled` migration shim (lines 5622-5626).
   - The shim has its own try/catch and is documented as a deliberate exception in the plan, CHANGELOG and CODE-PATTERNS.
   - All other raw calls are inside the harness, which is intentional.
5. **Harness fixtures: reviewed statically.** They need a real DOM, `Storage.prototype` and `fetch`, so they were not run in node.
   - The 3 new STORAGE_HARDENING_FIXTURES stub `Storage.prototype`, check that the stub took effect, and restore in `finally`.
   - The assertions are correct for: a read that throws (falls back to `defaultOn`), a write that throws (state and DOM still update), and `loadTestData` with a throwing read (falls back to the `SAMPLE_TEST_DATA` seed).
   - The fixtures use fresh probe keys, clean up after themselves, and do not interfere with existing fixtures.
6. **EmailBuilder-Mac/index.html snapshot drift (informational, not a regression): stale.**
   - The snapshot's last commit is c2eb6b9 (TASK-046), and the drift predates this sprint.
   - It lacks the TASK-041 hardening. Refresh it manually before zipping.

Recommended follow-up: serve the app over http and press Ctrl+Shift+T once to confirm the harness is all green. That is the only way to execute the 3 new fixtures and the live Section 16 guard.

## Regressions

None.

Not verified: TASK-047 was gated, and TASK-048 through TASK-051 are blocked on TASK-047, so no changes from those tasks are in this sprint.
