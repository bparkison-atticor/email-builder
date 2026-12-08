import { DEFAULT_FONT, buildMjmlHeadPreamble, buildCtaBlock, buildUnsubscribeSection, isPlaceholderAsset, referralPlaceholder, referralImage } from '../compile.js';
import { escapeHtml, phoneDigits, richTextToMjText } from '../helpers.js';

// --- Letterhead layout (templates with layout: 'letterhead') ---
// A firm-letterhead promo: a white card with a thick ink top border holding
// the logo and a "Call Now" phone side by side over a double rule (2px ink,
// 1px accent), an optional serif headline, the marketer's body copy, the
// standard CTA module, closing copy and a fixed sign-off (name, firm line,
// phone — no logo). The unsubscribe and disclosure blocks sit on the page
// canvas below the card. No banner image, no reference / date line.
// 'letterheadSM' (built by buildLetterheadSMMjml) moves the legal footer inside
// the card and closes the card with a bottom border, while 'letterhead' keeps
// it on the canvas.
// An optional letterhead.headerBand ({ background, labelColor, phoneColor })
// puts the header row on a colored band (for white logos) and swaps the double
// rule for a single 4px accent bar; without it the output is unchanged.
export const LETTERHEAD_SERIF = "Georgia, 'Times New Roman', Times, serif";

// Both letterhead variants share the form (Headline, Sign-off, CTA, both body
// editors), the Sign-off seeding, the header and the logo-placeholder warning;
// only buildMjml()'s builder choice tells them apart.
export function isLetterheadLayout(tpl) {
  return !!tpl && (tpl.layout === 'letterhead' || tpl.layout === 'letterheadSM');
}

// Sweeney Merrigan's letterhead variant: same form and header, own builder (buildLetterheadSMMjml).
export function isLetterheadSMLayout(tpl) {
  return !!tpl && tpl.layout === 'letterheadSM';
}

// Pure. The letterhead header row (logo | contact label + phone) as an
// <mj-table>. Contact label 16px, phone 19px bold (sized up ~20% from the
// reference design's 13 / 16 at the marketer's request). With letterhead.headerBand
// the label and phone take the band's labelColor / phoneColor. Same indentation contract as buildReferralHeaderTable: first
// line unindented, the rest at their absolute indentation. The logo slot
// reuses the referral image / placeholder helpers (they are layout-agnostic).
export function buildLetterheadHeaderTable(tpl) {
  const l = tpl.letterhead;
  const c = l.colors;
  const band = l.headerBand;
  const w = l.logoWidth || 200;
  const h = l.logoHeight || Math.round(w / 3);
  const placeholder = isPlaceholderAsset(l.logoUrl);
  const img = placeholder
    ? referralPlaceholder(l.logoPlaceholder || 'Logo', w, h, { border: `2px dashed ${c.ink}`, round: false, color: c.ink, fluid: true })
    : referralImage(l.logoUrl, l.logoAlt, w, h, true);
  const logo = l.logoHref && !placeholder
    ? `<a href="${escapeHtml(l.logoHref)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">${img}</a>`
    : img;
  const phone = l.phone
    ? `<a href="tel:${phoneDigits(l.phone)}" style="font-family:${DEFAULT_FONT};font-size:19px;font-weight:700;line-height:1.3;color:${band ? band.phoneColor : c.ink};text-decoration:none;">${escapeHtml(l.phone)}</a>`
    : '';
  const label = l.contactLabel
    ? `<div style="font-family:${DEFAULT_FONT};font-size:16px;line-height:1.3;color:${band ? band.labelColor : c.muted};margin:0 0 4px 0;">${escapeHtml(l.contactLabel)}</div>`
    : '';
  // Classic Outlook (Word engine) treats the img as inline and clips it to the mj-table's fixed 22px
  // line-height unless the logo cell sets its own relative line-height (line-height:100% + mso rule).
  return `<mj-table padding="0" cellpadding="0" cellspacing="0">
            <tr>
              <td width="55%" style="width:55%;padding:0 16px 0 0;vertical-align:middle;line-height:100%;mso-line-height-rule:at-least;">${logo}</td>
              <td width="45%" align="right" style="width:45%;padding:0;vertical-align:middle;text-align:right;">
                ${label}
                ${phone}
              </td>
            </tr>
          </mj-table>`;
}

