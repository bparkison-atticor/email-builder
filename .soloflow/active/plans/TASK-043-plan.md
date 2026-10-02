---
id: TASK-043
idea: IDEA-008
status: approved
created: 2026-10-02T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - README.md
  - CHANGELOG.md
  - CODE-PATTERNS.md
files_readonly:
  - ARCHITECTURE.md   # verified: no Major Components / Data Model bullet describes link color; nothing to correct
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-008.md
acceptance_criteria:
  - criterion: "richTextToMjText's URL-link default is #0000ee, not the brand accent"
    verification: "grep -n \"linkColor || tpl.ctaBackgroundColor\" index.html returns 0 matches; grep -n \"const urlLinkColor = linkColor || '#0000ee';\" index.html returns exactly 1 match; grep -n \"const phoneLinkColor = linkColor || '#0000ee';\" index.html still returns exactly 1 match"
  - criterion: "Signature and every call site are unchanged (tpl retained)"
    verification: "grep -n 'function richTextToMjText(html, tpl, opts = {})' index.html returns 1 match; `git diff -U0 -- index.html | grep -E '^[-+][^/]*richTextToMjText\\('` (against the pre-task HEAD) prints nothing"
  - criterion: "Body-copy URL links emit color:#0000ee regardless of brand"
    verification: "Serve the app (python -m http.server 8080 --bind 127.0.0.1), pick Parrish DeVaughn (PDV) - ENG - Promotional (ctaBackgroundColor #ED1C24), insert a URL link in Body above CTA and in Body below CTA, open View HTML: both anchors carry style=\"color:#0000ee;text-decoration:underline;\" and target=\"_blank\", and the HTML has no #ED1C24 outside the mj-button / CTA button background. Repeat with NDC WK - ENG - Referral: a URL link in either body editor carries color:#0000ee (previously #1B2A47)."
  - criterion: "linkColor override still wins; microcopy and callout-note links stay muted"
    verification: "In the PDV template, a URL link in CTA microcopy renders with color:#6b6b6b and no #0000ee in that block; Ctrl+Shift+T rows 'linkColor overrides the default link-blue on a URL link', 'linkColor overrides the phone-blue pass on a manually-inserted phone link', 'linkColor colours auto-linked phone numbers too (opt-in only)', 'Muted URL link: default link-blue is overridden', 'Muted manual phone link: phone-blue is overridden', 'Muted auto-linked phone: creation-time blue is overridden' all PASS"
  - criterion: "Byte-parity fixture updated and a default-color lock fixture added"
    verification: "grep -c 'color:#ED1C24' index.html returns 0; the 'Byte-parity: bold + link' row's expected literal contains style=\"color:#0000ee;text-decoration:underline;\" target=\"_blank\"; a RICHTEXT_OVERRIDE_FIXTURES row labelled 'Default URL link is standard blue #0000ee, not tpl.ctaBackgroundColor (IDEA-008)' exists and PASSes"
  - criterion: "Strengthened override fixtures no longer assert the dead brand-accent default"
    verification: "The two fixtures previously labelled 'linkColor overrides the brand-accent pass on a URL link' and 'Muted URL link: brand-accent colour is overridden' now check `!out.includes('#0000ee')` (in addition to `out.includes('color:#6b6b6b')`); grep -niE \"brand[- ]accent\" index.html returns 0 matches"
  - criterion: "Stale production comments are corrected"
    verification: "grep -n 'intentionally left unstyled in body copy' index.html returns 0; grep -n 'body-copy link color, as it does for every brand' index.html returns 0; grep -n 'Brand color + target' index.html returns 0"
  - criterion: "Full self-test harness is green, including the anchor-drift guard"
    verification: "Served over http://127.0.0.1:8080, Ctrl+Shift+T shows every row PASS, including all Section 14 (richTextToMjText) and Section 15 (CTA microcopy) rows and every Section 16 'Documentation anchor drift guard' row (README.md, CODE-PATTERNS.md, ARCHITECTURE.md, CLAUDE.md floors plus 'README documents every key used by the templates map')"
  - criterion: "README reflects the new behavior per the answered open questions"
    verification: "grep -n 'also used to style links in body copy' README.md → 0; grep -n 'brand accent color body-copy links use' README.md → 0; grep -n 'CTA brand color' README.md → 0; grep -n 'brand-colored' README.md → 0; grep -n '#0000ee' README.md returns ≥2 matches (body-copy notes bullet + microcopy bullet); line for `ctaBackgroundColor` reads only as the CTA button fill"
  - criterion: "CODE-PATTERNS.md richTextToMjText / buildMicrocopyBlock entries reflect the new default"
    verification: "grep -niE \"brand[- ]accent|brand's link color\" CODE-PATTERNS.md returns 0; CODE-PATTERNS.md contains the anchor grep `const urlLinkColor` (verify with grep -n 'grep `const urlLinkColor`' CODE-PATTERNS.md → 1); the Signature bullet states tpl is retained but currently unread"
  - criterion: "Dated CHANGELOG entry ships in the same change"
    verification: "CHANGELOG.md's first '## ' heading is dated 2026-10-02 and its body names: URL links in body copy now #0000ee instead of tpl.ctaBackgroundColor, both layouts affected (PDV-style red and referral navy → blue), linkColor override unchanged (microcopy, referral callout note), richTextToMjText signature unchanged with tpl retained, and the Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True (or `cmp -s index.html EmailBuilder-Mac/index.html` exits 0)"
