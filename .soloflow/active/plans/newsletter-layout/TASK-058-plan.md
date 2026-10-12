---
id: TASK-058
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
  - C:/Users/brand/Downloads/lerner-rowe-direction-c-card-system.png   # yellow CTA band, social row (7 round icons), black trust band
acceptance_criteria:
  - criterion: "CTA band, social row and trust band are registry block types with pure builders"
    verification: "grep -c 'ctaBand: {' index.html returns 1, grep -c 'socialRow: {' index.html returns 1 and grep -c 'trustBand: {' index.html returns 1, inside `const NEWSLETTER_BLOCK_TYPES = {`; grep -c 'function buildNlCtaBand(tpl, props)' index.html returns 1; grep -c 'function buildNlSocialRow(tpl, props)' index.html returns 1; grep -c 'function buildNlTrustBand(tpl, props)' index.html returns 1"
  - criterion: "Seven fixed social links with placeholder icons live in the newsletter config"
    verification: "the lernerRoweNewsletter `newsletter` object holds `social: [` with exactly 7 entries (Facebook, YouTube, Instagram, TikTok, LinkedIn, X, Website), each with label, url, iconUrl starting 'REPLACE_' and placeholder text (f, yt, ig, tt, in, X, www); the harness row 'Newsletter bands: social row renders 7 linked icons in config order…' PASSes"
  - criterion: "The trust band carries the fixed phone line"
    verification: "grep -cF ', 24 hours a day' index.html returns 1, inside buildNlTrustBand; the harness trust-band row asserts href=\"tel:8449771900\" and the white bold 844-977-1900"
  - criterion: "Social icon placeholders add a non-blocking warning only when a social row renders"
    verification: "grep -cF 'social icon' index.html returns >= 1, inside function newsletterWarnings; the harness warning row PASSes (no line without a social row, a 7-icon line with one)"
  - criterion: "The contract fixture covers the new types"
    verification: "The Section 20g nlcIssue array contains ctaBand, socialRow and trustBand blocks; every 'Contract:' row still PASSes"
  - criterion: "New harness section, all rows passing"
    verification: "grep -c \"harnessSection(body, 'Newsletter layout — CTA band, social row and trust band')\" index.html returns 1, directly after Section 20h; all 9 rows in the Test Strategy exist and PASS"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including Section 16 and the Sweet James fixture section"
  - criterion: "Visual check: an entire Direction C issue can be built"
    verification: "Build the issue in the design order: intro letter, Community header, article top, stat strip, Events header, article top, article left, article right, article compact, promo band, CTA band, social row, trust band. The preview matches the PNG's structure: yellow CTA band with a white button with black text; social card with 7 round black icon placeholders (yellow letters) centered under the headline and line; black #000306 trust band with a white headline, two proof points under short yellow dashes, a yellow button and 'Call 844-977-1900, 24 hours a day' with the number bold white. #warn lists the social icon placeholders. In mobile view the proof points stack and everything stays inside 375px. Copy HTML copies"
  - criterion: "Docs describe the three block types and the social config"
    verification: "README's Templates `newsletter` bullet documents `social` (label, url, iconUrl, placeholder) and the newsletter subsection describes the three blocks; the ARCHITECTURE Newsletter layout bullet names CTA band, Social row, Trust band and grep -c 'grep `function buildNlSocialRow`' ARCHITECTURE.md returns 1; the CODE-PATTERNS nlButton entry notes the per-block color override (opts.bg / opts.color) used by the CTA band"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-12) and names: the three blocks, the social config (URLs default to lernerandrowe.com, icons are placeholders), the warning, the contract fixture extension, the harness section with the new total row count, docs, Mac snapshot"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-057]
estimated_complexity: medium
epic: newsletter-layout
test_strategy:
  needed: true
  justification: "Adds three block types with inverted color schemes, a config-driven icon row with placeholders and a new warning; completes the block set."
  targets:
    - behavior: "CTA band: yellow card, centered white-on-black-text button via nlButton color override; omission rules"
      test_file: "index.html"
      type: unit
    - behavior: "Social row: 7 config icons in order, placeholders when REPLACE_, hrefs via nlHref, headline/line escaped; warning only when rendered"
      test_file: "index.html"
      type: unit
    - behavior: "Trust band: black band, white tagline, 1–2 proof points with yellow dashes, yellow button, fixed tel: phone line"
      test_file: "index.html"
      type: unit
    - behavior: "Contract fixture extended; full issue still compiles with zero errors"
      test_file: "index.html"
      type: unit
---

# Newsletter blocks: CTA band, Social row and Trust band

## Objective

Complete the Direction C block set so an entire issue can be built.
- **CTA band:** a full yellow `#FFF200` card with a centered headline, a line and a white button with black text.
- **Social row:** a white card with a headline and a line, over 7 fixed round icon links from template config. Icons start as `REPLACE_` placeholders, and the profile URLs default to lernerandrowe.com.
- **Trust band:** a `#000306` card with a white tagline, two proof points each under a short yellow dash, a yellow button and the fixed "Call 844-977-1900, 24 hours a day" line.

