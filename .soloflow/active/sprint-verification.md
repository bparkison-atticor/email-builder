---
sprint: SPRINT-017
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

# SPRINT-017 Sprint Verification

Base 3459ed1 -> HEAD 0b034ca (branch soloflow/run-20261013-151206-SPRINT-017). Tasks: TASK-060 (c26fe0e), TASK-061 (fe85f8d), epic sm-footer-2c.

Overall: PASS. 0 regressions, 0 pre-existing failures.

## Integration Tests

The sf:integration-tester ran this pass. Its first attempt returned an empty placeholder, and the second, re-run attempt produced these results.

1. **Full harness at HEAD over HTTP** (headless Chrome via CDP, :8080 confirmed byte-identical to the working-tree index.html): 482 rows, 482 PASS, 0 FAIL. No console errors or exceptions.
2. **All templates compile:** all 17 `templates` keys give 0 MJML errors with `mjml2html` at soft validation. The keys are kechesLead, kechesLeadEs, kellerPostmanLead, kpSweetJamesReferral, kellerPostman, lernerRoweNewsletter, lernerRoweV2, lernerRowe, lernerRoweEs, nationalDisabilityCenter, nationalJusticeCenter, ndcWkReferral, parrishDevaughn, parrishDevaughnEs, postmanLaw, sweeneyMerrigan and wettermarkKeith. The key set is the same at base and HEAD, and base also compiled cleanly.
3. **Base vs HEAD:** base was served on :8102 and HEAD on :8101, and both got the same probe and default inputs. For 16 of 17 templates the MJML, compiled HTML and lastHtml are byte-identical, including lernerRoweV2, lernerRowe, lernerRoweEs and lernerRoweNewsletter. Only sweeneyMerrigan differs, which the sprint intended.
4. **SM compiled HTML (19379 chars):**
   - `{{{unsubscribe}}}` appears exactly once.
   - `#f1f1f1` appears 0 times.
   - There are 4 `<img>`: the logo, Best Lawyers, Super Lawyers and BBB.
   - Footer order by character offset: sig 11877, rule 13541, badge row 14402, proof line 16534, link 17222, dash 17509, legal 18280, unsubscribe 18719. The offsets are strictly increasing.
   - The closing bar is the wrapper's `border-bottom:5px solid #1A1818`, and nothing renders on the canvas after the card.
5. **Docs integrity:**
   - The Section 16 anchor-drift rows all pass.
   - CHANGELOG has the TASK-061 entry for 2026-10-13 at line 3, above the TASK-060 entry for 2026-10-13 at line 20.
   - `git diff 3459ed1 HEAD -- EmailBuilder-Mac/index.html` is empty.
6. **Combined diff review:** no cross-task conflicts.
   - `isLetterheadLayout` was widened to cover `letterheadSM`, and every caller wants both variants.
   - `isLetterheadSMLayout` is checked before the plain letterhead branch, and `buildLetterheadMjml` is untouched.
   - TASK-061 adds `buildLetterheadBadgeRow` and badge config on top of TASK-060's `buildLetterheadSMMjml` without conflict.
   - README, ARCHITECTURE and CODE-PATTERNS are consistent, and CHANGELOG's 482-row count matches the harness.

Not covered: whether the hotlinked sweeneymerrigan.com badge URLs are reachable, and the mobile layout.

## Regressions

None.

## Working-tree note (not a sprint regression)

The working tree was clean when this verification started. During verification, `git status` began showing the whole `Claude Design Handoff - UI ENH-001/` directory deleted from disk (7 tracked files, last touched in c3dfd46). It also showed `.soloflow/active/findings/SPRINT-017-findings.md` modified and `.soloflow/active/sprint-code-review.md` untracked. The committed sprint diff does not touch the handoff directory. A concurrent agent or the user made the deletion; the verifier did not. Do not stage it with the sprint-close commit unless it was intended. `git checkout -- "Claude Design Handoff - UI ENH-001"` restores it.
