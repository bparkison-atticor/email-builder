// Tests for classifyTemplateError, humanizeTemplateError and textHasTemplateFault
// in js/helpers.js. The messages in inputs/handlebars-errors.json were captured
// verbatim from Handlebars 4.7.8 (see the file's "captured" note); the harness
// re-runs the same sources against the live library.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyTemplateError, humanizeTemplateError, textHasTemplateFault } from '../../js/helpers.js';

const { cases } = JSON.parse(readFileSync(new URL('./inputs/handlebars-errors.json', import.meta.url), 'utf8'));
const byName = n => cases.find(c => c.name === n);
const JARGON = /Parse error|Lexical error|Unrecognized|Expecting|got '|on line \d|\b(EOF|INVALID|CLOSE[A-Z_]*|OPEN[A-Z_]*|INVERSE|SEP|ID)\b| - \d+:\d+/;

for (const c of cases) {
  test('classify: ' + c.name, () => {
    assert.equal(classifyTemplateError(c.message), c.kind);
  });
  test('humanize: ' + c.name, () => {
    const out = humanizeTemplateError(c.message, 'Body copy');
    assert.equal(out, c.expected);
    assert.ok(!JARGON.test(out), out);
  });
}

test('real EOF unclosed blocks get the unclosed-block sentence, not the generic one', () => {
  for (const n of ['unclosed-if', 'unclosed-equals', 'unclosed-each']) {
    const c = byName(n);
    assert.equal(classifyTemplateError(c.message), 'unclosed-block');
    assert.match(humanizeTemplateError(c.message, 'Body copy'), /never closed/);
  }
});

test('four-brace Lexical error never reaches the marketer raw', () => {
  const out = humanizeTemplateError(byName('four-brace-href').message, 'Body copy');
  assert.ok(!/Lexical|Unrecognized/.test(out));
  assert.equal(out, byName('four-brace-href').expected);
});

test('mismatch names the opener first and the closer second', () => {
  const out = humanizeTemplateError(byName('mismatch').message, 'Body copy');
  assert.ok(out.indexOf('{{#if}}') !== -1 && out.indexOf('{{#if}}') < out.indexOf('{{/equals}}'));
});

test('marketer prose containing a mismatch phrase in a parse excerpt is not a mismatch', () => {
  const msg = "Parse error on line 12:\n...zes doesn't match {{</p></td></tr></tabl\n-----------------------^\nExpecting 'ID', 'STRING', 'NUMBER', 'BOOLEAN', 'UNDEFINED', 'NULL', 'DATA', got 'INVALID'";
  assert.equal(classifyTemplateError(msg), 'parse');
  const out = humanizeTemplateError(msg, 'Body copy');
  assert.ok(!out.includes('zes') && !out.includes('</p>'), out);
  assert.ok(!JARGON.test(out), out);
});

test('no CLOSE_BLOCK branch remains (Handlebars 4.7.8 has no such terminal)', () => {
  const src = readFileSync(new URL('../../js/helpers.js', import.meta.url), 'utf8');
  assert.ok(!src.includes('CLOSE_BLOCK'));
});

// Contract inputs, not reproduced library output.
test('empty message keeps the field prefix', () => {
  assert.equal(classifyTemplateError(''), 'empty');
  assert.equal(humanizeTemplateError('', 'Preheader'), 'Preheader: template syntax error.');
  assert.equal(humanizeTemplateError(undefined), 'Template: template syntax error.');
});

test('unknown message yields a generic line with none of the raw input', () => {
  const out = humanizeTemplateError('Zq9 totally unknown library text', 'Preheader');
  assert.equal(classifyTemplateError('Zq9 totally unknown library text'), 'unknown');
  assert.ok(out.startsWith('Preheader: '));
  assert.ok(!out.includes('Zq9'));
});

test('classify uses the whole Expecting set, not the first token', () => {
  assert.equal(classifyTemplateError("Parse error on line 1:\nx\n--^\nExpecting 'CLOSE_RAW_BLOCK', 'CLOSE', got 'INVALID'"), 'unclosed-tag');
});

test('textHasTemplateFault unclosed-block: stack scan', () => {
  const f = t => textHasTemplateFault(t, 'unclosed-block');
  assert.equal(f('{{#if a}}x'), true);
  assert.equal(f('{{#if a}}x{{/if}}'), false);
  assert.equal(f('{{#if a}}{{#each b}}x{{/each}}{{/if}}'), false);
  assert.equal(f('{{#if a}}{{#each b}}x{{/if}}'), false); // nearest-match pop clears the each too
  assert.equal(f('{{#if a}}{{#each b}}x{{/each}}'), true);
  assert.equal(f('x{{/if}}'), false); // stray closer ignored
  assert.equal(f('{{/if}}{{#if a}}x'), true);
  assert.equal(f('{{^x}}y'), true); // {{^x}} inverse section opener
  assert.equal(f('{{^x}}y{{/x}}'), false);
  assert.equal(f('{{#if a}}x{{^}}y{{/if}}'), false); // bare {{^}} is not an opener
  assert.equal(f('{{#if a}}x{{else}}y{{/if}}'), false);
  assert.equal(f('{{#if a}}Hi\n{{#if a}}Hi'), true); // innerHTML + getText duplicate
  assert.equal(f('{{#if a}}Hi{{/if}}\n{{#if a}}Hi{{/if}}'), false);
  assert.equal(f(null), false);
  assert.equal(f(undefined), false);
});

test('textHasTemplateFault stray-braces and other kinds', () => {
  assert.equal(textHasTemplateFault('<a href="{{{{x}}}}">', 'stray-braces'), true);
  assert.equal(textHasTemplateFault('{{{x}}} {{y}}', 'stray-braces'), false);
  assert.equal(textHasTemplateFault('{{!-- note', 'stray-braces'), true);
  assert.equal(textHasTemplateFault('{{!-- note --}}', 'stray-braces'), false);
  assert.equal(textHasTemplateFault(null, 'stray-braces'), false);
  assert.equal(textHasTemplateFault('{{#if a}}', 'mismatch'), false);
  assert.equal(textHasTemplateFault('{{#if a}}', 'parse'), false);
});
