// Contract for Transactional entries (case mail to signed clients): no unsubscribe link,
// no advertising or firm-marketing copy, no Gmail Promo segment. The compiled HTML of
// each entry is covered by the golden snapshots; these checks run offline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { templates } from '../../js/templates.js';
import { isTransactionalTemplate } from '../../js/template-groups.js';
import { buildUnsubscribeSection } from '../../js/compile.js';
import { buildLetterheadHeaderTable, buildLetterheadSMFooter } from '../../js/layouts/letterhead.js';

const TRANSACTIONAL = [
  'postmanLawTransactional', 'nationalDisabilityCenterTransactional', 'kellerPostman',
  'wettermarkKeithTransactional', 'nationalJusticeCenterTransactional',
  'parrishDevaughnTransactional', 'parrishDevaughnTransactionalEs',
  'kechesTransactional', 'kechesTransactionalEs',
  'lernerRoweTransactional', 'lernerRoweTransactionalEs',
  'sweeneyMerriganTransactional', 'sweeneyMerriganTransactionalEs',
  'sweetJamesTransactional', 'sweetJamesTransactionalEs',
];

// Advertising labels, opt-out wording and the firm-marketing lines the promotional
// entries carry (proof lines, blurbs, taglines, guarantees).
const BANNED = ['unsubscribe', 'suscripci', 'Advertis', 'Publicidad', 'proofLine', 'recognizedLabel',
  'recovered', 'recuperad', 'billion', 'mil millones', 'No Fee', 'owe nothing', 'no paga nada',
  'Promise', 'award', 'Fighting for', 'maximum recovery', 'Call Now', 'Llame ahora', 'Get Help'];

test('isTransactionalTemplate matches exactly the Transactional entries', () => {
  const keys = Object.keys(templates).filter((k) => isTransactionalTemplate(templates[k]));
  assert.deepEqual(new Set(keys), new Set(TRANSACTIONAL));
  assert.equal(keys.length, TRANSACTIONAL.length);
  assert.equal(isTransactionalTemplate(null), false);
  assert.equal(isTransactionalTemplate(undefined), false);
});

test('Transactional entries carry no unsubscribe link and no advertising copy', () => {
  for (const key of TRANSACTIONAL) {
    const t = templates[key];
    assert.ok(!('unsubscribeHtml' in t), key);
    const json = JSON.stringify(t);
    for (const banned of BANNED) assert.ok(!json.includes(banned), `${key}: ${banned}`);
    assert.ok(json.includes('{{Client.Email}}'), key);
    if (t.letterhead && t.letterhead.footer) assert.deepEqual(t.letterhead.footer.badges, [], key);
    assert.equal(buildUnsubscribeSection(t), '', key);
  }
});

test('letterheadSM Transactional footers and headers render no promotional pieces', () => {
  for (const key of TRANSACTIONAL.filter((k) => templates[k].layout === 'letterheadSM')) {
    const t = templates[key];
    const m = buildLetterheadSMFooter(t, t.letterhead.colors.text || t.letterhead.colors.ink);
    for (const banned of [...BANNED, 'undefined']) assert.ok(!m.includes(banned), `${key}: ${banned}`);
    const label = t.lang === 'ESP' ? '>¿Preguntas sobre su caso?</div>' : '>Questions about your case?</div>';
    assert.ok(buildLetterheadHeaderTable(t).includes(label), key);
  }
  assert.ok(buildLetterheadHeaderTable(templates.lernerRoweTransactional).includes('>Questions about your case?</div>'));
});

test('buildUnsubscribeSection keeps the promotional row byte-identical', () => {
  const expected = `    <mj-section padding="16px 24px 4px 24px" background-color="#f1f1f1">
      <mj-column>
        <mj-text font-size="12px" color="#6b6b6b" align="center" padding="12px 0">
          ${templates.postmanLaw.unsubscribeHtml}
        </mj-text>
      </mj-column>
    </mj-section>
`;
  assert.equal(buildUnsubscribeSection(templates.postmanLaw, ' background-color="#f1f1f1"', ''), expected);
  assert.ok(buildUnsubscribeSection(templates.lernerRoweV2, '', ' font-family="X"').includes('<mj-text font-family="X" font-size="12px"'));
});
