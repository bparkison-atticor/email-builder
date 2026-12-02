---
id: TASK-106
status: done
summary: "Fluid referralImage output carries its px width in CSS (width:Wpx;max-width:100%) so classic Outlook stops stretching header logos and images to fill their cell; newsletter hero/promo slots moved to 598x337 / 598x199 to fit their 598px column"
executor_loops: 2
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-106 — done

- Commits: 3e149ce (fix), 759f5fa (revert accidental form.html drift from 3e149ce), 8d7adff (stale 600px sizes in UI label, harness, ARCHITECTURE.md, README.md), 9f3ec05 (harness contract placeholder assertion).
- First attempt BLOCKED at the container-width audit (newsletter 600px images in a 598 column); user chose to fix all fluid images and shrink those slots to 598.
- Verifier loop 1: NEEDS_CHANGES (stale 600 sizes in 7 places). Loop 2: APPROVED_WITH_DEFERRED.
- Tests: node --test 262/262 (255/255 clean HEAD); golden harness 727/727 (executor-run).
- User-dirty files harness.js, ARCHITECTURE.md, README.md received hunk-only commits via git apply --cached; user's own edits remain unstaged. CHANGELOG entry left uncommitted.
- Test-writer skipped: scripts/golden/outlook-fluid-image-width.test.mjs already mutation-tested (34 failures on revert).
- Deferred: real classic-Outlook send (human-review-queue).
- Findings: FIND-SPRINT-024-6 (grep for old literal values when changing sizes), FIND-SPRINT-024-7 (squash 759f5fa into 3e149ce / trailer before push).