// Letterhead chrome shared by buildLetterheadMjml, buildLetterheadSMMjml and
// buildTurndownMjml (guarded byte-for-byte by the golden snapshots).
// The 480px side-padding rule, at its 8-space indentation inside <mj-style>.
export const LETTERHEAD_PAD_RULE = '.lh-pad > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; }';

// Pure. The header row and the 2px ink / 1px accent dividers (with
// letterhead.headerBand: the header row on the band color and one 4px accent
// bar instead). Indentation contract: first line unindented, later lines at
// their absolute indentation (the caller interpolates it after 6 spaces, as
// with buildMjmlHeadPreamble).
export function buildLetterheadTopSections(tpl, sidePad) {
  const c = tpl.letterhead.colors;
  const band = tpl.letterhead.headerBand;
  if (band) {
    return `<mj-section padding="24px ${sidePad} 24px ${sidePad}" background-color="${band.background}" css-class="lh-pad">
        <mj-column>
          ${buildLetterheadHeaderTable(tpl)}
        </mj-column>
      </mj-section>
      <mj-section padding="0">
        <mj-column>
          <mj-divider padding="0" border-width="4px" border-color="${c.accent}" />
        </mj-column>
      </mj-section>`;
  }
  return `<mj-section padding="28px ${sidePad} 0 ${sidePad}" css-class="lh-pad">
        <mj-column>
          ${buildLetterheadHeaderTable(tpl)}
        </mj-column>
      </mj-section>
      <mj-section padding="20px ${sidePad} 0 ${sidePad}" css-class="lh-pad">
        <mj-column>
          <mj-divider padding="0" border-width="2px" border-color="${c.ink}" />
          <mj-divider padding="2px 0 0 0" border-width="1px" border-color="${c.accent}" />
        </mj-column>
      </mj-section>`;
}

// Pure. The optional sign-off line, the 20px bold signature in `color`, and
// the signature lines. Indentation contract: fully indented, every line at its
// absolute indentation, no trailing newline; the caller interpolates it at
// column 0.
export function buildLetterheadSignature(tpl, signoff, color) {
  const l = tpl.letterhead;
  const c = l.colors;
  const signoffLine = signoff
    ? `          <mj-text padding="8px 0 4px 0">${escapeHtml(signoff)}</mj-text>\n`
    : '';
  const sigLines = Array.isArray(l.signatureLines) ? l.signatureLines : [];
  const signaturePad = `${signoff ? '0' : '8px'} 0 ${sigLines.length ? '4px' : '0'} 0`;
  const signatureLines = sigLines.map((line, i) => richTextToMjText(`<p>${escapeHtml(line)}</p>`, tpl, {
    fontSize: '14px', color: c.muted, linkColor: c.muted, fontFamily: DEFAULT_FONT,
    padding: i === sigLines.length - 1 ? '0' : '0 0 2px 0',
    blockMargin: 0, convertTypedBullets: false,
  })).join('\n');
  return `${signoffLine}          <mj-text padding="${signaturePad}" font-size="20px" font-weight="700" line-height="1.3" color="${color}">${escapeHtml(l.signature)}</mj-text>\n${signatureLines}`;
}

