---
id: TASK-055
idea: IDEA-012
status: approved
created: 2026-10-12T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-012.md
  - C:/Users/brand/Downloads/lerner-rowe-direction-c-card-system.png   # article (top/left/right/compact) and intro letter cards
acceptance_criteria:
  - criterion: "Article and intro letter are registry block types with pure builders"
    verification: "grep -c 'article: {' index.html returns 1 and grep -c 'introLetter: {' index.html returns 1, both inside `const NEWSLETTER_BLOCK_TYPES = {`; grep -c 'function buildNlArticle(tpl, props)' index.html returns 1; grep -c 'function buildNlIntroLetter(tpl, props)' index.html returns 1"
  - criterion: "Image and button helpers exist; images use the documented sizes"
    verification: "grep -c 'function nlImage(url, alt, width, height, label)' index.html returns 1; grep -c 'function nlButton(label, url, tpl, opts = {})' index.html returns 1; grep -c 'nlImage(' index.html returns >= 4 outside the harness, and the builders pass 598, 336 (image top), 268, 179 (left/right) and 600, 338 (intro hero)"
  - criterion: "buildCtaBlock takes an optional align; default output is byte-identical"
    verification: "grep -c 'function buildCtaBlock(cta, tpl, opts = {})' index.html returns 1; the existing row 'buildCtaBlock: off emits ''; phone CTA targets _self…' PASSes unchanged; a new row shows align emitted as ` align=\"left\"` after padding only when set"
  - criterion: "The non-blocking image warning counts blocks rendering a placeholder"
    verification: "grep -cF 'no image —' index.html returns >= 1, inside function newsletterWarnings; harness row 'Newsletter blocks: newsletterWarnings counts blocks with no image…' PASSes"
  - criterion: "New harness section, all rows passing"
    verification: "grep -c \"harnessSection(body, 'Newsletter layout — article and intro letter blocks')\" index.html returns 1, directly after the Section 20e engine section; all 13 rows in the Test Strategy exist and PASS"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including Section 16 doc-anchor rows and the Sweet James fixture section"
  - criterion: "Visual and interaction check"
    verification: "Add an Intro letter and four Articles, one per layout, and fill kicker, headline, body (one bold word plus one link) and button. Leave all image URLs empty. The preview matches Direction C: dashed gray placeholders labelled with their size (600×338 hero, 598×336 top, 268×179 left and right); image-left has the image on the left, image-right on the right; compact has no image. Buttons are yellow with black text, left-aligned in the cards; text-link style shows a bold underlined link with an arrow. #warn says '5 blocks have no image — they show a placeholder in the preview and the copied HTML.'. Pasting an https image URL replaces the placeholder. In the mobile viewport the side-image articles stack. Changing an article to Compact hides its image fields. Removing a card while the link dialog is open from its editor closes the dialog"
  - criterion: "CODE-PATTERNS documents the helpers and the buildCtaBlock change"
    verification: "grep -c 'grep `function nlImage`' CODE-PATTERNS.md returns 1; grep -c 'grep `function nlButton`' CODE-PATTERNS.md returns 1; the `buildCtaBlock` entry's Signature line reads `buildCtaBlock(cta, tpl, opts = {})`, documents `opts.align`, and its Callers line adds nlButton"
  - criterion: "ARCHITECTURE and README list the new block types"
    verification: "The ARCHITECTURE Newsletter layout bullet names Article (image top 598×336, image left / right 268×179, compact), Intro letter (hero 600×338) and the 'N blocks have no image' warning; README's newsletter subsection describes both block types, pasted image URLs, the placeholder, button versus text link, and that a button needs both label and URL"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-12) and names: the article block (four layouts and sizes), the intro letter, nlImage / nlButton, buildCtaBlock opts.align (default output unchanged), the image warning, the harness section with the new total row count, docs, Mac snapshot"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-054]
