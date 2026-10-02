---
id: IDEA-008
type: FEATURE
status: answered
created: 2026-10-02T00:00:00Z
epics: [richtext-output-fidelity]
slices:
  - title: "Body-copy links emit explicit #0000ee instead of brand accent"
    description: "In `richTextToMjText` (index.html ~1802-1948), change the URL-link default from `tpl.ctaBackgroundColor` to the hard-coded `#0000ee` (line ~1924: `const urlLinkColor = linkColor || tpl.ctaBackgroundColor;`), so URL links, manually-inserted phone links, and auto-linked phones in the body-above and body-below editors (standard layout via index.html ~2096-2097, referral layout via ~2257 and ~2279) all emit `color:#0000ee;text-decoration:underline;`. The `linkColor` opt-in override (used by `buildMicrocopyBlock` ~2003 and the referral callout note ~2211/2217) must continue to win, so microcopy and callout-note links stay muted. Update byte-parity and linkColor self-test fixtures, correct the stale comment near ~1941, add a dated CHANGELOG.md entry, correct the affected ARCHITECTURE.md bullet, fix README.md wording, and refresh the EmailBuilder-Mac/index.html snapshot."
    value_statement: "Marketers get consistent, predictable standard-blue links in body copy regardless of brand template, with no automatic brand recoloring, in one small, independently shippable change."
open_questions:
  - question: "Should `ctaBackgroundColor` remain documented as 'also used to style links in body copy' in README.md, or should that parenthetical be removed now that the field only drives the CTA button?"
    context: "README.md line ~138 describes `ctaBackgroundColor` as 'brand hex for the CTA button fill (also used to style links in body copy)'. After this change that clause is false. Per project CLAUDE.md, behavior changes ship with doc corrections in the same commit."
    candidates:
      - "Remove the parenthetical; ctaBackgroundColor only drives the CTA button"
      - "Leave README untouched and fix only CHANGELOG/ARCHITECTURE"
    answer: "Remove the parenthetical; ctaBackgroundColor only drives the CTA button"
  - question: "Should the existing README line ~58 ('Links inside microcopy stay muted gray, not the brand accent color body-copy links use') be reworded to say body-copy links are standard blue?"
    context: "That sentence presumes body-copy links use the brand accent; after the change it is inaccurate even though microcopy behavior is unchanged."
    candidates:
      - "Reword to contrast muted microcopy links with standard-blue body-copy links"
      - "Drop the contrast clause entirely"
    answer: "Reword to contrast muted microcopy links with standard-blue body-copy links"
  - question: "Should the unused `tpl` dependency for link color be removed from `richTextToMjText`, or is `tpl` still needed for other passes?"
    context: "After the change, the link passes no longer read `tpl.ctaBackgroundColor`. `tpl` may still be used elsewhere in the function; whether to simplify the signature is a refiner/implementation call. Per CLAUDE.md, a changed shared-helper signature requires a CHANGELOG/ARCHITECTURE update. Orchestrator check: `tpl.ctaBackgroundColor` at ~1924 is the ONLY `tpl.` read inside richTextToMjText, so the parameter becomes fully unused."
    candidates:
      - "Keep the tpl parameter (unused) to avoid touching every call site and fixture"
      - "Drop tpl from the signature and update all callers + fixtures"
    answer: "Keep the tpl parameter (unused) to avoid touching every call site and fixture"
