---
pending_count: 4
buckets:
  decisions: 0
  actions: 0
  testing: 4
  deferred_visual: 0
items: []
---
# Human Review Queue

## Decisions

_No items._

## Actions

_No items._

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