estimated_complexity: high
epic: newsletter-layout
test_strategy:
  needed: true
  justification: "Adds the two content-bearing block types with layout branching, the placeholder-at-size rule, the per-part omission rule, button href sanitization, a shared-helper signature change and live Quill mounting for rich fields."
  targets:
    - behavior: "Article: four layouts emit the right image size and column order; compact has no image or placeholder"
      test_file: "index.html"
      type: unit
    - behavior: "Empty image URL gives the dashed placeholder at block size; a real URL gives an escaped img"
      test_file: "index.html"
      type: unit
    - behavior: "Omission: empty kicker, headline, body or link parts drop out; a button needs label and URL; text-link style; javascript: href becomes #"
      test_file: "index.html"
      type: unit
    - behavior: "Intro letter: hero 600x338, eyebrow, 30px headline, two rich paragraphs"
      test_file: "index.html"
      type: unit
    - behavior: "buildCtaBlock opts.align is appended only when set; the default pin stays"
      test_file: "index.html"
      type: unit
    - behavior: "newsletterWarnings image count; live editor count in nlEditors after render and remove"
      test_file: "index.html"
      type: integration
---

# Newsletter blocks: Article (four layouts) and Intro letter

## Objective

Add the two block types that carry most of a monthly issue.
- **Article** is one block with a `layout` setting:
  - image on top, 598×336
  - image left, 268×179
  - image right, 268×179
  - compact, no image

  Its fields are kicker, headline, rich-text body, and an optional button or bold text link. A button renders only when both label and URL are set.
- **Intro letter** has a 600×338 hero, an eyebrow, a 30px headline and two rich-text paragraphs.
- Image URLs are pasted. An empty URL renders the dashed placeholder at block size in both preview and output, and adds a non-blocking "N blocks have no image" line to `#warn`.
- Buttons reuse `buildCtaBlock` through a new optional `opts.align` (left in cards). The default output stays byte-identical.

## Implementation Steps

0. **Pre-flight gates.** Same as TASK-053 step 0.

1. **`buildCtaBlock` align (grep `function buildCtaBlock`).**
   - Change the signature to `buildCtaBlock(cta, tpl, opts = {})`.
   - Compute `const alignAttr = opts && opts.align ? \` align="${opts.align}"\` : '';` and append `${alignAttr}` after the `padding="…"` attribute inside the `mj-button` open tag.
   - Extend the function comment.
   - Every existing call passes two arguments, so output is unchanged.

2. **Helpers (index.html, newsletter block).**
   - `function nlImage(url, alt, width, height, label)` → for `u = String(url || '').trim()`:
     - `isPlaceholderAsset(u)` → `referralPlaceholder(label, width, height, { border: '2px dashed #9A968E', round: false, color: '#6b6b6b', fluid: true, fill: '#DAD7D0', fontFamily: DEFAULT_FONT })`;
     - otherwise `referralImage(u, alt, width, height, true)`.
     - Comment: `label` is trusted code-built HTML (for example `Photo 598&times;336`). Never pass marketer text as `label`.
   - `function nlSlot(html)` → `<mj-table padding="0" cellpadding="0" cellspacing="0"><tr><td>${html}</td></tr></mj-table>`.
   - `function nlButton(label, url, tpl, opts = {})`:
     - `text = trim(label)`, `raw = trim(url)`; if either is empty, return `''`;
     - `href = nlHref(raw)`;
     - return `buildCtaBlock({ on: true, text, href, isPhone: /^tel:/i.test(href), microcopyHtml: '' }, { ...tpl, ctaBackgroundColor: opts.bg || tpl.ctaBackgroundColor, ctaTextColor: opts.color || tpl.ctaTextColor }, { align: opts.align || null })`.
   - `function nlTextLink(label, url, c)` → `''` unless both are set; otherwise `<mj-text padding="4px 0 0 0"><a href="${escapeHtml(nlHref(url))}" target="_blank" rel="noopener noreferrer" style="color:${c.ink};font-weight:700;text-decoration:underline;">${escapeHtml(label.trim())}&nbsp;&rarr;</a></mj-text>`. Use `tel:` handling: no target or rel when the href starts with `tel:`.
   - `function nlTextStack(tpl, p, s)`, where `s = { eyebrowKey, headlineKey, headlineSize, bodyKeys, bodySize }`. It emits, each only when non-empty:
     - kicker or eyebrow: `<mj-text padding="0 0 8px 0" font-size="12px" letter-spacing="2px" text-transform="uppercase" color="${c.muted}">`;
     - headline: `<mj-text padding="0 0 12px 0" font-size="${headlineSize}" font-weight="700" line-height="1.25" color="${c.ink}">`;
     - one `richTextToMjText(p[key], tpl, { fontSize: bodySize, color: c.ink, linkColor: c.ink, padding: '0 0 14px 0', blockMargin: 14 })` per rich key that `hasRichHtml` reports non-empty.

