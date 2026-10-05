---
id: IDEA-011
type: FEATURE
status: answered
created: 2026-10-05T00:00:00Z
epics: [partner-newsletter]
slices:
  - title: "Gray gutter on KP header and footer"
    description: "Add a hardcoded gutterColor: '#f1f1f1' field to SWEET_JAMES_PARTNER, next to contentWidth. Use it in buildPartnerHeaderMjml and buildPartnerFooterMjml so the area outside the 660px column is gray and the 660px content sections stay white. This matches Sweet James's own structure (mceSection td #f1f1f1 wrapping a max-width:660px white inner cell). The change is likely mj-body background-color=gutterColor, with the mj-sections keeping #ffffff. Check how MJML paints the outer wrapper div, because that is what currently paints white edge to edge."
    value_statement: "The KP header and footer stop reading as a white band bolted onto the Sweet James layout. This is the main visual fix and ships without the sentence redesign."
  - title: "Tinted note panel for the header sentence"
    description: "Replace the 15px ink mj-text over a 1px #C9D0DC bottom border with a note panel. The panel has background #EEF2F7, a 3px #20CE9C left rule, and 14px #0A1D40 text. The partner name (SWEET_JAMES_PARTNER.name) is bolded where it appears in the sentence. The sentence stays escaped through escapeHtml, and bolding must not break the escaping. Use a table-cell border-left (not CSS that Outlook drops). Colors are the user's explicit values, so there is no brand-token decision."
    value_statement: "The 'Keller Postman is sharing this newsletter...' line gets a clear, deliberate treatment that explains the email's origin, and it is Outlook-safe."
  - title: "Harness, docs and snapshot"
    description: "Update the Ctrl+Shift+T assertions that check the kp-partner-header and kp-partner-footer markers and the sentence via escapeHtml(headerSentence). The bolded name will split the escaped sentence, so the includes() check at ~line 5964 needs a new form. Add rows for the gutter color, the panel colors and rule, and no head-style leak. Add a dated CHANGELOG.md entry, correct the affected ARCHITECTURE.md bullet, and refresh the EmailBuilder-Mac/index.html snapshot (the CHANGELOG shows the convention of refreshing it from root)."
    value_statement: "Meets the repo's same-commit documentation rule and keeps the harness green, so the change is guarded against regressions."
open_questions:
  - question: "How should the bolded partner name be produced while the sentence stays escaped and editable as plain text?"
    context: "headerSentence is plain text and currently passes through escapeHtml whole. Bolding the name means splitting on the name or escaping around it. The harness check at ~line 5964 (h.html.includes(escapeHtml(headerSentence))) will fail once <strong> splits the string. The choice also affects what happens if the name is absent from the sentence."
    candidates:
      - "Escape the sentence, then wrap the escaped name in <strong> (no-op if the name is not found)"
      - "Split headerSentence around name, escape each part, join with <strong>escapeHtml(name)</strong>"
      - "Change headerSentence to a headerSentenceHtml field with the markup hardcoded"
    answer: "Escape the sentence, then wrap the escaped name in <strong> (no-op if the name is not found)"
  - question: "Is the user's '600px' request satisfied by keeping the white column at 660px?"
    context: "The user said 600px, but the SJ layout and KP header are 660px (contentWidth). Confirmed during clarification."
    candidates:
      - "Keep 660px (aligned with SJ)"
      - "Use 600px as literally requested"
    answer: "Keep 660px (aligned with SJ). Confirmed at the clarification readiness gate."
  - question: "Should the footer's existing 1px #C9D0DC border-top be kept now that the gutter is gray?"
    context: "The footer section currently has border-top 1px #C9D0DC, and the header section has a bottom border that the note panel replaces. With gray gutters the border may be redundant or may still help separate the footer from SJ's last section."
    candidates:
      - "Keep the footer border-top"
      - "Remove it and rely on the gray/white contrast"
    answer: "Remove it and rely on the gray/white contrast"
  - question: "Should the gray also show behind the white column's top and bottom edges (gutter padding above the header and below the footer)?"
    context: "SJ's sections wrap a white cell in a #f1f1f1 td. Whether the KP header and footer need vertical gray padding to match SJ's section spacing is not specified."
    candidates:
      - "No extra vertical gutter; white column runs flush to the edge of the block"
      - "Add a small gray band (e.g. 8-16px) above the header and below the footer"
    answer: "No extra vertical gutter; white column runs flush to the edge of the block"
