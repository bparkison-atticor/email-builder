import { DEFAULT_FONT, buildMjmlHeadPreamble, buildCtaBlock, isPlaceholderAsset, referralPlaceholder, referralImage } from '../compile.js';
import { escapeHtml, phoneDigits, hasRichHtml, richTextToMjText, isValidPhone, sanitizeLinkUrl } from '../helpers.js';
import { templates } from '../templates.js';

// --- Newsletter layout (templates with layout: 'newsletter') ---
// The issue is sent from Moosend. The fixed wrapper (utility row, masthead,
// issue label, state nav, legal footer) comes from tpl.newsletter; the body is
// an ordered list of blocks from NEWSLETTER_BLOCK_TYPES (filled in later).
export function isNewsletterLayout(tpl) { return !!tpl && tpl.layout === 'newsletter'; }

// 'moosend' or 'sendgrid' (the default for every template without the field).
export function templateDestination(tpl) { return tpl && tpl.destination === 'moosend' ? 'moosend' : 'sendgrid'; }

// Destination-specific UI strings, so no hint hardcodes a sending platform.
export const DESTINATION_UI = {
  sendgrid: { subjectHint: 'Subject line is set in SendGrid, not here.', copyTitle: '' },
  moosend:  { subjectHint: 'Subject line is set in Moosend, not here.', copyTitle: 'Copy HTML, then paste it into Moosend’s HTML editor' },
};

// Moosend merge tags kept raw in the compiled HTML. The preview maps their
// hrefs to an inert anchor; Copy HTML keeps them untouched.
export const MOOSEND_ARCHIVE_TAG = '*|ARCHIVE|*';

export const MOOSEND_UNSUB_TAG = '*|UNSUB|*';

export const MOOSEND_PREVIEW_TAGS = [MOOSEND_ARCHIVE_TAG, MOOSEND_UNSUB_TAG];

// Pure, preview only. Split/join on the exact href so only hrefs change and
// no regex or replacement pattern ever sees the tag characters.
export function moosendPreviewLinks(html) {
  let s = String(html);
  for (const tag of MOOSEND_PREVIEW_TAGS) {
    s = s.split('href="' + tag + '"').join('href="#moosend-preview"');
  }
  return s;
}

// Pure. Link value for a newsletter href: empty stays empty, a bare phone
// number becomes tel:, everything else goes through the link allowlist
// (javascript: becomes #; Moosend tags, https: and mailto: pass). Handlebars
// tokens become # too: sanitizeLinkUrl lets them through for SendGrid, but a
// Moosend template must never emit one.
export function nlHref(url) {
  const v = nlStr(url);
  if (!v) return '';
  if (v.replace(/[\u0000-\u0020]/g, '').startsWith('{{')) return '#';
  const hasScheme = /^[a-z][a-z0-9+.\-]*:/i.test(v);
  if (!hasScheme && !v.startsWith('*|') && !v.startsWith('#') && isValidPhone(v)) return 'tel:' + phoneDigits(v);
  return sanitizeLinkUrl(v);
}

export const NL_DOT = '<span style="color:#bbbbbb;">&nbsp;&middot;&nbsp;</span>';

export function nlLinkList(items, style) {
  return items
    .map(i => `<a href="${escapeHtml(nlHref(i.url))}" target="_blank" rel="noopener noreferrer" style="${style}">${escapeHtml(i.label)}</a>`)
    .join(NL_DOT);
}

export const NL_GAP = '    <mj-section padding="0"><mj-column><mj-spacer height="20px" /></mj-column></mj-section>\n';

// Pure. Trimmed string; null and undefined become ''. The one trim helper for
// the newsletter region (FIND-SPRINT-016-45).
export function nlStr(v) { return String(v ?? '').trim(); }

// Pure. Label/URL pair for a link or button: null unless both trimmed values
// are non-empty, else { text, href, isPhone } with the href through nlHref.
export function nlLink(label, url) {
  const text = nlStr(label);
  const raw = nlStr(url);
  if (!text || !raw) return null;
  const href = nlHref(raw);
  return { text, href, isPhone: /^tel:/i.test(href) };
}

// Pure. Image for a card slot: a real URL gives a fluid escaped img, an empty
// or REPLACE_ URL gives the dashed placeholder at the same size. `label` is
// trusted code-built HTML (for example `Photo 598&times;336`). Never pass
// marketer text as `label`.
export function nlImage(url, alt, width, height, label) {
  const u = String(url || '').trim();
  if (isPlaceholderAsset(u)) {
    return referralPlaceholder(label, width, height, { border: '2px dashed #9A968E', round: false, color: '#6b6b6b', fluid: true, fill: '#DAD7D0', fontFamily: DEFAULT_FONT });
  }
  return referralImage(u, alt, width, height, true);
}

// Pure. Wraps raw HTML in a zero-padding mj-table so it can sit in a column.
export function nlSlot(html) {
  return `<mj-table padding="0" cellpadding="0" cellspacing="0"><tr><td>${html}</td></tr></mj-table>`;
}