depends_on: []
estimated_complexity: low
epic: null
test_strategy:
  needed: true
  justification: "Changes default link-color behavior in a shared helper with byte-parity guarantees; the in-app Ctrl+Shift+T harness is the project's only test surface and its fixtures assert the old color."
  targets:
    - behavior: "Byte-parity: default body-copy URL link emits color:#0000ee (RICHTEXT_TPL keeps ctaBackgroundColor #ED1C24, proving it is ignored)"
      test_file: "index.html"
      type: unit
    - behavior: "New override-section lock: opts omitted → URL link has color:#0000ee and no #ED1C24"
      test_file: "index.html"
      type: unit
    - behavior: "linkColor override on URL link must replace #0000ee (check flipped from #ED1C24 to #0000ee)"
      test_file: "index.html"
      type: unit
    - behavior: "buildMicrocopyBlock muted URL link must not contain #0000ee (check flipped from #ED1C24)"
      test_file: "index.html"
      type: unit
    - behavior: "Documentation anchor drift guard stays green after README/CODE-PATTERNS edits and the new `const urlLinkColor` anchor"
      test_file: "index.html"
      type: integration
---

# Body-copy links emit explicit #0000ee instead of the brand accent

## Objective

Stop `richTextToMjText` from coloring body-copy URL links with the brand's `tpl.ctaBackgroundColor`. Every body-copy link (URL links, manual phone links, auto-linked phones) must emit `color:#0000ee;text-decoration:underline;`, in both the standard and referral layouts. The `linkColor` opt-in override must keep winning, so CTA microcopy and referral callout-note links stay muted. Ship the matching fixture, comment, README, CODE-PATTERNS and CHANGELOG corrections and the Mac snapshot refresh in the same change, per the project's docs-with-behavior convention.

## Implementation Steps

0. **Pre-flight: clean tree gate.** Run `git status --porcelain -- index.html EmailBuilder-Mac/index.html README.md CHANGELOG.md CODE-PATTERNS.md`. If any line is printed, STOP and report BLOCKED. The message: "Pre-existing uncommitted work (NDC WK Referral template, CHANGELOG 2026-09-29 entry) is in files this task owns; commit it first so TASK-043's commit contains only IDEA-008 changes." Do not revert, stash or commit that work yourself. (ARCHITECTURE.md and .vscode/settings.json being dirty does not block: this task does not touch them.) Then confirm the snapshot is in sync before editing: `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash`. Record the result for step 9.

1. **Change the default (index.html, inside `function richTextToMjText`).** Replace exactly
   `const urlLinkColor = linkColor || tpl.ctaBackgroundColor;`
   with
   `const urlLinkColor = linkColor || '#0000ee';`
   Leave `const phoneLinkColor = linkColor || '#0000ee';` and both `querySelectorAll` passes byte-identical. Keep both variable names. Do not merge them; `const urlLinkColor` becomes a doc anchor in step 7.