assumptions:
  - assumption: "The white band comes from the MJML outer wrapper div painting mj-body background-color edge to edge, because only the body fragment is spliced in via extractMjmlBodyFragment."
    confidence: high
    validation: "Compile the header and footer with mj-body background-color=#f1f1f1 and inspect the output fragment, and view it in the preview iframe next to the SJ fixture."
  - assumption: "The footer is also compiled through a standalone mj-body (buildPartnerFooterMjml), so the same gutter approach works there without changing swapPartnerFooter or the disclaimer slot token."
    confidence: high
    validation: "Check that PARTNER_DISCLAIMER_SLOT is still present after the change (getPartnerFooterHtml already guards this)."
  - assumption: "A table with a td border-left (3px solid #20CE9C) plus background #EEF2F7 renders reliably in Outlook, and MJML mj-text/mj-section can host it (via mj-table or a raw table inside mj-column)."
    confidence: medium
    validation: "Build the panel and compile it, then check the output for MSO conditional markup and inline border styles. Outlook rendering needs a manual check or a Litmus-style test."
  - assumption: "Only the body fragment is spliced, so MJML head styles do not leak into the partner content. The new markup must not depend on head <style> rules."
    confidence: high
    validation: "Existing harness rows for the body-only fragment; add a check that the panel styles are inline."
  - assumption: "The EmailBuilder-Mac snapshot is refreshed by copying root index.html in the same commit, per CHANGELOG precedent."
    confidence: medium
    validation: "CHANGELOG.md lines 9, 35, 48 do this; line 61 shows one change that did not. Confirm with the user."
  - assumption: "Test-fixture expectations at ~lines 5952-5965, 6212-6216, 6606 and 6634 are the only places that depend on header/footer markup shape."
    confidence: medium
    validation: "Re-grep kp-partner-header, kp-partner-footer and headerSentence after the change and run Ctrl+Shift+T."
research_recommendation: not_needed
research_rationale: "The change is confined to two existing MJML builders and a hardcoded config object, with colors and structure already decided by the user; Outlook behavior of table-cell borders is well established."
---

# Partner newsletter header/footer blend and sentence panel

## Raw Input

with the sweet james partner newsletter. the tacked on header should blend better. make the outside the same gray background. but in that 600px content area, it can stay white.

additionally, I think the 'Keller Postman is sharing this newsletter from our partner firm, Sweet James Accident Attorneys.' could use better design treatment. what do you propose.

Clarifications (from the pre-extraction loop):
- The gray-outside / white-content treatment applies to both the header and the footer.
- Gutter gray is hardcoded as #f1f1f1 on SWEET_JAMES_PARTNER (next to contentWidth).
- Header sentence treatment chosen: tinted note panel, background #EEF2F7, 3px green (#20CE9C) left rule, 14px navy (#0A1D40) text, "Sweet James Accident Attorneys" bolded, table-cell border-left for Outlook safety.
- The user said 600px, but SJ's layout and the KP header are 660px; the column stays at 660px.

## Grounding

All paths are in `index.html` unless noted.

