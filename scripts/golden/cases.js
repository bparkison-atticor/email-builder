// Fixed payloads and per-variant recipes for the golden runner. Everything
// drives the app through its public DOM (inputs, toggles, Quill's public API).

export const RICH_ABOVE = '<p>Hello {{Client.FirstName}}, <strong>bold</strong>, <em>italic</em> and a <a href="https://example.com/a?x=1&amp;y=2">link</a>. Call (555) 123-4567.</p><ul><li>One</li><li>Two</li></ul><ol><li>First</li></ol><p>- typed bullet</p>';
export const RICH_BELOW = '<p>Closing with <a href="mailto:test@example.com">email</a>.</p>';
export const RICH_MICRO = '<p>Fine print with <strong>bold</strong> and <a href="https://example.com/terms">terms</a>.</p>';
export const RICH_SCOPE = '<p><strong>Scope</strong> sentence for {{InjuredParty.First}}.</p>';

export const PLAIN = {
  preheader: 'Golden preheader <&> "q"',
  headline: 'Golden headline & more',
  signoff: 'Warm regards,',
  ctaText: 'Book now',
  ctaUrl: 'https://example.com/book?utm_source=golden',
  ctaPhone: '(555) 987-6543',
  calloutHeadline: 'Golden callout headline',
  calloutBody: 'Golden callout body with a phone 555-123-4567.',
  calloutNote: 'Golden callout note.',
  steps: ['Golden step one', 'Golden step two', 'Golden step three', 'Golden step four'],
  promoHeadline: 'Golden promo',
  promoImageUrl: 'https://example.com/promo.png',
  promoUrl: 'https://example.com/promo?utm_source=golden&utm_medium=email',
};

export const SPECIAL_KEY = 'kellerPostman';
export const SPECIALS = ['cta-phone', 'cta-off', 'testdata-off', 'dark-gmail', 'dark-outlook', 'dark-applemail'];
export const PARTNER_ID = 'partner--sj-fixture';
export const PARTNER_FIXTURE = '/fixtures/SJ-Newsletter-100126.html';
export const NEWSLETTER_INPUT = '/__golden/inputs/newsletter-full.json';

// Recipes. `h` is the helper bag from runner.js: { doc, win, settle, setInput,
// setToggle, setRich, upload, visible, click, fetchText }.
export async function selectTemplate(h, key) {
  const sel = h.doc.getElementById('template');
  sel.value = key;
  sel.dispatchEvent(new h.win.Event('change', { bubbles: true }));
  await h.settle(500);
}

export async function fillFull(h, opts = {}) {
  const { doc } = h;
  h.setInput('preheader', PLAIN.preheader);
  if (h.visible('headlineSeg')) h.setInput('headline', PLAIN.headline);
  if (h.visible('signoffSeg')) h.setInput('signoff', PLAIN.signoff);
  if (h.visibleSel('.seg-cta')) {
    if (opts.cta === 'off') {
      h.setToggle('Call to action', false);
    } else {
      h.setToggle('Call to action', true);
      if (opts.cta === 'phone') {
        h.click(doc.querySelector('.seg-control button[data-cta-type="phone"]'));
        h.setInput('ctaText', PLAIN.ctaText);
        h.setInput('ctaDestination', PLAIN.ctaPhone);
      } else {
        h.click(doc.querySelector('.seg-control button[data-cta-type="variable"]'));
        h.setInput('ctaText', PLAIN.ctaText);
        h.setInput('ctaDestination', PLAIN.ctaUrl);
      }
      h.setRich(doc.getElementById('ctaMicrocopy'), RICH_MICRO);
    }
  }
  if (h.visibleSel('.seg-promo')) {
    h.setToggle('Gmail Promo Tab', true);
    h.setInput('promoHeadline', PLAIN.promoHeadline);
    h.setInput('promoImageUrl', PLAIN.promoImageUrl);
    h.setInput('promoUrl', PLAIN.promoUrl);
  }
  if (h.visible('bodyAboveSeg')) h.setRich(doc.getElementById('bodyAbove'), RICH_ABOVE);
  if (h.visible('bodyBelowSeg')) h.setRich(doc.getElementById('bodyBelow'), RICH_BELOW);
  if (h.visible('scopeSeg')) h.setRich(doc.getElementById('scopeEditorWrap').querySelector('.ql-container'), RICH_SCOPE);
  if (h.visible('calloutSeg')) {
    h.setInput('calloutHeadline', PLAIN.calloutHeadline);
    h.setInput('calloutBody', PLAIN.calloutBody);
    h.setInput('calloutNote', PLAIN.calloutNote);
  }
  if (h.visible('stepsSeg')) PLAIN.steps.forEach((s, i) => h.setInput('referralStep' + (i + 1), s));
  if (h.visible('newsletterSeg')) {
    h.win.confirm = () => true;
    const text = await h.fetchText(NEWSLETTER_INPUT);
    await h.upload('nlDraftFile', 'nlDraftStatus', 'newsletter-full.json', text, 'application/json');
  }
  await h.settle(300);
}

// Applies the recipe for a case id on a freshly loaded app.
export async function applyCase(h, id) {
  if (id === PARTNER_ID) {
    h.click(h.doc.querySelector('.seg-control button[data-mode="partner"]'));
    await h.settle(300);
    const text = await h.fetchText(PARTNER_FIXTURE);
    await h.upload('partnerFile', 'partnerStatus', 'SJ-Newsletter-100126.html', text, 'text/html');
    return;
  }
  const sep = id.indexOf('--');
  const key = id.slice(0, sep);
  const variant = id.slice(sep + 2);
  await selectTemplate(h, key);
  switch (variant) {
    case 'default': return;
    case 'full': await fillFull(h); return;
    case 'onbehalf': h.setToggle('On behalf of someone else', true); return;
    case 'callout-off': h.setToggle('Callout', false); return;
    case 'steps-off': h.setToggle('Steps', false); return;
    case 'both-off': h.setToggle('Callout', false); h.setToggle('Steps', false); return;
    case 'cta-phone': await fillFull(h, { cta: 'phone' }); return;
    case 'cta-off': await fillFull(h, { cta: 'off' }); return;
    case 'testdata-off': await fillFull(h); h.setToggle('Test data', false); return;
    default:
      if (variant.startsWith('dark-')) {
        await fillFull(h);
        h.setToggle('Dark mode', true);
        h.click(h.doc.querySelector(`[data-dm="${variant.slice(5)}"]`));
        return;
      }
      throw new Error('Unknown case variant: ' + variant);
  }
}