// Pure. `content` is the shape readLetterheadContent() returns; content.cta
// is the shape readCtaContent() returns. An empty headline emits no headline
// block; an empty signoff emits no sign-off line (the signature block still
// renders, taking over the line's top gap). letterhead.signoff is only the
// default the form is seeded with, never read here.
export function buildLetterheadMjml(tpl, content) {
  const l = tpl.letterhead;
  const c = l.colors;
  // lh-pad narrows the side padding under MJML's 480px breakpoint (mj-style below).
  const sidePad = '32px';
  const bodyOpts = { fontSize: '17px', color: c.ink, padding: '0 0 16px 0', blockMargin: 16 };

  const headline = content.headline
    ? `          <mj-text padding="0 0 20px 0" font-family="${LETTERHEAD_SERIF}" font-size="30px" font-weight="400" line-height="1.25" color="${c.ink}">${escapeHtml(content.headline)}</mj-text>\n`
    : '';

  return `<mjml>
  <mj-head>
    ${buildMjmlHeadPreamble(content.preheader, content.promoJsonLd)}
    <mj-style>
      @media only screen and (max-width:480px) {
        ${LETTERHEAD_PAD_RULE}
      }
    </mj-style>
    <mj-attributes>
      <mj-all font-family="${LETTERHEAD_SERIF}" />
      <mj-text font-size="17px" line-height="1.55" color="${c.ink}" />
      <mj-button font-family="${DEFAULT_FONT}" font-size="16px" font-weight="600" border-radius="4px" inner-padding="14px 28px" />
    </mj-attributes>
  </mj-head>
  <mj-body background-color="${c.canvas}">
    <mj-wrapper padding="0" background-color="#ffffff" border-top="5px solid ${c.ink}">
      ${buildLetterheadTopSections(tpl, sidePad)}
      <mj-section padding="28px ${sidePad} 36px ${sidePad}" css-class="lh-pad">
        <mj-column>
${headline}${richTextToMjText(content.bodyAboveHtml, tpl, bodyOpts)}
${buildCtaBlock(content.cta, tpl)}${richTextToMjText(content.bodyBelowHtml, tpl, bodyOpts)}
${buildLetterheadSignature(tpl, content.signoff, c.ink)}
        </mj-column>
      </mj-section>
    </mj-wrapper>
${buildUnsubscribeSection(tpl, '', ` font-family="${DEFAULT_FONT}"`)}    <mj-section padding="${tpl.unsubscribeHtml ? '0' : '28px'} 24px 24px 24px">
      <mj-column>
        <mj-text font-family="${DEFAULT_FONT}" font-size="11px" color="#6b6b6b" align="center" line-height="1.6">
          ${tpl.disclosureHtml}
        </mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>`;
}

// Pure. The letterheadSM in-card footer: the full-width rule, the optional badge
// row, the optional proof line (in `text`) and link, the short accent dash and
// the legal block. footer.proofLine and the link (linkLabel + linkUrl) are
// optional: a transactional entry omits them (no promotional content), and
// with neither and no badge row the dash sits right under the rule.
// Indentation contract as buildLetterheadSignature: fully indented, no trailing
// newline; the caller interpolates it at column 0.
export function buildLetterheadSMFooter(tpl, text) {
  const c = tpl.letterhead.colors;
  const f = tpl.letterhead.footer;
  const badgeRow = buildLetterheadBadgeRow(tpl);
  const proof = f.proofLine
    ? `          <mj-text padding="18px 0 0 0" font-size="15px" line-height="1.5" color="${text}">${escapeHtml(f.proofLine)}</mj-text>\n`
    : '';
  const link = f.linkLabel && f.linkUrl
    ? `          <mj-text padding="8px 0 0 0" font-family="${DEFAULT_FONT}" font-size="12px" line-height="1.4"><a href="${escapeHtml(f.linkUrl)}" target="_blank" rel="noopener noreferrer" style="color:${c.ink};text-decoration:none;border-bottom:1px solid ${c.accent};padding-bottom:1px;">${escapeHtml(f.linkLabel)}</a></mj-text>\n`
    : '';
  const dashPad = badgeRow || proof || link ? '28px 0 12px 0' : '0 0 12px 0';
  return `          <mj-divider padding="32px 0 20px 0" border-width="1px" border-color="${f.ruleColor}" />
${badgeRow ? '          ' + badgeRow + '\n' : ''}${proof}${link}          <mj-divider padding="${dashPad}" width="28px" align="left" border-width="2px" border-color="${c.accent}" />
          <mj-text padding="0 0 28px 0" font-family="${DEFAULT_FONT}" font-size="11px" line-height="1.6" color="${c.muted}">
            ${f.legalHtml}
          </mj-text>`;
}

