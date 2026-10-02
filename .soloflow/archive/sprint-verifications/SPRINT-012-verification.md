---
sprint: SPRINT-012
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Integration Tests

- **Sprint:** SPRINT-012 (base 0bde92f, HEAD f98b811)
- **Status:** ALL_PASS (no regressions, no pre-existing failures)
- **Harness total at HEAD:** 239 rows, 239 passed, 0 failed, 0 console errors

1. **Full harness at HEAD (8080): PASS.** Unfiltered run: 239/239 pass, 0 skipped. Includes the new sections "Referral layout — buildReferralMjml", "Referral form layout — templateFormLayout" and "Referral template — Keller Postman (KP) x Sweet James".
2. **Harness at base (served from `git show 0bde92f:index.html` plus base-commit docs on 8090): PASS.** 211/211 pass. (An initial 169/170 run had a single doc-sources 404 because only index.html had been extracted. That was a test-setup artifact. Rerun with the base docs present was clean.) Row-label comparison, with digits stripped: no base row is missing, renamed or removed at HEAD. HEAD adds 28 rows. Rows with embedded counts ("found N", "N chars") differ only in the number and still pass.
3. **NDC export base vs HEAD: PASS.** Both captures are 23907 bytes and byte-identical (`cmp`). Expected: toggles default on, and the CHANGELOG states NDC output with both toggles on is byte-identical to before.
4. **12 non-referral templates base vs HEAD: PASS.** kechesLead, kechesLeadEs, kellerPostmanLead, kellerPostman, lernerRowe, lernerRoweEs, nationalDisabilityCenter, nationalJusticeCenter, parrishDevaughn, parrishDevaughnEs, postmanLaw and wettermarkKeith all exported byte-identically with fixed above/below body copy.
5. **Integrated flow on HEAD (TASK-044 + 045 + 046): PASS, 0 console errors.**

   | State | Form layout (callout / steps / below seg; body-above tag) | Export |
   |---|---|---|
   | NDC default (both on) | shown / shown / shown; "above callout" | 23849 bytes, callout and steps |
   | Callout off | shown / shown / shown; "above steps" | 20503 bytes, steps only |
   | Both off | shown / shown / hidden; "above sign-off" | 13630 bytes, neither |
   | Callout on, steps off | shown / shown / shown; "above callout" | 17426 bytes, callout only |
   | Both on again | same as default | 23849 bytes, identical to default |
   | Callout off, steps on, switch to KP x Sweet James | all three hidden; CTA seg hidden; "above sign-off" | 14989 bytes, body-only |
   | Steps toggled twice while on KP (programmatic; control hidden) | no layout change | export unchanged |
   | Back to NDC | callout off / steps on preserved; "above steps" | 20503 bytes, matches earlier callout-off state |
   | NDC promo (non-referral) | CTA seg shown; callout/steps hidden; "above CTA" / "below CTA" | not captured |
   | Back to NDC, callout on again | both on | 23849 bytes |

   Toggle state persists globally in `emailBuilder.module.callout` / `emailBuilder.module.steps`, as documented.
6. **Mac snapshot: PASS.** `EmailBuilder-Mac/index.html` is byte-equal to root `index.html`.
7. **Docs (sanity): PASS.** CHANGELOG.md has dated 2026-10-02 entries for TASK-044, TASK-045 and TASK-046 (there is also a 2026-10-02 link-blue #0000ee body-link entry, not attributed during this check). The ARCHITECTURE.md Template configs, Quill editors, UI controls and localStorage bullets were updated, and the localStorage bullet lists both module keys. CODE-PATTERNS.md was changed once (TASK-045).

## Regressions

None. 0 regressions, 0 pre-existing failures.

## Notes

- The 8090 base server was stopped. 8080 and Chrome CDP 9333 are left running. localStorage was cleared on both origins (verified length 0). The repo working tree was clean after testing.
- An empty `base/` directory remains in the session scratchpad (Windows reported it busy). It is outside the repo.
- Observation, not a regression: on KP x Sweet James the Steps/Callout toggles are hidden but keep their global state. That state carries back to NDC, as designed under the global-persistence model.
