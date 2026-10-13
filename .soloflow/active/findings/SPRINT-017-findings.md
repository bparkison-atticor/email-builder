---
sprint: SPRINT-017
pending_count: 2
last_updated: 2026-10-13
---

# Findings Queue
SPRINT-017 started with missing infra: maestro; tests deferred.

## FIND-SPRINT-017-1
- **source:** TASK-060 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (buildLetterheadSMMjml, the 28px accent-dash mj-divider line)
- **description:** The SM 2c footer's 28px dash uses `<mj-divider width="28px" align="left">`. It compiles with zero MJML warnings and renders left-aligned in Chromium: `<p style="border-top:solid 2px #EB150D;...;width:28px;">` in an `align="left"` cell, plus an MSO fallback `<table align="left" width="28px">`. Nobody has checked the Outlook desktop (MSO) rendering. The plan's Lowest Confidence Area flagged this, and only a real test send can confirm it. TASK-061 changes the same footer, so a single test send at the end of the sm-footer-2c epic would cover both tasks.
- **suggested_action:** After TASK-061 lands, send a test of the SM template to an Outlook desktop client. Confirm the dash is 28px wide and left-aligned, not centred or full-width. If it is wrong, switch to the plan's mj-table fallback.
- **resolved_by:**

## FIND-SPRINT-017-2
- **source:** TASK-061 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (buildLetterheadBadgeRow; the 480px .lh-recog-* rules in buildLetterheadSMMjml's mj-style)
- **description:** The "Recognized by" row is only verified in Chromium. In the desktop preview the badges are right-aligned at 99x30, 76x30 and 98x30. With image requests blocked, the boxes keep their size and show muted 10px Arial alt text. In the 375px mobile preview the row stacks with no overflow. Three things have not been checked: the `align="right"` nested table in Outlook desktop (MSO), the `display:block` td stacking in the Gmail app and iOS Mail, and whether sweeneymerrigan.com allows hotlinking from mail-client image proxies. In clients without media-query support, the unstacked row is about 461px wide and will overflow a phone. FIND-SPRINT-017-1 already proposes one SM test send at the end of the epic. That send should cover the badge row too.
- **suggested_action:** In the SM test send for FIND-SPRINT-017-1, also check in Outlook desktop that the badges sit right-aligned on one row at 30px. On a phone in the Gmail app and iOS Mail, check that the label stacks above the badges. Before production sends, move the three badge URLs to the SendGrid CDN (a config-only edit).
- **resolved_by:**
