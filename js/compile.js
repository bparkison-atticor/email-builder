import { escapeHtml, hasRichHtml, richTextToMjText } from './helpers.js';
import { DEFAULT_CTA_MICROCOPY_FONT_SIZE, DEFAULT_CTA_MICROCOPY_COLOR } from './templates.js';

export const DEFAULT_FONT = "Arial, Helvetica, sans-serif";

// Pure. '' for an empty editor; otherwise a muted, smaller mj-text block
// styled from the active brand's microcopy keys, centered to match the CTA
// button above it. Links are muted rather than standard link-blue, and the
// typed-bullet converter is off (see microcopyToolbar).
export function buildMicrocopyBlock(html, tpl) {
  if (!hasRichHtml(html)) return '';
  const color = tpl.ctaMicrocopyColor || DEFAULT_CTA_MICROCOPY_COLOR;
  return richTextToMjText(html, tpl, {
    fontSize: tpl.ctaMicrocopyFontSize || DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    color,
    linkColor: color,
    padding: '0 0 18px 0',
    blockMargin: 8,
    convertTypedBullets: false,
    align: 'center',
  });
}

// Pure. The mj-button's padding depends on whether microcopy follows it:
// with a caption below, the button's own 18px bottom gap would read as a
// detached sentence, so it tightens to 6px. With no microcopy the value is
// byte-identical to what shipped before microcopy existed.
export function ctaButtonPadding(microcopyHtml) {
  return hasRichHtml(microcopyHtml) ? '14px 0 6px 0' : '14px 0 18px 0';
}

// Pure. The <mj-head> children every layout shares, from the optional
// <mj-preview> through the Apple data-detector reset. The first line comes
// back unindented; callers interpolate it after four spaces.
export function buildMjmlHeadPreamble(preheader, promoJsonLd) {
  const previewTag = preheader
    ? `<mj-preview>${escapeHtml(preheader)}</mj-preview>\n    `
    : '';
  return `${previewTag}<mj-raw>
      <meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no" />
      <meta name="x-apple-disable-message-reformatting" />
    </mj-raw>
    ${promoJsonLd ? `<mj-raw>\n      ${promoJsonLd}\n    </mj-raw>\n    ` : ''}<mj-style>
      a[x-apple-data-detectors] {
        color: inherit !important;
        text-decoration: none !important;
        font-size: inherit !important;
        font-family: inherit !important;
        font-weight: inherit !important;
        line-height: inherit !important;
      }
    </mj-style>`;
}

// Pure. The CTA button plus its optional microcopy as MJML, or '' when the
// module is off. Shared by the standard and letterhead layouts; the standard
// layout's output is byte-identical to before the extraction.
// tel: links must not open in a new tab — iOS Mail silently fails the
// dial intent when target=_blank. Web URLs keep the default _blank with
// rel=noopener noreferrer to prevent reverse-tabnabbing.
// Optional opts.align ('left' | 'right' | 'center') is appended after the
// padding attribute only when set, so two-argument callers stay byte-identical
// (MJML centers a button by default).
export function buildCtaBlock(cta, tpl, opts = {}) {
  if (!cta.on) return '';
  const alignAttr = opts && opts.align ? ` align="${opts.align}"` : '';
  const target = cta.isPhone ? '_self' : '_blank';
  const relAttr = cta.isPhone ? '' : ' rel="noopener noreferrer"';
  const microcopyBlock = buildMicrocopyBlock(cta.microcopyHtml, tpl);
  return `        <mj-button href="${escapeHtml(cta.href)}" target="${target}"${relAttr} background-color="${tpl.ctaBackgroundColor}" color="${tpl.ctaTextColor}" padding="${ctaButtonPadding(cta.microcopyHtml)}"${alignAttr}>
          ${escapeHtml(cta.text)}
        </mj-button>
${microcopyBlock ? microcopyBlock + '\n' : ''}`;
}

// Pure. The canvas unsubscribe row shared by the standard and 'letterhead' layouts,
// as a whole <mj-section> line block (4-space indent, trailing newline). Returns ''
// when the entry has no unsubscribeHtml (Transactional entries), and the caller then
// gives the disclosure section the top padding this row would have supplied.
// sectionAttrs / textAttrs are spliced in verbatim, each with its leading space.
export function buildUnsubscribeSection(tpl, sectionAttrs = '', textAttrs = '') {
  if (!tpl.unsubscribeHtml) return '';
  return `    <mj-section padding="16px 24px 4px 24px"${sectionAttrs}>
      <mj-column>
        <mj-text${textAttrs} font-size="12px" color="#6b6b6b" align="center" padding="12px 0">
          ${tpl.unsubscribeHtml}
        </mj-text>
      </mj-column>
    </mj-section>
`;
}

