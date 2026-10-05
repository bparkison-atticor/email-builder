---
sprint: SPRINT-015
pending_count: 3
last_updated: 2026-10-05T00:00:00Z
---

# Findings Queue
SPRINT-015 started with missing infra: maestro; tests deferred.

## FIND-SPRINT-015-1
- **source:** TASK-052 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** fixtures/SJ-Newsletter-100126.html:48
- **description:** The TASK-052 plan's Hardest Decision says "SJ's `<body>` itself is `#ffffff`", but the fixture sets `body, #bodyTable{background-color:rgb(208, 208, 208);}` (line 48, and inline on #bodyTable at line 145). On desktop this is hidden because SJ's #f1f1f1 mceSection cells cover it, so the new gutter matches. In the 375px mobile preview, though, the Sweet James content sits inset with about 17px of #d0d0d0 on each side, while the KP header and footer are full-bleed white (MJML sections fill the width below 660px). So at phone width the KP blocks still do not blend with SJ's layout. This is not a regression (the pre-TASK-052 look was the same) and the plan's mobile criterion only requires the panel text to wrap.
- **suggested_action:** Decide whether the KP header/footer should get matching side padding or gray at phone widths. If so, queue a follow-up task. Also correct the "#ffffff body" assumption anywhere it was copied into docs or the IDEA.
- **resolved_by:**

## FIND-SPRINT-015-2
- **source:** TASK-052 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** .soloflow/human-review-queue.md:104
- **description:** TASK-048 human-review item part (c) still says the KP footer "renders as a white full-width band" and asks the tester to judge the change from SJ's gray gutters to a white footer. After TASK-052 the footer sits on a #f1f1f1 gutter, so that wording is stale. The plan's Lowest Confidence Area flags this as needing a rewording outside the task's files. The verifier appended a TASK-052 testing entry that notes the staleness, but did not rewrite the TASK-048 entry.
- **suggested_action:** Reword TASK-048 part (c) to check that the gray gutter is continuous (no white band) around the footer, or fold it into the TASK-052 entry.
- **resolved_by:**

## FIND-SPRINT-015-3
- **source:** TASK-052 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1545
- **description:** The "Pure. Standalone MJML document for the Keller Postman header ..." comment that describes buildPartnerHeaderMjml now sits above PARTNER_HEADER_LABEL_STYLE and the new partnerSentenceHtml helper, two declarations away from the function it documents. The helper's placement was set by the plan (step 2), and the LABEL_STYLE separation existed before this task. Still, a reader now sees the builder's doc comment directly above an unrelated constant.
- **suggested_action:** Move the buildPartnerHeaderMjml comment block down so it sits directly above `function buildPartnerHeaderMjml`.
- **resolved_by:**