// Pure. A button through buildCtaBlock, or '' unless both label and URL are
// set. The href goes through nlHref. opts { align, bg, color } override the
// alignment and the button colors for this one button.
export function nlButton(label, url, tpl, opts = {}) {
  const l = nlLink(label, url);
  if (!l) return '';
  return buildCtaBlock(
    { on: true, text: l.text, href: l.href, isPhone: l.isPhone, microcopyHtml: '' },
    { ...tpl, ctaBackgroundColor: opts.bg || tpl.ctaBackgroundColor, ctaTextColor: opts.color || tpl.ctaTextColor },
    { align: opts.align || null }
  );
}

// Pure. Bold underlined text link with an arrow, or '' unless both are set.
export function nlTextLink(label, url, c) {
  const l = nlLink(label, url);
  if (!l) return '';
  const attrs = l.isPhone ? '' : ' target="_blank" rel="noopener noreferrer"';
  return `        <mj-text padding="4px 0 0 0"><a href="${escapeHtml(l.href)}"${attrs} style="color:${c.ink};font-weight:700;text-decoration:underline;">${escapeHtml(l.text)}&nbsp;&rarr;</a></mj-text>
`;
}

// Pure. Kicker/eyebrow, headline and rich body paragraphs, each only when
// non-empty. s = { eyebrowKey, headlineKey, headlineSize, bodyKeys, bodySize }.
export function nlTextStack(tpl, p, s) {
  const c = tpl.newsletter.colors;
  let out = '';
  const eyebrow = nlStr(p[s.eyebrowKey]);
  if (eyebrow) out += `        <mj-text padding="0 0 8px 0" font-size="12px" letter-spacing="2px" text-transform="uppercase" color="${c.muted}">${escapeHtml(eyebrow)}</mj-text>
`;
  const headline = nlStr(p[s.headlineKey]);
  if (headline) out += `        <mj-text padding="0 0 12px 0" font-size="${s.headlineSize}" font-weight="700" line-height="1.25" color="${c.ink}">${escapeHtml(headline)}</mj-text>
`;
  s.bodyKeys.forEach(k => {
    if (!hasRichHtml(p[k])) return;
    out += richTextToMjText(p[k], tpl, { fontSize: s.bodySize, color: c.ink, linkColor: c.ink, padding: '0 0 14px 0', blockMargin: 14 }) + '\n';
  });
  return out;
}

// Pure. Yellow 12x22 rectangle beside a letter-spaced caps label.
export function buildNlSectionHeader(tpl, props) {
  const c = tpl.newsletter.colors;
  return `    <mj-section padding="4px 0 0 0">
      <mj-column>
        <mj-table padding="0" cellpadding="0" cellspacing="0"><tr>
          <td width="12" height="22" bgcolor="${c.accent}" style="width:12px;height:22px;background-color:${c.accent};font-size:0;line-height:0;">&nbsp;</td>
          <td style="padding:0 0 0 14px;font-family:${DEFAULT_FONT};font-size:14px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${c.ink};vertical-align:middle;">${escapeHtml(props.label)}</td>
        </tr></mj-table>
      </mj-column>
    </mj-section>
`;
}

// Pure. Article card in one of four layouts.
export function buildNlArticle(tpl, props) {
  const c = tpl.newsletter.colors;
  const alt = props.imageAlt || props.headline;
  const link = props.linkStyle === 'link'
    ? nlTextLink(props.linkLabel, props.linkUrl, c)
    : nlButton(props.linkLabel, props.linkUrl, tpl, { align: 'left' });
  const text = nlTextStack(tpl, props, { eyebrowKey: 'kicker', headlineKey: 'headline', headlineSize: '22px', bodyKeys: ['bodyHtml'], bodySize: '16px' }) + link;
  const textSection = `    <mj-section padding="26px 30px 24px 30px" css-class="nl-pad">
      <mj-column>
${text}      </mj-column>
    </mj-section>
`;
  let inner;
  if (props.layout === 'imageLeft' || props.layout === 'imageRight') {
    const imgCol = nlSlot(nlImage(props.imageUrl, alt, 268, 179, '268&times;179'));
    const textCol = `
${text}      `;
    const cols = props.layout === 'imageLeft' ? [imgCol, textCol] : [textCol, imgCol];
    const pads = ['0 10px 0 0', '0 0 0 10px'];
    inner = `    <mj-section padding="20px" css-class="nl-pad">
${cols.map((col, i) => `      <mj-column width="50%" padding="${pads[i]}">${col}</mj-column>
`).join('')}    </mj-section>
`;
  } else if (props.layout === 'compact') {
    inner = textSection;
  } else {
    inner = `    <mj-section padding="0">
      <mj-column>${nlSlot(nlImage(props.imageUrl, alt, 598, 336, 'Photo 598&times;336'))}</mj-column>
    </mj-section>
` + textSection;
  }
  return `    <mj-wrapper padding="0" border="1px solid ${c.cardBorder}" background-color="${c.card}">
${inner}    </mj-wrapper>
`;
}

// Pure. Intro letter: 598x337 hero, eyebrow, 30px headline, two paragraphs.
export function buildNlIntroLetter(tpl, props) {
  const c = tpl.newsletter.colors;
  const alt = props.heroAlt || props.headline;
  const text = nlTextStack(tpl, props, { eyebrowKey: 'eyebrow', headlineKey: 'headline', headlineSize: '30px', bodyKeys: ['para1Html', 'para2Html'], bodySize: '17px' });
  return `    <mj-wrapper padding="0" border="1px solid ${c.cardBorder}" background-color="${c.card}">
    <mj-section padding="0">
      <mj-column>${nlSlot(nlImage(props.heroUrl, alt, 598, 337, 'Hero photo 598&times;337'))}</mj-column>
    </mj-section>
    <mj-section padding="28px 30px 26px 30px" css-class="nl-pad">
      <mj-column>
${text}      </mj-column>
    </mj-section>
    </mj-wrapper>
`;
}

