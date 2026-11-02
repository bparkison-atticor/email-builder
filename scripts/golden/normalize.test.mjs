import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyrightYear, normalize } from './normalize.mjs';

const ctx = { year: 2026 };

test('replaces year after &copy;', () => {
  assert.equal(copyrightYear('&copy; 2026 Acme', ctx), '&copy; {{YEAR}} Acme');
});

test('replaces year after the literal copyright sign, preserving spacing', () => {
  assert.equal(copyrightYear('\u00a92026 Acme', ctx), '\u00a9{{YEAR}} Acme');
});

test('replaces every occurrence', () => {
  assert.equal(copyrightYear('&copy; 2026 a &copy; 2026 b', ctx), '&copy; {{YEAR}} a &copy; {{YEAR}} b');
});

test('leaves other years and bare year text untouched', () => {
  const s = 'Founded 2026. &copy; 2019 Acme';
  assert.equal(copyrightYear(s, ctx), s);
});

test('normalize does not alter whitespace or markup', () => {
  const s = '<p  class="a">\n  x  </p>';
  assert.equal(normalize('n', s, ctx), s);
});