assumptions:
  - assumption: "Phone links (manual and auto-linked) already emit #0000ee, so the only observable output change in body copy is URL links changing from the brand accent (e.g. #ED1C24) to #0000ee."
    confidence: high
    validation: "Codebase check: index.html ~1925 (`phoneLinkColor = linkColor || '#0000ee'`) and autoLinkPhones at ~1707 stamping color:#0000ee at creation."
  - assumption: "Existing byte-parity and linkColor self-test fixtures that hard-code `#ED1C24` for body-copy links (e.g. 'Byte-parity: bold + link' at ~3771) need expected strings updated to #0000ee. The linkColor-override fixtures (~3808-3826, ~3926, ~3939) assert `!out.includes('#ED1C24')` with a muted color and should still pass, but should be re-run."
    confidence: medium
    validation: "Run the in-app self-test (Ctrl+Shift+T) after the change and inspect failing fixtures. RICHTEXT_TPL (~3766), ITALIC_TPL (~3717) and MICROCOPY_TPL (~3891) all use ctaBackgroundColor #ED1C24."
  - assumption: "Template-hardcoded footer links (kellerpostman.com #00b18b, Unsubscribe #6b6b6b) and the CTA button background color are untouched, since they do not flow through the `richTextToMjText` link passes."
    confidence: medium
    validation: "Grep template definitions in index.html (~1233, ~1255) and the footer markup to confirm those links are literal MJML, not routed through richTextToMjText. The footer link literals were not verified in this extraction."
  - assumption: "The comment near ~1941 ('Auto-linked phones are intentionally left unstyled in body copy') is stale, since autoLinkPhones stamps #0000ee at creation; only the `linkColor` branch actually restyles auto-linked anchors."
    confidence: high
    validation: "Read index.html ~1707-1740 and ~1941-1948; correct the comment during implementation."
  - assumption: "The referral layout's callout note and CTA microcopy are the only callers passing `linkColor`; all other callers (body-above/below in both layouts, referral callout body) pass none and get the new blue default."
    confidence: high
    validation: "Orchestrator check: `bodyOpts` at ~2184 has no linkColor; callout body at ~2211 has no linkColor; only ~2003 (microcopy) and ~2218 (callout note) pass it. Note the referral callout body will therefore also switch to #0000ee if it ever contains a link (it is escaped plain text, so only auto-linked phones apply — already blue)."
  - assumption: "The EmailBuilder-Mac/index.html snapshot must be refreshed from the root index.html before zipping, and the working tree already has uncommitted changes to both files."
    confidence: high
    validation: "Per project CLAUDE.md Layout section and git status (both index.html files modified). Decide whether to refresh within this change or at zip time."
  - assumption: "ARCHITECTURE.md has no explicit bullet describing body-copy link color (grep for accent/#0000ee/ctaBackgroundColor returned nothing), so the ARCHITECTURE correction may be limited to the richTextToMjText bullet if present, or may be a no-op."
    confidence: low
    validation: "Read ARCHITECTURE.md Major Components / Layers and CODE-PATTERNS.md lines ~33-41 (long lines omitted in grep) to find any prose about link coloring; CODE-PATTERNS.md and README.md line 46 contain long matching lines that were not inspected."
research_recommendation: not_needed
research_rationale: "Small change fully grounded in existing code: a one-line default swap in richTextToMjText plus fixture and doc updates, with no external libraries or unknowns."
---

# Stop auto-coloring body-copy links; use default link blue (#0000ee)

## Raw Input

> stopping the builder from auto-coloring inserted links and phone numbers. let's just leave it the default link blue