// Pure. One to three number + label cards in an mj-group so they stay on one
// row on phones. A pair with both parts empty is dropped and the rest share
// the width. Positional column padding makes the ~10px gaps while the outer
// edges stay flush with the full-width cards; inner-border/inner-background
// draw the card inside that padding.
export function buildNlStatStrip(tpl, props) {
  const c = tpl.newsletter.colors;
  const stats = [1, 2, 3].map(i => ({ n: nlStr(props['stat' + i + 'Number']), l: nlStr(props['stat' + i + 'Label']) })).filter(x => x.n || x.l);
  const k = stats.length;
  if (!k) return '';
  const w = k === 3 ? '33.33%' : k === 2 ? '50%' : '100%';
  const pads = k === 3 ? ['0 7px 0 0', '0 3px', '0 0 0 7px'] : k === 2 ? ['0 5px 0 0', '0 0 0 5px'] : ['0'];
  const cols = stats.map((x, i) => {
    const num = x.n ? `          <mj-text css-class="nl-stat-num" align="center" padding="20px 10px 4px 10px" font-size="30px" font-weight="700" line-height="1.2" color="${c.ink}">${escapeHtml(x.n)}</mj-text>
` : '';
    const lab = x.l ? `          <mj-text css-class="nl-stat-label" align="center" padding="0 10px 20px 10px" font-size="11px" letter-spacing="1.5px" text-transform="uppercase" line-height="1.5" color="${c.muted}">${escapeHtml(x.l)}</mj-text>
` : '';
    return `        <mj-column width="${w}" padding="${pads[i]}" inner-background-color="${c.card}" inner-border-top="4px solid ${c.accent}" inner-border-left="1px solid ${c.cardBorder}" inner-border-right="1px solid ${c.cardBorder}" inner-border-bottom="1px solid ${c.cardBorder}" vertical-align="top">
${num}${lab}        </mj-column>
`;
  }).join('');
  return `    <mj-section padding="0">
      <mj-group>
${cols}      </mj-group>
    </mj-section>
`;
}

// Pure. White card with a 4px yellow top border: optional 598x199 image
// (placeholder when the URL is empty), headline, one line and a button.
export function buildNlPromoBand(tpl, props) {
  const c = tpl.newsletter.colors;
  const img = props.imageMode === 'image' ? `    <mj-section padding="0">
      <mj-column>${nlSlot(nlImage(props.imageUrl, props.imageAlt || props.headline, 598, 199, 'Promo image 598&times;199'))}</mj-column>
    </mj-section>
` : '';
  const headline = nlStr(props.headline);
  const line = nlStr(props.line);
  const text = (headline ? `        <mj-text padding="0 0 10px 0" font-size="24px" font-weight="700" line-height="1.25" color="${c.ink}">${escapeHtml(headline)}</mj-text>
` : '') + (line ? `        <mj-text padding="0 0 6px 0" font-size="16px" color="${c.ink}">${escapeHtml(line)}</mj-text>
` : '') + nlButton(props.buttonLabel, props.buttonUrl, tpl, { align: 'left' });
  return `    <mj-wrapper padding="0" border-top="4px solid ${c.accent}" border-left="1px solid ${c.cardBorder}" border-right="1px solid ${c.cardBorder}" border-bottom="1px solid ${c.cardBorder}" background-color="${c.card}">
${img}    <mj-section padding="26px 30px 26px 30px" css-class="nl-pad">
      <mj-column>
${text}      </mj-column>
    </mj-section>
    </mj-wrapper>
`;
}

// Pure. Full-width yellow card: centered headline, line and a white button
// with black text (nlButton color override; no align, so it centers).
export function buildNlCtaBand(tpl, props) {
  const c = tpl.newsletter.colors;
  const headline = nlStr(props.headline);
  const line = nlStr(props.line);
  const text = (headline ? `        <mj-text align="center" padding="0 0 10px 0" font-size="26px" font-weight="700" line-height="1.25" color="${c.ink}">${escapeHtml(headline)}</mj-text>
` : '') + (line ? `        <mj-text align="center" padding="0 0 6px 0" font-size="17px" color="${c.ink}">${escapeHtml(line)}</mj-text>
` : '') + nlButton(props.buttonLabel, props.buttonUrl, tpl, { bg: '#ffffff', color: c.ink });
  return `    <mj-section padding="40px 30px" background-color="${c.accent}" css-class="nl-pad">
      <mj-column>
${text}      </mj-column>
    </mj-section>
`;
}

