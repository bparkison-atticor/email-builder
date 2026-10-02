---
id: TASK-046
sprint: SPRINT-012
epic: referral-templates
status: done
summary: "New body-only Keller Postman (KP) - ENG - Referral template (KP x Sweet James) with KP palette, co-branded logos at aspect-correct heights, John Taylor sign-off via signatureLines, KP footer without CaseType; body-only warning wording fixed"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-046 — KP x Sweet James body-only referral template

## What shipped (118ad44, c2eb6b9)
- `kpSweetJamesReferral` ("Keller Postman (KP) - ENG - Referral"): referral layout with no callout or steps config, so it is body-only (one Body field, no CTA).
- KP palette from kellerpostman.com (ink #0A1D40, accent #20CE9C, muted #49545F).
- Logos: KP from the SendGrid CDN at 260x47; Sweet James hotlinked from sweetjames.com at 198x61.
- New optional referral keys: `logoHeight` / `partnerLogoHeight` (defaults 83 / 49) and `signatureLines`. NDC output is byte-identical.
- Footer: Keller Postman LLC, the Chicago address, and "Our partner firm: Sweet James Accident Attorneys". There is no `{{CaseType.*}}`.
- Sign-off: John Taylor / Chief Operating Officer, Client Services / Keller Postman LLC / (833) 633-0118 (tel-linked).
- FIND-SPRINT-012-5 resolved: body-only configs now get their own hidden-second-body warning wording.
- 10 harness rows: 9 from the executor and 1 from the test-writer (signatureLines padding). README, ARCHITECTURE and CHANGELOG updated. The Mac snapshot was refreshed.

## Verification
- Headless Chrome harness: 239/239 PASS, re-run by the orchestrator after the test-writer commit.
- NDC export is byte-identical to an independent pre-task baseline.
- Live checks: the form is body-only, both logos load undistorted, Copy HTML reaches "Copied" with the full doc on the clipboard, the NDC toggle state is preserved across template switches, and both warning wordings appear.
- Verifier: APPROVED. Code review: CLEAN (minor findings FIND-6/7/8). Test-writer: TESTS_WRITTEN.

## Follow-ups
- FIND-SPRINT-012-7 (medium): the Sweet James logo is hotlinked from sweetjames.com, a third-party request from recipients' mail clients. Upload it to the SendGrid CDN and swap `partnerLogoUrl`.
