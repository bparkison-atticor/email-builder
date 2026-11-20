# Email Builder

Local MJML wrapper for assembling SendGrid-ready HTML emails from approved copy. Brand-templated, single CTA, copy-paste workflow.

## How to run

**Simplest:** double-click `Email Builder.bat`. It starts a local server (Python if available, falls back to `npx serve`) and opens your default browser automatically. Leave the terminal window open while you're using it; close the window to stop the server.

**On a Mac:** run `python scripts/package-mac.py` on the project machine. It refreshes the `EmailBuilder-Mac/` folder from the current app and writes `dist/EmailBuilder-Mac.zip`. Send that zip to the Mac and unzip it there. It contains a copy of the app (`index.html`, `css/`, `js/` and the favicons), a double-clickable `Email Builder.command` launcher (already executable), and a `README.txt` with the one-time first-run steps (getting past Gatekeeper, and the Command Line Tools install that provides Python).

**Manual alternative:** open a terminal in this folder and run one of:

```
python -m http.server 8080 --bind 127.0.0.1
```
```
npx serve . -l tcp://127.0.0.1:8080
```

Then open `http://127.0.0.1:8080/` in a browser.

The server binds to `127.0.0.1` (localhost only) so nothing on your Wi-Fi can reach it. The app is split into ES modules under `js/`, so it must be served over http://; opening `index.html` directly from disk does not work.

## Workflow

1. Pick the tenant, then the template — the Tenant picker lists every firm that ships and the Template picker lists that tenant's templates grouped by type, with search and an All / ENG / ESP filter. The last tenant you chose is remembered; the first visit opens with no tenant chosen. See [Templates](#templates) below for what each entry holds
2. Write the preheader — the preview text that shows up next to the subject in the inbox (under 90 chars recommended)
3. Paste body copy above CTA — rich text editor supports **bold**, *italics*, bullet/numbered lists, and hyperlinks
4. Referral templates: switch the Callout and Steps toggles on or off. Letterhead templates (Sweeney Merrigan ENG and ESP, Lerner & Rowe v2, Keches ESP v2): type the optional **Headline** under the letterhead and edit the **Sign-off** line (filled in with the template's default, e.g. "Sincerely,", when you pick the template; clear it to drop the line)
5. Enter CTA button text — the dashed CTA preview chip below mirrors the brand's button color in real time
6. Pick CTA type — **Phone** (becomes a `tel:` link), **URL variable** (pick a SendGrid variable from the list; output as `{{name}}`) or **Web address** (a full `https://…` address)
7. Set the destination. **Phone:** a number in any format. **URL variable:** choose from the list, which shows the variables for the template's brand (see Settings below); a choice that is no longer in the list stays selected and is marked "not in the library for this brand" until you change it, and it does not block Copy. **Manage URL variables** under the list opens Settings. **Web address:** `https://…` (also `http://`, `mailto:` and `sms:`), kept as typed; bare addresses such as `www.example.com` and variable names are refused at Copy, and `https://` is never added for you
8. Optional: add CTA microcopy — a short supporting sentence rendered as small, muted text directly under the button
9. Optional: body copy below CTA (also rich text)
10. Optional: fill in the **Test data** fields to substitute `{{tokens}}` in the live preview (does not affect copied HTML)
11. Toggle viewport between **Desktop** and **Mobile** in the preview header to spot-check responsive layout
12. Toggle **Dark mode** and pick a client (Gmail, Outlook, or Apple Mail) in the preview header to preview how each renders the email in dark mode
13. Hit **Copy HTML** (or open **View HTML** to inspect / copy from the raw HTML modal)
14. Paste into SendGrid → Design → Code Editor
15. **Don't forget:** set the subject line directly in SendGrid (it's not in the HTML)

### Turn-down templates

Each tenant has one: **Lerner & Rowe (LR)**, **Keller Postman (KP)**, **National Disability (ND)**, **Wettermark Keith (WK)**, **Parrish DeVaughn (PDV)**, **Sweeney Merrigan (SM)** and **Keches Law Group (KLG)**, each named "… - ENG - Turn Down". LR, KLG, PDV, WK, ND and SM also have a "… - ESP - Turn Down". Picking one hides the CTA, Headline, Callout, Steps and Gmail Promo modules. You edit only:

- **Opening** and **Closing** (the two body editors, relabelled), plus an optional **Scope paragraph** (bold, italic and link only), which is shown under the rule inside the summary panel. Bold its first sentence; leave it empty to drop the rule and the paragraph.
- **Sign-off** and the **preheader**.
- **Recipient** toggle ("On behalf of someone else"). Off (the default) means the recipient is the injured party. On means they contacted the firm on someone else's behalf, which adds a **Relationship** row to the summary panel. It resets to off every time you reload the page. Flipping it replaces the opening, scope and closing copy with that version's default wording, even over copy you have typed; flipping it is also the way to reset the copy to the defaults. Undo (Ctrl+Z) cannot bring back the replaced copy.

Selecting the template fills any empty opening, scope, closing and preheader field with the default wording, and sets the Sign-off to "Take care,". The rule is fill-only-if-empty: copy you have already typed is never overwritten. The exceptions are default wording you have not touched (switching from one firm's turn-down to another's replaces it, so one firm's name never carries into another firm's letter; once you edit a field it is kept) and a Sign-off that still holds another template's default (for example "Sincerely,"). Copy HTML requires only the opening copy. Switching back to a promotional template does not clear the seeded copy.

### Transactional templates

Use these for case mail to signed clients (case updates, document requests), not for leads. Every tenant has an "… - ENG - Transactional" entry, and PDV, KLG, LR, SM and SJ also have an "… - ESP - Transactional" entry. Each one is a copy of the tenant's newest promotional template in that language, with three things removed:

