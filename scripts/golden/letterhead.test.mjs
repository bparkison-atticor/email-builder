import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLetterheadTopSections, buildLetterheadHeaderTable, buildLetterheadSMFooter } from '../../js/layouts/letterhead.js';
import { templates } from '../../js/templates.js';

function tpl(headerBand) {
  return {
    letterhead: {
      colors: { ink: '#111111', muted: '#666666', accent: '#C00000' },
      logoUrl: 'https://example.com/logo.png',
      logoAlt: 'Logo',
      contactLabel: 'Call us',
      phone: '(520) 555-1212',
      ...(headerBand ? { headerBand } : {}),
    },
  };
}
const BAND = { background: '#0A1254', labelColor: '#FFFFFF', phoneColor: '#F9E800' };

test('letterhead top sections with headerBand use the band background and one 4px accent bar', () => {
  const out = buildLetterheadTopSections(tpl(BAND), '20px');
  assert.match(out, /background-color="#0A1254"/);
  assert.match(out, /border-width="4px" border-color="#C00000"/);
  assert.doesNotMatch(out, /border-width="2px"/);
  assert.doesNotMatch(out, /border-width="1px"/);
});

test('letterhead top sections without headerBand keep the 2px ink / 1px accent dividers', () => {
  const out = buildLetterheadTopSections(tpl(), '20px');
  assert.doesNotMatch(out, /background-color=/);
  assert.match(out, /border-width="2px" border-color="#111111"/);
  assert.match(out, /border-width="1px" border-color="#C00000"/);
  assert.doesNotMatch(out, /border-width="4px"/);
});

test('letterhead header table takes band label/phone colors, else ink/muted', () => {
  const banded = buildLetterheadHeaderTable(tpl(BAND));
  assert.match(banded, /color:#FFFFFF;margin:0 0 4px 0/);
  assert.match(banded, /color:#F9E800;text-decoration:none/);
  const plain = buildLetterheadHeaderTable(tpl());
  assert.match(plain, /color:#666666;margin:0 0 4px 0/);
  assert.match(plain, /color:#111111;text-decoration:none/);
});

const DASH = (pad) => `<mj-divider padding="${pad}" width="28px" align="left" border-width="2px"`;
const footer = (t) => buildLetterheadSMFooter(t, t.letterhead.colors.text || t.letterhead.colors.ink);

test('letterheadSM footer: proof line and link render when set (promo entry unchanged)', () => {
  const m = footer(templates.sweetJames);
  assert.ok(m.includes('<mj-text padding="18px 0 0 0" font-size="15px" line-height="1.5" color="#222222">Over $1 billion recovered'));
  assert.ok(m.includes('href="https://sweetjames.com/results/"'));
  assert.ok(m.includes('>See case results</a></mj-text>\n          ' + DASH('28px 0 12px 0')));
  assert.ok(m.includes('{{{unsubscribe}}}'));
  assert.ok(m.startsWith('          <mj-divider padding="32px 0 20px 0"') && m.endsWith('\n          </mj-text>'));
});

test('letterheadSM footer: transactional entries emit no proof line, link, ad disclaimer or unsubscribe', () => {
  for (const key of ['sweetJamesTransactional', 'sweetJamesTransactionalEs']) {
    const t = templates[key];
    const m = footer(t);
    assert.ok(!('proofLine' in t.letterhead.footer) && !('linkLabel' in t.letterhead.footer), key);
    assert.ok(m.includes('border-color="#D0D5E8" />\n          ' + DASH('0 0 12px 0')), key);
    assert.ok(!m.includes('padding="18px 0 0 0"') && !m.includes('padding="8px 0 0 0"'), key);
    for (const banned of ['unsubscribe', 'undefined', 'Attorney Advertising', 'Publicidad', 'recovered', 'recuperados', 'results', 'resultados']) {
      assert.ok(!m.includes(banned), `${key}: ${banned}`);
    }
    assert.ok(m.includes('{{Client.Email}}') && m.includes('4220 Von Karman Ave'), key);
    assert.ok(!JSON.stringify(t).includes('unsubscribe'), key);
  }
  assert.ok(buildLetterheadHeaderTable(templates.sweetJamesTransactional).includes('>Questions about your case?</div>'));
  assert.ok(buildLetterheadHeaderTable(templates.sweetJamesTransactionalEs).includes('>¿Preguntas sobre su caso?</div>'));
});

test('letterheadSM footer: a link needs both label and URL; a lone proof line keeps the 28px dash gap', () => {
  const base = templates.sweetJames;
  const withFooter = (over) => ({ ...base, letterhead: { ...base.letterhead, footer: { ...base.letterhead.footer, ...over } } });
  const noUrl = footer(withFooter({ linkUrl: '' }));
  assert.ok(!noUrl.includes('See case results'));
  assert.ok(noUrl.includes('Over $1 billion recovered') && noUrl.includes(DASH('28px 0 12px 0')));
});

test('Sweet James signature (all four entries): Marvin over the Client Care Manager title', () => {
  for (const key of ['sweetJames', 'sweetJamesTransactional']) {
    const en = templates[key].letterhead;
    assert.equal(en.signature, 'Marvin', key);
    assert.deepEqual(en.signatureLines, ['Client Care Manager', 'Sweet James Accident Attorneys', '(800) 900-0000'], key);
  }
  for (const key of ['sweetJamesEs', 'sweetJamesTransactionalEs']) {
    const es = templates[key].letterhead;
    assert.equal(es.signature, 'Marvin', key);
    assert.deepEqual(es.signatureLines, ['Gerente de Atención al Cliente', 'Sweet James Accident Attorneys', '(800) 900-0000'], key);
  }
});

test('Sweeney Merrigan signature (all four entries): Marvin over the Client Care Manager title', () => {
  const firm = 'Sweeney Merrigan Personal Injury Lawyers';
  for (const key of ['sweeneyMerrigan', 'sweeneyMerriganEs', 'sweeneyMerriganTurnDown']) {
    const lh = templates[key].letterhead;
    assert.equal(lh.signature, 'Marvin', key);
    assert.deepEqual(lh.signatureLines, ['Client Care Manager', firm, '(617) 391-9001'], key);
  }
  const es = templates.sweeneyMerriganTurnDownEs.letterhead;
  assert.equal(es.signature, 'Marvin');
  assert.deepEqual(es.signatureLines, ['Gerente de Atención al Cliente', firm, '(617) 391-9001']);
});

test('Sweet James body text is near-black, not the navy ink', () => {
  for (const key of ['sweetJames', 'sweetJamesEs', 'sweetJamesTransactional', 'sweetJamesTransactionalEs']) {
    const c = templates[key].letterhead.colors;
    assert.equal(c.text, '#222222', key);
    assert.equal(c.ink, '#0A1254', key);
  }
});

test('nationalDisabilityCenterV2: letterheadSM contract (legal copy in footer, unsubscribe last, no band)', () => {
  const t = templates.nationalDisabilityCenterV2;
  assert.equal(t.layout, 'letterheadSM');
  assert.ok(!('unsubscribeHtml' in t) && !('disclosureHtml' in t));
  assert.ok(!('headerBand' in t.letterhead));
  const legal = t.letterhead.footer.legalHtml;
  assert.ok(legal.includes('{{Case.CaseType}}'));
  assert.match(legal.trim(), /<a href="\{\{\{unsubscribe\}\}\}"[^>]*>Unsubscribe<\/a><\/p>$/);
  assert.ok(footer(t).includes('{{{unsubscribe}}}'));
});
