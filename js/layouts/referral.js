import { buildMjmlHeadPreamble, REFERRAL_SERIF, REFERRAL_SANS, isPlaceholderAsset, referralPlaceholder, referralImage } from '../compile.js';
import { escapeHtml, richTextToMjText } from '../helpers.js';

export function isReferralLayout(tpl) {
  return !!tpl && tpl.layout === 'referral';
}

// Which optional referral sections a config can render at all. A section is
// available only when its config is present — a body-only referral template
// simply omits the callout keys and/or the steps keys.
export function referralModuleAvailability(r) {
  return {
    callout: typeof r.calloutEyebrow === 'string',
    steps: Array.isArray(r.stepIcons) && r.stepIcons.length > 0,
  };
}

// Which optional sections actually render: available AND switched on.
// An omitted (undefined) flag counts as on, so pre-toggle callers and
// fixtures keep rendering every available section.
export function referralSectionsShown(r, showCallout, showSteps) {
  const avail = referralModuleAvailability(r);
  return {
    callout: avail.callout && showCallout !== false,
    steps: avail.steps && showSteps !== false,
  };
}

// Every image slot a referral render will actually use, in render order.
// Step icons count only when the steps section renders.
export function referralAssetUrls(r, showSteps = true) {
  const shown = referralSectionsShown(r, true, showSteps);
  return [r.logoUrl, r.partnerLogoUrl, ...(shown.steps ? r.stepIcons.map(icon => icon.url) : [])];
}

// Pure. The co-branded referral header row (logo | accent divider | partner
// label + partner logo) as an <mj-table>. Shared by buildReferralMjml and the
// partner newsletter header (buildPartnerHeaderMjml). The first line is
// returned unindented and every following line carries its absolute
// indentation, so interpolating it at a 10-space position reproduces the
// original template byte for byte (same contract as buildMjmlHeadPreamble).
// Optional opts { labelFontSize, labelLetterSpacing } override the partner
// label's inline style (defaults 13px / 2px, which referral output relies on
// for byte parity). The partner header passes 11px / 1px because it drops the
// .ref-partner-label mobile media query.
export function buildReferralHeaderTable(tpl, opts = {}) {
  const labelFontSize = (opts && opts.labelFontSize) || '13px';
  const labelLetterSpacing = (opts && opts.labelLetterSpacing) || '2px';
  const r = tpl.referral;
  const c = r.colors;
  // Both header logos are fluid: at desktop width they sit at 260 and 198
  // wide, with per-config heights (r.logoHeight / r.partnerLogoHeight,
  // defaulting to 83 and 49) — together they fill the 502px content row, less the 43px of
  // divider and gutters — and on a phone the 56% / 44% cells shrink them
  // together. Both slots assume artwork cropped tight to its edges; a file
  // with built-in whitespace renders visibly smaller than its slot.
  const logoH = r.logoHeight || 83;
  const partnerLogoH = r.partnerLogoHeight || 49;
  const logo = isPlaceholderAsset(r.logoUrl)
    ? referralPlaceholder(r.logoPlaceholder || 'Logo', 260, logoH, { border: `2px dashed ${c.ink}`, round: false, color: c.ink, fluid: true })
    : referralImage(r.logoUrl, r.logoAlt, 260, logoH, true);
  const partnerLogo = isPlaceholderAsset(r.partnerLogoUrl)
    ? referralPlaceholder(r.partnerLogoPlaceholder || 'Partner logo', 198, partnerLogoH, { border: `2px dashed ${c.ink}`, round: false, color: c.ink, fluid: true })
    : referralImage(r.partnerLogoUrl, r.partnerLogoAlt, 198, partnerLogoH, true);
  // Classic Outlook (Word engine) treats the img as inline and clips it to the mj-table's fixed 22px
  // line-height unless the logo cell sets its own relative line-height (line-height:100% + mso rule).
  return `<mj-table padding="0" cellpadding="0" cellspacing="0">
            <tr>
              <td width="56%" style="width:56%;padding:0 20px 0 0;vertical-align:middle;line-height:100%;mso-line-height-rule:at-least;">${logo}</td>
              <td width="44%" style="width:44%;border-left:3px solid ${c.accent};padding:4px 0 4px 20px;vertical-align:middle;line-height:100%;mso-line-height-rule:at-least;">
                <div class="ref-partner-label" style="font-family:${REFERRAL_SANS};font-size:${labelFontSize};font-weight:700;letter-spacing:${labelLetterSpacing};text-transform:uppercase;color:${c.muted};margin:0 0 10px 0;line-height:22px;">${escapeHtml(r.partnerLabel)}</div>
                ${partnerLogo}
              </td>
            </tr>
          </mj-table>`;
}