// Pure. White card: centered headline and line over the 7 fixed round icon
// links from newsletter.social (placeholders while the iconUrl is REPLACE_).
export function buildNlSocialRow(tpl, props) {
  const c = tpl.newsletter.colors;
  const n = tpl.newsletter;
  const headline = nlStr(props.headline);
  const line = nlStr(props.line);
  const ICON = 40, GAP = 2;
  const cells = n.social.map(s => {
    const icon = isPlaceholderAsset(s.iconUrl)
      ? referralPlaceholder(escapeHtml(s.placeholder), ICON, ICON, { border: '2px solid #000000', round: true, color: c.accent, fill: '#000000', fontFamily: DEFAULT_FONT })
      : referralImage(s.iconUrl, s.label, ICON, ICON);
    return `<td style="padding:0 ${GAP}px;"><a href="${escapeHtml(nlHref(s.url))}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">${icon}</a></td>`;
  }).join('');
  const text = (headline ? `        <mj-text align="center" padding="0 0 8px 0" font-size="24px" font-weight="700" line-height="1.25" color="${c.ink}">${escapeHtml(headline)}</mj-text>
` : '') + (line ? `        <mj-text align="center" padding="0" font-size="16px" color="${c.muted}">${escapeHtml(line)}</mj-text>
` : '');
  return `    <mj-section padding="32px 30px" background-color="${c.card}" border="1px solid ${c.cardBorder}" css-class="nl-pad">
      <mj-column>
${text}        <mj-table padding="18px 0 0 0" cellpadding="0" cellspacing="0" width="${n.social.length * (ICON + 2 * GAP)}px" align="center"><tr>${cells}</tr></mj-table>
      </mj-column>
    </mj-section>
`;
}

// Pure. Black band: white tagline, up to two proof points each under a short
// yellow dash (they stack on phones), a yellow button and the fixed phone line.
export function buildNlTrustBand(tpl, props) {
  const c = tpl.newsletter.colors;
  const n = tpl.newsletter;
  const tagline = nlStr(props.tagline);
  const proofs = [props.proof1, props.proof2].map(x => nlStr(x)).filter(Boolean);
  const tag = tagline ? `    <mj-section padding="0">
      <mj-column>
        <mj-text align="center" padding="0" font-size="26px" font-weight="700" line-height="1.25" color="#ffffff">${escapeHtml(tagline)}</mj-text>
      </mj-column>
    </mj-section>
` : '';
  const dash = `<mj-table padding="0 0 10px 0" cellpadding="0" cellspacing="0" width="36px" align="center"><tr><td height="4" bgcolor="${c.accent}" style="height:4px;font-size:0;line-height:0;background-color:${c.accent};">&nbsp;</td></tr></mj-table>`;
  const proofCols = proofs.map(x => `      <mj-column width="${proofs.length === 2 ? '50%' : '100%'}">
        ${dash}
        <mj-text align="center" padding="0 0 14px 0" font-size="16px" font-weight="700" line-height="1.4" color="#ffffff">${escapeHtml(x)}</mj-text>
      </mj-column>
`).join('');
  const proofSection = proofs.length ? `    <mj-section padding="18px 0 4px 0">
${proofCols}    </mj-section>
` : '';
  const button = nlButton(props.buttonLabel, props.buttonUrl, tpl);
  const btn = button ? `    <mj-section padding="0">
      <mj-column>
${button}      </mj-column>
    </mj-section>
` : '';
  return `    <mj-wrapper padding="36px 24px 32px 24px" background-color="${c.band}">
${tag}${proofSection}${btn}    <mj-section padding="0">
      <mj-column>
        <mj-text align="center" padding="14px 0 0 0" font-size="14px" color="#cccccc">Call <a href="tel:${phoneDigits(n.phone)}" style="color:#ffffff;font-weight:700;text-decoration:none;">${escapeHtml(n.phone)}</a>, 24 hours a day</mj-text>
      </mj-column>
    </mj-section>
    </mj-wrapper>
`;
}

