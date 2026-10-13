---
id: TASK-061
idea: IDEA-013
status: approved
created: 2026-10-13T12:00:00Z
files_owned:
  - index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
files_readonly:
  - CODE-PATTERNS.md
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-013.md
  - EmailBuilder-Mac/index.html
acceptance_criteria:
  - criterion: "templates.sweeneyMerrigan.letterhead.footer carries recognizedLabel 'Recognized by' and badges: three { url, alt, width, height } entries in order Best Lawyers (99x30), Super Lawyers (76x30), BBB A+ Accredited (98x30) with the three sweeneymerrigan.com wp-content URLs from the IDEA-013 snippet; no REPLACE_ / isPlaceholderAsset handling is applied to them"
    verification: "Harness row 'Recognized by row: ...' PASSes; grep -n 'isPlaceholderAsset' index.html shows no new call inside function buildLetterheadBadgeRow"
  - criterion: "A new pure helper buildLetterheadBadgeRow(tpl) returns an <mj-table> with a muted 11px uppercase letter-spaced (0.1em) nowrap label cell (class lh-recog-label) and a right-aligned cell (class lh-recog-badges) holding an align=right nested table of badge cells (class lh-badge, the first also lh-badge-first, 20px left padding); each <img> has explicit width and height attributes, style 'display:block;width:{w}px;height:30px;border:0;' followed by alt-text styling 'font-family:Arial, Helvetica, sans-serif;font-size:10px;line-height:1.2;color:#6b6b6b;'; it returns '' when footer.badges is missing or empty"
    verification: "Harness rows 'Recognized by row: ...' and 'buildLetterheadBadgeRow: empty or missing badges ...' PASS"
  - criterion: "buildLetterheadSMMjml emits the badge row between the 1px #E6E2DC rule and the proof line, and nothing else in the footer moves"
    verification: "Harness row 'Recognized by row: ...' asserts rule < row < proof line; TASK-060 footer rows still PASS"
  - criterion: "Under 480px the label stacks above the badges, the badge table is un-floated to the left, badge gaps shrink to 12px and the first badge has none; SM in the app's 375px mobile preview has no horizontal overflow"
    verification: "Harness row 'Narrow screens: ...' PASSes; manual: in mobile preview with SM selected, document.getElementById('preview').contentDocument.documentElement.scrollWidth <= 375 in DevTools, and the label sits above the badges (recorded in the done report)"
  - criterion: "The header logo is still the only <img> above the footer rule, the email has exactly 4 <img> (logo + 3 badges), and with a REPLACE_ logo the header has no <img> while the 3 badges still render"
    verification: "Updated harness rows 'Sign-off: ... header logo is the only <img> above the footer rule ...' and 'REPLACE_ logo renders the \"SM logo\" placeholder ...' PASS"
  - criterion: "SM compiles with zero MJML warnings; every harness row in every section passes over http; LR v2 View HTML is byte-identical to the TASK-060 capture"
    verification: "Harness over http://127.0.0.1:8080 shows zero FAIL; cmp of a fresh LR v2 View HTML capture (Step 1 inputs from TASK-060) against <scratchpad>/lrv2-after.html from TASK-060, or a fresh before/after pair taken around this task's edits, reports no differences"
  - criterion: "Desktop rendering: label left, three badges right-aligned on one row at 30px high; with sweeneymerrigan.com image requests blocked, each badge keeps its 30px-high box and shows its alt text in muted 10px sans"
    verification: "Manual check in the desktop preview, plus DevTools Network request blocking of '*sweeneymerrigan.com/wp-content*', recorded in the done report"
  - criterion: "CHANGELOG.md has a new top entry dated 2026-10-13 for the badge row, naming buildLetterheadBadgeRow, the hotlinked URLs (config-only CDN swap later), the observed harness row count, and that EmailBuilder-Mac/index.html is NOT refreshed (refreshed at zip/release time)"
    verification: "First '## ' heading in CHANGELOG.md starts with '## 2026-10-13' and that entry contains 'buildLetterheadBadgeRow', 'The harness now has' and 'EmailBuilder-Mac/index.html'"
  - criterion: "README.md documents footer.recognizedLabel and footer.badges and the badge row in the SM prose; ARCHITECTURE.md's Template configs bullet names the badge row with the anchor grep `function buildLetterheadBadgeRow`"
    verification: "grep -c 'recognizedLabel' README.md >= 1; grep -c 'badges' README.md >= 2; grep -n 'grep `function buildLetterheadBadgeRow`' ARCHITECTURE.md returns >= 1 line"
  - criterion: "EmailBuilder-Mac/index.html is not modified"
    verification: "git diff --quiet HEAD~1 HEAD -- EmailBuilder-Mac/index.html exits 0 after the task commit"
