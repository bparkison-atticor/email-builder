---
sprint: SPRINT-014
pending_count: 4
last_updated: "2026-10-03T05:00:00.000Z"
---
# Findings Queue

SPRINT-014 started with missing infra: maestro, playwright; tests deferred.

## FIND-SPRINT-014-1
- **type:** improvement
- **source:** TASK-047 (executor)
- **severity:** medium
- **status:** open
- **location:** EmailBuilder-Mac/index.html
- **description:** Mac snapshot was already divergent from root index.html before TASK-047 (about 140 diff lines: root has storage-hardening harness fixtures and other later changes). Per plan step 15 it was not overwritten, so TASK-047 AC10 (byte-identical snapshot) is unmet. Refresh the snapshot from root as a deliberate step (note the Mac bundle has no fixtures/ folder, so the Sweet James fixture section SKIPs there by design).
- **suggested_action:** Copy root index.html over EmailBuilder-Mac/index.html in a dedicated task or before zipping.
- **resolved_by:**

## FIND-SPRINT-014-2
- **source:** TASK-047 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (renderTestHarness, Sections for TASK-020 script-not-truncated guard and Dark-mode Gmail / Apple Mail drift guards)
- **description:** When Ctrl+Shift+T is opened while Partner newsletter mode is on, three existing template-path rows FAIL because they read live `lastHtml` / compiled output, which partner mode now owns. In a headless Chrome run, 261 of 264 rows passed: 'render() executed: lastHtml is non-empty after initial render', 'Preview-only purity guard: lastHtml never carries EB-DARKSIM (dark mode forced ON)' and 'Drift guard: live compiled output still authors no dark-mode CSS'. TASK-047 AC7 only requires a green harness in Template mode (it is 264 of 264 there, including after a partner round trip), so this is not a regression against the plan. But a marketer or maintainer who opens the harness mid-partner-session sees false FAILs.
- **suggested_action:** Either make those rows mode-aware (build the template output explicitly instead of reading live `lastHtml`), or have the harness show a banner or switch to Template mode before running. Decide before TASK-048 to TASK-051 add more partner-state-dependent rows.
- **resolved_by:** 

## FIND-SPRINT-014-3
- **source:** TASK-047 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (els.partnerFile change handler: the `file-not-html` branch and `reader.onerror`; renderPartnerNewsletter's final `els.partnerStatus.textContent = ...` line)
- **description:** Upload errors ('file-not-html', 'file-read-failed') are written only into the `#partnerStatus` hint. They are not styled as errors and do not appear in `#warn`. The next render() overwrites them silently, for example when Test data or dark mode is toggled or the textarea is edited. After a failed read, it also shows the previous `partnerLoadNote` ("Loaded old.html") again. A marketer can miss the failure or think the new file loaded.
- **suggested_action:** Keep a `partnerFileError` state that renderPartnerNewsletter folds into the status line, and add an error class while it is set. Clear it on the next successful load or textarea input. Or route the message through showWarn the way other partner errors are shown.
- **resolved_by:**

## FIND-SPRINT-014-4
- **source:** TASK-047 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md (Major Components, "Partner newsletter mode" bullet); index.html renderPartnerNewsletter
- **description:** The partner preview is built with `withPreviewLinkHandler(applyDarkMode(applyTestData(result.html)))`. Because Test data is on by default, `Handlebars.compile` runs over the whole untrusted partner file in the unsandboxed parent (app origin), before the sandboxed iframe ever sees it. Handlebars 4.7.8 has the prototype-access and RCE fixes, so this is not exploitable today. But the ARCHITECTURE partner bullet and the sandbox paragraph do not mention it. A future Handlebars downgrade or a custom helper with side effects would widen the partner threat surface without anyone noticing.
- **suggested_action:** Add one sentence to the ARCHITECTURE partner bullet: partner preview reuses the test-data and dark-mode chain, so Handlebars compiles partner HTML in the app origin. Keep Handlebars at 4.7.7 or later, and keep helpers free of side effects. Optionally, skip applyTestData in partner mode if partner files never carry Handlebars tokens (TASK-051 lint decision).
- **resolved_by:**
