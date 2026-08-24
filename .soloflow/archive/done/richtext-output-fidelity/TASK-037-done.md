---
id: TASK-037
sprint: SPRINT-010
epic: richtext-output-fidelity
status: done
summary: "Manual phone links no longer ship Quill's target=\"_blank\" rel=\"noopener noreferrer\" — the phone anchor pass strips both, so tel: hrefs dial instead of opening a blank tab"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-037 — Done Report

## What shipped

- `richTextToMjText`'s `a[data-link-type="phone"]` pass adds `removeAttribute('target')` and `removeAttribute('rel')` next to the existing marker removal, ordered to preserve attribute serialization.
- Comment above the three anchor passes now cites both deciding selectors and records why (undoing the editor's stamped attributes, not choosing a policy).
- New byte-parity fixture in RICHTEXT_PARITY_FIXTURES whose input is the exact Quill-stamped anchor (target + rel + marker) — the first phone fixture whose input carries the attributes under test.
- Docs: README link-styling bullet gains the phone exception (cites the selector); CODE-PATTERNS gains an "Anchor attribute contract" bullet (cites both selectors); dated CHANGELOG entry states plainly that compiled output changes for existing emails with manual phone links.

## Commits

- `b208f14` fix(TASK-037): strip target/rel from manually-inserted phone links
- `da065e2` test(TASK-037): add byte-parity fixture for Quill-stamped phone anchors
- `24f207a` docs(TASK-037): document the phone-anchor target/rel contract

## Verification

- Verifier: APPROVED. Independent live harness run (175 rows / 18 sections / 0 fail; anchor guard 31 rows green); mutation test — deleting the two removals reddens exactly the new fixture row and nothing else; before/after clipboard E2E (pre-task tree emits `rel + target` on the tel: anchor, HEAD emits neither); neighbour fixtures hash-identical; CTA `target="_self"` path untouched; doc anchor sets 3 added / 0 removed.
- Code review: CLEAN first pass. Confirmed rel removal is not a security regression (target removed in same pass; tel: opens no browsing context) and the marker can't ride in on paste.
- Test-writer: NO_TESTS_NEEDED — strict byte-equality on the combined-input fixture dominates any partial-regression fixtures (leftover attribute text can only break equality).

## Findings

- Logged: FIND-SPRINT-010-15 (medium — `data-autolinked="phone"` marker ships into copied HTML; pre-existing asymmetry vs the manual pass stripping its marker), FIND-SPRINT-010-16 (medium — pasted tel: anchors lack the dialog's marker so they take the non-phone pass and keep brand color + target="_blank"; suggested fix keys the contract on `a[href^="tel:"]`).
- Resolved: none.