3. **Article (`function buildNlArticle(tpl, props)`).** With `c = tpl.newsletter.colors` and `alt = props.imageAlt || props.headline`:
   - `link` = `props.linkStyle === 'link' ? nlTextLink(...) : nlButton(props.linkLabel, props.linkUrl, tpl, { align: 'left' })`.
   - `text` = `nlTextStack(...)` (kicker, headline 22px, body 16px) + `link`.
   - The card is `<mj-wrapper padding="0" border="1px solid ${c.cardBorder}" background-color="${c.card}">` with these layouts:
     - `imageTop`: `<mj-section padding="0"><mj-column>${nlSlot(nlImage(props.imageUrl, alt, 598, 336, 'Photo 598&times;336'))}</mj-column></mj-section>`, then `<mj-section padding="26px 30px 24px 30px" css-class="nl-pad"><mj-column>${text}</mj-column></mj-section>`.
     - `imageLeft`: `<mj-section padding="20px" css-class="nl-pad">`, then `<mj-column width="50%" padding="0 10px 0 0">` with the 268×179 slot (label `268&times;179`), then `<mj-column width="50%" padding="0 0 0 10px">${text}</mj-column>`.
     - `imageRight`: the same section with the text column first (`padding="0 10px 0 0"`) and the image column second (`padding="0 0 0 10px"`).
     - `compact`: `<mj-section padding="26px 30px 24px 30px" css-class="nl-pad"><mj-column>${text}</mj-column></mj-section>`, with no image and no placeholder.
   - Registry entry `article`:
     - `label: 'Article'`;
     - `defaults: () => ({ layout: 'imageTop', imageUrl: '', imageAlt: '', kicker: '', headline: '', bodyHtml: '', linkStyle: 'button', linkLabel: '', linkUrl: '' })`;
     - `textFields: ['kicker', 'headline', 'bodyHtml', 'linkLabel']`;
     - `imageUrls: p => p.layout === 'compact' ? [] : [p.imageUrl]`;
     - `fields`:
       - layout `select`: `[['imageTop','Image on top (598×336)'],['imageLeft','Image left (268×179)'],['imageRight','Image right (268×179)'],['compact','Compact (no image)']]`;
       - `imageUrl` (`url`, `showWhen: p => p.layout !== 'compact'`, hint "Paste a hosted https:// image. Empty shows a placeholder.");
       - `imageAlt` (`text`, same `showWhen`);
       - `kicker` and `headline` (`text`);
       - `bodyHtml` (`rich`);
       - `linkStyle` `select`: `[['button','Button'],['link','Text link']]`;
       - `linkLabel` (`text`);
       - `linkUrl` (`url`, hint "https://…, a phone number, or a Moosend *|TAG|*. Needs a label too.").

