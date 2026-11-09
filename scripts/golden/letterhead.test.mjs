import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLetterheadTopSections, buildLetterheadHeaderTable } from '../../js/layouts/letterhead.js';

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