Clarifications:
- "Default link blue" means explicit `#0000ee` stamped on every body-copy link, same as phones today.
- Scope is body copy only (body above/below CTA, in both the standard and referral layouts). CTA microcopy and referral callout-note links stay muted.
- Template-hardcoded footer links (kellerpostman.com #00b18b, Unsubscribe #6b6b6b) and the CTA button color are untouched.

Synthesis (canonical ask): In body-copy rich text, every link (URL links, manual phone links, auto-linked plaintext phone numbers) emits explicit `color:#0000ee;text-decoration:underline;`. Phones already do this, so the effective change is that URL links stop using the brand accent (`tpl.ctaBackgroundColor`). The `linkColor` opt-in override must keep working exactly as today. Out of scope: footer links, the CTA button background, and `target="_blank"` / underline behavior.

Classification note: FEATURE (enhancement), not BUGFIX. The current brand-accent behavior was intentional design, so this goes through the normal pipeline, not `/sf:bugfix`.

## Grounding

All paths below are in `index.html` unless noted.

- `richTextToMjText(html, tpl, opts)` at line 1802. The `linkColor` opt is documented at line 1807 ("overrides the brand-accent + phone-blue link passes").
- Link passes at lines 1924-1948:
  - 1924: `const urlLinkColor = linkColor || tpl.ctaBackgroundColor;` (the line to change; also the only `tpl.` read in the function)
  - 1925: `const phoneLinkColor = linkColor || '#0000ee';`
  - 1926-1929: `a:not([data-autolinked]):not([data-link-type="phone"])` gets `color:${urlLinkColor};text-decoration:underline;` plus `target="_blank"`
  - 1930-1940: `a[data-link-type="phone"]` gets `phoneLinkColor`, with `target`/`rel` removed
  - 1941-1948: stale comment ("Auto-linked phones are intentionally left unstyled in body copy...") followed by the `if (linkColor)` pass that restyles `a[data-autolinked]`
  - 1915-1923: the explanatory comment block above these passes mentions "Brand color" and "standard-blue", so it will also need adjusting.
- `autoLinkPhones(root)` at line 1707 stamps `color:#0000ee` at creation (line 1736). The tagging of phone links for `richTextToMjText` is at line 1604.
- `buildMicrocopyBlock` at line ~1997 passes `linkColor: color` (line 2003). The comment at ~1995 says "Links are muted rather than brand-accent".
- Referral layout callout: `richTextToMjText` calls at lines 2211 (callout body) and 2217 (callout note), with `linkColor: c.muted` at line 2218. Body copy in the referral layout is at 2257 and 2279 (`bodyOpts`, defined ~2184, no linkColor).
- Standard layout body copy: lines 2096-2097, with no `linkColor`.
- Brand templates define `ctaBackgroundColor: "#ED1C24"` at lines 1233 and 1255.
- Self-test fixtures (Ctrl+Shift+T harness):
  - `ITALIC_TPL` at 3717 and `RICHTEXT_TPL` at 3766, both `{ ctaBackgroundColor: '#ED1C24' }`
  - Line 3771: 'Byte-parity: bold + link' expects `color:#ED1C24` (must change to `#0000ee`)
  - Lines 3808-3826: `linkColor` override fixtures. Line 3811 asserts `!out.includes('#ED1C24')` and should still pass.
  - Line 3891: `MICROCOPY_TPL` with `ctaMicrocopyColor: '#6b6b6b'`. Lines 3926 and 3939 are the microcopy override fixtures.
  - Fixture runners at 3746, 3792, 3866.
- Docs:
  - `README.md` line 58 and line 138 both become inaccurate.
  - README.md line 46 and CODE-PATTERNS.md lines 33/35/41 were flagged as long matching lines and not inspected.
  - `CHANGELOG.md` needs a dated entry.
  - `ARCHITECTURE.md`: check its *Major Components / Layers* bullet on `richTextToMjText` if one exists.
  - `EmailBuilder-Mac/index.html` is a manually refreshed snapshot.

## Slices

### 1. Body-copy links emit explicit #0000ee instead of brand accent

Change the URL-link default in `richTextToMjText` so it is `#0000ee` rather than `tpl.ctaBackgroundColor`, leaving the `linkColor` override precedence intact (`linkColor || '#0000ee'`). Cover:
- URL links inserted via the link dialog or typed
- Manually-inserted phone links (already blue)
- Auto-linked plaintext phone numbers (already blue at creation)

Affected editors: body-above and body-below, in both the standard and referral layouts. Unchanged behavior: microcopy and callout-note links stay muted via `linkColor`; `target="_blank"` on URL links; underline styling.

Supporting work in the same slice:
- Update the 'Byte-parity: bold + link' fixture (~3771) to expect `#0000ee`.
- Re-run the self-test and adjust any other fixtures that assert the brand-accent color on body-copy links.
- Correct the stale comment near ~1941 and the "Brand color" comment near ~1915.
- Add a dated CHANGELOG.md entry.
- Correct README.md lines 58 and 138, and the ARCHITECTURE.md bullet if one exists.
- Refresh EmailBuilder-Mac/index.html.

Value: consistent standard-blue body-copy links independent of brand template, delivered as one small change.

## Open Questions

1. README.md line ~138 says `ctaBackgroundColor` is "also used to style links in body copy". Should the parenthetical be removed? Context: it becomes false, and project convention requires docs to ship with the behavior change.
   **Answer:** Remove the parenthetical; ctaBackgroundColor only drives the CTA button.
2. README.md line ~58 contrasts muted microcopy links with the "brand accent color body-copy links use". How should it be reworded? Context: the contrast premise changes though microcopy behavior does not.
   **Answer:** Reword to contrast muted microcopy links with standard-blue body-copy links.
3. Should `richTextToMjText` be simplified now that its link passes no longer read `tpl.ctaBackgroundColor`? Context: that was the only `tpl.` read in the function, so `tpl` becomes fully unused; a signature change triggers the docs convention.
   **Answer:** Keep the tpl parameter (unused) to avoid touching every call site and fixture.

## Assumptions

- Phone links already emit #0000ee, so the only output change is URL links. Confidence: high.
- Fixtures with `#ED1C24` for body-copy links need updating (at least ~3771); the linkColor-override fixtures should still pass. Confidence: medium.
- Footer links and the CTA button color are untouched because they bypass the `richTextToMjText` link passes. Confidence: medium.
- The comment near ~1941 is stale. Confidence: high.
- Only microcopy (~2003) and the referral callout note (~2218) pass `linkColor`. Confidence: high (verified).
- EmailBuilder-Mac/index.html needs a manual refresh, and both index.html files already have uncommitted modifications. Confidence: high.
- ARCHITECTURE.md may have no link-color prose to correct. Confidence: low.
