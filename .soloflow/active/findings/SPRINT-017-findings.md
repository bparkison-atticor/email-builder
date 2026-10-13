---
sprint: SPRINT-017
pending_count: 1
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