- the unsubscribe link (an unsubscribe would also stop the client's case mail)
- advertising and firm-marketing copy: "Attorney Advertising" lines, proof lines, award badges, results links, taglines and firm blurbs. The legal block says the recipient hired the firm and asks them to contact the firm to stop the messages.
- the **Gmail Promo Tab** module. It is hidden, and no promo annotation is added to the copied HTML even if the toggle was left on for another template.

The letterhead entries also replace "Call Now" / "Llame ahora" with "Questions about your case?" / "¿Preguntas sobre su caso?". The body copy and CTA should stay about the client's own case: promotional copy in the body would make the email a marketing message again, and it would then need a promotional template with an unsubscribe link.

### Newsletter templates (Moosend)

**Lerner & Rowe (LR) - ENG - Newsletter** is sent from Moosend, not SendGrid.

1. Pick the template. The Body, CTA, Headline and Sign-off controls are replaced by a **Newsletter** card with an **Issue label** (a small letter-spaced line under the masthead, optional) and a **Ver en Español link** (the Spanish edition URL; leave it empty to drop the link).
2. Write the preheader as usual. The hint under it reminds you the subject line is set in Moosend.
3. Hit **Copy HTML**, then paste it into Moosend's HTML editor.
4. **View in browser** and **Unsubscribe** are Moosend merge tags (`*|ARCHIVE|*` and `*|UNSUB|*`). They stay raw in the copied HTML and are inert in the preview.
5. Placeholders (the masthead logo) and empty parts only add a notice above the preview. They never block Copy HTML.
6. Build the issue under **Sections**: pick a type and press **Add section**. The types are **Section header** (a small yellow rectangle with a letter-spaced caps label), **Article**, **Intro letter**, **Stat strip**, **Promo band**, **CTA band (yellow)**, **Social row** and **Trust band (black)**. Each section is a card, always expanded, with **Move up**, **Move down**, **Duplicate** and **Remove** buttons. Remove has no undo. A section with nothing filled in is left out of the email, with a notice above the preview.
7. **Article** has four layouts: image on top (598x336), image left or image right (268x179), and compact (no image). Fill a kicker, a headline, a body (bold, links and lists work as in the main editor) and an optional link. **Intro letter** has a 600x338 hero image, an eyebrow, a headline and two paragraphs. Each part you leave empty is left out. **Stat strip** shows up to three number and label cards in one row, on phones too; keep numbers short (for example `$1.1M`), and a pair left completely empty is dropped so the others share the width. **Promo band** is a card with a yellow top border and an optional 600x200 image (choose **With image** or **No image**), a headline, one line of text and an optional button.
8. Images are pasted URLs: paste a hosted `https://` image address. With no URL the card shows a gray dashed placeholder labelled with its size, in the preview and in the copied HTML, and a notice above the preview counts the blocks that still have one.
9. The last three blocks finish an issue. **CTA band (yellow)** is a full-width yellow card with a centered headline, a line and a white button with black text (the button needs a label and a URL). **Social row** is a white card with a headline and a line over seven round icon links; the icons and their links are fixed in the template config, not in the form, and the icons are placeholders until hosted PNGs are added (the notice above the preview counts them while a Social row is in the issue). **Trust band (black)** is a black card with a white tagline, up to two proof points each under a short yellow dash (they stack on phones), a yellow button and the fixed line "Call 844-977-1900, 24 hours a day", whose number comes from the template's `phone` and is not editable.
10. An Article link is either a **Button** (yellow with black text, left-aligned) or a **Text link** (bold, underlined, with an arrow). It needs both a label and a URL, otherwise it is left out. The URL can be `https://…`, a phone number or a Moosend tag such as `*|TAG|*`.
11. **Save draft** downloads the issue as a file named `newsletter-draft-<template>-YYYY-MM-DD.json`. It holds the template, preheader, issue label, Spanish link and every section. **Load draft** reads such a file and replaces all of those; nothing is merged. If the page already has sections, you are asked to confirm first, and Cancel changes nothing. Drafts are files on your computer; nothing is saved in the browser.
12. A file that isn't a draft, was saved by a newer version, names a section type this version doesn't have or has a damaged field gets a message starting "Newsletter draft:" under the buttons, and nothing is loaded.

### Body copy editor notes

- Hit Enter once for a new paragraph, twice for an empty line between paragraphs
- Bullet/numbered list buttons work like any editor — click to toggle the list format
- Link button produces `https://…`/`http://…` URLs as typed, `tel:` links from the Phone segment, and `{{variable}}` merge fields for anything else typed in the URL segment. The URL segment suggests the brand's saved URL variables as you type (from Settings → URL variables); picking one inserts `{{name}}`, and full addresses can still be typed. Every href that reaches an editor — typed or carried in on a paste — is filtered against an explicit scheme allowlist (`http:`, `https:`, `mailto:`, `tel:`, `sms:`, plus `{{merge fields}}` and in-page `#` anchors); any other scheme (`javascript:`, `data:`, etc.) is rejected to `#`. The default Quill link sanitizer is overridden (`PassthroughLink`) to enforce it — grep `LINK_SCHEME_ALLOWLIST`
- Every link in body copy is styled standard link-blue (`#0000ee`, underlined) regardless of brand template. URL links also get `target="_blank"`; phone links (both auto-linked and manually-inserted via the Phone segment) get no `target`/`rel` at all. The grep `a[data-link-type="phone"]` pass in `richTextToMjText` strips the `target`/`rel` Quill's Link blot stamps onto manually-inserted phone links, since a `tel:` href with `target="_blank"` can open a blank tab instead of raising the dial intent in some webmail clients
- Plaintext US phone numbers (`555-123-4567`, `(555) 123 4567`, `+1 555.123.4567`) are auto-linked as `tel:` in the rendered output. Separators between the 3-3-4 groups are required so we don't auto-link order IDs or other long digit runs
- Merge fields in plain text (e.g. `Dear {{Client.FirstName}},`) just work — type them directly
- Paste is sanitized: colors, headers, images, base64 data URLs, and any other formatting outside the toolbar's whitelist (`bold`, `italic`, `link`, `list`) get stripped to plain text on the way in

### CTA microcopy

An optional sentence or two rendered under the CTA button — a reassurance line ("No fees unless we win.") or a fine-print caveat. Leave it empty and nothing renders at all.

- **It's part of the CTA module.** Switching the **Call to action** toggle off hides the field and drops the microcopy from the output along with the button; what you typed comes back when the toggle goes back on.
- **Renders centered**, matching the centered CTA button directly above it, so a short caption reads as attached to the button instead of as detached body copy.
- **Toolbar is bold, italics, and link — no lists, on purpose.** This field is fine print, not a list.
- **Links inside microcopy stay muted gray**, not the standard link-blue (`#0000ee`) body-copy links use. Auto-linked phone numbers are muted here too.
- **A leading `*` or `-` stays literal.** In body copy that pattern becomes a bullet; here it's deliberately left alone so `* Restrictions apply.` reads as fine print, not a one-item list.
- The character count under the field targets 140 as guidance only — there's no limit, and nothing is blocked or truncated.
- Content doesn't survive a reload, same as every other copy field.

### Test data panel

The yellow **Test data** card lists one field for every `{{token}}` in the current email; type a value and the preview updates. A **Raw JSON** button switches to the underlying JSON object, which stays in sync with the fields (the card always opens on Fields). Raw JSON lists every field the current email reads: a field with no value appears as `null` (replace `null` with a quoted value to fill it), and stale `null` entries for fields the email no longer reads are dropped when the view opens. It is used for preview-only Handlebars substitution. It mirrors SendGrid's "test data" panel — `{{Path.To.Value}}` and `{{{Path.To.Value}}}` tokens in the rendered HTML resolve against this object so you can see real names/links instead of raw tokens. Powered by Handlebars 4.7 with shims for SendGrid's documented helper set, so the preview matches what SendGrid will produce at send time.

- The panel and its preview toggle are hidden for Moosend templates, whose preview skips substitution.
- Substitution **only affects the live preview**. The HTML produced by **Copy HTML** and **View HTML** keeps the raw `{{tokens}}` intact.
- **Other saved values** (collapsed, shown only when there are any) lists saved values the current email doesn't use, so switching templates never hides them. Edit them like any field, or press the **×** button to remove one.
- **Add field** saves a new value under a name like `Client.FirstName`. Type the name and a value, then press Add field or Enter. A value is required, and a name that already has a value or holds a group or list is refused (use Raw JSON for those).
- The **Test data** toggle in the preview header (next to the viewport toggle) flips substitution on/off without losing the JSON. Toggle state and the JSON itself persist across reloads via `localStorage`.
- `{{{unsubscribe}}}` resolves to a harmless `#unsubscribe-preview` href when no value is provided, so the unsubscribe link is clickable in preview without needing to define it.
- Tokens with no matching path render as a yellow `[Path.Name — not set]` chip in the preview, so missing data is unmistakable instead of silently blank.
- Fields save text only. For numbers, true/false or lists, edit the Raw JSON; a field holding a group or list shows **Edit in Raw JSON** instead of an input.
- Each field is one row: the name on the left is the label for the value box on the right, so click either to edit. An empty value box reads "not set" and is shaded yellow like the preview chip.
- Clearing a field removes it (shown as "not set", with the yellow chip in the preview; Raw JSON shows it as `null`). To store an empty string, use Raw JSON.
- Editing a field rewrites the stored JSON with 2-space indentation.
- Invalid JSON disables substitution, greys out the fields (fix it in Raw JSON) and shows the parse error under the card; the textarea outline turns red.

#### Supported Handlebars helpers

Block conditionals (all support `{{else}}`):

- `{{#if value}} … {{else}} … {{/if}}`
- `{{#unless value}} … {{/unless}}`
- `{{#equals a b}} … {{/equals}}` — type-coercing (`"1" == 1` is true)
- `{{#notEquals a b}} … {{/notEquals}}`
- `{{#greaterThan a b}} … {{/greaterThan}}` / `{{#lessThan a b}} … {{/lessThan}}` — numeric, coerces string-valued paths
- `{{#each items}} … {{this}} … {{/each}}`

Inline helpers:

- `{{insert Path.Name 'default=Customer'}}` — resolves the path; falls back to the literal after `default=` when the path is missing/null
- `{{formatDate value 'MM/DD/YYYY'}}` — supports `YYYY`, `MM`, `DD`, `HH`, `mm`, `ss` tokens; returns the raw input unchanged when the date is invalid

Conditional copy with nested branches (the Postman Law-style "case type" pattern) works:

```handlebars
{{#equals Client.CaseType "Social Security Disability Insurance"}}
  navigating a disability claim
{{else}}{{#equals Client.CaseType "Veterans Disability Claims"}}
  pursuing a VA disability claim
{{else}}
  dealing with an injury
{{/equals}}{{/equals}}
```

Missing paths inside a block-helper comparand are treated as falsy and route to the else branch — so `{{#equals Client.MissingField "X"}}…{{else}}…{{/equals}}` renders the else branch without throwing.

#### Template syntax errors

If any field with `{{tokens}}` — preheader, CTA microcopy, CTA destination, or body copy — has a syntax issue (mismatched tags, unbalanced `{{`, four or more braces in a row, or an unclosed `{{#…}}` block, which gets its own message saying to add the closing tag such as `{{/if}}`), the preview shows a yellow warning banner directly above the iframe with a plain-English message naming the field to fix (e.g. `CTA microcopy: template syntax error — check your {{…}} tags for typos or missing braces.` from an incomplete mustache typed into the CTA microcopy field). When the app can't confidently tell which field the error is in — including when the same token appears validly in one field and broken in another — the message falls back to a neutral `Template: …` prefix instead of guessing wrong. The preview still renders the underlying email structure so you can keep editing; the banner clears as soon as the syntax is valid again.

**Copy HTML** is refused while a syntax error exists, even with the Test data toggle off: the message appears next to the button for about eight seconds and nothing is written to the clipboard. Fix the named field and copy again. This applies to SendGrid templates in Template mode; Moosend templates and Partner newsletter mode are not checked.

### Dark mode preview

The **Dark mode** switch in the preview header simulates how three email clients transform the email when the recipient's device is set to dark mode — the simulation runs entirely inside the preview iframe.

- **Gmail** — the Gmail mobile app (iOS), not Gmail on the web (which leaves the email body alone). Inverts the whole email, then re-inverts images so photos still look right.
- **Outlook** — Outlook.com / OWA on the web. Repairs contrast selectively instead of inverting everything: light backgrounds go dark, colors that are already dark are left alone. Watch for a dark brand color (a navy banner, a dark CTA button) surviving against the newly-darkened background — that's the classic Outlook dark-mode failure.
- **Apple Mail** — macOS 12.4+ / iOS 13+. Only goes dark if the email carries its own dark-mode CSS; this builder emits none, so the email renders **unchanged**. If that white slab against the dark app chrome is the problem, the fix is authoring dark-mode CSS, not changing brand colors.

The transforms are **approximations** of undocumented, vendor-changeable behavior — good enough to catch vanishing logos, low-contrast text, and harshly inverted brand colors, not pixel-exact rendering. They're also preview-only: the copied HTML (from **Copy HTML** or **View HTML**) is byte-identical whether dark mode is on or off.

The switch and the selected client **reset on reload**, unlike the Test data toggle and JSON, which persist.

### Validation and invalid-field highlighting

**Copy HTML** runs a quick validation pass before copying. If body copy, CTA text, or (for `Phone` CTAs) a valid phone number is missing, the offending fields get a red outline, the button shakes, and a short error message appears next to it. A `URL variable` CTA must have a variable chosen (empty shows "Add CTA variable"), and a `Web address` CTA must have an address (empty shows "Add CTA web address") that is a full `https://…` address; otherwise Copy is blocked with a message saying so, and a variable name typed into Web address is sent back to URL variable. The link dialog's URL / variable field refuses the same values inline and stays open. Editing any flagged field clears its red outline immediately. For SendGrid templates it also refuses to copy while the template has a `{{…}}` syntax error (see Template syntax errors), whether or not Test data is on.

### Raw HTML modal

**View HTML** opens a modal showing the compiled HTML in a read-only textarea, with size / char count / line count in the footer. The modal's **Copy HTML** button runs the same validation as the main one. `Esc` or click-outside closes it.

### Partner newsletter mode (Sweet James)

Use **Mode > Partner newsletter** (above the Tenant and Template pickers) to prepare a finished partner newsletter instead of building one from a template. The template form is hidden; only the Mode switch, the partner card and the Test data card remain.

- **Load the file.** Upload the exported `.html` file, or paste the whole file into the text box. The status line names the file and says when an outer wrapper was removed.
- **Wrapper removal.** Some exports wrap the real newsletter in an outer "Untitled Document" page. The app cuts the real newsletter out exactly as it was written.
- **Keller Postman header.** The app adds a co-branded header (Keller Postman logo, divider, "In partnership with" and the Sweet James logo) above the newsletter, followed by one sentence saying Keller Postman is sharing its partner firm's newsletter. The sentence appears in a light blue-gray note panel with a green left rule, with "Sweet James Accident Attorneys" in bold. The header sits on the same light-gray background as the Sweet James layout, with a white 660px column. It goes right after the hidden preview text and before the newsletter's own layout. If the file doesn't have that layout, you get a message starting "Partner newsletter:" explaining the header couldn't be placed, and Copy is blocked. A file that already has the header (output copied back from this tool) is refused too.
- **Mailchimp clean-up.** The app removes the "View this email in your browser" link, the "Refer a Friend" (forward to a friend) link, every other Mailchimp link (preferences, unsubscribe) and Mailchimp's hidden tracking placeholder, along with any space they would leave empty. Table cells that still share a row with other content are kept so the layout doesn't shift.
- **Keller Postman footer.** Mailchimp's own footer (Sweet James copyright, opt-in text, address and unsubscribe links) is replaced by a Keller Postman footer after the newsletter, on the same light-gray background around a white 660px column: Keller Postman LLC, the Chicago address, "Our partner firm: Sweet James Accident Attorneys", the Sweet James attorney-advertising disclaimer and an Unsubscribe link that SendGrid fills in. Compliance decision: **SJ disclaimer only** (copied verbatim, exactly once) plus the KP address and partner line; nothing else from Sweet James's footer is kept.
- **What blocks Copy.** A file with no Mailchimp footer section, a file without the Sweet James attorney-advertising disclaimer, or one where a Mailchimp link could not be removed safely, or a Mailchimp footer that can't be removed without breaking the Outlook layout, gives a "Partner newsletter:" message and Copy is blocked. Leftover Mailchimp merge tags (such as `*|MC:SUBJECT|*`) only show a notice, because they would appear as literal text in SendGrid.
- **UTM tags.** Every link to `sweetjames.com` (including the Outlook-only and button copies that Outlook uses) is tagged `utm_source=kellerpostman_newsletter` and `utm_medium=email`, replacing any existing values. Sweet James's own `utm_campaign` is kept; if a link has none it gets `kellerpostman_newsletter` (provisional, not yet confirmed with the team). A `utm_content` is added from the heading above the link (for example "Safe Roads, Bright Futures Scholarship" becomes `safe_roads_bright_futures_scholarship`) unless the link already has one. Everything else in the link is left alone. Social, phone, email, other-website, unsubscribe and in-page links are not changed.
- **Link report.** Clicking **Copy HTML** (or Copy HTML inside View HTML) opens "Check links before copying" and does not copy yet. It lists every link with where it appears (Email, Outlook-only copy, Outlook button, or inside a comment), its status (Rewritten, Skipped with a reason, or Removed: Mailchimp), and its link before and after. Muted rows were not changed. Read the summary line, then click **Copy HTML** in the report to copy; Cancel, Esc or clicking outside closes it without copying.
- **Source warnings.** The app also checks Sweet James's file for five likely mistakes and lists them at the top of the link report (with whether each is still in the Keller Postman version), plus one line above the preview: an image hosted on a development or staging server, a TikTok link that goes to tiktok.com's home page, a `utm_campaign` whose month does not match the issue month, a double slash (`//`) in a link's address, and `{{` or `}}` in the file (SendGrid would treat them as merge fields). The issue month is read from the uploaded file name (for example `SJ-Newsletter-100126.html` is October 2026); if you paste instead, or the name has no date, the current month is used and the warning says so. These checks never block copying. Ask Sweet James to fix the file if one is flagged.
- **The file is never rebuilt.** The HTML is kept as-is, never parsed and re-written, so Outlook-only code (conditional comments, VML buttons) survives.
- **Copy and View HTML** use the partner output, and the preview runs in a sandboxed frame. A file that isn't a complete document is refused with a plain-English message and Copy is blocked.
- The mode is not saved: reloading the page returns to Template mode. A sample file lives in `fixtures/` for the test harness.

### Settings

The **Settings** link at the bottom of the form opens a drawer. Today it holds one section, **URL variables**: the list of variables offered for the CTA's URL variable and in the link dialog. Each is output as `{{name}}`.

- **Add:** type a variable name (letters, numbers, `_` and dots, for example `eligibilityLink` or `Client.Link`; not a web address and no braces), an optional label, and tick the brands it applies to. Leave all brands unticked to offer it for every brand. A name already in the list is refused.
- **Edit:** change a variable's label and brands. The name cannot change; remove it and add it again instead.
- **Hide / Remove:** shipped variables are hidden, custom ones are removed, after a confirm.
- **Reset to shipped list:** removes your custom variables and edits and shows hidden shipped variables again, after a confirm. Export first if you want to keep your list.
- **Export / Import:** Export saves the list as a JSON file; Import replaces the list with a file saved by Export, after a confirm when you have local changes. Use them to move your list to another browser.

Settings are saved in this browser only. If the browser blocks storage, changes last until you reload and the drawer says so.

## Templates

Brands are configured in the `templates` map in `js/templates.js` — grep `const templates`. The map's keys are the authoritative brand list; each entry's `name` is the full label, kept as the option text of the hidden template select; the Template picker shows it without the tenant prefix and language, grouped by `type`. Open `js/templates.js` and find the `TEMPLATE CONFIGS` block (grep `TEMPLATE CONFIGS`) to edit them. Each brand has:

- `name` — the full label (kept as the hidden select's option text); the Template picker shows it without the tenant prefix and language.
- `tenant` — the firm the template belongs to: a key of the `tenants` map (grep `export const tenants`). `ndcWkReferral` is filed under `WK` because ND is a WK subsidiary.
- `lang` — `"ENG"` or `"ESP"`.
- `type` — one of `Promotional`, `Turn Down`, `Referral`, `Newsletter` or `Transactional`; the Template picker groups by it. `Transactional` also hides the Gmail Promo module and keeps its JSON-LD out of the output (`isTransactionalTemplate`, grep `function isTransactionalTemplate`); such an entry must omit `unsubscribeHtml` and carry no advertising copy (see [Transactional templates](#transactional-templates)).
- `bannerImageUrl` — publicly hosted banner image
- `bannerAlt` — alt text (should match brand name for accessibility)
- `bannerWidth` — rendered banner width (e.g. `"600px"`)
- `bannerHref` — optional; wraps banner in a clickable link
- `bannerHtml` — inline HTML banner (a text wordmark or a hand-sized `<img>`), used *instead of* `bannerImageUrl` / `bannerAlt` / `bannerWidth`. `buildMjml()` prefers it when present.
- `bannerBackgroundColor` — background behind the banner block; pairs with `bannerHtml`.
- `ctaBackgroundColor` — brand hex for the CTA button fill
- `ctaTextColor` — usually `#ffffff`
- `ctaMicrocopyFontSize` — size of the optional microcopy under the CTA button; every brand ships the shared default `DEFAULT_CTA_MICROCOPY_FONT_SIZE` (`13px`)
- `ctaMicrocopyColor` — color of the optional microcopy under the CTA button; every brand ships the shared default `DEFAULT_CTA_MICROCOPY_COLOR` (`#6b6b6b`)
- `unsubscribeHtml` — standalone unsubscribe link block. Most brands can use `DEFAULT_UNSUBSCRIBE`. Override if you need different verbiage. Omitted by the `'letterheadSM'` and `'newsletter'` entries, whose footers come from their layout objects, and by the `'turndown'` and `Transactional` entries, which carry no unsubscribe link at all. When a standard or `'letterhead'` entry omits it, the unsubscribe row is left out (`buildUnsubscribeSection`, grep `function buildUnsubscribeSection`) and the disclosure block takes its 28px top padding.
- `disclosureHtml` — legal/compliance copy: address, dynamic fields (e.g. `{{Case.CaseType}}`, `{{Client.Email}}`), entity name, anti-spam language. Omitted by the `'letterheadSM'` and `'newsletter'` entries, whose footers come from their layout objects.
- `destination` — optional; `'moosend'` marks a template whose HTML is pasted into Moosend: the preheader hint and the Copy button title say Moosend, the Test data card and its preview toggle are hidden, and the preview skips Handlebars substitution (Moosend tags are `*|TAG|*`). Omitted means SendGrid.
- `layout` — optional; omit for the standard banner / body / CTA / body / footer layout. `'referral'` switches the entry to the co-branded referral letter built by `buildReferralMjml()` (grep `function buildReferralMjml`): no banner and no CTA button (the CTA module is hidden while the template is selected), and separate **Callout** and **Steps** form sections appear between the two body editors, each with an on/off toggle that persists across reloads. A section the template doesn't define is hidden. With both off, only one Body field shows and any copy left in the hidden second field is flagged above the preview and left out of the email. `'letterhead'` switches the entry to the firm-letterhead promo built by `buildLetterheadMjml()` (grep `function buildLetterheadMjml`): no banner image; instead a white card with a thick top border holds the logo and a "Call Now" phone side by side over a double rule, then an optional serif **Headline** (its own form segment, shown only for this layout), the body copy, the standard CTA module, the second body field, an editable **Sign-off** line (its own form segment, seeded with the template's default) and a fixed signature block (name, firm line, phone — no logo). The unsubscribe and disclosure blocks sit below the card on the page canvas (`'letterhead'` only). There is no reference number or send date line. `'letterheadSM'` has the same form, header and body as `'letterhead'`, built by `buildLetterheadSMMjml()` (grep `function buildLetterheadSMMjml`); its footer sits inside the card (1px rule, fixed proof line, case-results link, accent dash, legal block with the unsubscribe link last; the proof line and the link are optional, and an entry that omits them, like the Sweet James Transactional entries, gets the rule, the accent dash and the legal block only), the card closes with a 5px ink bottom border, and nothing renders on the canvas below it. `'newsletter'` switches the entry to the Moosend newsletter built by `buildNewsletterMjml()` (grep `function buildNewsletterMjml`): no banner, no Body and no CTA controls; a fixed wrapper (View in browser and Ver en Español row, black masthead band with the logo, optional issue label, state nav card, legal footer) around the issue sections. `'turndown'` switches the entry to the turn-down notice built by `buildTurndownMjml()` (grep `function buildTurndownMjml`): letterhead chrome (it needs a `letterhead` object too), then opening copy, a summary panel and closing copy, with no headline and no CTA button; the panel and its copy come from the `turndown` object.
- `referral` — required when `layout` is `'referral'`; holds that layout's fixed content: `colors` (`ink`, `accent`, `alert`, `calloutBackground`, `muted`), the header images `logoUrl` / `logoAlt` (~3.1:1, shown at up to 260×83) and `partnerLogoUrl` / `partnerLogoAlt` (~4:1, up to 198×49) with the `partnerLabel` above the partner logo — both need dark artwork cropped tight to its edges, since the header is white and any built-in whitespace shrinks the visible logo, `logoPlaceholder` / `partnerLogoPlaceholder` (the labels shown in the dashed stand-ins for those two images; default `Logo` / `Partner logo`), the optional `logoHeight` / `partnerLogoHeight` (the rendered height of each header logo at its fixed 260 / 198 width; defaults 83 / 49 — set them to match a logo file's own aspect ratio so Outlook desktop doesn't stretch it), `signoff`, `signature`, the optional `signatureLines` (an array of extra lines rendered under `signature` in muted 15px sans, phone numbers auto-linked; omitted means none), and the optional callout and steps config: `calloutEyebrow` (callout), `stepsHeading` and `stepIcons` (four `{ url, placeholder }` entries) (steps), and `defaults` (the callout headline / body / note and the four step lines seeded into empty fields when the template is picked). Leaving the callout keys or the steps keys out makes that section unavailable; grep `function referralModuleAvailability` for the deciding construct (the callout is available when `calloutEyebrow` is a string, the steps when `stepIcons` is a non-empty array). `colors.alert` / `colors.calloutBackground` are needed only when the callout is present. When no optional section renders, the second body field is not used. Any image URL starting with `REPLACE_` renders as a dashed placeholder and raises a warning above the preview.

- `letterhead` — required when `layout` is `'letterhead'`, `'letterheadSM'` or `'turndown'`; holds that layout's fixed content: `colors` (`ink` — card top border, 2px rule, headline, body copy and phone; `accent` — the 1px rule under the 2px one; `muted` — the contact label, signature lines and footer / legal block; `canvas` — the page background outside the white card; the optional `text`, read by `'letterheadSM'` and `'turndown'` only — body copy, the sign-off line, the signature, the proof line (`'letterheadSM'`) and the panel values (`'turndown'`), defaulting to `ink` when omitted), the header logo `logoUrl` / `logoAlt` (dark artwork cropped tight to its edges; it sits on white), `logoWidth` / `logoHeight` (the rendered size at desktop width — set them to the file's own aspect ratio so Outlook desktop doesn't stretch it; the image shrinks with the column on phones), `logoPlaceholder` (the label in the dashed stand-in while `logoUrl` starts with `REPLACE_`), the optional `logoHref` (wraps the logo in a link), `contactLabel` (the small muted line above the phone, e.g. "Call Now") and `phone` (rendered bold as a `tel:` link in the header's right cell), `signoff` (the default seeded into the editable **Sign-off** field when the template is picked, only while that field is empty — the email renders whatever the field holds, and an empty field drops the line), `signature` and the optional `signatureLines` (extra lines under the signature in muted 14px sans, phone numbers auto-linked), and `footer` — required for `'letterheadSM'` only. It is fixed footer copy rendered inside the card: `ruleColor` (the 1px rule), `recognizedLabel` (the muted uppercase label of the "Recognized by" row), `badges` (an array of `{ url, alt, width, height }`, rendered right-aligned and 30px tall between the rule and the proof line; set `width` to the file's own aspect ratio at 30px so Outlook desktop does not render natural size; the URLs are plain hotlinks with no `REPLACE_` placeholder handling, so swapping to SendGrid CDN copies is a config-only edit; an empty or missing array drops the row), `proofLine` (plain text, serif 15px), `linkLabel` / `linkUrl` (the "See case results" link) and `legalHtml` (trusted HTML holding the lead-stage disclosure, the sent-to / sent-by lines and the `{{{unsubscribe}}}` link, last).
- `turndown` — required when `layout` is `'turndown'`; every shipped entry builds it with `turndownConfig({ firm, phone, caseType })` (grep `function turndownConfig`; `firm` is HTML, `phone` feeds the closing's "call us" paragraph and is optional, `caseType` defaults to `{{CaseType.FriendlyName}}` and feeds the opening copy only; the panel's Case type row is always `{{Case.CaseType}}`), so a new tenant needs only those three values. It holds that layout's panel and copy: `panel` (`labelWidth`, the label column width in px, default 104; the optional `barColor`, `background`, `labelColor`, `valueColor`, `ruleColor`, `labelFont` and `valueFont` fall back to `letterhead.colors` accent / canvas / muted / text (or ink) / ink, the sans stack and the serif stack), `rows` (an array of `{ label, value, onBehalfOnly }` panel rows above the status row; `value` may hold merge tokens, and a row with `onBehalfOnly: true` renders only for the on-behalf variant), `status` (`{ label, text }`, the last panel row), `preheader` (the preview-text default) and `defaults.self` / `defaults.onBehalf` (each with `openingHtml`, `scopeHtml` and `closingHtml`, Quill-shaped HTML; the scope paragraph sits under a 1px rule inside the panel).
- `newsletter` — required when `layout` is `'newsletter'`; holds that layout's fixed content: `colors` (`canvas` — page background; `card` and `cardBorder` — the state nav card; `band` — the masthead band; `accent` — the logo yellow; `ink` — body text and office links; `muted` — the utility row, issue label and legal footer), the masthead logo `logoUrl` / `logoAlt` (yellow-on-black artwork; a `REPLACE_` value renders a dashed placeholder and a warning), `logoWidth` / `logoHeight`, `logoPlaceholder`, the optional `logoHref`, `firmName`, `siteUrl` / `siteLabel` and `phone` (the copyright line), `states` (the state nav, an array of `{ label, url }`; shown above the issue and again in the footer), `offices` (the footer office links, `{ label, url }`), `social` (the Social row's seven fixed icon links, an array of `{ label, url, iconUrl, placeholder }`: Facebook, YouTube, Instagram, TikTok, LinkedIn, X and Website in that order; every `url` defaults to lernerandrowe.com until the profile URLs are supplied, and a `REPLACE_` `iconUrl` renders a round black placeholder with the `placeholder` letters and a warning) and `disclaimer` (plain text above the office links). The footer's Unsubscribe link and the View in browser link are the Moosend tags, not config.

The `tenants` map (grep `export const tenants`) has one row per firm: `name`, `abbr`, `color` (monogram background), optional `textColor` (monogram letter colour, white when omitted) and `spanishLine` (the Spanish phone line, or `null` when Spanish templates use the main line). `spanishLine` must agree with the Spanish phone lines table below. A new brand needs all three keys (`tenant`, `lang`, `type`) and, for a new firm, a `tenants` row.

### Spanish phone lines

Every Spanish (ESP) template that shows a phone number (header, signature, turn-down closing) uses the tenant's Spanish line. Tenants without one use their main line.

| Tenant | Spanish templates use |
| --- | --- |
| Lerner & Rowe | (520) 357-9776 |
| Keches Law Group | (508) 715-8819 |
| Parrish DeVaughn | (405) 877-5533 |
| Wettermark Keith | main line, (833) 588-9009 |
| Keller Postman | main line, (833) 633-0118 |
| National Disability | main line, (833) 922-2799 |
| Sweeney Merrigan | main line, (617) 391-9001 |
| Sweet James | main line, (800) 900-0000 |

`ctaMicrocopyFontSize` and `ctaMicrocopyColor` exist as per-brand override slots even though every brand currently resolves to the shared default — override either on a brand entry the same way you'd override `unsubscribeHtml`.

Footer renders as two separate blocks (matches SendGrid's template pattern): a 12px unsubscribe link sits alone, followed by the smaller 11px disclosure. Both on an `#f1f1f1` background to visually separate from the white content card (the `'letterhead'` layout puts the same two blocks on its own page canvas, `letterhead.colors.canvas`, below the card; `'letterheadSM'` has no separate footer blocks, and its legal copy sits inside the card; `'turndown'` renders only the disclosure block on its canvas, with no unsubscribe link).

To add a new brand: copy one of the existing entries, give it a new key, edit the values.

Two entries use `layout: 'referral'`. **ND WK - ENG - Referral** (`ndcWkReferral`) loads Merriweather (headings) and Source Sans 3 (body) from Google Fonts; clients that block web fonts (Gmail, Outlook desktop) fall back to Georgia and Arial. Its footer sits inside the white card: its own `disclosureHtml` (company name, address, partner-firm line, sent-to line) above the unsubscribe link. It deliberately carries no `{{CaseType.*}}` merge field — the recipient has already signed, so the NDC promotional entry's "you contacted us about a potential … claim" disclosure does not apply.

**Keller Postman (KP) - ENG - Referral** (`kpSweetJamesReferral`) is body-only. It omits the callout and steps config, so those form sections never appear and the marketer writes one Body field. It uses the KP palette, signs "John Taylor, Chief Operating Officer, Client Services, Keller Postman LLC, (833) 633-0118" via the optional `signatureLines` key, and its footer reads Keller Postman LLC / Chicago address / "Our partner firm: Sweet James Accident Attorneys" with no `{{CaseType.*}}`. Its logos use per-config `logoHeight` / `partnerLogoHeight` so each renders at its own aspect ratio.

`lernerRoweV2`, `lernerRoweTransactional`, `sweeneyMerrigan`, `sweeneyMerriganEs`, `sweeneyMerriganTransactional`, `sweeneyMerriganTransactionalEs`, `kechesLeadEsV2`, `kechesTransactionalEs`, `sweetJames`, `sweetJamesEs`, `sweetJamesTransactional`, `sweetJamesTransactionalEs` and `wettermarkKeithV2` use `layout: 'letterheadSM'` (the Sweet James entries and `wettermarkKeithV2` add a header band for their white logo; the Sweet James entries have no badge row, and set `colors.text` to near-black `#222222` so body copy, sign-off, signature and proof line are not navy; the navy ink stays on the bars, headline and links); no current entry uses `layout: 'letterhead'`. **Sweeney Merrigan (SM) - ENG - Promotional** (`sweeneyMerrigan`) is a promotional template in a firm-letterhead format: logo on the left, "Call Now" and (617) 391-9001 on the right, a 2px black + 1px red double rule, Georgia headline and body copy, the standard CTA button (black fill), and a "Sincerely," sign-off (editable in the Sign-off field) over the fixed "Marvin / Client Care Manager / Sweeney Merrigan Personal Injury Lawyers / (617) 391-9001" signature block, with no logo. All four Sweeney Merrigan entries sign as Marvin, Client Care Manager. Palette sampled from the logo file: ink `#1A1818`, accent `#EB150D`. It uses no web fonts. Its footer sits inside the white card under the signature: a 1px rule; a "Recognized by" row (muted uppercase label left, the Best Lawyers, Super Lawyers and BBB A+ Accredited badges right, hotlinked from sweeneymerrigan.com, so move them to the SendGrid CDN before production sends; on phones the badges stack under the label); "Over $84 million recovered in a single case. 100+ years of combined experience. 250+ Google reviews."; a "See case results" link to the case-results page; a short red dash; then the lead-stage `{{CaseType.FriendlyName}}` disclosure, the sent-to `{{Client.Email}}` / sent-by Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210 lines and an ink Unsubscribe link last. A 5px black bar closes the card.

**Sweet James (SJ) - ENG - Transactional** (`sweetJamesTransactional`) and **Sweet James (SJ) - ESP - Transactional** (`sweetJamesTransactionalEs`) are for signed clients (case updates, document requests), not leads. They keep the Sweet James palette, logo, navy header band, phone and signature, with three differences from the Promotional entries: the header label reads "Questions about your case?" / "¿Preguntas sobre su caso?" instead of "Get Help Now. Open 24/7"; the footer has no proof line and no case-results link; and the legal block has no "Attorney Advertising" disclaimer and no unsubscribe link (it says the recipient hired Sweet James, then the sent-to and sent-by lines). All four Sweet James entries sign as "Marvin" over a title ("Client Care Manager" in English, "Gerente de Atención al Cliente" in Spanish, then the firm name and phone); the name is fixed in the template config, so change it there if the firm names a different sender. Keep the copy and any CTA about the client's own case: promotional content in the body would make the message commercial again, and it would then need the Promotional template's unsubscribe link.

**Sweeney Merrigan (SM) - ESP - Promotional** (`sweeneyMerriganEs`) is the Spanish version of the entry above, with the same logo, colors, phone, badges and links. Translated: the header label ("Llame ahora"), "Reconocidos por", the proof line ("Más de $84 millones recuperados en un solo caso. Más de 100 años de experiencia combinada. Más de 250 opiniones en Google."), the "Ver resultados de casos" link label, the legal block and the "Cancelar suscripción" link. Firm branding stays English: the "Sincerely," sign-off default (type a Spanish one in the Sign-off field), the "Marvin / Client Care Manager / Sweeney Merrigan Personal Injury Lawyers" signature block and the sent-by line. The CTA button text is yours to type (the firm's journeys use "Llamar ahora"). The disclosure has no case type, because `{{CaseType.FriendlyName}}` renders in English.

**Keches Law Group (KLG) - ESP - Promotional v2** (`kechesLeadEsV2`) is the Spanish-language Keches entry in the same in-card-footer letterhead format (`layout: 'letterheadSM'`, built by `buildLetterheadSMMjml`), placed beside the untouched `kechesLeadEs` banner entry. Header: the SendGrid-hosted "Keches Law · Injury Attorneys" lockup (680×155, rendered 240×55, linked to kecheslaw.com/es/) on the left, "Llame ahora" and (508) 715-8819 (the firm's Spanish line) on the right, a 2px dark-blue + 1px light-blue double rule, Georgia headline and body copy. Palette from the firm's brand guidelines: ink `#245280` (PMS 541C) on the bars, rules, headline and header phone, text `#333132` (PMS 179-15C black) on body copy, sign-off, signature and proof line, accent `#3279BB` (PMS 106-7C), canvas `#EDF1F5`, footer rule `#C3C4C6` (PMS 179-4C); CTA `#245280` with white text like the other Keches entries. Sign-off "Atentamente," (editable in the Sign-off field) over the fixed "El equipo de Keches Law / Keches Law Injury Attorneys / (508) 715-8819" block, with no logo. In-card footer: a "Reconocido por" row with the Best Lawyers (98×30), American Association for Justice (92×30) and Super Lawyers (43×36, the only file the firm has is square) badges hotlinked from kecheslaw.com (every Keches award badge carries a year, so replace them with current files on the SendGrid CDN before production sends); the proof line "Más de $3 mil millones ganados para nuestros clientes desde 1986. 50 abogados con experiencia. Sin honorarios a menos que ganemos." (the firm's own sentences from kecheslaw.com/es/); a "Ver resultados" link to kecheslaw.com/es/verdicts-settlements/; a light-blue dash; then the lead-stage `{{CaseType.FriendlyName}}` disclosure from `kechesLeadEs` (reworded to "que aparece a continuación", since the unsubscribe link now sits below it), the sent-to `{{Client.Email}}` / sent-by Keches Law Group, 2 Lakeshore Center, Suite 3, Bridgewater, MA 02324 lines and a dark-blue "Cancelar suscripción" link last. The builder escapes `proofLine`, `linkLabel`, `recognizedLabel`, `signature` and `signatureLines`, so those hold literal accented characters rather than HTML entities; only `legalHtml` uses entities.

**Wettermark Keith (WK) - ENG - Promotional v2** (`wettermarkKeithV2`) follows the Sweet James design (`layout: 'letterheadSM'` with `letterhead.headerBand`) with Wettermark Keith's assets, placed beside the untouched `wettermarkKeith` banner entry. Header: the reversed (white-lettering) WK logo (`d98f6c72…/1200x290.png` on the SendGrid CDN) at 220×53, linked to wkfirm.com, on a black `#040707` band, with "Call Now" in white and (833) 588-9009 in gold `#DDC35E`, then one 4px gold bar. Georgia headline and body copy in `#040707` on a white card over a `#F8F5EA` canvas; gold CTA button with black text; a "Sincerely," sign-off (editable) over the fixed "Steven / Client Care Manager / Wettermark Keith Personal Injury Lawyers / (833) 588-9009" signature block. In-card footer, no badge row: the proof line "Over $1.5 billion recovered in verdicts and settlements, including a $34.5 million verdict for an injured railroad worker." (from wkfirm.com/results/); a "See case results" link to that page; a gold dash; then the lead-stage `{{Case.CaseType}}` disclosure, an "Attorney Advertising" line with the Alabama Rule 7.2(e) statement and the results page's "Past results do not guarantee future outcomes." (confirm with legal), the sent-to `{{Client.Email}}` / sent-by Wettermark Keith, 100 Grandview Pl, Suite 530, Birmingham, AL 35243 lines and a black Unsubscribe link last. The firm blurb from `wettermarkKeith`'s disclosure is not carried over.

**Lerner & Rowe (LR) - ENG - Promotional v2** (`lernerRoweV2`) is the same in-card-footer letterhead format (`layout: 'letterheadSM'`, built by `buildLetterheadSMMjml`) with Lerner & Rowe's assets: the standard LR logo file (200×72) linked to lernerandrowe.com, "Call Now" and 844-977-1900, a 2px black + 1px yellow (`#FFF200`) double rule, the brand's yellow CTA button with black text, and a "Sincerely," sign-off (editable) over the fixed "The Lerner and Rowe Team / Lerner and Rowe Injury Attorneys / 844-977-1900" signature block. The footer sits inside the card: a "Recognized by" row with Best Lawyers 2027 (87×30), Best Law Firms 2027 (31×36) and the American Academy of Attorneys 1 Billion Dollar Club seal (49×36), all SendGrid CDN copies of the lernerandrowe.com award files; the proof line "Billions of dollars recovered for more than 150,000 clients (multi-state recoveries)."; a "See case results" link to lernerandrowe.com/billion-dollar-results/; then the legal block (the lead-stage disclosure, the site's "Results may reflect work performed by Lerner and Rowe Injury Attorneys, or other associated firms." line, the Phoenix address and a black Unsubscribe link). **Lerner & Rowe (LR) - ENG - Transactional** (`lernerRoweTransactional`) uses the same format without the promotional pieces (no badges, proof line, results link or Unsubscribe link; header label "Questions about your case?"), like `sweeneyMerriganTransactional`. The original **Lerner & Rowe (LR) - ENG - Promotional** banner entry stays as is.

**Lerner & Rowe (LR) - ENG - Turn Down** (`lernerRoweTurnDown`) is the first `layout: 'turndown'` entry: a notice that the firm cannot take a case. It reuses the `lernerRoweV2` letterhead chrome and the standard LR disclosure, then renders the opening copy, a summary panel (a 4px yellow bar beside a `#F4F2EE` cell with Case type, Injured party and a Status row, a 1px rule and a bold-led scope paragraph) and the closing copy, with a "Take care," sign-off over the fixed Lerner and Rowe Team signature block. There is no headline, CTA button, title or promo markup. On narrow screens the panel's labels stack over their values. The on-behalf variant adds a Relationship row (`{{Matter.IPRelationship}}`); for now the form always renders the self variant. Sample test data seeds `InjuredParty` (First `Sofia`) and `Matter` (IPRelationship `Child`); a test-data object you saved earlier needs `"InjuredParty": { "First": "Sofia" }` and `"Matter": { "IPRelationship": "Child" }` added by hand.

The other six turn-down entries use the same layout, panel and wording (from `turndownConfig`), the "Take care," sign-off and a "The {Firm} Team" signature, with each tenant's assets. Their disclosures are the tenant's promotional legal lines without the marketing blurb, on the canvas below the card.
- **Keller Postman (KP) - ENG - Turn Down** (`kellerPostmanTurnDown`): the KP logo (240×44), "Call Now" (833) 633-0118, navy `#0A1D40` / green `#20CE9C`, canvas `#EEF2F7`.
- **National Disability (ND) - ENG - Turn Down** (`nationalDisabilityCenterTurnDown`): names the firm National Disability (as nationdisability.com does) but keeps the DBC lockup (240×77), navy `#1B2A47` / gold `#E3B437`, "Call Now" (833) 922-2799 (the site's 24/7 line), and uses `{{Case.CaseType}}` like the ND promotional disclosure.
- **Wettermark Keith (WK) - ENG - Turn Down** (`wettermarkKeithTurnDown`): the colour WK logo (220×54), "Call Now" (833) 588-9009, black `#040707` / gold `#DDC35E`, and `{{Case.CaseType}}` like the WK promotional disclosure.
- **Parrish DeVaughn (PDV) - ENG - Turn Down** (`parrishDevaughnTurnDown`): the tight-cropped PDV logo (260×72, the same file as the promotional banners), "Call 24/7" (405) 232-1985, grey `#383A35` / red `#ED1C24`.
- **Sweeney Merrigan (SM) - ENG - Turn Down** (`sweeneyMerriganTurnDown`): the SM promotional header assets, black `#1A1818` / red `#EB150D`; unlike `sweeneyMerrigan` its legal copy sits on the canvas below the card, not in an in-card footer.
- **Keches Law Group (KLG) - ENG - Turn Down** (`kechesTurnDown`): the `kechesLeadEsV2` lockup and palette (dark blue `#245280` chrome, `text` `#333132` running text), "Call Now" (617) 898-0808 (the main English line).

**Lerner & Rowe (LR) - ESP - Turn Down** (`lernerRoweTurnDownEs`) is the Spanish clone of `lernerRoweTurnDown`: same chrome, panel and Recipient variants, with copy from `turndownConfigEs` (the firm's ESP Turn Down v2 Self / Third Party copy). Panel labels read Tipo de caso, Parte lesionada, Relación and Estado (a 124px label column). The header reads "Llame ahora" and every phone is the Spanish line (520) 357-9776; the sign-off seeds "Atentamente," over "El equipo de Lerner and Rowe / Lerner and Rowe Injury Attorneys / 520-357-9776". The footer is the `lernerRoweEs` disclosure. `{{Case.CaseType}}`, `{{CaseType.FriendlyName}}` and `{{Matter.IPRelationship}}` render whatever the data holds, which is English today.

**Keches Law Group (KLG) - ESP - Turn Down** (`kechesTurnDownEs`) is the Spanish clone of `kechesTurnDown` with the same `turndownConfigEs` copy: the `kechesTurnDown` lockup and palette, the logo linked to kecheslaw.com/es/, "Llame ahora" and the Spanish line (508) 715-8819 in the header, closing and signature, and an "Atentamente," sign-off over "El equipo de Keches Law / Keches Law Group / (508) 715-8819". The footer is the `kechesLeadEs` legal lines without the firm blurb, with the unsubscribe sentence replaced by "comuníquese con nosotros de inmediato".

**Parrish DeVaughn (PDV) - ESP - Turn Down** (`parrishDevaughnTurnDownEs`) is the Spanish clone of `parrishDevaughnTurnDown` with the same `turndownConfigEs` copy: the PDV logo and palette, "Llame 24/7" and the Spanish line (405) 877-5533 in the header, closing and signature, and an "Atentamente," sign-off over "El equipo de Parrish DeVaughn / Parrish DeVaughn Injury Lawyers / (405) 877-5533". The footer is the `parrishDevaughnEs` legal lines without the firm blurb.

**Wettermark Keith (WK) - ESP - Turn Down** (`wettermarkKeithTurnDownEs`) is the Spanish clone of `wettermarkKeithTurnDown` with the same `turndownConfigEs` copy and `{{Case.CaseType}}` token: the WK logo and palette, "Llame ahora" and the main line (833) 588-9009 (WK has no Spanish line), and an "Atentamente," sign-off over "El equipo de Wettermark Keith / Wettermark Keith Personal Injury Lawyers / (833) 588-9009". WK has no ESP promotional entry, so the footer is the English turn-down disclosure translated in the wording of the other ESP disclosures.

**National Disability (ND) - ESP - Turn Down** (`nationalDisabilityCenterTurnDownEs`) is the Spanish clone of `nationalDisabilityCenterTurnDown` with the same `turndownConfigEs` copy and `{{Case.CaseType}}` token: DBC lockup, navy / gold, "Llame ahora" and the main line (833) 922-2799 (ND has no Spanish line), and an "Atentamente," sign-off over "El equipo de National Disability / National Disability / (833) 922-2799". ND has no ESP promotional entry, so the footer is the English turn-down disclosure translated in the wording of the other ESP disclosures.

**Sweeney Merrigan (SM) - ESP - Turn Down** (`sweeneyMerriganTurnDownEs`) is the Spanish clone of `sweeneyMerriganTurnDown` with the same `turndownConfigEs` copy: the SM logo and palette, "Llame ahora" and the main line (617) 391-9001 (SM has no Spanish line), and an "Atentamente," sign-off over "Marvin / Gerente de Atención al Cliente / Sweeney Merrigan Personal Injury Lawyers / (617) 391-9001". The footer is the `sweeneyMerriganEs` legal lines split into the standard four lines, without the unsubscribe link; like that entry it has no case-type token.

**Lerner & Rowe (LR) - ENG - Newsletter** (`lernerRoweNewsletter`) is the first `layout: 'newsletter'` entry, with `destination: 'moosend'`. It renders the Direction C wrapper on a `#F4F2EE` canvas: a centered View in browser row (with an optional Ver en Español link), a `#000306` masthead band holding the yellow-on-black logo (a dashed placeholder until the artwork URL is set), an optional issue label, the 11-state nav in a white bordered card, and a legal footer (the state nav again, the disclaimer, five office links, "Lawyer Advertising Material" with Unsubscribe, and the copyright, site and phone line). Every state and office link points at lernerandrowe.com until per-state URLs are filled in, and the disclaimer copy is from the design and needs legal confirmation. The issue sections are added by later releases; an issue with none compiles cleanly.

## Output format

- Compiled HTML is fully inlined (MJML handles this)
- Mobile-responsive via MJML defaults
- Font stack: `Arial, Helvetica, sans-serif` (email-safe)
- A URL variable CTA outputs `{{name}}` (Handlebars double-braces); a Web address CTA keeps `https://…`, `mailto:` and `sms:` as typed. The link dialog's URL / variable field still accepts `{{name}}` and `{{{name}}}` as typed
- Unsubscribe link uses `{{{unsubscribe}}}` (Handlebars triple-braces — matches SendGrid's own default template for Marketing Campaigns, prevents HTML-escaping of the URL)
- Moosend templates keep `*|ARCHIVE|*` (View in browser) and `*|UNSUB|*` (Unsubscribe) raw in the copied HTML; they carry no `{{…}}` tokens
- `tel:` CTA buttons render with `target="_self"` (iOS Mail silently fails the dial intent on `_blank`); URL CTAs use `_blank`
- CTA button: 16px font, 4px border-radius (modern mobile tap target)
- Footer: 11–12px `#6b6b6b` on `#f1f1f1` background (passes WCAG AA contrast) (letterhead layouts: on the page canvas, or inside the white card for `'letterheadSM'`)
- `format-detection` and `x-apple-disable-message-reformatting` meta tags are emitted to suppress iOS auto-detection and Apple's auto-reformatting
- CTA microcopy (when present) renders as a centered, 13px `#6b6b6b` block directly beneath the CTA button, with any links inside it muted gray rather than the standard link-blue used in body copy, and the button's own bottom padding tightens from 18px to 6px so the caption reads as attached to the button

## Scope

**In:** the Lerner & Rowe newsletter layout shell for Moosend (fixed wrapper, issue label, Spanish link), single CTA with optional supporting microcopy, two rich-text body sections (bold / italics / lists / links), multiple brand templates, live preview with desktop/mobile viewport toggle, dark-mode preview simulation (Gmail / Outlook / Apple Mail), raw HTML inspector modal, one-click copy with validation + invalid-field highlighting, plaintext phone auto-linking, preview-only Handlebars test data (full SendGrid helper dialect — `#if` / `#each` / `#equals` / `#notEquals` / `#greaterThan` / `#lessThan` / `insert` / `formatDate`) with missing-data chips, humanized syntax-error banner, `localStorage` persistence, and Partner newsletter mode (paste or upload a finished Sweet James file, unwrap, sandboxed preview, copy).

**Out:** multiple CTAs, image uploads, A/B variants, subject line injection, persistence of email content (only the test-data JSON and toggle state persist in the browser; newsletter drafts are files you save and load yourself).

## Files

- `Email Builder.bat` — double-click launcher (Windows)
- `EmailBuilder-Mac/` — zip-and-go Mac bundle, a folder copy of the app (`index.html`, `css/`, `js/` and the favicons) plus the `Email Builder.command` launcher and the first-run `README.txt`; refresh and zip it with `python scripts/package-mac.py` (writes `dist/EmailBuilder-Mac.zip`, git-ignored)
- `index.html` — the page markup and a single module script tag that loads `js/editor.js`, where the app itself lives.
- `css/styles.css` — the app's styles.
- `js/` — the app as native ES modules, with no build step (`js/templates.js` holds the brand configs). ARCHITECTURE.md is the module map.
- `js/dev/` — dev-only Ctrl+Shift+T test harness (`harness.js`), loaded on demand the first time the shortcut is pressed.
- `fixtures/` — sample partner newsletter files used by the Ctrl+Shift+T test harness (not shipped in the Mac bundle).
- `README.md` — this file.