// Pure. Same `content` shape as buildLetterheadMjml. The chrome is shared
// through buildLetterheadTopSections / buildLetterheadSignature / LETTERHEAD_PAD_RULE;
// byte-identity is guarded by the golden snapshots (FIND-SPRINT-018-2,
// FIND-SPRINT-017-3). The footer comes from tpl.letterhead.footer
// and sits inside the card, which closes with a 5px ink bottom border. Nothing
// renders on the canvas after the card (buildLetterheadSMFooter).
export function buildLetterheadSMMjml(tpl, content) {
  const l = tpl.letterhead;
  const c = l.colors;
  // lh-pad narrows the side padding under MJML's 480px breakpoint (mj-style below).
  const sidePad = '32px';
  // Running text (body copy, sign-off, signature, proof line) takes colors.text
  // when the entry sets it; ink stays on the bars, rules, headline, phone and links.
  const text = c.text || c.ink;
  const bodyOpts = { fontSize: '17px', color: text, padding: '0 0 16px 0', blockMargin: 16 };

  const headline = content.headline
    ? `          <mj-text padding="0 0 20px 0" font-family="${LETTERHEAD_SERIF}" font-size="30px" font-weight="400" line-height="1.25" color="${c.ink}">${escapeHtml(content.headline)}</mj-text>\n`
    : '';

  return `<mjml>
  <mj-head>
    ${buildMjmlHeadPreamble(content.preheader, content.promoJsonLd)}
    <mj-style>
      @media only screen and (max-width:480px) {
        ${LETTERHEAD_PAD_RULE}
        .lh-recog-label, .lh-recog-badges { display: block !important; width: auto !important; text-align: left !important; }
        .lh-recog-label { padding: 0 0 10px 0 !important; }
        .lh-recog-badges table { float: none !important; }
        .lh-badge { padding-left: 12px !important; }
        .lh-badge.lh-badge-first { padding-left: 0 !important; }
      }
    </mj-style>
    <mj-attributes>
      <mj-all font-family="${LETTERHEAD_SERIF}" />
      <mj-text font-size="17px" line-height="1.55" color="${text}" />
      <mj-button font-family="${DEFAULT_FONT}" font-size="16px" font-weight="600" border-radius="4px" inner-padding="14px 28px" />
    </mj-attributes>
  </mj-head>
  <mj-body background-color="${c.canvas}">
    <mj-wrapper padding="0" background-color="#ffffff" border-top="5px solid ${c.ink}" border-bottom="5px solid ${c.ink}">
      ${buildLetterheadTopSections(tpl, sidePad)}
      <mj-section padding="28px ${sidePad} 0 ${sidePad}" css-class="lh-pad">
        <mj-column>
${headline}${richTextToMjText(content.bodyAboveHtml, tpl, bodyOpts)}
${buildCtaBlock(content.cta, tpl)}${richTextToMjText(content.bodyBelowHtml, tpl, bodyOpts)}
${buildLetterheadSignature(tpl, content.signoff, text)}
${buildLetterheadSMFooter(tpl, text)}
        </mj-column>
      </mj-section>
    </mj-wrapper>
  </mj-body>
</mjml>`;
}

// Pure. The SM footer's "Recognized by" row as an <mj-table>: a muted
// uppercase label left, the footer.badges images right-aligned. Explicit
// width/height per badge (Outlook) plus alt-text styling (blocked images).
// Returns '' when there are no badges. Classes feed the 480px stack rule
// in buildLetterheadSMMjml's mj-style.
export function buildLetterheadBadgeRow(tpl) {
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
