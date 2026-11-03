import { DEFAULT_FONT, buildMjmlHeadPreamble } from '../compile.js';
import { escapeHtml, hasRichHtml, richTextToMjText } from '../helpers.js';
import { LETTERHEAD_SERIF, LETTERHEAD_PAD_RULE, buildLetterheadTopSections, buildLetterheadSignature } from './letterhead.js';

// --- Turn-down layout (templates with layout: 'turndown') ---
// Letterhead-family chrome is shared with the letterhead builders through
// buildLetterheadTopSections / buildLetterheadSignature / LETTERHEAD_PAD_RULE (byte-identity is
// guarded by the golden snapshots), with the body split into opening copy, a summary panel and
// closing copy.
// Every panel colour, font, label, row and default copy string comes from tpl.turndown.
export function isTurndownLayout(tpl) {
  return !!tpl && tpl.layout === 'turndown';
}

// Pure. Resolves the panel's visual tokens from tpl.turndown.panel, falling back to the
// letterhead colours and fonts.
export function turndownPanelTokens(tpl) {
  const p = (tpl.turndown && tpl.turndown.panel) || {};
  const c = tpl.letterhead.colors;
  return {
    bar: p.barColor || c.accent,
    background: p.background || c.canvas,
    label: p.labelColor || c.muted,
    value: p.valueColor || c.text || c.ink,
    rule: p.ruleColor || c.ink,
    labelFont: p.labelFont || DEFAULT_FONT,
    valueFont: p.valueFont || LETTERHEAD_SERIF,
    labelWidth: p.labelWidth || 104,
  };
}

// Pure. The scope paragraph sits inside raw panel table markup, where <mj-text> is not
// allowed, so reuse richTextToMjText's normalisation and slice its inner HTML out of the
// wrapper (shape pinned by the richTextToMjText fixtures).
export function turndownScopeHtml(html, tpl, k) {
  if (!hasRichHtml(html)) return '';
  const mj = richTextToMjText(html, tpl, { padding: '0', blockMargin: 16, convertTypedBullets: false });
  const start = mj.indexOf('>\n');
  const end = mj.lastIndexOf('\n        </mj-text>');
  if (start === -1 || end === -1 || end < start) return '';
  const inner = mj.slice(start + 2, end).trim();
  return `<div style="font-family:${k.valueFont};font-size:17px;line-height:1.55;text-align:left;color:${k.value};">${inner}</div>`;
}

// Pure. The summary panel as an <mj-table>: 4px bar cell + lh-panel cell holding label/value
// rows, a 1px rule and the scope paragraph. First line unindented, like buildLetterheadHeaderTable.
// The lh-* classes feed the 480px stack rules in buildTurndownMjml's mj-style.
export function buildTurndownPanel(tpl, scopeHtml, onBehalf) {
  const k = turndownPanelTokens(tpl);
  const td = tpl.turndown;
  const fieldRows = (td.rows || []).filter(r => onBehalf || !r.onBehalfOnly).map(r => ({ label: r.label, value: r.value, status: false }));
  const rows = fieldRows.concat([{ label: td.status.label, value: td.status.text, status: true }]);
  const rowHtml = rows.map((r, i) => {
    const first = i === 0;
    const lblCls = first ? 'lh-lbl lh-first' : 'lh-lbl';
    const valSize = r.status ? 'font-size:17px;line-height:1.5;' : 'font-size:17px;font-weight:700;line-height:1.5;';
    return `<tr>
                    <td class="${lblCls}" width="${k.labelWidth}" style="width:${k.labelWidth}px;padding:${first ? '4px 12px 0 0' : '14px 12px 0 0'};vertical-align:top;font-family:${k.labelFont};font-size:13px;line-height:1.4;color:${k.label};">${escapeHtml(r.label)}</td>
                    <td class="lh-val" style="padding:${first ? '0' : '10px 0 0 0'};vertical-align:top;font-family:${k.valueFont};${valSize}color:${k.value};">${escapeHtml(r.value)}</td>
                  </tr>`;
  }).join('\n                  ');
  const scope = scopeHtml
    ? `
                  <tr><td colspan="2" style="padding:18px 0 0 0;"><div style="border-top:1px solid ${k.rule};font-size:0;line-height:0;">&nbsp;</div></td></tr>
                  <tr><td colspan="2" style="padding:14px 0 0 0;">${scopeHtml}</td></tr>`
    : '';
  return `<mj-table padding="0 0 24px 0" cellpadding="0" cellspacing="0">
            <tr>
              <td width="4" bgcolor="${k.bar}" style="width:4px;background-color:${k.bar};font-size:0;line-height:0;">&nbsp;</td>
              <td class="lh-panel" bgcolor="${k.background}" style="background-color:${k.background};padding:20px 20px 20px 20px;">
                <table cellpadding="0" cellspacing="0" border="0" width="100%" role="presentation" style="width:100%;">
                  ${rowHtml}${scope}
                </table>
              </td>
            </tr>
          </mj-table>`;
}

