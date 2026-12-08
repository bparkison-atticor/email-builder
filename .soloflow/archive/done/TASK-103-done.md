---
id: TASK-103
sprint: SPRINT-023
status: done
summary: "Add nationalDisabilityCenterV2 (ND ENG Promotional v2) in the letterheadSM format beside the unchanged ND banner entry"
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-103: Done

## Commits
- 5a40790: feat — entry, template-groups test, harness Section 20c2e, golden snapshots
- 56cb124: docs — README, CHANGELOG (2026-11-23), ARCHITECTURE
- a5e8a07: test — letterhead.test.mjs letterheadSM contract for the new entry

## Changes
- `js/templates.js`: `nationalDisabilityCenterV2` ("National Disability (ND) - ENG - Promotional v2"), `layout: 'letterheadSM'`, no headerBand.
  - Palette: ink #1B2A47, accent #E3B437, muted #4A5872, canvas #EEF1F5. The CTA is navy with white text.
  - Header: the DBC lockup at 240x77, linked to nationdisability.com, with "Call Now" (833) 922-2799 and a 2px navy + 1px gold double rule.
  - Signature: Steven / Client Care Manager / National Disability / (833) 922-2799.
  - Footer: no badges. It has the proof line (site stats: $1.5B+, 100K+ cases, 50+ years) and a "Read client reviews" link to /contact/results/.
  - Legal block: the lead-stage {{Case.CaseType}} disclosure, then the Attorney Advertising line (marked "confirm with legal"), then the Birmingham sent-by line, then a navy Unsubscribe link.
  - The `nationalDisabilityCenter` banner entry is byte-for-byte unchanged.
- Tests:
  - template-groups: MAP, ND ordering, the 'Promotional v2' label and the template counts.
  - letterhead.test.mjs: the entry's letterheadSM contract.
  - Harness: 2 new rows.
- Snapshots: new `nationalDisabilityCenterV2--default` / `--full`. 49 form.html files changed in the picker markup only. No other entry's compiled email changed.

## Verification (shadow-verifier: APPROVED)
- `node --test scripts/golden/*.test.mjs`: 170/170 pass after the test-writer's addition.
- `golden.mjs check`: clean (123 cases).
- `golden.mjs harness`: 711/711 pass (709 before the task, +2 new rows).

## Follow-ups
- Get legal sign-off on "Attorney Advertising. Case results vary. Prior results do not guarantee a similar outcome." The site footer also says National Disability is "not a law firm and not attorneys", which the email does not repeat.
- Confirm that Steven's title for ND is "Client Care Manager". It was carried over from the WK v2 signature.
