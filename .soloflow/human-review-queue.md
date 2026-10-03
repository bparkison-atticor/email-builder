---
pending_count: 6
buckets:
  decisions: 1
  actions: 1
  testing: 4
  deferred_visual: 0
items: []
---
# Human Review Queue

## Decisions

- task: TASK-040
  type: integration_finding
  bucket: decisions
  level: goal_backward
  severity: medium
  sprint: SPRINT-010
  source: sprint-verifier (SPRINT-010 integration seam probe b)
  action: "Scope call: decide whether TASK-040 counts as delivered. attributeTemplateError never attributes unclosed-block errors for realistic token lengths, so the shipped banner still reads the neutral 'Template: ...' for the most common real error shape. Choose one: (a) accept as-is (the fallback is correct, just unhelpful), (b) queue a follow-up task to make attribution fire on real messages, or (c) reopen TASK-040."
  evidence: "Handlebars truncates its parse-error source excerpt to roughly 20-23 chars ending at the error position. Any source longer than that loses its leading '{{'. '{{#if Client.FirstName}}' is 24 chars, as is essentially every token in the shipped brand templates. attributeTemplateError's needle regex at index.html:2183 requires a literal '{{', so it returns null and falls through to the neutral 'Template' at index.html:2184. Short synthetic tokens ({{#if x}}) fit inside the excerpt and attribute correctly, which is why TASK-040's harness fixture and its live probes stayed green all sprint."
  not_a_regression: "Confirmed non-regression. Pre-sprint, humanizeTemplateError took no field argument and every banner read 'Template: ...'. Post-TASK-040 an unclosed-block error on a realistic token reads 'Template: ...' too, byte-identical to base behavior. The change is a strict superset: some error shapes now attribute correctly, none got worse. The failure mode is a neutral decline, never a wrong-field pointer, which matches the function's documented deliberately-biased-toward-giving-up contract. The shipped docs, corrected during TASK-040's verify round, do not overpromise."
  suggested_action: "Parse the truncated excerpt tail: match a partial token suffix and search the fields by suffix rather than requiring the leading '{{'. Alternatively, extract the block name from the 'Expecting' line, which names the unclosed block. Whichever is chosen, build the fixtures from messages a real Handlebars compile actually emits rather than hand-written strings."
  related_findings: "FIND-SPRINT-010-24 (real unclosed blocks are EOF-shaped; the CLOSE_BLOCK branch is dead, high), FIND-SPRINT-010-26 (synthetic fixture strings mask real message shapes). All three share the root cause and should be weighed together."
  verification_ref: .soloflow/active/sprint-verification.md

## Actions

- task: TASK-047
  type: action_required
  bucket: actions
  action: "Save the Sweet James sample as fixtures/SJ-Newsletter-100126.html, then: git add fixtures/SJ-Newsletter-100126.html && git commit -m 'chore: add Sweet James newsletter fixture (IDEA-010)'"
  blocked_checks:
    - "prerequisite: Every partner-newsletter task grounds its anchors (wrapper, <center>, mceFooterSection, disclaimer, links) in this file, and the harness fetches it. It must be tracked so run branches and worktrees contain it."
  level: ground_truth
  severity: high

## Testing

- task: TASK-018
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/gmail-promo-annotations/TASK-018-plan.md
  action: "In the running app (the Ctrl+Shift+T harness covers serializePromoCard in isolation, but NOT the live mjml2html compile). Toggle the Gmail Promo Tab on, fill a valid headline + https image URL + https destination URL, Copy HTML / open the raw-HTML modal, and confirm the <head> contains exactly one <script type=application/ld+json> PromotionCard block that JSON.parse succeeds on — i.e. MJML passed the mj-raw content through verbatim without re-indenting or HTML-escaping the u003c sequence."
  blocked_checks:
    - "AC#1 end-to-end: JSON-LD mj-raw survives mjml2html compile intact and parseable in compiled <head>"
  level: goal_backward
  severity: medium

- task: TASK-020
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-020-plan.md
  action: "Open index.html in a browser; confirm a template renders in the preview and the Gmail Promo Tab toggle is interactive, then run the in-browser harness (Ctrl+Shift+T) and confirm Section 7 (script-not-truncated guard) shows three PASS rows."
  blocked_checks:
    - AC1 user-visible render + interactive toggle
    - Section 7 guard live execution
  level: requirements
  severity: low

- task: TASK-034
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/harness-hygiene/TASK-034-plan.md
  action: "Serve over http:// (python -m http.server 8080 --bind 127.0.0.1). (a) Click into the page body, press Ctrl+Shift+T, run document.activeElement.id in the console -- expect testHarnessClose; then press the letter a and confirm the preview iframe is unchanged and #ctaMicrocopyCount still reads 0. (b) Before opening the harness, open the link dialog from a body editor, pick the URL link type, type 9995551234, press Escape; then Ctrl+Shift+T; then reopen the link dialog and confirm linkDestination.value is still 9995551234 and the url [data-link-type] button is still active (not phone/empty). (c) Open the link dialog and press Escape within 50ms -- focus must NOT jump into #linkDestination. (d) Confirm every row in every harness section reads PASS."
  blocked_checks:
    - "AC1 live focus lands on #testHarnessClose after Ctrl+Shift+T"
    - AC2 live round-trip of linkDestination.value and the active link-type button
    - AC3 live Escape-within-50ms focus-timer cancellation
    - "AC5 every harness row PASS over http://"
  level: requirements
  severity: high

- task: TASK-034
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/harness-hygiene/TASK-034-plan.md
  action: "Red/green sensitivity check for the reworked guard (plan step 5). Temporarily edit the toolbar-override loop (grep `Toolbar override`, index.html line 1375) to [bodyAboveQuill, bodyBelowQuill].forEach(...), reload, press Ctrl+Shift+T, and confirm the MICROCOPY_DOM_GUARDS row labelled \"Toolbar-handler loop wires the link button to ctaMicrocopyQuill...\" reads FAIL (note: the plan calls this the 4th row; it is the 5th/last entry in the MICROCOPY_DOM_GUARDS array). Revert the edit and confirm it reads PASS again. Verifier proved the FAIL side statically -- Quill 2 ships a default handlers.link that dereferences this.quill, which throws when called bare, and renderPredicateFixtures catches the throw and renders FAIL -- but the live green-after-revert half was not observed."
  blocked_checks:
    - "AC4 guard still reddens when ctaMicrocopyQuill is dropped from the toolbar-override loop, and greens again after revert"
  level: requirements
  severity: medium

## Deferred Visual

_No items._
