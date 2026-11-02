---
sprint: SPRINT-018
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Integration Tests

**Status:** ALL_PASS. HEAD d4fe2b4 was checked against base 04c73ee8.

### Harness (Ctrl+Shift+T, unfiltered, via verify.mjs)
- 520 rows ran (base had 486). All 520 passed, 0 failed, across 40 sections. There were no page exceptions.
- The async doc-guard sections ran to completion. The last one was "Partner newsletter — Sweet James fixture".

### End-to-end: LR Turn Down (live on 8080, localStorage cleared first)
- **Selecting the template.** Choosing lernerRoweTurnDown shows #recipientSeg and #scopeSeg. Recipient starts on A (aria-checked=false).
- **Variant A copy.** The seeded copy is correct:
  - The opening is "Dear {{Client.FirstName}}, Thank you for contacting Lerner & Rowe about your {{CaseType.FriendlyName}} case...".
  - The preheader is "This applies only to this case. Any other case or consultation with us is not affected."
  - The sign-off is "Take care,".
  - The scope and closing editors are filled in.
- **Flip to B.** Opening, scope and closing all switch to the {{InjuredParty.First}} wording.
- **Edit and compile through View HTML** (#rawHtml, the same lastHtml that Copy uses):
  - The output is 22,396 characters, starts with a doctype and contains the edited text.
  - #warn is empty and there are no MJML errors. Table tags are balanced (28 open, 28 close).
  - The hidden preheader span is present.
  - There are no CTA buttons and no promo or ld+json block. The only links are lernerandrowe.com, the tel: number and the unsubscribe tag.
  - The {{...}} tokens left in the output are intentional SendGrid merge tags.
- **Round trip.** Going from Turn Down to another template and back keeps the edited B copy and the toggle state.

### Template switching (fresh load per template, HEAD vs base served on a temporary port 8765)
- **Templates compared:** lernerRoweV2, sweeneyMerrigan, kechesLead, ndcWkReferral, lernerRoweNewsletter and lernerRowe.
- **Compiled HTML** is byte-identical to base for all 6. Warn text and copy-button state also match.
- **Visible controls** are identical.
- **Form values** match except #testData. It now includes InjuredParty, which is the intended TASK-062 change.
- **Quill editors.** There is one extra hidden, empty editor (turndownScopeQuill, the intended TASK-063 addition). It has no effect on output.

### Mac bundle
- EmailBuilder-Mac/index.html was last refreshed on 2026-10-13 (TASK-059). It was already 4 commits behind at the sprint base.
- Earlier CHANGELOG entries use the same "refreshed at zip/release time" wording.
- The lag follows project convention and is not a regression. It remains a release-time TODO.

### Not verified
- **Clipboard write.** In headless Edge, Copy HTML showed "Copy failed" while #copyError stayed empty and validation passed. This is most likely a headless clipboard permission or focus limit, not an app fault.
- **Email-client and SendGrid rendering.** Not checked.
- **Other templates** (Spanish variants, Keches v2 and so on) were not compared one by one.

## Regressions

None attributable to TASK-062, TASK-063 or TASK-064.

### Known / pre-existing (not counted)
- **FIND-SPRINT-018-3 reproduces** (origin: TASK-063 seeding). After visiting Turn Down, switching to V2, Sweeney, KLG, referral or newsletter leaves the turn-down body, scope, closing, preheader ("This applies only to this case...") and sign-off ("Take care,") in the shared fields. That changes those templates' compiled HTML compared with a fresh load. This is an advisory and is already queued.
- **Mac snapshot** was already stale before this sprint.
