---
epic: code-health
created: 2026-11-02T12:00:00Z
status: complete
originating_ideas: [IDEA-015]
---

# Code Health: golden oracle and in-file cleanup

## Objective

Give the app an objective byte-level "nothing changed" check (golden snapshots of compiled HTML, preview and form DOM, plus a headless harness runner), then use it to remove duplication and dead code from `index.html` without changing behavior.

## Scope

- In scope: `scripts/golden/` (capture/check/harness CLI, runner, cases, normalization, snapshots); Pass 1 cleanup of the compile builders, the newsletter region, the partner pipeline, dead JavaScript, UI predicate duplication and harness placement; the docs that describe these.
- Out of scope: CSS cleanup (your decision); fixing logged bugs (they stay findings); any output or UI change; `fixtures/` content; `Claude Design Handoff - UI ENH-001/`.

## Success Signal

`node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness` both exit 0 on every commit from TASK-066 through TASK-070, the snapshots captured before cleanup are unchanged at the end of Pass 1, and the duplicate counts named in the plans (letterhead chrome, newsletter trims and merges, partner cache, gates and copy gate, CTA/Promo gates) have fallen to one definition each.