// Block registry. Entry shape: { label, defaults(), textFields, fields,
// imageUrls?(props), build(tpl, props) }. Prop keys ending in Html hold rich
// text. Later tasks add entries; an unknown type renders nothing.
export const NEWSLETTER_BLOCK_TYPES = {
  sectionHeader: { label: 'Section header', defaults: () => ({ label: '' }), textFields: ['label'], fields: [{ key: 'label', label: 'Label', kind: 'text', placeholder: 'e.g. Community' }], build: buildNlSectionHeader },
  article: {
    label: 'Article',
    defaults: () => ({ layout: 'imageTop', imageUrl: '', imageAlt: '', kicker: '', headline: '', bodyHtml: '', linkStyle: 'button', linkLabel: '', linkUrl: '' }),
    textFields: ['kicker', 'headline', 'bodyHtml', 'linkLabel'],
    imageUrls: p => p.layout === 'compact' ? [] : [p.imageUrl],
    fields: [
      { key: 'layout', label: 'Layout', kind: 'select', options: [['imageTop', 'Image on top (598×336)'], ['imageLeft', 'Image left (268×179)'], ['imageRight', 'Image right (268×179)'], ['compact', 'Compact (no image)']] },
      { key: 'imageUrl', label: 'Image URL', kind: 'url', showWhen: p => p.layout !== 'compact', placeholder: 'https://…', hint: 'Paste a hosted https:// image. Empty shows a placeholder.' },
      { key: 'imageAlt', label: 'Image alt text', kind: 'text', showWhen: p => p.layout !== 'compact' },
      { key: 'kicker', label: 'Kicker', kind: 'text', placeholder: 'e.g. Community' },
      { key: 'headline', label: 'Headline', kind: 'text' },
      { key: 'bodyHtml', label: 'Body', kind: 'rich' },
      { key: 'linkStyle', label: 'Link style', kind: 'select', options: [['button', 'Button'], ['link', 'Text link']] },
      { key: 'linkLabel', label: 'Link label', kind: 'text', placeholder: 'e.g. Read more' },
      { key: 'linkUrl', label: 'Link URL', kind: 'url', placeholder: 'https://…', hint: 'https://…, a phone number, or a Moosend *|TAG|*. Needs a label too.' },
    ],
    build: buildNlArticle,
  },
  introLetter: {
    label: 'Intro letter',
    defaults: () => ({ heroUrl: '', heroAlt: '', eyebrow: '', headline: '', para1Html: '', para2Html: '' }),
    textFields: ['eyebrow', 'headline', 'para1Html', 'para2Html'],
    imageUrls: p => [p.heroUrl],
    fields: [
      { key: 'heroUrl', label: 'Hero image URL', kind: 'url', placeholder: 'https://…', hint: 'Paste a hosted https:// image. Empty shows a placeholder.' },
      { key: 'heroAlt', label: 'Hero alt text', kind: 'text' },
      { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
      { key: 'headline', label: 'Headline', kind: 'text' },
      { key: 'para1Html', label: 'Paragraph 1', kind: 'rich' },
      { key: 'para2Html', label: 'Paragraph 2', kind: 'rich' },
    ],
    build: buildNlIntroLetter,
  },
  statStrip: {
    label: 'Stat strip',
    defaults: () => ({ stat1Number: '', stat1Label: '', stat2Number: '', stat2Label: '', stat3Number: '', stat3Label: '' }),
    textFields: ['stat1Number', 'stat1Label', 'stat2Number', 'stat2Label', 'stat3Number', 'stat3Label'],
    fields: [
      { key: 'stat1Number', label: 'Stat 1 number', kind: 'text', placeholder: 'e.g. $1.1M', hint: 'Keep numbers short (e.g. $1.1M) — all three stay on one row on phones.' },
      { key: 'stat1Label', label: 'Stat 1 label', kind: 'text', placeholder: 'e.g. Raised in one day' },
      { key: 'stat2Number', label: 'Stat 2 number', kind: 'text' },
      { key: 'stat2Label', label: 'Stat 2 label', kind: 'text' },
      { key: 'stat3Number', label: 'Stat 3 number', kind: 'text' },
      { key: 'stat3Label', label: 'Stat 3 label', kind: 'text' },
    ],
    build: buildNlStatStrip,
  },
  promoBand: {
    label: 'Promo band',
    defaults: () => ({ imageMode: 'image', imageUrl: '', imageAlt: '', headline: '', line: '', buttonLabel: '', buttonUrl: '' }),
    textFields: ['headline', 'line', 'buttonLabel'],
    imageUrls: p => p.imageMode === 'image' ? [p.imageUrl] : [],
    fields: [
      { key: 'imageMode', label: 'Image', kind: 'select', options: [['image', 'With image (598×199)'], ['none', 'No image']] },
      { key: 'imageUrl', label: 'Image URL', kind: 'url', showWhen: p => p.imageMode === 'image', placeholder: 'https://…', hint: 'Paste a hosted https:// image. Empty shows a placeholder.' },
      { key: 'imageAlt', label: 'Image alt text', kind: 'text', showWhen: p => p.imageMode === 'image' },
      { key: 'headline', label: 'Headline', kind: 'text' },
      { key: 'line', label: 'Line', kind: 'text' },
      { key: 'buttonLabel', label: 'Button label', kind: 'text', placeholder: 'e.g. Learn more' },
      { key: 'buttonUrl', label: 'Button URL', kind: 'url', placeholder: 'https://…', hint: 'https://…, a phone number, or a Moosend *|TAG|*. Needs a label too.' },
    ],
    build: buildNlPromoBand,
  },
  ctaBand: {
    label: 'CTA band (yellow)',
    defaults: () => ({ headline: '', line: '', buttonLabel: '', buttonUrl: '' }),
    textFields: ['headline', 'line', 'buttonLabel'],
    fields: [
      { key: 'headline', label: 'Headline', kind: 'text' },
      { key: 'line', label: 'Line', kind: 'text' },
      { key: 'buttonLabel', label: 'Button label', kind: 'text', placeholder: 'e.g. Get in touch' },
      { key: 'buttonUrl', label: 'Button URL', kind: 'url', placeholder: 'https://…', hint: 'https://…, a phone number, or a Moosend *|TAG|*. Needs a label too.' },
    ],
    build: buildNlCtaBand,
  },
  socialRow: {
    label: 'Social row',
    defaults: () => ({ headline: '', line: '' }),
    textFields: ['headline', 'line'],
    fields: [
      { key: 'headline', label: 'Headline', kind: 'text' },
      { key: 'line', label: 'Line', kind: 'text', hint: 'The 7 icons and their links are fixed in the template config.' },
    ],
    build: buildNlSocialRow,
  },
  trustBand: {
    label: 'Trust band (black)',
    defaults: () => ({ tagline: '', proof1: '', proof2: '', buttonLabel: '', buttonUrl: '' }),
    textFields: ['tagline', 'proof1', 'proof2', 'buttonLabel'],
    fields: [
      { key: 'tagline', label: 'Tagline', kind: 'text' },
      { key: 'proof1', label: 'Proof point 1', kind: 'text' },
      { key: 'proof2', label: 'Proof point 2', kind: 'text' },
      { key: 'buttonLabel', label: 'Button label', kind: 'text', placeholder: 'e.g. Free consultation' },
      { key: 'buttonUrl', label: 'Button URL', kind: 'url', placeholder: 'https://…', hint: 'https://…, a phone number, or a Moosend *|TAG|*. Needs a label too.' },
    ],
    build: buildNlTrustBand,
  },
};

// Pure. A block is empty when every text field is empty.
export function nlBlockIsEmpty(def, props) {
  return def.textFields.every(k => k.endsWith('Html') ? !hasRichHtml(props[k]) : !nlStr(props[k]));
}

// Pure. Merges a block's props over its registry defaults. The one place the
// defaults merge and the empty check live (FIND-SPRINT-016-30). Returns null
// for an unknown type.
export function nlResolveBlock(block) {
  const def = NEWSLETTER_BLOCK_TYPES[block && block.type];
  if (!def) return null;
  const props = { ...def.defaults(), ...((block && block.props) || {}) };
  return { def, props, empty: nlBlockIsEmpty(def, props) };
}

// Pure. Unknown types and empty blocks render nothing.
export function buildNewsletterBlock(tpl, block) {
  const r = nlResolveBlock(block);
  return !r || r.empty ? '' : r.def.build(tpl, r.props);
}

// Pure. `content` is the shape readNewsletterContent() returns.
export function buildNewsletterMjml(tpl, content) {
  const n = tpl.newsletter;
  const c = n.colors;
  const placeholder = isPlaceholderAsset(n.logoUrl);
  const logoImg = placeholder
    ? referralPlaceholder(n.logoPlaceholder, n.logoWidth, n.logoHeight, { border: `2px dashed ${c.accent}`, round: false, color: c.accent, fluid: true, fill: c.band, fontFamily: DEFAULT_FONT })
    : referralImage(n.logoUrl, n.logoAlt, n.logoWidth, n.logoHeight, true);
  const logo = n.logoHref && !placeholder
    ? `<a href="${escapeHtml(n.logoHref)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">${logoImg}</a>`
    : logoImg;
  const utilLinkStyle = `color:${c.muted};text-decoration:underline;`;
  const spanish = content.spanishUrl
    ? `${NL_DOT}<a href="${escapeHtml(nlHref(content.spanishUrl))}" target="_blank" rel="noopener noreferrer" style="${utilLinkStyle}">Ver en Espa&ntilde;ol</a>`
    : '';
  const issueLabel = content.issueLabel
    ? `    <mj-section padding="14px 24px 0 24px">
      <mj-column>
        <mj-text align="center" padding="0" font-size="12px" letter-spacing="3px" text-transform="uppercase" color="${c.muted}">${escapeHtml(content.issueLabel)}</mj-text>
      </mj-column>
    </mj-section>
`
    : '';
  const stateNav = nlLinkList(n.states, 'color:#555555;text-decoration:none;');
  const blocks = content.blocks.map(b => buildNewsletterBlock(tpl, b)).filter(Boolean).map(m => NL_GAP + m).join('');
  return `<mjml>
  <mj-head>
    ${buildMjmlHeadPreamble(content.preheader, content.promoJsonLd)}
    <mj-style>
      @media only screen and (max-width:480px) { .nl-pad > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; } .nl-stat-num div { font-size: 20px !important; } .nl-stat-label div { font-size: 9px !important; letter-spacing: 1px !important; } }
    </mj-style>
    <mj-attributes>
      <mj-all font-family="${DEFAULT_FONT}" />
      <mj-text font-size="16px" line-height="1.6" color="${c.ink}" />
      <mj-button font-family="${DEFAULT_FONT}" font-size="16px" font-weight="600" border-radius="4px" inner-padding="14px 28px" />
    </mj-attributes>
  </mj-head>
  <mj-body width="600px" background-color="${c.canvas}">
    <mj-section padding="20px 24px 12px 24px">
      <mj-column>
        <mj-text align="center" padding="0" font-size="13px" color="${c.muted}"><a href="${MOOSEND_ARCHIVE_TAG}" target="_blank" style="${utilLinkStyle}">View in browser</a>${spanish}</mj-text>
      </mj-column>
    </mj-section>
    <mj-section padding="32px 24px" background-color="${c.band}">
      <mj-column>
        <mj-table padding="0" cellpadding="0" cellspacing="0" width="${n.logoWidth}px" align="center"><tr><td>${logo}</td></tr></mj-table>
      </mj-column>
    </mj-section>
${issueLabel}${NL_GAP}    <mj-section padding="14px 20px" background-color="${c.card}" border="1px solid ${c.cardBorder}" css-class="nl-pad">
      <mj-column>
        <mj-text align="center" padding="0" font-size="13px" line-height="2">${stateNav}</mj-text>
      </mj-column>
    </mj-section>
${blocks}${NL_GAP}    <mj-section padding="8px 20px 32px 20px" css-class="nl-pad">
      <mj-column>
        <mj-text align="center" padding="0" font-size="13px" line-height="2">${stateNav}</mj-text>
        <mj-text padding="16px 0 0 0" font-size="12px" line-height="1.6" color="${c.muted}">${escapeHtml(n.disclaimer)}</mj-text>
        <mj-text align="center" padding="14px 0 0 0" font-size="13px" line-height="2">${nlLinkList(n.offices, `color:${c.ink};text-decoration:underline;`)}</mj-text>
        <mj-text align="center" padding="18px 0 0 0" font-size="12px" line-height="1.7" color="${c.muted}">Lawyer Advertising Material${NL_DOT}<a href="${MOOSEND_UNSUB_TAG}" target="_blank" style="${utilLinkStyle}">Unsubscribe</a><br>&copy; ${content.year} ${escapeHtml(n.firmName)}${NL_DOT}<a href="${escapeHtml(n.siteUrl)}" target="_blank" rel="noopener noreferrer" style="${utilLinkStyle}">${escapeHtml(n.siteLabel)}</a>${NL_DOT}<a href="tel:${phoneDigits(n.phone)}" style="color:${c.muted};text-decoration:none;">${escapeHtml(n.phone)}</a></mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>`;
}

// Pure. Non-blocking notices for #warn.
export function newsletterWarnings(tpl, content) {
  const out = [];
  if (isPlaceholderAsset(tpl.newsletter.logoUrl)) out.push('Masthead logo is a placeholder — add the yellow-on-black logo URL to this template in index.html.');
  if (content.blocks.length === 0) out.push('No sections yet — use Add section to build the issue.');
  const k = content.blocks.filter(b => {
    const r = nlResolveBlock(b);
    return r && r.empty;
  }).length;
  if (k) out.push(`${k} empty section${k === 1 ? ' is' : 's are'} left out of the email.`);
  const m = content.blocks.filter(b => {
    const r = nlResolveBlock(b);
    return r && r.def.imageUrls && !r.empty && r.def.imageUrls(r.props).some(u => isPlaceholderAsset(String(u || '').trim()));
  }).length;
  if (m) out.push(`${m} block${m === 1 ? ' has' : 's have'} no image — ${m === 1 ? 'it shows' : 'they show'} a placeholder in the preview and the copied HTML.`);
  const hasSocial = content.blocks.some(b => {
    const r = nlResolveBlock(b);
    return b && b.type === 'socialRow' && r && !r.empty;
  });
  if (hasSocial) {
    const p = (tpl.newsletter.social || []).filter(s => isPlaceholderAsset(s.iconUrl)).length;
    if (p > 0) out.push(`${p} social icon${p === 1 ? ' is a placeholder' : 's are placeholders'} — add hosted icon URLs to this template in index.html.`);
  }
  return out;
}

// Pure list operations. Each returns a new array and never mutates its input.
export function nlCreateBlock(type, id) {
  return { id, type, props: NEWSLETTER_BLOCK_TYPES[type].defaults() };
}

export function nlMoveBlock(blocks, index, delta) {
  const out = blocks.slice();
  const to = index + delta;
  if (index < 0 || index >= out.length || to < 0 || to >= out.length) return out;
  [out[index], out[to]] = [out[to], out[index]];
  return out;
}

export function nlRemoveBlock(blocks, index) {
  return blocks.filter((_, i) => i !== index);
}

export function nlDuplicateBlock(blocks, index, newId) {
  const out = blocks.slice();
  if (index < 0 || index >= out.length) return out;
  const src = out[index];
  out.splice(index + 1, 0, { id: newId, type: src.type, props: { ...src.props } });
  return out;
}

// Draft file format. Version 1: { version, templateKey, preheader,
// wrapper: { issueLabel, spanishUrl }, blocks: [{ type, props }] }. Block ids
// are session-local and never written. Raising the version requires a
// migration step in parseNewsletterDraft.
export const NEWSLETTER_DRAFT_VERSION = 1;

export const NEWSLETTER_DRAFT_MAX_BYTES = 2 * 1024 * 1024;

export function serializeNewsletterDraft(state) {
  return JSON.stringify({
    version: NEWSLETTER_DRAFT_VERSION,
    templateKey: state.templateKey,
    preheader: state.preheader,
    wrapper: { issueLabel: state.issueLabel, spanishUrl: state.spanishUrl },
    blocks: state.blocks.map(b => ({ type: b.type, props: { ...b.props } })),
  }, null, 2);
}

export function nlIsPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

// Pure. Returns { ok: true, draft } or { ok: false, code, detail }. The
// JSON.parse message is never kept. Unknown block types are rejected here so
// buildNewsletterBlockCard never sees one (FIND-SPRINT-016-10). Rich (*Html)
// props are NOT sanitized here: createRichEditor sanitizes them when
// renderNewsletterBlockForms mounts the field. No rich field has showWhen
// (guarded by a harness row), so every one is mounted (FIND-SPRINT-016-13).
export function parseNewsletterDraft(text) {
  let raw;
  try { raw = JSON.parse(text); } catch (e) { return { ok: false, code: 'not-json' }; }
  if (!nlIsPlainObject(raw)) return { ok: false, code: 'not-object' };
  const v = raw.version;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) return { ok: false, code: 'version-missing' };
  if (v > NEWSLETTER_DRAFT_VERSION) return { ok: false, code: 'version-newer' };
  const key = raw.templateKey;
  if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(templates, key)) return { ok: false, code: 'template-unknown' };
  if (!isNewsletterLayout(templates[key])) return { ok: false, code: 'not-newsletter-template' };
  if (raw.preheader !== undefined && typeof raw.preheader !== 'string') return { ok: false, code: 'field-invalid', detail: { field: 'preheader' } };
  if (raw.wrapper !== undefined && !nlIsPlainObject(raw.wrapper)) return { ok: false, code: 'field-invalid', detail: { field: 'wrapper' } };
  const w = raw.wrapper || {};
  for (const f of ['issueLabel', 'spanishUrl']) {
    if (w[f] !== undefined && typeof w[f] !== 'string') return { ok: false, code: 'field-invalid', detail: { field: f } };
  }
  if (!Array.isArray(raw.blocks)) return { ok: false, code: 'blocks-invalid' };
  const blocks = [];
  for (let i = 0; i < raw.blocks.length; i++) {
    const b = raw.blocks[i];
    if (!nlIsPlainObject(b)) return { ok: false, code: 'block-props-invalid', detail: { index: i, key: '', label: '' } };
    const type = b.type;
    if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(NEWSLETTER_BLOCK_TYPES, type)) {
      return { ok: false, code: 'block-type-unknown', detail: { index: i, type: typeof type === 'string' ? type.slice(0, 40) : '' } };
    }
    if (!nlIsPlainObject(b.props)) return { ok: false, code: 'block-props-invalid', detail: { index: i, key: '', label: '' } };
    const def = NEWSLETTER_BLOCK_TYPES[type];
    const props = def.defaults();
    for (const k of Object.keys(props)) {
      if (!Object.prototype.hasOwnProperty.call(b.props, k)) continue;
      const val = b.props[k];
      const field = def.fields.find(f => f.key === k);
      if (typeof val !== 'string') return { ok: false, code: 'block-props-invalid', detail: { index: i, key: k, label: field ? field.label : '' } };
      if (field && field.kind === 'select' && !field.options.some(o => o[0] === val)) return { ok: false, code: 'block-props-invalid', detail: { index: i, key: k, label: field.label } };
      props[k] = val;
    }
    blocks.push({ type, props });
  }
  return { ok: true, draft: { version: v, templateKey: key, preheader: raw.preheader || '', wrapper: { issueLabel: w.issueLabel || '', spanishUrl: w.spanishUrl || '' }, blocks } };
}