depends_on: [TASK-060]
estimated_complexity: medium
epic: sm-footer-2c
test_strategy:
  needed: true
  justification: "Adds a new pure helper, images and a responsive rule to the SM builder, and invalidates two existing Section 20b rows that assert the header logo is the only <img>."
  targets:
    - behavior: "Badge row markup: label, three badges in order with exact src / alt / width / height / alt styling, positioned between the rule and the proof line"
      test_file: "index.html"
      type: unit
    - behavior: "Empty or missing footer.badges: helper returns '' and the builder emits no badge row; the rule, proof line and legal block still render"
      test_file: "index.html"
      type: unit
    - behavior: "Narrow-screen stack rule present in mj-style with the matching classes on the cells; zero MJML warnings"
      test_file: "index.html"
      type: integration
    - behavior: "Updated <img> count rows: logo is the only <img> above the rule, 4 total; the REPLACE_ logo leaves 3 (badges only)"
      test_file: "index.html"
      type: unit
---

# Sweeney Merrigan footer: "Recognized by" badge row

## Objective

Add the "Recognized by" row to the Sweeney Merrigan in-card footer built by `buildLetterheadSMMjml` (TASK-060). It goes between the 1px rule and the proof line: a muted uppercase label on the left and three 30px-tall badges (Best Lawyers, Super Lawyers, BBB A+ Accredited) right-aligned. The badges are hotlinked from sweeneymerrigan.com via plain config strings in `letterhead.footer.badges`. Each has explicit `width` and `height` for Outlook and styled alt text for blocked images. Under 480px the row stacks so it fits a 375px phone. LR v2 is unaffected. Harness rows and docs ship in the same commit.

## Implementation Steps

1. **Capture the LR v2 baseline.** Before editing, capture LR v2 View HTML with the TASK-060 Step 1 inputs to `<scratchpad>/lrv2-before-061.html` (same procedure, including the worktree fallback).

2. **Config (`index.html`, grep `sweeneyMerrigan: {`, inside `letterhead.footer` added by TASK-060).** After `ruleColor`, add:
   ```js
   recognizedLabel: "Recognized by",
   // Hotlinked from sweeneymerrigan.com for now; swapping each url for a SendGrid
   // CDN copy is a config-only edit. width / height = 30px tall at each file's own
   // aspect ratio (300x91, 300x119, 300x92) so Outlook desktop doesn't render them
   // at natural size. Plain URLs: no REPLACE_ placeholder handling (IDEA-013 Q4).
   badges: [
     { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/Best-Lawyers-Firm-Logos-300x91.jpg", alt: "Best Lawyers", width: 99, height: 30 },
     { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/big-Super-Lawyers-Mobile_1588086942-300x119.gif", alt: "Super Lawyers", width: 76, height: 30 },
     { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/BBB-A-Accreditted-Logo-copy-scaleds-300x92.jpg", alt: "BBB A+ Accredited", width: 98, height: 30 }
   ],
   ```

3. **New pure helper.** Add it directly after `buildLetterheadSMMjml`. Follow `buildLetterheadHeaderTable`'s indentation contract: first line unindented, the rest at absolute indentation.
   ```js
   // Pure. The SM footer's "Recognized by" row as an <mj-table>: a muted
   // uppercase label left, the footer.badges images right-aligned. Explicit
   // width/height per badge (Outlook) plus alt-text styling (blocked images).
   // Returns '' when there are no badges. Classes feed the 480px stack rule
   // in buildLetterheadSMMjml's mj-style.
   function buildLetterheadBadgeRow(tpl) {
     const l = tpl.letterhead;
     const c = l.colors;
     const f = l.footer || {};
     const badges = Array.isArray(f.badges) ? f.badges : [];
     if (!badges.length) return '';
     const cells = badges.map((b, i) => `<td class="lh-badge${i === 0 ? ' lh-badge-first' : ''}" valign="middle" style="padding:0 0 0 20px;"><img src="${escapeHtml(b.url)}" alt="${escapeHtml(b.alt)}" width="${b.width}" height="${b.height}" style="display:block;width:${b.width}px;height:${b.height}px;border:0;font-family:${DEFAULT_FONT};font-size:10px;line-height:1.2;color:${c.muted};" /></td>`).join('\n                    ');
     return `<mj-table padding="0" cellpadding="0" cellspacing="0">
               <tr>
                 <td class="lh-recog-label" align="left" valign="middle" style="font-family:${DEFAULT_FONT};font-size:11px;line-height:1.4;letter-spacing:0.1em;text-transform:uppercase;color:${c.muted};white-space:nowrap;padding:0 16px 0 0;">${escapeHtml(f.recognizedLabel || '')}</td>
                 <td class="lh-recog-badges" align="right" valign="middle" style="padding:0;">
                   <table border="0" cellpadding="0" cellspacing="0" role="presentation" align="right">
                     <tr>
                       ${cells}
                     </tr>
                   </table>
                 </td>
               </tr>
             </mj-table>`;
   }
   ```
   Do not call `isPlaceholderAsset` / `referralImage` here (IDEA-013 Q4).

