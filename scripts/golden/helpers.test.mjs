import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeLinkUrl, escapeHtml } from '../../js/helpers.js';

test('sanitizeLinkUrl passes allowlisted schemes through unchanged', () => {
  for (const u of ['https://a.com/x', 'http://a.com', 'mailto:a@b.com', 'tel:+15205551212', 'sms:5205551212']) {
    assert.equal(sanitizeLinkUrl(u), u);
  }
});

test('sanitizeLinkUrl rewrites javascript: and other disallowed schemes to #', () => {
  assert.equal(sanitizeLinkUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeLinkUrl('JaVaScRiPt:alert(1)'), '#');
  assert.equal(sanitizeLinkUrl('data:text/html,x'), '#');
  assert.equal(sanitizeLinkUrl('vbscript:x'), '#');
});

test('sanitizeLinkUrl catches control characters hidden inside the scheme', () => {
  assert.equal(sanitizeLinkUrl('java\tscript:alert(1)'), '#');
  assert.equal(sanitizeLinkUrl('java\nscript:alert(1)'), '#');
  assert.equal(sanitizeLinkUrl('  javascript:alert(1)'), '#');
});

test('sanitizeLinkUrl keeps Handlebars tokens, anchors, and scheme-less values', () => {
  assert.equal(sanitizeLinkUrl('{{url}}'), '{{url}}');
  assert.equal(sanitizeLinkUrl('{{{url}}}'), '{{{url}}}');
  assert.equal(sanitizeLinkUrl('#top'), '#top');
  assert.equal(sanitizeLinkUrl('www.example.com'), 'www.example.com');
  assert.equal(sanitizeLinkUrl('/relative/path'), '/relative/path');
});

test('sanitizeLinkUrl checks the text around Handlebars tokens', () => {
  for (const u of [
    '{{x}}javascript:alert(1)',
    'java{{!}}script:alert(1)',
    '{{!-- }} --}}javascript:alert(1)',
    '{{{{raw}}}}javascript:alert(1){{{{/raw}}}}',
  ]) assert.equal(sanitizeLinkUrl(u), '#');
  for (const u of ['{{a}}/{{b}}', 'https://example.com/{{slug}}']) assert.equal(sanitizeLinkUrl(u), u);
});

test('sanitizeLinkUrl rejects token bodies containing braces and unparseable tokens', () => {
  for (const u of [
    '{{! } }}javascript:alert(1)',
    '{{!{}}javascript:alert(1)',
    '{{~!{}}javascript:alert(1)',
    '{{[a}]}}javascript:alert(1)',
    '{{#equals a "}"}}{{/equals}}javascript:alert(1)',
    '{{x',
    "{{#equals a '}}'}}{{/equals}}javascript:alert(1)",
    "{{log '}}'}}javascript:alert(1)",
    '{{[}}]}}javascript:alert(1)',
    'java{{[}}]}}script:alert(1)',
    "java{{x '}}' '{{'}}script:alert(1)",
    'java\u2003{{~x}}script:alert(1)',
    'java\u3000{{~!}}script:alert(1)',
    '\ufeff{{~x}}javascript:alert(1)',
    '{{x}}}javascript:alert(1)',
    '{x}',
    // comment opener inside a string/segment of a real token
    "{{log '{{!' }}javascript:alert(1)//'}}",
    '{{log "{{!" }}javascript:alert(1)//"}}',
    "{{log '{{!--' }}javascript:alert(1)//--}}'}}",
    "{{{log '{{!'}}}javascript:alert(1)//'}}}",
    "{{#if '{{!'}}{{/if}}javascript:alert(1)//'}}",
    '{{log [{{!] }}javascript:alert(1)//]}}',
  ]) assert.equal(sanitizeLinkUrl(u), '#');
  for (const u of [
    '{{url}}',
    '{{{url}}}',
    '{{{unsubscribe}}}',
    '{{a}}/{{b}}',
    'https://example.com/{{slug}}',
    "{{insert url 'default=https://a.com'}}",
    '{{#if a}}https://a.com{{else}}https://b.com{{/if}}',
    '{{! } }}',
  ]) assert.equal(sanitizeLinkUrl(u), u);
});

test('sanitizeLinkUrl stays linear on adversarial unterminated tokens', () => {
  const bs = '\\"'.repeat(5000);
  const inputs = [
    '{{"' + bs, '{{{"' + bs, 'javascript:{{"' + bs,
    "{{'" + "\'".repeat(5000), "{{{'" + "\'".repeat(5000), "javascript:{{'" + "\'".repeat(5000),
    '{{[' + '\]'.repeat(5000), '{{{[' + '\]'.repeat(5000), 'javascript:{{[' + '\]'.repeat(5000),
    '{{{{' + 'a'.repeat(5000), '{{!--' + '-'.repeat(5000), '{{!' + '{'.repeat(5000),
  ];
  for (const u of inputs) {
    const t = performance.now();
    assert.equal(sanitizeLinkUrl(u), '#');
    assert.ok(performance.now() - t < 50, 'slow input: ' + u.slice(0, 20));
  }
});

test('sanitizeLinkUrl treats null and undefined as empty', () => {
  assert.equal(sanitizeLinkUrl(null), '');
  assert.equal(sanitizeLinkUrl(undefined), '');
});

test('escapeHtml escapes the five standard characters with numeric apostrophe', () => {
  assert.equal(escapeHtml(`<a href="x">&'</a>`), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
});

test('escapeHtml returns empty string for null/undefined and stringifies numbers', () => {
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
  assert.equal(escapeHtml(42), '42');
});
