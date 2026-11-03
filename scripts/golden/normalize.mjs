// Normalization rules for golden snapshots. Only proven-volatile tokens are
// rewritten. Never collapse whitespace, reorder attributes or strip markup.

// Source: readNewsletterContent() in js/editor.js sets
// `year: new Date().getFullYear()`, which the newsletter footer prints after
// the copyright sign.
export function copyrightYear(text, { year }) {
  return text.replace(new RegExp(`(&copy;|\\u00a9)(\\s*)${year}`, 'g'), '$1$2{{YEAR}}');
}

export const RULES = [copyrightYear];

export function normalize(name, text, ctx) {
  return RULES.reduce((t, rule) => rule(t, ctx), text);
}