4. **Wire it into `buildLetterheadSMMjml` (grep `function buildLetterheadSMMjml`).**
   - Add `const badgeRow = buildLetterheadBadgeRow(tpl);`.
   - Directly after the line `<mj-divider padding="32px 0 20px 0" border-width="1px" border-color="${f.ruleColor}" />`, emit `${badgeRow ? '          ' + badgeRow + '\n' : ''}` so an empty row leaves no blank line.
   - In the builder's `mj-style` media query, after the `.lh-pad` rule, add:
     ```
             .lh-recog-label, .lh-recog-badges { display: block !important; width: auto !important; text-align: left !important; }
             .lh-recog-label { padding: 0 0 10px 0 !important; }
             .lh-recog-badges table { float: none !important; }
             .lh-badge { padding-left: 12px !important; }
             .lh-badge.lh-badge-first { padding-left: 0 !important; }
     ```
   - Do not touch `buildLetterheadMjml` or `buildLetterheadHeaderTable`.

5. **Harness, Section 20b (grep `Letterhead layout — buildLetterheadSMMjml`).**
   - Row labelled `Sign-off: Sincerely, / ... and the header logo is the only <img> in the email`:
     - Relabel to `... — the header logo is the only <img> above the footer rule; the footer adds exactly the three badges`.
     - Replace `(m.match(/<img /g) || []).length === 1` with `(m.match(/<img /g) || []).length === 4 && (m.slice(0, m.indexOf('border-color="#E6E2DC"')).match(/<img /g) || []).length === 1`.
     - Keep the other conjuncts.
     - Update the description to mention the badges.
   - Row labelled `REPLACE_ logo renders the "SM logo" placeholder ...`:
     - Replace `!m.includes('<img ')` with `!m.slice(0, m.indexOf('<mj-divider')).includes('<img ') && (m.match(/<img /g) || []).length === 3`.
     - Relabel to say there is no header `<img>` and the three footer badges still render.
     - Keep the logo-link assertion `!m.includes('href="https://www.sweeneymerrigan.com"')`. The case-results href continues with a path, so it does not match.
   - Add three rows after the TASK-060 footer rows:
     - a. `'Recognized by row: muted 11px uppercase letter-spaced label, then Best Lawyers, Super Lawyers and BBB A+ Accredited hotlinked from sweeneymerrigan.com at 99x30, 76x30, 98x30 with explicit width/height and styled alt text, between the rule and the proof line'` — check:
       - `row = m.slice(m.indexOf('border-color="#E6E2DC"'), m.indexOf('Over $84 million'))`
       - for each `[file, alt, w]` in `[['Best-Lawyers-Firm-Logos-300x91.jpg','Best Lawyers',99],['big-Super-Lawyers-Mobile_1588086942-300x119.gif','Super Lawyers',76],['BBB-A-Accreditted-Logo-copy-scaleds-300x92.jpg','BBB A+ Accredited',98]]`, find `` `<img src="https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/${file}" alt="${alt}" width="${w}" height="30" style="display:block;width:${w}px;height:30px;border:0;font-family:${DEFAULT_FONT};font-size:10px;line-height:1.2;color:#6b6b6b;" />` `` in `row` at increasing offsets
       - `(row.match(/<img /g) || []).length === 3`
       - `row.includes('>Recognized by</td>')`, `row.includes('letter-spacing:0.1em;text-transform:uppercase;')`
       - `row.includes('role="presentation" align="right"')`
       - `!lhTpl.letterhead.footer.badges.some(b => isPlaceholderAsset(b.url))`
     - b. `'Narrow screens: under 480px the Recognized by label stacks above the badges, which align left with 12px gaps; compiles with zero MJML warnings'` — check:
       - MJML includes `.lh-recog-label, .lh-recog-badges { display: block !important; width: auto !important; text-align: left !important; }`, `.lh-recog-badges table { float: none !important; }` and `.lh-badge.lh-badge-first { padding-left: 0 !important; }`
       - `const r = compileLh(); r.errors.length === 0 && r.html.includes('class="lh-recog-label"') && r.html.includes('class="lh-recog-badges"') && (r.html.match(/class="lh-badge/g) || []).length === 3`
     - c. `'buildLetterheadBadgeRow: empty or missing badges emits \'\' and the builder renders no Recognized by row; the rule, proof line and legal block still render'` — check:
       - `const none = { ...lhTpl, letterhead: { ...lhTpl.letterhead, footer: { ...lhTpl.letterhead.footer, badges: [] } } }; const missing = { ...lhTpl, letterhead: { ...lhTpl.letterhead, footer: { ...lhTpl.letterhead.footer, badges: undefined } } };`
       - `buildLetterheadBadgeRow(none) === '' && buildLetterheadBadgeRow(missing) === ''`
       - `const m = lhMjml(none); !m.includes('Recognized by') && (m.match(/<img /g) || []).length === 1 && m.includes('border-color="#E6E2DC"') && m.includes('Over $84 million') && m.includes('{{{unsubscribe}}}') && compileLh(none).errors.length === 0`
   - Leave Section 20c unchanged.