// Pure. `content` is the shape readReferralContent() returns.
// content.showCallout / content.showSteps are optional booleans; undefined
// means on. A section renders only if its config is present and its flag is
// on. When neither renders, bodyBelowHtml is ignored and the layout has a
// single body field.
export function buildReferralMjml(tpl, content) {
  const r = tpl.referral;
  const c = r.colors;
  const shown = referralSectionsShown(r, content.showCallout, content.showSteps);
  const bodyOnly = !shown.callout && !shown.steps;
  // ref-pad halves the side padding under MJML's 480px breakpoint (see the
  // mj-style below); the stripe and the callout box keep their borders.
  const stripe = `css-class="ref-pad" border-left="3px solid ${c.accent}"`;
  const sidePad = '40px';
  const innerPad = '37px'; // sidePad less the 3px gold rule
  const bodyOpts = { fontSize: '17px', color: c.ink, padding: '0 0 18px 0', blockMargin: 18 };

  const sigLines = Array.isArray(r.signatureLines) ? r.signatureLines : [];
  const signatureLines = sigLines.map((line, i) => richTextToMjText(`<p>${escapeHtml(line)}</p>`, tpl, {
    fontSize: '15px', color: c.muted, linkColor: c.muted,
    padding: i === sigLines.length - 1 ? '0 0 32px 0' : '0',
    blockMargin: 0, convertTypedBullets: false,
  })).join('\n');

  const rowCell = `padding:16px 0;border-bottom:1px solid #C9D0DC;vertical-align:middle;`;
  const stepRows = shown.steps ? r.stepIcons.map((icon, i) => {
    const iconHtml = isPlaceholderAsset(icon.url)
      ? referralPlaceholder(icon.placeholder, 48, 48, { border: '1px solid #B7C1D1', round: true, color: c.ink })
      : referralImage(icon.url, '', 48, 48);
    return `        <tr>
          <td width="40" style="width:40px;${rowCell}font-family:${REFERRAL_SERIF};font-size:21px;font-weight:700;color:${c.ink};">${i + 1}.</td>
          <td width="66" style="width:66px;${rowCell}">${iconHtml}</td>
          <td style="${rowCell}font-family:${REFERRAL_SANS};font-size:18px;line-height:1.4;color:${c.ink};">${escapeHtml(content.steps[i] || '')}</td>
        </tr>`;
  }).join('\n') : '';

  const calloutBody = content.calloutBody
    ? richTextToMjText(`<p>${escapeHtml(content.calloutBody)}</p>`, tpl, {
        fontSize: '17px', color: c.ink, padding: content.calloutNote ? '0 0 10px 0' : '0',
        blockMargin: 0, convertTypedBullets: false,
      })
    : '';
  const calloutNote = content.calloutNote
    ? richTextToMjText(`<p><em>${escapeHtml(content.calloutNote)}</em></p>`, tpl, {
        fontSize: '15px', color: c.muted, linkColor: c.muted, padding: '0',
        blockMargin: 0, convertTypedBullets: false,
      })
    : '';

  const calloutSection = shown.callout ? `      <mj-section padding="8px ${sidePad} 28px ${innerPad}" ${stripe}>
        <mj-column css-class="ref-callout" border="1px solid ${c.ink}" border-left="6px solid ${c.alert}" background-color="${c.calloutBackground}" padding="24px 28px">
          <mj-text padding="0 0 8px 0" font-size="13px" font-weight="700" letter-spacing="2px" text-transform="uppercase" color="${c.alert}">${escapeHtml(r.calloutEyebrow)}</mj-text>
          <mj-text padding="0 0 12px 0" font-family="${REFERRAL_SERIF}" font-size="25px" font-weight="700" line-height="1.3" color="${c.ink}">${escapeHtml(content.calloutHeadline)}</mj-text>
${calloutBody}
${calloutNote}
        </mj-column>
      </mj-section>
` : '';
  const stepsSection = shown.steps ? `      <mj-section padding="8px ${sidePad} 24px ${innerPad}" ${stripe}>
        <mj-column>
          <mj-text padding="0 0 12px 0" font-family="${REFERRAL_SERIF}" font-size="21px" font-weight="700" line-height="1.3" color="${c.ink}">${escapeHtml(r.stepsHeading)}</mj-text>
          <mj-divider padding="0" border-width="2px" border-color="${c.accent}" />
          <mj-table padding="0" cellpadding="0" cellspacing="0">
${stepRows}
          </mj-table>
        </mj-column>
      </mj-section>
` : '';

  return `<mjml>
  <mj-head>
    ${buildMjmlHeadPreamble(content.preheader, content.promoJsonLd)}
    <mj-font name="Merriweather" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@700&amp;display=swap" />
    <mj-font name="Source Sans 3" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,700;1,400&amp;display=swap" />
    <mj-style>
      @media only screen and (max-width:480px) {
        .ref-pad > table > tbody > tr > td { padding-left: 17px !important; padding-right: 20px !important; }
        .ref-callout > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; }
        .ref-partner-label { font-size: 11px !important; letter-spacing: 1px !important; }
      }
    </mj-style>
    <mj-attributes>
      <mj-all font-family="${REFERRAL_SANS}" />
      <mj-text font-size="17px" line-height="1.55" color="${c.ink}" />
    </mj-attributes>
  </mj-head>
  <mj-body background-color="#f4f4f4">
    <mj-wrapper padding="0 0 0 4px" background-color="#ffffff" border-left="14px solid ${c.ink}">
      <mj-section padding="40px ${sidePad} 16px ${innerPad}" ${stripe}>
        <mj-column>
          ${buildReferralHeaderTable(tpl)}
        </mj-column>
      </mj-section>
      <mj-section padding="28px ${sidePad} 0 ${innerPad}" ${stripe}>
        <mj-column>
${richTextToMjText(content.bodyAboveHtml, tpl, bodyOpts)}
        </mj-column>
      </mj-section>
${calloutSection}${stepsSection}      <mj-section padding="0 ${sidePad} 40px ${innerPad}" ${stripe}>
        <mj-column>
${bodyOnly ? '' : richTextToMjText(content.bodyBelowHtml, tpl, bodyOpts)}
          <mj-text padding="0 0 4px 0">${escapeHtml(r.signoff)}</mj-text>
          <mj-text padding="${sigLines.length ? '0 0 6px 0' : '0 0 32px 0'}" font-family="${REFERRAL_SERIF}" font-size="22px" font-weight="700" line-height="1.3">${escapeHtml(r.signature)}</mj-text>
${signatureLines}
          <mj-divider padding="0 0 20px 0" border-width="1px" border-color="${c.ink}" />
          <mj-text padding="${tpl.unsubscribeHtml ? '0 0 12px 0' : '0'}" font-size="13px" line-height="1.6" color="${c.muted}">
            ${tpl.disclosureHtml}
          </mj-text>
${tpl.unsubscribeHtml ? `          <mj-text padding="0" font-size="12px" color="#6b6b6b">
            ${tpl.unsubscribeHtml}
          </mj-text>
` : ''}        </mj-column>
      </mj-section>
    </mj-wrapper>
  </mj-body>
</mjml>`;
}
