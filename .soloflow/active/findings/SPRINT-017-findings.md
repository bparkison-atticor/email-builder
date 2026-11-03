---
sprint: SPRINT-017
pending_count: 3
last_updated: "2026-11-02T21:38:55.269Z"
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

## FIND-SPRINT-017-3
- **source:** SPRINT-017 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** resolved
- **location:** index.html:7111 (Section 20b) and index.html:7406 (Section 20c); builders at index.html:3868 buildLetterheadMjml / index.html:3949 buildLetterheadSMMjml
- **description:** buildLetterheadMjml lost its body-logic harness coverage, and nothing guards the deliberate head/header/body duplication against drift. TASK-060 pointed Section 20b at the new builder: `const lhMjml = (tpl = lhTpl, content = lhContent) => buildLetterheadSMMjml(tpl, content);`. These rows now run only against the SM copy: headline escaping and empty headline, CTA on/off between the body fields, custom and empty Sign-off (signaturePad), and the REPLACE_ logo placeholder. Section 20c (LR v2, buildLetterheadMjml) has 4 rows: picker, compile + header + sig, palette, canvas footer. A regression in buildLetterheadMjml's headline, CTA or sign-off logic (the code Lerner & Rowe v2 actually ships) would now pass the harness. A fix to one copy that is not mirrored in the other would also go unnoticed, which is the drift risk IDEA-013 Q1 accepted.
- **suggested_action:** Add a parity row to Section 20b/20c. For each content variant (lhContent; headline ''; signoff ''; cta off; a REPLACE_ logo tpl), build with both buildLetterheadMjml and buildLetterheadSMMjml using the same tpl and content. Assert that the substring from `<mj-body` to the end of the signature lines is identical, after normalising the two known differences: the wrapper's ` border-bottom="5px solid …"` attribute and the last section's `36px` bottom padding vs `0`. One row restores LR v2's coverage of the shared logic and fails the moment either copy diverges. Also add a one-line note at both builders pointing to that row.
- **resolved_by:** TASK-067 (4bff26f)



Suspected tasks: TASK-060, TASK-061

## FIND-SPRINT-017-4
- **source:** SPRINT-017 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:3952 (buildLetterheadSMMjml `const f = l.footer;`) vs index.html:4033 (buildLetterheadBadgeRow `const f = l.footer || {};`)
- **description:** The two sprint functions handle a missing letterhead.footer differently. TASK-061's buildLetterheadBadgeRow tolerates a missing footer (`l.footer || {}`, `f.recognizedLabel || ''`). TASK-060's buildLetterheadSMMjml reads `f.ruleColor`, `f.proofLine`, `f.linkUrl` and `f.legalHtml` directly, so a future 'letterheadSM' entry without `footer` throws a TypeError. render() calls buildMjml() outside its try block (index.html:10168), so that becomes an uncaught exception and a stale preview, with no #warn message. README says footer is required for 'letterheadSM', so this only hits a misconfigured template. The defensive guard in the helper is therefore unreachable through the builder.
- **suggested_action:** Pick one contract. Either drop the `|| {}` from buildLetterheadBadgeRow (the footer is required, as README says), or have buildLetterheadSMMjml check for a missing footer and surface it through the existing render warning path. Moving `const mjml = buildMjml();` inside render()'s try would also turn any builder config throw into the existing 'MJML compilation failed' notice for every layout.
- **resolved_by:** 


Suspected tasks: TASK-060, TASK-061