6. **Run the harness** over http://127.0.0.1:8080 (Ctrl+Shift+T), before and after the docs step. Zero FAIL in every section. Record the total (expected: TASK-060's total + 3 Section 20b rows + 1 Section 16 anchor row for `function buildLetterheadBadgeRow`; report the observed number).

7. **Manual rendering checks (record results in the done report).**
   - (a) Desktop preview with SM: label left, three badges right on one row, 30px high, between the rule and the proof line.
   - (b) Mobile preview (375px): label above the badges, badges left-aligned on one line, and `document.getElementById('preview').contentDocument.documentElement.scrollWidth <= 375`.
   - (c) DevTools Network → block request URL pattern `*sweeneymerrigan.com/wp-content*`, reload the preview: each badge box stays 30px high and shows its alt text in muted small sans; the row height does not collapse. Remove the block afterwards.
   - (d) Confirm the three URLs load (200) when not blocked; if any fails, report it. Do not change the URL.

8. **LR v2 diff.** Recapture LR v2 View HTML with the same inputs to `<scratchpad>/lrv2-after-061.html`. `cmp` against `lrv2-before-061.html` must report no differences.

9. **Docs (same commit).**
   - **README.md, `letterhead` bullet (the one TASK-060 extended with `footer`).** Add:
     - `recognizedLabel`: the muted uppercase label.
     - `badges`: an array of `{ url, alt, width, height }`, rendered right-aligned 30px tall after the rule. Set `width` to the file's own aspect ratio at 30px so Outlook desktop does not render natural size. The URLs are plain hotlinks with no `REPLACE_` placeholder handling; swapping to SendGrid CDN copies is a config-only edit. An empty or missing array drops the row.
   - **README.md, SM paragraph (`sweeneyMerrigan uses layout: 'letterheadSM'`).** Add the "Recognized by" row (Best Lawyers, Super Lawyers, BBB A+ Accredited, hotlinked from sweeneymerrigan.com; move to the SendGrid CDN before production sends) between the rule and the proof line, and note it stacks under the label on phones.
   - **ARCHITECTURE.md line 25 (Template configs bullet), in the `'letterheadSM'` sentence TASK-060 added.** Add "a 'Recognized by' badge row (from `footer.recognizedLabel` / `footer.badges`, built by the pure `buildLetterheadBadgeRow(tpl)`, grep `function buildLetterheadBadgeRow`)" to the list of in-card footer parts.
   - **CHANGELOG.md.** Insert a new top entry:
     - Heading: `## 2026-10-13 — Added: Sweeney Merrigan "Recognized by" badge row`
     - One-line summary, ending "Lerner & Rowe v2 and other templates are unchanged."
     - `### Added` bullets:
       - the row, with its position and look
       - `buildLetterheadBadgeRow`
       - the `footer.recognizedLabel` / `footer.badges` config with explicit widths 99/76/98 at 30px and alt-text styling
       - hotlinked URLs, CDN swap later as a config-only edit, no placeholder handling
       - the 480px stack rule (an addition beyond the reference snippet, because the 461px row would overflow a 375px phone)
     - `### Changed` bullets:
       - two Section 20b rows updated for the badge `<img>`s, 3 new rows
       - "The harness now has N rows (...)"
       - docs updated
       - "The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is NOT refreshed in this change; it is refreshed at zip/release time."