// Pure. `content` is the shape readStandardContent() returns; content.cta is the
// shape readCtaContent() returns. The standard layout (banner, body, CTA, footer).
export function buildStandardMjml(tpl, content) {
  const ctaBlock = buildCtaBlock(content.cta, tpl);
  const bannerHrefAttr = tpl.bannerHref
    ? ` href="${escapeHtml(tpl.bannerHref)}"`
    : '';
  const bannerBgAttr = tpl.bannerBackgroundColor
    ? ` background-color="${escapeHtml(tpl.bannerBackgroundColor)}"`
    : ' background-color="#ffffff"';
  const bannerBlock = tpl.bannerHtml
    ? `<mj-text padding="0" align="center">${tpl.bannerHtml}</mj-text>`
    : `<mj-image src="${escapeHtml(tpl.bannerImageUrl)}" alt="${escapeHtml(tpl.bannerAlt)}" width="${escapeHtml(tpl.bannerWidth)}" padding="0"${bannerHrefAttr} />`;

  return `<mjml>
  <mj-head>
    ${buildMjmlHeadPreamble(content.preheader, content.promoJsonLd)}
    <mj-attributes>
      <mj-all font-family="${DEFAULT_FONT}" />
      <mj-text font-size="16px" line-height="1.5" color="#333333" />
      <mj-button font-size="16px" font-weight="600" border-radius="4px" inner-padding="14px 28px" />
    </mj-attributes>
  </mj-head>
  <mj-body background-color="#f4f4f4">
    <mj-section padding="0"${bannerBgAttr}>
      <mj-column>
        ${bannerBlock}
      </mj-column>
    </mj-section>
    <mj-section padding="28px 24px 8px 24px" background-color="#ffffff">
      <mj-column>
${richTextToMjText(content.bodyAboveHtml, tpl)}
${ctaBlock}${richTextToMjText(content.bodyBelowHtml, tpl)}
      </mj-column>
    </mj-section>
${buildUnsubscribeSection(tpl, ' background-color="#f1f1f1"', '')}    <mj-section padding="${tpl.unsubscribeHtml ? '0' : '28px'} 24px 24px 24px" background-color="#f1f1f1">
      <mj-column>
        <mj-text font-size="11px" color="#6b6b6b" align="center" line-height="1.6">
          ${tpl.disclosureHtml}
        </mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>`;
}

// --- Referral layout (templates with layout: 'referral') ---
// A fixed two-brand letter: co-branded header, marketer body copy, an
// optional "Important" callout, an optional numbered step list, closing copy, sign-off and a
// white footer — all inside a card with a navy + gold left stripe. There is
// no CTA button; the CTA module is hidden while such a template is selected.
export const REFERRAL_SERIF = "Merriweather, Georgia, 'Times New Roman', serif";

export const REFERRAL_SANS = "'Source Sans 3', 'Source Sans Pro', Arial, Helvetica, sans-serif";

// An image slot still holding its REPLACE_ placeholder (or nothing at all).
export function isPlaceholderAsset(url) {
  return !url || url.startsWith('REPLACE_');
}

// Dashed stand-in for an image that hasn't been supplied yet, sized like the
// real asset so the preview holds its final layout.
// `label` is trusted config HTML (it may carry a <br>). `fluid` lets the
// slot shrink below `width` on narrow screens (see referralImage).
// `fill` / `fontFamily` default to the referral look, so existing callers are
// byte-identical.
export function referralPlaceholder(label, width, height, { border, round, color, fluid = false, fill = '#EEF1F6', fontFamily = REFERRAL_SANS }) {
  const radius = round ? 'border-radius:50%;' : '';
  const widthCss = fluid ? `width:100%;max-width:${width}px;` : `width:${width}px;`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="${width}" style="${widthCss}border-collapse:separate;"><tr><td height="${height - 4}" align="center" valign="middle" style="height:${height - 4}px;border:${border};${radius}background:${fill};font-family:${fontFamily};font-size:11px;font-weight:700;line-height:1.3;color:${color};">${label}</td></tr></table>`;
}

// Classic Outlook (Word engine) ignores `max-width` and lets CSS `width`
// override the `width` attribute, so a fluid image carries its px width in CSS
// `width` (Outlook uses it) and `max-width:100%` lets other clients shrink it
// with the column on phones (the header row is wider than a 375px phone once
// the stripe and side padding are counted).
export function referralImage(url, alt, width, height, fluid = false) {
  const sizeCss = fluid
    ? `width:${width}px;max-width:100%;height:auto;`
    : `width:${width}px;height:${height}px;`;
  return `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" width="${width}" height="${height}" style="display:block;${sizeCss}border:0;" />`;
}

// --- Gmail Promotions tab annotation helpers (TASK-018) ---

// Pure: assembles a PromotionCard JSON-LD object, serialises it, escapes '<'
// as < so a literal <\/script> in any field value cannot close the tag,
// and returns the full <script type="application/ld+json">…<\/script> block.
// price, when provided, is serialised as a STRING per the schema.org spec.
// Exported-like (module-scope) so the test harness can call it directly.
export function serializePromoCard({ headline, imageUrl, url, price, priceCurrency }) {
  const card = {
    '@context': 'http://schema.org/',
    '@type': 'PromotionCard',
    headline,
    image: imageUrl,
    url,
  };
  if (price !== undefined && price !== null && price !== '') {
    card.price = String(price);
    if (priceCurrency) card.priceCurrency = priceCurrency;
  }
  // Escape '<' so no value can inject '<\/script>' and break out of the tag.
  const json = JSON.stringify(card, null, 2).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">\n${json}\n<\/script>`;
}

// Maps known JSON.stringify failure messages to marketer-readable copy.
// Never surfaces the raw exception text (CLAUDE.md requirement).
export function humanizePromoError(message) {
  if (!message) return 'Promo card: could not build the annotation — check the promo fields.';
  if (/circular/i.test(message)) {
    return 'Promo card: a field value could not be serialized — remove special objects from the promo fields.';
  }
  return 'Promo card: could not build the annotation — check the promo fields.';
}