2. **Keep `tpl`, note why.** Do not change the signature line `function richTextToMjText(html, tpl, opts = {}) {` or any call site. Add a one- or two-line `//` comment directly above the declaration. It should say that `tpl` is currently unread (no `tpl.*` key is read since IDEA-008 dropped the brand-accent link default) and is kept so the call sites and harness fixtures keep the `(html, tpl, opts)` shape. Do not quote any doc grep needle verbatim in this comment (no `function richTextToMjText`, no `const urlLinkColor`). The Section 16 guard forbids needle literals in production comments.

3. **Correct the comments in `richTextToMjText`:**
   - Opts line: change `// when set, overrides the brand-accent + phone-blue link passes` to say it overrides the default `#0000ee` link-blue on every anchor (URL links, manual phone links, auto-linked phones).
   - The block that begins `// Brand color + target="_blank" only for non-phone links.`: rewrite the first sentence to say every anchor gets standard link-blue `#0000ee` unless `linkColor` is set, and `target="_blank"` is added only for non-phone links. Keep the rest of the block (the Quill Link blot `target`/`rel` explanation) intact.
   - Replace the stale `// Auto-linked phones are intentionally left unstyled in body copy (they / inherit the client's default link colour). A caller that specifies / linkColor wants EVERY anchor muted, including these.` with: auto-linked phones already carry `color:#0000ee` from `autoLinkPhones()` at creation, so no default pass is needed; a caller that specifies linkColor wants EVERY anchor muted, including these.

4. **Correct the other stale production comments in index.html:**
   - Above `function buildMicrocopyBlock`: `Links are muted rather than brand-accent` becomes `Links are muted rather than standard link-blue`.
   - `ndcWkReferral` entry: replace `// No CTA button in this layout — ctaBackgroundColor still sets the` / `// body-copy link color, as it does for every brand.` with a comment saying there is no CTA button in this layout. `ctaBackgroundColor` is unused here and kept so every brand entry carries the same keys. Do not change the value.

5. **Update harness fixtures (index.html, inside `renderTestHarness`):**
   - `RICHTEXT_PARITY_FIXTURES` row `'Byte-parity: bold + link'`: change only `color:#ED1C24` to `color:#0000ee` in `expected`. After the harness run in step 8, confirm the row PASSes, i.e. the actual output matches byte-for-byte. Do not adjust anything else in the literal.
   - Keep `const RICHTEXT_TPL = { ctaBackgroundColor: '#ED1C24' };` and `ITALIC_TPL` / `MICROCOPY_TPL` unchanged. Add a one-line comment above `RICHTEXT_TPL` saying `#ED1C24` is deliberately retained: the parity rows prove body-copy links ignore `tpl.ctaBackgroundColor` (IDEA-008).
   - `RICHTEXT_OVERRIDE_FIXTURES`: insert a new row immediately before the `linkColor` URL fixture:
     `{ label: 'Default URL link is standard blue #0000ee, not tpl.ctaBackgroundColor (IDEA-008)', html: '<p><a href="https://x.test">c</a></p>', opts: {}, check: out => out.includes('style="color:#0000ee;text-decoration:underline;"') && !out.includes('#ED1C24'), description: 'With no linkColor, ordinary links must take the standard #0000ee link-blue even though RICHTEXT_TPL carries a red ctaBackgroundColor — the brand accent no longer colours body-copy links.' }`
   - The fixture labelled `'linkColor overrides the brand-accent pass on a URL link'`: relabel it `'linkColor overrides the default link-blue on a URL link'`. Change `check` to `out => out.includes('color:#6b6b6b') && !out.includes('#0000ee') && !out.includes('#ED1C24')`. Change `description` to `'opts.linkColor must override the #0000ee default for ordinary links, not merely supplement it.'`
   - `MICROCOPY_BLOCK_FIXTURES` row `'Muted URL link: brand-accent colour is overridden'`: relabel it `'Muted URL link: default link-blue is overridden'`. Change `check` to `out => out.includes('color:#6b6b6b') && !out.includes('#0000ee') && !out.includes('#ED1C24')`. Change `description` to `'Links inside microcopy must render muted, not in the standard #0000ee link-blue body-copy links use.'`
   - Leave the phone-override and auto-linked-phone override fixtures unchanged. They already assert `!out.includes('#0000ee')`.

