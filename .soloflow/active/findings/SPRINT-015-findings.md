---
sprint: SPRINT-015
pending_count: 5
last_updated: "2026-10-05T16:08:19.273Z"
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

## FIND-SPRINT-015-4
- **source:** SPRINT-015 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1584
- **description:** Note-panel tint #EEF2F7 is a bare literal while its sibling colors come from the template palette. In the same td, the accent and ink colors are read from tpl.referral.colors (c.accent, c.ink), but the panel background is hardcoded twice (bgcolor="#EEF2F7" and style background-color:#EEF2F7). The harness repeats the literal in two places (lines 6022 and 6024) and also hardcodes #20CE9C and #0A1D40 (lines 6025-6027), even though line 5812 already pins the palette. Changing the panel tint means editing four literals, and a legitimate palette change breaks the panel row as well as the palette row. Excerpt: `<td bgcolor="#EEF2F7" style="background-color:#EEF2F7;border-left:3px solid ${c.accent};...;color:${c.ink};">`. Suspected tasks: TASK-052
- **suggested_action:** Add a panel entry (for example panel: "#EEF2F7") to kpSweetJamesReferral.referral.colors, or panelColor to SWEET_JAMES_PARTNER next to gutterColor. Interpolate it in both attributes of buildPartnerHeaderMjml. In the note-panel harness row (around index.html:6020), build the expected strings from phTpl.referral.colors instead of literals, and keep the literal pin only in the palette row at line 5812.
- **resolved_by:** 

## FIND-SPRINT-015-5
- **source:** SPRINT-015 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1571
- **description:** The partner MJML builders mix parameter inputs with reads of the SWEET_JAMES_PARTNER global. buildPartnerHeaderMjml(tpl, sentence, width) and buildPartnerFooterMjml(tpl, width) receive width as an argument (the caller passes SWEET_JAMES_PARTNER.contentWidth) and sentence (SWEET_JAMES_PARTNER.headerSentence). TASK-052 added direct global reads inside the same functions for SWEET_JAMES_PARTNER.gutterColor (lines 1574 and 1918) and SWEET_JAMES_PARTNER.name (line 1584), next to the existing footerLinesHtml read. The builders are documented as Pure, but half their partner config is injected and half is ambient, so a caller cannot compile the header for another width/name/gutter combination without the output silently mixing configs. Excerpt: `function buildPartnerHeaderMjml(tpl, sentence, width) { ... <mj-body width="${width}px" background-color="${SWEET_JAMES_PARTNER.gutterColor}"> ... partnerSentenceHtml(sentence, SWEET_JAMES_PARTNER.name)`. Suspected tasks: TASK-052
- **suggested_action:** Pick one convention for partner config in these two builders. Either pass the partner object (buildPartnerHeaderMjml(tpl, partner) and buildPartnerFooterMjml(tpl, partner), reading headerSentence, contentWidth, gutterColor, name and footerLinesHtml from it), or drop the sentence/width params and read everything from SWEET_JAMES_PARTNER. Update getPartnerHeaderHtml, getPartnerFooterHtml and the harness call sites (around index.html:5976, 6014, 6212) to match. Low priority while only one partner is supported. If you do it, make it the first step of any multi-partner work.
- **resolved_by:** 