4. **Intro letter (`function buildNlIntroLetter(tpl, props)`).**
   - The card wrapper holds a hero section with `nlSlot(nlImage(props.heroUrl, props.heroAlt || props.headline, 600, 338, 'Hero photo 600&times;338'))`.
   - Then `<mj-section padding="28px 30px 26px 30px" css-class="nl-pad">` with `nlTextStack` (eyebrow, headline `30px`, body keys `para1Html` and `para2Html` at `17px`).
   - Registry entry `introLetter`:
     - `label: 'Intro letter'`;
     - defaults `{ heroUrl: '', heroAlt: '', eyebrow: '', headline: '', para1Html: '', para2Html: '' }`;
     - `textFields: ['eyebrow', 'headline', 'para1Html', 'para2Html']`;
     - `imageUrls: p => [p.heroUrl]`;
     - fields in that order (heroUrl `url`, heroAlt `text`, eyebrow `text`, headline `text`, para1Html `rich`, para2Html `rich`).

5. **Image warning (`function newsletterWarnings`).** Count the non-empty known blocks whose `def.imageUrls` contains a placeholder (`isPlaceholderAsset`). When `m > 0`, push `` `${m} block${m === 1 ? ' has' : 's have'} no image — ${m === 1 ? 'it shows' : 'they show'} a placeholder in the preview and the copied HTML.` ``

6. **Harness.** Directly after Section 20e, add `// --- Section 20f: Newsletter layout — article and intro letter ---` and `harnessSection(body, 'Newsletter layout — article and intro letter blocks')` with the rows in the Test Strategy. Live rows save and restore `newsletterBlocks` and `nlIdSeq` and re-render the forms. There are no column-0 lines inside `renderTestHarness`.

7. **Run** the harness over HTTP (all PASS, record the row count) and the visual check.

8. **Docs.**
   - **CODE-PATTERNS.md:**
     - Update `### \`buildCtaBlock\``: Signature `buildCtaBlock(cta, tpl, opts = {})`; `opts.align` is emitted after `padding` only when set, so two-argument callers stay byte-identical; Callers adds `nlButton`.
     - Add `### \`nlImage\` / \`nlButton\``: grep `function nlImage`, grep `function nlButton`. Cover the placeholder-at-size rule (fill `#DAD7D0`, dashed `#9A968E`, `referralPlaceholder` options), the trusted-label rule, `nlHref` sanitization, and that a button needs both label and URL.
   - **ARCHITECTURE.md**, Newsletter layout bullet: the two block types and sizes, and the image warning.
   - **README.md**, newsletter subsection: Article layouts, Intro letter, pasted image URLs and the placeholder, button versus text link, label plus URL, and Moosend tags allowed in link URLs.

9. **CHANGELOG.md.** New top entry `## 2026-10-12 — Added: newsletter Article and Intro letter blocks` (commit day).

10. **Mac snapshot** refresh plus the hash check.

11. **Commit.** `feat(TASK-055): newsletter article and intro letter blocks`.

### Invariants: do not violate
- Every existing `buildCtaBlock` caller and its pinned row are byte-identical.
- `referralPlaceholder` / `referralImage` keep their current output for referral and letterhead.
- No marketer text is passed as a placeholder label. Every text prop goes through `escapeHtml`, and every href through `nlHref`.

## Acceptance Criteria

1. Both registry entries and builders exist. PASS = the greps return 1.
2. `nlImage` / `nlButton` exist with the documented sizes in the calls.
3. `buildCtaBlock` takes `opts` with default parity. PASS = the grep returns 1, the pin row PASSes and the align row PASSes.
4. The image warning exists and its row PASSes.
5. The new harness section exists and its 13 rows PASS.
6. The full harness is green over HTTP.
7. The visual and interaction check passes.
8. CODE-PATTERNS is updated (signature, helpers).
9. ARCHITECTURE and README list the block types.
10. The CHANGELOG top entry is complete.
11. The Mac hash matches.

## Test Strategy