// Pure. The default copy block for the A (self) or B (on behalf) variant.
export function turndownVariantDefaults(tpl, onBehalf) {
  const d = tpl.turndown.defaults;
  return (onBehalf ? d.onBehalf : d.self) || {};
}

// Pure. `content` is the shape readTurndownContent() returns. No headline, CTA, title,
// promo JSON-LD or unsubscribe link (turn-downs are transactional notices). An empty scope
// drops the panel's rule and scope rows.
export function buildTurndownMjml(tpl, content) {
  const l = tpl.letterhead;
  const c = l.colors;
  const k = turndownPanelTokens(tpl);
  const sidePad = '32px';
  const scope = turndownScopeHtml(content.scopeHtml, tpl, k);
  // Running text (opening, closing, sign-off, signature, panel values) takes colors.text when
  // the entry sets it, as in buildLetterheadSMMjml; ink stays on the bars, rules and phone.
  const text = c.text || c.ink;

  const opening = richTextToMjText(content.openingHtml, tpl, { fontSize: '17px', color: text, padding: '0 0 20px 0', blockMargin: 16 });
  const closing = richTextToMjText(content.closingHtml, tpl, { fontSize: '17px', color: text, padding: '0 0 16px 0', blockMargin: 16 });

  return `<mjml>
  <mj-head>
    ${buildMjmlHeadPreamble(content.preheader, '')}
    <mj-style>
      @media only screen and (max-width:480px) {
        ${LETTERHEAD_PAD_RULE}
        td.lh-panel { padding: 16px 16px 16px 16px !important; }
        td.lh-lbl, td.lh-val { display: block !important; width: 100% !important; }
        td.lh-lbl { padding: 12px 0 0 0 !important; }
        td.lh-first { padding-top: 0 !important; }
        td.lh-val { padding: 2px 0 0 0 !important; }
      }
    </mj-style>
    <mj-attributes>
      <mj-all font-family="${LETTERHEAD_SERIF}" />
      <mj-text font-size="17px" line-height="1.55" color="${text}" />
    </mj-attributes>
  </mj-head>
  <mj-body background-color="${c.canvas}">
    <mj-wrapper padding="0" background-color="#ffffff" border-top="5px solid ${c.ink}">
      ${buildLetterheadTopSections(tpl, sidePad)}
      <mj-section padding="28px ${sidePad} 36px ${sidePad}" css-class="lh-pad">
        <mj-column>
${opening}
          ${buildTurndownPanel(tpl, scope, content.onBehalf)}
${closing}
${buildLetterheadSignature(tpl, content.signoff, text)}
        </mj-column>
      </mj-section>
    </mj-wrapper>
    <mj-section padding="16px 24px 24px 24px">
      <mj-column>
        <mj-text font-family="${DEFAULT_FONT}" font-size="11px" color="#6b6b6b" align="center" line-height="1.6" padding="12px 0">
          ${tpl.disclosureHtml}
        </mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>`;
}