- `SWEET_JAMES_PARTNER` (line 1471): holds name, headerTemplateKey, headerSentence (1476), contentWidth 660 (1478), footerLinesHtml, domains and utm. The new gutterColor field goes next to contentWidth.
- `buildPartnerHeaderMjml(tpl, sentence, width)` (1549): standalone MJML with mj-body background-color="#ffffff". The first mj-section has css-class kp-partner-header and holds buildReferralHeaderTable. The second mj-section holds the sentence as a 15px mj-text with border-bottom 1px solid #C9D0DC.
- `extractMjmlBodyFragment` (1572): splices only the `<body>` inner content, so the MJML outer wrapper div carries the white background edge to edge. Head styles are deliberately excluded.
- `getPartnerHeaderHtml` (1585): compiled once and cached.
- `buildPartnerFooterMjml(tpl, width)` (1889): the same mj-body white, with a kp-partner-footer section, border-top 1px solid #C9D0DC, footer lines, the PARTNER_DISCLAIMER_SLOT, and DEFAULT_UNSUBSCRIBE. `getPartnerFooterHtml` (1908) caches it and checks that the slot is present.
- `injectPartnerHeader` (1608): guards against double processing via the /kp-partner-(header|footer)/ regex, so the marker class names must be preserved.
- Harness (Ctrl+Shift+T): header rows around 5917-5965 (`escapeHtml(SWEET_JAMES_PARTNER.headerSentence)` at 5964, `class="kp-partner-header"` at 5965), footer rows around 6014 and 6135-6216, and integration rows around 6606 and 6634.
- Docs: `CHANGELOG.md` has repeated entries noting the `EmailBuilder-Mac/index.html` snapshot refresh. ARCHITECTURE.md bullets (Major Components / Data Model) need correction per project CLAUDE.md.
- Prior idea: `.soloflow/archive/ideas/IDEA-010.md` (partner newsletter mode).
- Project convention: library errors must be humanized (humanizePartnerError already covers the compile-failure paths).

## Slices

1. Gray gutter on KP header and footer. Add gutterColor: '#f1f1f1' to SWEET_JAMES_PARTNER and use it in both builders. The outer area becomes gray, and the 660px sections stay #ffffff. The footer's border-top and the header's bottom separation are reconsidered (see open questions).
2. Tinted note panel for the header sentence. A table-based panel with #EEF2F7 background, 3px #20CE9C left border on the cell, 14px #0A1D40 text, and the partner name bolded. Escaping must be preserved.
3. Harness, docs and snapshot. Update the sentence-presence assertion (it will no longer match a single escaped string if the name is wrapped in `<strong>`). Add rows for the gutter color and panel styling. Add a dated CHANGELOG.md entry, correct ARCHITECTURE.md, and refresh the Mac snapshot.

## Open Questions

1. How should the bolded partner name be produced while keeping the sentence escaped? The harness assertion at ~5964 depends on the answer. Candidates: escape then wrap the name; split and escape each part; or a dedicated HTML field.
   **Answer:** Escape the sentence, then wrap the escaped name in <strong> (no-op if the name is not found).
2. Is keeping the column at 660px (instead of the 600px the user said) acceptable?
   **Answer:** Keep 660px (aligned with SJ). Confirmed at the clarification readiness gate.
3. Keep the footer's border-top 1px #C9D0DC now that the gutter is gray?
   **Answer:** Remove it and rely on the gray/white contrast.
4. Should there be vertical gray padding above the header and below the footer?
   **Answer:** No extra vertical gutter; white column runs flush to the edge of the block.

## Assumptions

- The white band comes from the MJML outer wrapper painting mj-body's background edge to edge. Confidence: high. Validate by compiling with a gray mj-body and inspecting the fragment.
- The footer uses the same standalone mj-body mechanism, so the same fix applies without affecting the disclaimer slot. Confidence: high. Validate: PARTNER_DISCLAIMER_SLOT still present.
- A td border-left plus background renders reliably in Outlook and can be hosted in MJML. Confidence: medium. Validate by inspecting compiled output and testing in Outlook.
- Head styles still do not leak, so panel styling must be inline. Confidence: high. Validate with existing body-only harness rows plus a new check.
- The Mac snapshot is refreshed from root in the same commit. Confidence: medium. Validate with the user (CHANGELOG line 61 is a counterexample).
- Only the harness rows listed in Grounding depend on header/footer markup shape. Confidence: medium. Validate by re-grepping and running Ctrl+Shift+T.