Add a new section, `Newsletter layout — article and intro letter blocks` (Section 20f). The fixture article fills every field, with `imageUrl: 'https://cdn.example.com/a.png?x=1&y=2'`. Rows:

1. `Newsletter blocks: image-top article uses a 598x336 image above the text`. Check `width="598" height="336"`, `&amp;y=2` (escaped src), and that the img comes before the headline.
2. `Newsletter blocks: image-left article puts the 268x179 image column first; image-right puts it second`. Compare `indexOf` of the image versus the headline in each.
3. `Newsletter blocks: compact article emits no image and no placeholder`
4. `Newsletter blocks: an empty image URL renders the dashed placeholder at the block's size (598x336, 268x179, 600x338)`. Check `width="598"`, `height:332px` (height − 4), `2px dashed #9A968E`, `#DAD7D0` and no `<img`.
5. `Newsletter blocks: empty kicker, headline and body each drop out; the block stays while any text field is set`
6. `Newsletter blocks: a button renders only with both label and URL, left-aligned, yellow with black text`. Check label-only, URL-only and both, plus `align="left"`, `background-color="#FFF200" color="#000000"`.
7. `Newsletter blocks: text-link style renders a bold underlined link with an arrow instead of a button`
8. `Newsletter blocks: link URLs are sanitized (javascript: becomes #), Moosend tags and bare phones pass (tel:)`
9. `Newsletter blocks: intro letter renders the 600x338 hero, eyebrow, 30px headline and both paragraphs in order`
10. `Newsletter blocks: all text is escaped and rich bodies go through richTextToMjText with ink links`. Use the probe `<b>"Tom & 'Co'</b>` in kicker and headline, and a body with `<a href="https://x.test">x</a>` giving `color:#000000`.
11. `Newsletter blocks: buildCtaBlock emits align after padding only when opts.align is set`
12. `Newsletter blocks: newsletterWarnings counts blocks with no image (1 vs 2, singular and plural) and skips compact and empty blocks`
13. `Newsletter blocks: renderNewsletterBlockForms mounts one editor per rich field and drops them on removal`. Live: [article, introLetter] gives a total of 3 editors in `nlEditors`; after `nlRemoveBlock` plus a re-render the total is 2. Restore.

## Hardest Decision

Reusing `buildCtaBlock` versus a dedicated newsletter button. The brief asks for reuse. `buildCtaBlock` has no align (MJML centers by default) and reads colors from `tpl`. An optional third argument, emitted only when set and appended after `padding`, follows the `richTextToMjText` `align` / `fontFamily` precedent. It keeps the pinned byte order for every existing caller. Colors are inverted per block by passing a shallow `tpl` copy with overridden `ctaBackgroundColor` / `ctaTextColor`, which TASK-058 needs for the white CTA-band button.

## Rejected Alternatives

- **`mj-image` for real images.** It is more MJML-native, but then placeholders and images would take two different paths, and the brief asks to reuse `referralImage` / `referralPlaceholder`. The `mj-table` slot already works in the referral and letterhead headers. Switch to `mj-image` only if Outlook desktop scaling of the fluid `img` misbehaves in the test send.
- **`direction="rtl"` on the image-right section** so the image stacks first on mobile. Its effect on text direction inside columns in mjml-browser 4.15.3 is unverified. Text-then-image stacking on mobile is acceptable and simpler.
- **Auto-linking the image to the article URL.** Not requested. It would also hide the link from the omission rule.

## Lowest Confidence Area

- **Placeholder label size.** `referralPlaceholder` hardcodes an 11px label, which looks small on a 600×338 hero. It is acceptable for a stand-in, and the fix would be one more option.
- **Fluid 600px hero inside the 1px-bordered 598px card.** It shrinks to 598 in modern clients. Outlook desktop honours `width="600"` and may overflow by 2px. Judge it in the test send.
- **Focus and selection in the link dialog** when a card is re-rendered while the dialog is open. Teardown closes the dialog first. Verify manually.