// Fixed sentences only. Detail values appear as text, never as markup, and no
// parser or reader message is ever included.
const NL_DRAFT_FIELD_LABELS = { preheader: 'Preheader', wrapper: 'Issue label and Ver en Español link', issueLabel: 'Issue label', spanishUrl: 'Ver en Español link' };
export function humanizeDraftError(code, detail) {
  const d = detail || {};
  const n = (Number(d.index) || 0) + 1;
  switch (code) {
    case 'not-json': return "Newsletter draft: this file isn't a saved draft (it can't be read as JSON). Pick a .json file made with Save draft.";
    case 'not-object': return "Newsletter draft: this file isn't a saved draft. Pick a .json file made with Save draft.";
    case 'version-missing': return "Newsletter draft: this file has no valid draft version, so it wasn't made by Save draft. Pick a different file.";
    case 'version-newer': return 'Newsletter draft: this draft was saved by a newer version of Email Builder. Update this copy, then load it again.';
    case 'template-unknown': return "Newsletter draft: the template named in this file isn't in this copy of Email Builder. Update this copy or pick a different file.";
    case 'not-newsletter-template': return "Newsletter draft: the template named in this file isn't a newsletter template. Pick a draft saved from a newsletter.";
    case 'field-invalid': {
      const label = NL_DRAFT_FIELD_LABELS[d.field] || '';
      return `Newsletter draft: a setting in this file${label ? ' (' + label + ')' : ''} is damaged, so nothing was loaded. Re-save the draft or pick a different file.`;
    }
    case 'blocks-invalid': return 'Newsletter draft: the section list in this file is damaged, so nothing was loaded. Re-save the draft or pick a different file.';
    case 'block-type-unknown': {
      const type = String(d.type || '').slice(0, 40);
      return type
        ? `Newsletter draft: section ${n} is a "${type}" section, which this version doesn't have, so nothing was loaded. Update this copy of Email Builder or pick a different file.`
        : `Newsletter draft: section ${n} has no section type, so nothing was loaded. Re-save the draft or pick a different file.`;
    }
    case 'block-props-invalid': {
      const label = String(d.label || '').slice(0, 40);
      return label
        ? `Newsletter draft: the ${label} field in section ${n} is damaged, so nothing was loaded. Re-save the draft or pick a different file.`
        : `Newsletter draft: section ${n} is damaged, so nothing was loaded. Re-save the draft or pick a different file.`;
    }
    case 'too-large': return 'Newsletter draft: this file is larger than 2 MB, so it is not a saved draft. Pick a different file.';
    case 'file-read-failed': return "Newsletter draft: the file couldn't be read. Try picking it again.";
    default: return "Newsletter draft: this file couldn't be loaded. Pick a .json file made with Save draft.";
  }
}
