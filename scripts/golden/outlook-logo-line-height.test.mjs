// Classic Outlook (Word engine) clips an inline header logo to the mj-table's fixed 22px
// line-height unless its cell sets its own relative line-height. Guards both header builders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLetterheadHeaderTable } from '../../js/layouts/letterhead.js';
import { buildReferralHeaderTable } from '../../js/layouts/referral.js';
import { templates } from '../../js/templates.js';

function cellStyle(html, width) {
  const m = html.match(new RegExp(`<td width="${width}%" [^>]*?style="([^"]*)"`));
  assert.ok(m, `no <td width="${width}%"> found`);
  return m[1];
}
function assertOutlookSafe(style, label) {
  assert.match(style, /line-height:100%;/, `${label}: line-height:100%`);
  assert.match(style, /mso-line-height-rule:at-least;/, `${label}: mso-line-height-rule`);
}

const letterheads = Object.entries(templates).filter(([, t]) => t.letterhead && t.letterhead.colors);
const referrals = Object.entries(templates).filter(([, t]) => t.layout === 'referral');

test('there are letterhead-style and referral templates to check', () => {
  assert.ok(letterheads.length > 0);
  assert.ok(referrals.length > 0);
});

for (const [key, t] of letterheads) {
  test(`${key}: letterhead header logo cell sets its own line-height`, () => {
    assertOutlookSafe(cellStyle(buildLetterheadHeaderTable(t), 55), key);
  });
}

for (const [key, t] of referrals) {
  test(`${key}: referral header cells set their own line-height`, () => {
    const html = buildReferralHeaderTable(t);
    assertOutlookSafe(cellStyle(html, 56), `${key} logo`);
    assertOutlookSafe(cellStyle(html, 44), `${key} partner`);
  });
}
