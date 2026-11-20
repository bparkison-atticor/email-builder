import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLinkHref, normalizeLinkTarget, phoneDigits } from '../../js/helpers.js';

// Verbatim pre-change buildLinkHref (as of commit 6e213b2, before TASK-096).
function legacyBuildLinkHref(type, value) {
  const v = String(value || '').trim();
  if (type === 'phone') {
    return `tel:${phoneDigits(v)}`;
  }
  return /^https?:\/\//i.test(v) ? v : `{{${v}}}`;
}

const CORPUS = [
  'eligibilityLink', 'Client.Link', 'Client.Com', 'Items.0.url', 'foo-bar', '$x', '@root.link',
  'example.co', 'unsubscribe', ' eligibilityLink ',
  '{{eligibilityLink}}', '{{{unsubscribe}}}', '{{ eligibilityLink }}', '{{x}}}', '{{{x}}', '{x}',
  '{{x', 'x}}', '{{{{x}}}}', '{{www.example.com}}',
  '{{example.com}}', '{{ www.example.com }}', '{{{example.org}}}', '{{Client.Com}}',
  'www.example.com', 'WWW.Example.com', 'example.com', 'example.org', 'example.net', 'example.gov',
  'example.edu', 'example.us', 'example.com/path', '/relative/path', './rel', '#top',
  'mailto:a@b.com', 'MAILTO:a@b.com', 'tel:+15555551212', 'sms:5555551212', 'ftp://x.com',
  'javascript:alert(1)',
  'https://x.com', 'HTTP://X.COM', 'http://x',
  'a b', '',
];

// Inputs whose url-type output is identical before and after: https/http
// values and valid bare variable paths. Everything else is expected to change.
const UNCHANGED = [
  'eligibilityLink', 'Client.Link', 'Client.Com', 'Items.0.url', 'foo-bar', '$x', '@root.link',
  'example.co', 'unsubscribe', ' eligibilityLink ',
  'https://x.com', 'HTTP://X.COM', 'http://x',
];
const EXPECTED_CHANGED = CORPUS.filter(x => !UNCHANGED.includes(x));

const R = (reason) => ({ ok: false, reason });
const V = (href, name) => ({ ok: true, href, kind: 'variable', name });
const TABLE = [
  ['eligibilityLink', V('{{eligibilityLink}}', 'eligibilityLink')],
  ['unsubscribe', V('{{unsubscribe}}', 'unsubscribe')],
  ['Client.Link', V('{{Client.Link}}', 'Client.Link')],
  ['Client.Com', V('{{Client.Com}}', 'Client.Com')],
  ['Items.0.url', V('{{Items.0.url}}', 'Items.0.url')],
  ['foo-bar', V('{{foo-bar}}', 'foo-bar')],
  ['$x', V('{{$x}}', '$x')],
  ['@root.link', V('{{@root.link}}', '@root.link')],
  ['example.co', V('{{example.co}}', 'example.co')],
  [' eligibilityLink ', V('{{eligibilityLink}}', 'eligibilityLink')],
  ['{{eligibilityLink}}', V('{{eligibilityLink}}', 'eligibilityLink')],
  ['{{{unsubscribe}}}', V('{{{unsubscribe}}}', 'unsubscribe')],
  ['{{ eligibilityLink }}', V('{{eligibilityLink}}', 'eligibilityLink')],
  ['{{www.example.com}}', R('web-address')], ['{{example.com}}', R('web-address')],
  ['{{ www.example.com }}', R('web-address')], ['{{{example.org}}}', R('web-address')],
  ['{{Client.Com}}', V('{{Client.Com}}', 'Client.Com')],
  ['{{x}}}', R('braces')], ['{{{x}}', R('braces')], ['{x}', R('braces')], ['{{x', R('braces')],
  ['x}}', R('braces')], ['{{{{x}}}}', R('braces')],
  ['www.example.com', R('web-address')], ['WWW.Example.com', R('web-address')],
  ['example.com', R('web-address')], ['example.org', R('web-address')],
  ['example.net', R('web-address')], ['example.gov', R('web-address')],
  ['example.edu', R('web-address')], ['example.us', R('web-address')],
  ['example.com/path', R('invalid')], ['/relative/path', R('invalid')], ['./rel', R('invalid')],
  ['#top', R('invalid')], ['ftp://x.com', R('web-address')], ['javascript:alert(1)', R('invalid')],
  ['a b', R('invalid')], ['', R('empty')],
  ['mailto:a@b.com', { ok: true, href: 'mailto:a@b.com', kind: 'scheme' }],
  ['MAILTO:a@b.com', { ok: true, href: 'MAILTO:a@b.com', kind: 'scheme' }],
  ['tel:+15555551212', { ok: true, href: 'tel:+15555551212', kind: 'scheme' }],
  ['sms:5555551212', { ok: true, href: 'sms:5555551212', kind: 'scheme' }],
  ['https://x.com', { ok: true, href: 'https://x.com', kind: 'web' }],
  ['HTTP://X.COM', { ok: true, href: 'HTTP://X.COM', kind: 'web' }],
  ['http://x', { ok: true, href: 'http://x', kind: 'web' }],
];

test('normalizeLinkTarget matches the expected table for every corpus entry', () => {
  assert.deepEqual(TABLE.map(([i]) => i).sort(), [...new Set(CORPUS)].sort());
  for (const [input, want] of TABLE) {
    const { message, ...got } = normalizeLinkTarget(input);
    assert.deepEqual(got, want, JSON.stringify(input));
    if (!want.ok) assert.ok(message && message.length > 10, `message for ${JSON.stringify(input)}`);
  }
});

test('corpus is large enough for a differential run', () => {
  assert.ok(CORPUS.length >= 40);
});

test('legacy vs new buildLinkHref (url): changed set equals the documented set', (t) => {
  const changed = CORPUS.filter(x => legacyBuildLinkHref('url', x) !== buildLinkHref('url', x));
  for (const x of CORPUS) {
    t.diagnostic(`${JSON.stringify(x)}: ${JSON.stringify(legacyBuildLinkHref('url', x))} -> ${JSON.stringify(buildLinkHref('url', x))}`);
  }
  t.diagnostic(`changed ${changed.length} of ${CORPUS.length}`);
  assert.deepEqual(changed, EXPECTED_CHANGED);
});

test('legacy vs new buildLinkHref (phone): identical for every input', () => {
  const changed = CORPUS.filter(x => legacyBuildLinkHref('phone', x) !== buildLinkHref('phone', x));
  assert.deepEqual(changed, []);
});

test('buildLinkHref returns null for refusals and the normalized href otherwise', () => {
  assert.equal(buildLinkHref('url', 'www.example.com'), null);
  assert.equal(buildLinkHref('url', ''), null);
  assert.equal(buildLinkHref('url', '{{eligibilityLink}}'), '{{eligibilityLink}}');
  assert.equal(buildLinkHref('url', '{{{unsubscribe}}}'), '{{{unsubscribe}}}');
  assert.equal(buildLinkHref('url', 'Client.Link'), '{{Client.Link}}');
  assert.equal(buildLinkHref('url', 'mailto:a@b.com'), 'mailto:a@b.com');
  assert.equal(buildLinkHref('phone', '(555) 123-4567'), 'tel:5551234567');
});