10. **Commit.** Commit `index.html`, `CHANGELOG.md`, `ARCHITECTURE.md` and `README.md` in one commit (`feat(TASK-061): ...`). Do not touch `EmailBuilder-Mac/index.html`.

## Acceptance Criteria

1. Badge config present with the exact URLs, alts and 99/76/98 x 30 sizes, and no placeholder handling. PASS = Recognized-by row green.
2. `buildLetterheadBadgeRow` markup exactly as specified; returns `''` for empty or missing badges. PASS = Recognized-by row and empty-badges row green.
3. The row sits between the rule and the proof line; the TASK-060 footer rows stay green.
4. The 480px stack rule and classes are present; the 375px mobile preview has `scrollWidth <= 375` with the label above the badges. PASS = Narrow-screens row green plus the manual measurement recorded.
5. `<img>` count rows updated and green: 1 above the rule, 4 total, and 3 with a REPLACE_ logo.
6. Zero MJML warnings, zero harness FAIL over http, LR v2 View HTML byte-identical across the task.
7. Desktop look and blocked-image degradation verified manually and recorded.
8. The CHANGELOG top entry dated 2026-10-13 names `buildLetterheadBadgeRow`, gives the row count and has the Mac-snapshot note.
9. README documents `recognizedLabel` and `badges`; ARCHITECTURE carries the `function buildLetterheadBadgeRow` anchor.
10. `EmailBuilder-Mac/index.html` is untouched.

## Test Strategy

All tests are Ctrl+Shift+T harness rows in `index.html`, Section 20b, run over http so Section 16 doc-anchor rows run.
- **Two existing rows updated:** the logo-is-the-only-`<img>` row now counts above the rule (1) and in total (4); the REPLACE_ logo row now asserts no `<img>` in the header slice and exactly 3 overall.
- **Three new rows:** (a) exact badge-row markup and position; (b) narrow-screen CSS plus compiled classes and zero warnings; (c) empty and missing `badges` drop the row while the rest of the footer renders. Row (c) uses a spread-forced template, the same pattern as the REPLACE_ logo row.
- **Manual-only checks:** the mobile overflow measurement and blocked-image rendering need a real layout engine and a network block; their results go in the done report.

## Hardest Decision

**Whether to add a narrow-screen rule the snippet does not have.** As specified, the row is about 128px of label plus 99+76+98 px of badges plus 3x20px gaps, roughly 461px. On a 375px phone with the 20px `.lh-pad` side padding, the content width is about 335px. A non-wrapping label and fixed-width images would force the card wider than the viewport, a regression visible immediately in the app's own mobile preview.

Under 480px the rule stacks the label above the badges and trims the gaps to 12px (first 0): 99+76+98+24 = 297px, which fits even a 360px phone (320px content). It lives only in `buildLetterheadSMMjml`'s `mj-style`. Desktop output keeps the snippet's markup and spacing exactly, and Outlook desktop ignores the media query. Clients without media-query support (some non-Gmail accounts in the Gmail app) fall back to the snippet's behaviour, no worse than following it verbatim.

## Rejected Alternatives

- **Follow the snippet verbatim (no responsive rule).** Known overflow at phone widths. I would revert to this if the user rejects any deviation from the snippet.
- **Fluid images (`width:100%;max-width:Npx;height:auto`, as `referralImage(..., fluid)` does).** Shrinking three badges inside a nowrap row still overflows with the label; it also defeats the explicit-width decision for Outlook (Q3).
- **`mj-raw` for the row.** Inside `mj-column`, `mj-raw` is emitted without the `<tr><td>` wrapper, giving a `<table>` directly in a `<tbody>`. `mj-table` matches the existing `buildLetterheadHeaderTable` pattern and compiles cleanly.
- **Running badge URLs through `isPlaceholderAsset`.** Explicitly rejected by the user (Q4).

## Lowest Confidence Area

- **Real-client rendering.** The `align="right"` nested table and the `display:block` td stacking are standard techniques but untested in Outlook desktop, Gmail app and iOS Mail without a test send.
- **Hotlink reliability.** The sweeneymerrigan.com hotlinks may be blocked, slow or hotlink-protected; the snippet itself says to move them to the SendGrid CDN before sending. The plan only verifies they load from the dev machine.
- **Label width.** The ~128px "RECOGNIZED BY" label width is an estimate (Arial 11px uppercase plus 0.1em tracking). The desktop row has about 75px of slack at 536px, so a font substitution is unlikely to wrap, but it is unmeasured.