A non-blocking `#warn` line counts placeholder social icons whenever a social row renders.

## Implementation Steps

0. **Pre-flight gates.** Same as TASK-053 step 0.

1. **Config (index.html, `lernerRoweNewsletter.newsletter`).** Add `social: [...]` with 7 entries `{ label, url, iconUrl, placeholder }`:
   - Facebook / f / `REPLACE_LR_ICON_FACEBOOK`
   - YouTube / yt / `REPLACE_LR_ICON_YOUTUBE`
   - Instagram / ig / `REPLACE_LR_ICON_INSTAGRAM`
   - TikTok / tt / `REPLACE_LR_ICON_TIKTOK`
   - LinkedIn / in / `REPLACE_LR_ICON_LINKEDIN`
   - X / X / `REPLACE_LR_ICON_X`
   - Website / www / `REPLACE_LR_ICON_WEBSITE`

   Every `url` is `"https://lernerandrowe.com"`. Add a comment: replace with each profile URL once confirmed; the Website entry stays the site.

2. **CTA band (`function buildNlCtaBand(tpl, props)`).**
   - `<mj-section padding="40px 30px" background-color="${c.accent}" css-class="nl-pad"><mj-column>`.
   - The headline, when present: `<mj-text align="center" padding="0 0 10px 0" font-size="26px" font-weight="700" line-height="1.25" color="${c.ink}">`.
   - The line, when present: `<mj-text align="center" padding="0 0 6px 0" font-size="17px" color="${c.ink}">`.
   - `nlButton(props.buttonLabel, props.buttonUrl, tpl, { bg: '#ffffff', color: c.ink })`, centered (no align).
   - Registry entry `ctaBand`: `label: 'CTA band (yellow)'`, defaults `{ headline: '', line: '', buttonLabel: '', buttonUrl: '' }`, `textFields: ['headline', 'line', 'buttonLabel']`, and four fields.

3. **Social row (`function buildNlSocialRow(tpl, props)`).**
   - `<mj-section padding="32px 30px" background-color="${c.card}" border="1px solid ${c.cardBorder}" css-class="nl-pad"><mj-column>`.
   - The headline, centered, when present: 24px, bold, ink.
   - The line, centered, when present: 16px, muted.
   - Then `<mj-table padding="18px 0 0 0" cellpadding="0" cellspacing="0" width="${n.social.length * 48}px" align="center"><tr>` with one `<td style="padding:0 4px;">` per entry, holding `<a href="${escapeHtml(nlHref(s.url))}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">${icon}</a>`.
   - `icon` = `isPlaceholderAsset(s.iconUrl) ? referralPlaceholder(s.placeholder, 40, 40, { border: '2px solid #000000', round: true, color: c.accent, fill: '#000000', fontFamily: DEFAULT_FONT }) : referralImage(s.iconUrl, s.label, 40, 40)`.
   - `s.placeholder` is trusted config text, but escape it anyway with `escapeHtml(s.placeholder)`.
   - Registry entry `socialRow`: `label: 'Social row'`, defaults `{ headline: '', line: '' }`, `textFields: ['headline', 'line']`, two fields with the hint "The 7 icons and their links are fixed in the template config."

4. **Trust band (`function buildNlTrustBand(tpl, props)`).**
   - `<mj-wrapper padding="36px 24px 32px 24px" background-color="${c.band}">`.
   - Tagline section, when present: centered 26px bold `#ffffff`.
   - Proofs section, when either proof is non-empty: `<mj-section padding="18px 0 4px 0">`, with one `mj-column` per non-empty proof (width 50% or 100%). Each holds a dash `<mj-table padding="0 0 10px 0" cellpadding="0" cellspacing="0" width="36px" align="center"><tr><td height="4" bgcolor="${c.accent}" style="height:4px;font-size:0;line-height:0;background-color:${c.accent};">&nbsp;</td></tr></mj-table>`, then centered 16px bold `#ffffff` escaped text.
   - Button section: `nlButton(props.buttonLabel, props.buttonUrl, tpl)` (yellow and black from tpl, centered).
   - Phone section, always present: `<mj-text align="center" padding="14px 0 0 0" font-size="14px" color="#cccccc">Call <a href="tel:${phoneDigits(n.phone)}" style="color:#ffffff;font-weight:700;text-decoration:none;">${escapeHtml(n.phone)}</a>, 24 hours a day</mj-text>`.
   - Registry entry `trustBand`: `label: 'Trust band (black)'`, defaults `{ tagline: '', proof1: '', proof2: '', buttonLabel: '', buttonUrl: '' }`, `textFields: ['tagline', 'proof1', 'proof2', 'buttonLabel']`, and five fields with the hint "The phone line under the button is fixed."

