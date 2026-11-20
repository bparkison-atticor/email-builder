// Tests for humanizeMjmlError in js/helpers.js. The messages in
// inputs/mjml-errors.json were captured verbatim from mjml-browser 4.15.3 (see
// the file's "captured" note); the harness re-runs the same sources live.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { humanizeMjmlError } from '../../js/helpers.js';

const { cases } = JSON.parse(readFileSync(new URL('./inputs/mjml-errors.json', import.meta.url), 'utf8'));
const JARGON = /\bmj-[a-z-]+|\b[Ll]ine \d+|illegal|invalid value|for type|only accepts|not registered/;

function sharesRun(raw, out, n = 12) {
  for (let i = 0; i + n <= raw.length; i++) if (out.includes(raw.slice(i, i + n))) return true;
  return false;
}

for (const c of cases) {
  test('humanize: ' + c.name, () => {
    const out = humanizeMjmlError(c.message, { fatal: c.kind === 'fatal' });
    assert.equal(out, c.expected);
    assert.ok(!JARGON.test(out), out);
    assert.ok(!sharesRun(c.message, out), out);
  });
}

test('unknown messages get a generic line with no raw text', () => {
  const warn = humanizeMjmlError('Qx7 unknown');
  const fatal = humanizeMjmlError('Qx7 unknown', { fatal: true });
  assert.ok(!warn.includes('Qx7') && !fatal.includes('Qx7'));
  assert.match(warn, /^Layout notice:/);
  assert.match(fatal, /could not be built/);
  assert.ok(humanizeMjmlError(undefined).startsWith('Layout notice:'));
  assert.ok(humanizeMjmlError(null, { fatal: true }).includes('could not be built'));
});

test('rules are anchored: shapes quoted inside another message do not match', () => {
  const generic = humanizeMjmlError('zzz');
  for (const m of [
    'Attribute foo has invalid value: Attribute x is illegal for type Unit, only accepts (px) units',
    'Note: Attribute foo is illegal',
    'Attribute foo is illegal and more',
    'See: Element mj-foo doesn\'t exist or is not registered',
    'Oops mj-text cannot be used inside mj-body',
  ]) {
    const out = humanizeMjmlError(m);
    if (m.startsWith('Attribute foo has invalid value')) assert.match(out, /wrong format/);
    else assert.equal(out, generic, m);
  }
});