6. **README.md:**
   - "Body copy editor notes" bullet starting `Links in output are automatically styled with the template's CTA brand color`: rewrite the lead so every body-copy link is styled standard link-blue (`#0000ee`, underlined) regardless of brand template. URL links also get `target="_blank"`; phone links (auto-linked and manually inserted via the Phone segment) get no `target`/`rel`. Keep the remainder, including the anchor grep `a[data-link-type="phone"]`, verbatim.
   - Microcopy bullet: `**Links inside microcopy stay muted gray**, not the standard link-blue (`#0000ee`) body-copy links use. Auto-linked phone numbers are muted here too.`
   - Templates schema: `` `ctaBackgroundColor` — brand hex for the CTA button fill ``. Remove the parenthetical, and keep `ctaBackgroundColor` as inline code (Section 16's README-keys row depends on it).
   - Output format bullet: change `muted rather than brand-colored` to `muted gray rather than the standard link-blue used in body copy`.

7. **CODE-PATTERNS.md:**
   - `richTextToMjText` **Use it for:** change `applies the brand's link color` to say it stamps standard link-blue (`#0000ee`) on every anchor unless `linkColor` overrides it.
   - **Signature:** in the `linkColor` description, change `overrides both the brand-accent link pass and the phone-link pass` to `overrides the default #0000ee on every anchor class`. Append one sentence: `tpl` is currently unread inside the function but is retained so call sites and fixtures keep their shape (IDEA-008).
   - **Anchor attribute contract:** change `gain the brand-accent color and target="_blank"` to `gain color:#0000ee (or linkColor) and target="_blank"`. Cite the deciding construct by adding the anchor grep `const urlLinkColor` per the "Behavioral claims must cite the deciding construct" convention. Keep both existing selector anchors verbatim.
   - `buildMicrocopyBlock` **Use it for:** change `so links don't take the brand accent` to `so links don't take the default #0000ee link-blue`.

8. **Run the harness.** Serve with `python -m http.server 8080 --bind 127.0.0.1`, open `http://127.0.0.1:8080/`, press Ctrl+Shift+T. Every row must PASS, including Section 16 (it fetches the docs over HTTP, so it SKIPs from file://, and SKIP is not acceptable). Then do the manual checks from the acceptance criteria: a PDV body link, a PDV microcopy link, and a referral-template body link in View HTML.

9. **Refresh the Mac snapshot.** If step 0 showed the files byte-identical, copy root `index.html` over `EmailBuilder-Mac/index.html` and re-run the hash comparison (must be True). If step 0 showed divergence, apply steps 1-5 to the snapshot by hand instead of copying, and report the pre-existing divergence as a finding. Do not silently overwrite it.

10. **CHANGELOG.md.** Insert a new top entry above `## 2026-09-29`: `## 2026-10-02 — Changed: body-copy links are standard link-blue (#0000ee)` with a `### Changed` list covering:
    - URL links in body copy now emit `color:#0000ee` instead of the brand's `ctaBackgroundColor`. Output changes for every brand, e.g. PDV red `#ED1C24` and referral navy `#1B2A47` both become `#0000ee`. Phone links were already `#0000ee`.
    - `linkColor` override is unchanged: microcopy and the referral callout note stay muted.
    - `richTextToMjText(html, tpl, opts)` signature is unchanged; `tpl` is retained but now unread.
    - Harness: parity fixture updated, default-blue lock added, override fixtures now assert against `#0000ee`.
    - README and CODE-PATTERNS wording corrected; ARCHITECTURE.md needed no change.
    - "Applied to the `EmailBuilder-Mac/` snapshot copy as well."

11. Commit as `feat(TASK-043): body-copy links default to #0000ee instead of brand accent`, touching only the five owned files.

### Invariants: do not violate
- `target="_blank"` on URL links, the `target`/`rel` stripping on manual phone links, underline styling, and anchor attribute order are unchanged.
- The CTA `mj-button` `background-color="${tpl.ctaBackgroundColor}"`, the `ctaPreviewBtn` styling, and template-hardcoded footer links (`#00b18b`, `#6b6b6b`) are untouched.
- `autoLinkPhones()` is not edited.

## Acceptance Criteria

1. Default is blue: line 1924's replacement exists; `linkColor || tpl.ctaBackgroundColor` is gone. PASS = greps as specified; FAIL = any match remains.
2. Signature/call sites unchanged. PASS = diff shows no non-comment `richTextToMjText(` line added or removed.
3. Body-copy URL links are `#0000ee` in both layouts (PDV and NDC WK Referral). PASS = View HTML shows it; FAIL = any brand color on a body-copy anchor.
4. The override still wins: microcopy and callout-note links stay muted; the six override rows PASS.
5. The parity literal is updated and the default-blue lock fixture is present and PASSing.
6. The override fixtures no longer test the dead `#ED1C24` default alone; no "brand-accent" or "brand accent" text remains in index.html.
7. Stale production comments are corrected (three greps return 0).
8. The full Ctrl+Shift+T harness is green over HTTP, including Section 16.
9. README: the four stale phrases are gone and `#0000ee` is documented.
10. CODE-PATTERNS: no "brand accent" or "brand's link color"; the `const urlLinkColor` anchor is present; the tpl-retained note is present.
11. A CHANGELOG 2026-10-02 entry is at the top with the listed content.
12. The Mac snapshot hash equals the root hash.

## Test Strategy

All tests are in-app harness fixtures in `index.html` (`renderTestHarness`, Sections 14 and 15) plus the Section 16 anchor-drift guard. Update the `'Byte-parity: bold + link'` expected literal (one hex swap), add one `RICHTEXT_OVERRIDE_FIXTURES` lock row for the default color, and flip the two URL-link override checks from `!includes('#ED1C24')` to `!includes('#0000ee') && !includes('#ED1C24')`. Keep `RICHTEXT_TPL`'s red `ctaBackgroundColor`; it is what makes the parity row prove the accent is ignored. No mocking needed. Run the harness over HTTP so Section 16 executes rather than SKIPs.

## Hardest Decision

Whether to block on the uncommitted referral work. The five owned files carry an unrelated, uncommitted template launch. Editing on top of it is technically harmless, but a whole-file commit would credit the NDC WK Referral template to a link-color task, and partial hunk staging by an agent is error-prone. Step 0 gates on a clean tree and does not try to untangle it. The cost is one human commit before dispatch.

Second: refreshing the Mac snapshot inside the task. TASK-042 and every recent template entry did this, and leaving it for zip time would ship a snapshot whose harness fixtures disagree with its own docs.

## Rejected Alternatives

- **Drop `tpl` from the signature.** Rejected by the user's answer. It would touch seven call sites and three fixture runners and trigger the signature-change docs rule.
- **Introduce a shared `DEFAULT_LINK_COLOR` constant used by `autoLinkPhones` and `richTextToMjText`.** It would be cleaner, but it widens the diff into `autoLinkPhones` for zero output change. Revisit if a later task makes the default configurable.
- **Merge `urlLinkColor`/`phoneLinkColor` into one variable.** Rejected to keep a one-line behavioral diff and a stable, self-describing doc anchor.
- **Leave the `#ED1C24` override checks as they are.** Rejected: they would pass without testing anything, because the default can no longer produce `#ED1C24`.
- **Copy the snapshot without checking parity first.** Rejected: an unnoticed pre-existing divergence would be overwritten silently.

## Lowest Confidence Area

- Step 0 could block the sprint if the orchestrator expects to commit the referral work some other way. Confirm with the user before dispatch.
- Section 16 has an ANCHOR_FLOORS check. Adding a `const urlLinkColor` anchor only raises CODE-PATTERNS' count (floor 18), so it cannot fail the floor. However, a production comment that accidentally quotes `const urlLinkColor` would make the needle pass trivially. Step 2 forbids that.
- Snapshot parity was checked by the orchestrator at refinement time (`cmp -s` → in sync); Step 0's hash comparison is the authoritative check at execution time.