5. **Warning (`function newsletterWarnings`).** If any non-empty `socialRow` block exists, count `n.social.filter(s => isPlaceholderAsset(s.iconUrl)).length`. When `p > 0`, push `` `${p} social icon${p === 1 ? ' is a placeholder' : 's are placeholders'} — add hosted icon URLs to this template in index.html.` ``

6. **Contract fixture (Section 20g).** Append a `ctaBand` (headline 'NlcCta', button 'Call' → '844-977-1900'), a `socialRow` (headline 'NlcSocial') and a `trustBand` (tagline 'NlcTrust', proofs, button) to `nlcIssue()`. Update the ordering needles in row 1.

7. **Harness.** Add `// --- Section 20i: Newsletter layout — bands ---` and `harnessSection(body, 'Newsletter layout — CTA band, social row and trust band')` with the rows in the Test Strategy. There are no column-0 lines inside `renderTestHarness`.

8. **Run** the harness over HTTP (all PASS, record the count) and the full-issue visual check.

9. **Docs.**
   - **README.md:** the `newsletter` bullet gains `social`; the newsletter subsection covers the three blocks and states that the social links and phone are fixed.
   - **ARCHITECTURE.md:** the Newsletter layout bullet names the three blocks, `buildNlSocialRow()` (grep `function buildNlSocialRow`) reading `newsletter.social`, and the social warning.
   - **CODE-PATTERNS.md:** the `nlImage` / `nlButton` entry documents `opts.bg` / `opts.color` (used by the CTA band's white button).

10. **CHANGELOG.md.** New top entry `## 2026-10-12 — Added: newsletter CTA band, Social row and Trust band blocks` (commit day). Note that the social URLs point to lernerandrowe.com until profile URLs are supplied.

11. **Mac snapshot** refresh plus the hash check.

12. **Commit.** `feat(TASK-058): newsletter CTA band, social row and trust band blocks`.

## Acceptance Criteria

1. The three registry entries and builders exist. PASS = the greps return 1.
2. The 7-entry social config exists with `REPLACE_` icons, and its row PASSes.
3. The fixed phone line exists, and the trust row PASSes.
4. The social warning appears only when the row renders, and its row PASSes.
5. The contract fixture includes the three types, and the contract rows PASS.
6. The new harness section exists and its 9 rows PASS.
7. The full harness is green over HTTP.
8. The full Direction C issue visual check passes.
9. The docs are updated.
10. The CHANGELOG is complete.
11. The Mac hash matches.

## Test Strategy

Add a new section, `Newsletter layout — CTA band, social row and trust band` (Section 20i), with these rows:

1. `Newsletter bands: CTA band is a #FFF200 section with a centered white button and black text`. Check `background-color="#FFF200"` on the section, `background-color="#ffffff" color="#000000"` on the mj-button and no `align=` on it.
2. `Newsletter bands: CTA band drops empty parts; a bare phone button URL becomes tel:`
3. `Newsletter bands: social row renders 7 linked icons in config order with round placeholders while REPLACE_`. Count `border-radius:50%` = 7, and check the f…www label order.
4. `Newsletter bands: a real icon URL renders an <img> 40x40 instead of the placeholder`. Use a forced config via spread.
5. `Newsletter bands: social headline and line are escaped; an all-empty social row is omitted`
6. `Newsletter bands: trust band is a #000306 wrapper with a white tagline, yellow dashes over each proof, a yellow button and the fixed tel: phone line`
7. `Newsletter bands: trust band with one proof uses one full-width column; with none, no proof section`
8. `Newsletter bands: newsletterWarnings adds the social icon line only when a social row renders`
9. `Newsletter bands: the full Direction C issue (every block type) compiles with zero MJML warnings`

## Hardest Decision

Social profile URLs. Real profile URLs were not given, and guessing handles would be inventing data. The settled facts say state and office URLs "default to lernerandrowe.com", so the same rule applies here. The links work, landing on the site, and the CHANGELOG and README say so. The REPLACE_ icon warning keeps the asset gap visible. The URL gap is flagged for the user rather than warned in-app, because a site link is not broken output.

## Rejected Alternatives

- **`mj-social`.** It has built-in network icons hosted by MJML's CDN and no placeholder story. The brief requires placeholder assets in config.
- **The trust band's phone as a block field.** The brief fixes it ("fixed phone"), and it comes from `newsletter.phone`, so it cannot drift from the footer.
- **Reusing the stat-strip mj-group for proof points.** The two proofs are allowed to stack on mobile, and their text can be long ("Top Lawyers, Trusted, & Trial Ready").

## Lowest Confidence Area

- **Contrast of `#cccccc` 14px text on `#000306`.** It is about 12:1, which is fine. Dark-mode transforms may re-tint the band. Check the Outlook dark preview.
- **Round placeholders.** `border-radius:50%` on a table cell is not honoured by Outlook desktop (square icons). That is acceptable for stand-ins. Real icon PNGs should be pre-rounded.
