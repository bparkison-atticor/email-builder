export const LINK_SCHEME_ALLOWLIST = ['http:', 'https:', 'mailto:', 'tel:', 'sms:'];

// Token body: any run of non-brace text, quoted strings and [..] segments.
// Each string/segment is matched atomically (lookahead capture + backreference)
// so an unterminated one fails in linear time instead of backtracking
// exponentially over backslash runs. `n` is the first capture group number of
// this copy; every copy needs its own three numbers.
const hbBody = n => {
  const ref = k => '\\' + k; // backreference \k
  return String.raw`(?:[^{}'"\[]|'(?=((?:\\'|[^'])*'))` + ref(n) +
    String.raw`|"(?=((?:\\"|[^"])*"))` + ref(n + 1) +
    String.raw`|\[(?=((?:\\\]|[^\]])*\]))` + ref(n + 2) + ')*';
};

// ONE alternation, applied in a single left-to-right pass. Leftmost match
// wins, so a "{{!" inside a string of a real token is consumed as part of
// that token and can never be mistaken for a comment opener.
const HANDLEBARS_TOKEN_RE = new RegExp([
  String.raw`\{\{\{\{\/?[^{}]*\}\}\}\}`,                // raw-block delimiters; their CONTENT is emitted verbatim, so it stays in the probe
  String.raw`\{\{~?!--[\s\S]*?--~?\}\}`,               // long comments, which may contain "}}"
  String.raw`\{\{~?![\s\S]*?\}\}`,                     // short comments (lexer rule), which may contain "}" or "{"
  String.raw`\{\{~?\{${hbBody(1)}\}~?\}\}`,            // triple-stash
  String.raw`\{\{${hbBody(4)}\}\}`,                    // double-stash: variables, block open/close, else
].join('|'), 'g');

// Resolves a scheme from `url` and allows it through only if it is in
// LINK_SCHEME_ALLOWLIST, or the value is an in-page "#" anchor, or the
// value has no scheme at all
// (a bare host like "www.example.com" or a relative path — not a
// javascript: URL by construction, so there is nothing to gain by
// rejecting it). Everything else returns '#' rather than delegating to
// QuillLink's own rejection value (`about:blank`), which the preview's
// injected click handler (PREVIEW_LINK_HANDLER) would happily
// window.open — '#' is the value that handler already treats as a no-op
// in-page anchor, and it does not depend on a specific CDN build's
// internals (the quill@2 CDN tag floats).
//
// Handlebars tokens are stripped from the probe before the scheme is
// resolved, so a value made only of tokens passes and text around a token
// is checked like any other href ('{{x}}javascript:...' is rejected). The
// strip is one regex with five alternatives (raw-block delimiter, long
// comment, short comment, triple-stash, double-stash) applied in a single
// left-to-right pass. Leftmost match wins, so a "{{!" inside a quoted string
// of a real token ('{{log '{{!' }}...') belongs to that token and is never read
// as a comment opener; sequential passes let one pass eat part of a token and
// a later pass re-pair the remains. Short comments (`{{!` ... `}}`, lexer
// rule `{{~?![\s\S]*?}}`) may hold braces that the stash bodies cannot match.
//
// Stash bodies treat quoted strings and [..] segments as units, because the
// Handlebars lexer does not end a token at a "}}" inside one ('{{log '}}'}}'
// is one token). Each string/segment is matched atomically (lookahead capture
// plus backreference), so unterminated input with backslash runs cannot cause
// catastrophic backtracking.
//
// Fail closed: if the probe still contains ANY "{" or "}" after the strip, the
// strip did not parse the value the way Handlebars will (an unterminated
// token, a stray brace, or a grammar shape the patterns do not model), so the
// value cannot be judged and returns '#' instead of the raw value.
//
// Tokens are stripped before whitespace is removed, because the Handlebars
// lexer sees the original text ('{{! } }}' ends at its first "}}" only while
// the space between the braces is still there). Whitespace removal then covers
// all JS whitespace (\s) plus U+0000-U+0020, since a "~" in a token strips
// Unicode spaces and U+FEFF that a narrower probe would leave in the scheme.
//
// The scheme is resolved from a control-character-stripped, lowercased
// *probe* of the input — never from the raw value, which is what gets
// returned. Browsers strip ASCII whitespace/control characters from
// *inside* a URL scheme when parsing it, so 'java\tscript:alert(1)' and
// 'java\nscript:alert(1)' are live javascript: URLs that a naive
// startsWith('javascript:') check would miss.
export function sanitizeLinkUrl(url) {
  const raw = String(url ?? '');
  const probe = raw.toLowerCase().replace(HANDLEBARS_TOKEN_RE, '').replace(/[\s\u0000-\u0020]/g, '');
  if (/[{}]/.test(probe)) return '#';
  if (probe.startsWith('#')) return raw;
  const scheme = (probe.match(/^[a-z][a-z0-9+.\-]*:/) || [''])[0];
  if (!scheme) return raw;
  return LINK_SCHEME_ALLOWLIST.includes(scheme) ? raw : '#';
}

export function wireSegControl(buttons, onChange) {
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      onChange(btn);
    });
  });
}

// Escapes the 5 standard chars for both HTML text and XML attributes.
// Note: &#39; instead of &apos; — &apos; wasn't valid in HTML4 and Outlook's
// Word-based render engine can be unreliable with it. Numeric entity is universal.
export function escapeHtml(str) {
  return (str == null ? '' : String(str))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Canonical phone-digit normalizer for href construction.
// Preserves a leading "+" (E.164) by default. Pass { keepPlus: false }
// when the consumer needs digits only (none currently — isValidPhone
// does its own length check and is intentionally not routed through here).
export function phoneDigits(value, { keepPlus = true } = {}) {
  return String(value || '').replace(keepPlus ? /[^\d+]/g : /\D/g, '');
}

// Bare values ending in one of these look like web addresses, not variable
// names. Lowercase and case-sensitive on purpose: `Client.Com` is a valid path.
export const LINK_WEB_SUFFIXES = ['.com', '.org', '.net', '.gov', '.edu', '.us'];

// Handlebars-style variable path: optional leading @, identifier, dotted segments.
const LINK_PATH = /^@?[A-Za-z_$][\w$-]*(?:\.[\w$-]+)*$/;

const LINK_MSG_FORMAT = 'Enter a full https://… address or a variable name such as eligibilityLink.';
const LINK_MSG_BRACES = 'Use {{name}} or {{{name}}} with matching braces, or type just the variable name.';
const LINK_MSG_EMPTY = 'Add a link: a full https://… address or a variable name.';

const looksLikeWebAddress = (s) => /^www\./i.test(s) || LINK_WEB_SUFFIXES.some(sfx => s.endsWith(sfx));

// Decides what a typed link destination means. Returns
// { ok: true, href, kind: 'web'|'scheme'|'variable', name? } or
// { ok: false, reason, message }. Never adds https:// automatically.
export function normalizeLinkTarget(value) {
  const v = String(value || '').trim();
  if (!v) return { ok: false, reason: 'empty', message: LINK_MSG_EMPTY };
  if (/^https?:\/\//i.test(v)) return { ok: true, href: v, kind: 'web' };
  if (/^(mailto|tel|sms):/i.test(v)) return { ok: true, href: v, kind: 'scheme' };
  const triple = v.match(/^\{\{\{\s*([^{}]+?)\s*\}\}\}$/);
  const double = triple ? null : v.match(/^\{\{\s*([^{}]+?)\s*\}\}$/);
  const braced = triple || double;
  if (braced) {
    const p = braced[1];
    if (looksLikeWebAddress(p)) return { ok: false, reason: 'web-address', message: LINK_MSG_FORMAT };
    if (!LINK_PATH.test(p)) return { ok: false, reason: 'invalid', message: LINK_MSG_FORMAT };
    return { ok: true, href: triple ? `{{{${p}}}}` : `{{${p}}}`, kind: 'variable', name: p };
  }
  if (/[{}]/.test(v)) return { ok: false, reason: 'braces', message: LINK_MSG_BRACES };
  if (looksLikeWebAddress(v)) return { ok: false, reason: 'web-address', message: LINK_MSG_FORMAT };
  if (!LINK_PATH.test(v)) return { ok: false, reason: 'invalid', message: LINK_MSG_FORMAT };
  return { ok: true, href: `{{${v}}}`, kind: 'variable', name: v };
}

// Canonical href builder shared by the rich-text link modal and the CTA field.
// - phone: strip to digits (+ preserved) and prefix tel:
// - url:   the normalized href from normalizeLinkTarget, or null when the
//          value is refused (callers must handle null).
export function buildLinkHref(type, value) {
  const v = String(value || '').trim();
  if (type === 'phone') {
    return `tel:${phoneDigits(v)}`;
  }
  const r = normalizeLinkTarget(v);
  return r.ok ? r.href : null;
}

// Matches US phone numbers with separators between the 3-3-4 groups. The
// separator requirement keeps us from auto-linking arbitrary 10-digit strings
// (order IDs, account numbers). Optional leading +1 / 1 country code.
// Leading boundary unions \b with a negative lookbehind for a word character:
// \b alone misses a leading "(" or "+" preceded by whitespace or start-of-
// string (non-word to non-word is not a transition), while (?<!\w) alone
// misses one that directly abuts a word character (e.g. "Phone(555)...").
// Neither assertion alone covers both shapes, so the match start unions them
// to avoid orphaning the "(" or "+" outside the anchor (TASK-042).
export const PHONE_REGEX = /(?:\b|(?<!\w))(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;

export function autoLinkPhones(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.parentNode.closest('a')) return NodeFilter.FILTER_REJECT;
      // Reset lastIndex — PHONE_REGEX has /g, so .test() is stateful and would
      // otherwise skip past the start of the next text node and miss matches.
      PHONE_REGEX.lastIndex = 0;
      return PHONE_REGEX.test(node.nodeValue)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP;
    }
  });
  const targets = [];
  let n;
  while ((n = walker.nextNode())) targets.push(n);

  targets.forEach(node => {
    const text = node.nodeValue;
    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    PHONE_REGEX.lastIndex = 0;
    let m;
    while ((m = PHONE_REGEX.exec(text)) !== null) {
      if (m.index > lastIdx) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
      }
      const a = document.createElement('a');
      const digits = phoneDigits(m[0]);
      a.setAttribute('href', `tel:${digits}`);
      a.setAttribute('style', 'color:#0000ee;text-decoration:underline;');
      a.setAttribute('data-autolinked', 'phone');
      a.textContent = m[0];
      frag.appendChild(a);
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
    node.parentNode.replaceChild(frag, node);
  });
}

// Shared Quill artifact-cleaning rule used by both the emptiness predicate
// (hasRichHtml) and richTextToMjText's own parse input (see its
// `div.innerHTML = cleaned` line). The name only covers the original
// double-Enter-paragraph case (TASK-039 kept it anyway: renaming a function
// with two call sites for cosmetic precision isn't worth the diff — the
// contract lives in this comment, not the identifier).
//
// Quill leaves a few "empty" states behind that a human would call blank but
// the raw innerHTML does not:
//   - <p><br></p> — Quill's own marker for a paragraph the user hit Enter
//     twice on with nothing typed.
//   - <span class="ql-cursor">\uFEFF</span>, optionally wrapped in one or
//     more inline format tags (<em>, <strong>, ...) — left behind when the
//     user clicks a toolbar format button (Bold, Italic, ...) with an empty
//     selection and then clicks away without typing. Quill "arms" the format
//     for the next keystroke and stamps a zero-width non-breaking space
//     (U+FEFF) inside a cursor-guide span so the caret has somewhere to
//     render; if no keystroke ever comes, the span and its wrapper(s) stay in
//     root.innerHTML. Confirmed live in both a body editor and the CTA
//     microcopy editor: Bold alone leaves <strong><span class="ql-cursor">
//     ...</span></strong>, Italic alone leaves the <em> equivalent, and
//     Bold+Italic together leave them nested two deep.
// Removing the cursor span can leave an emptied inline wrapper behind
// (<em></em>), and armed formats nest (<strong><em></em></strong>) — the
// do/while loop below iterates to a fixpoint so nesting of any depth
// collapses completely, not just one level. It only matches a wrapper with
// nothing between its own open and close tags, so a genuinely non-empty
// <a href="...">text</a> is never touched.
// Deliberately does NOT remove a bare <p></p> — richTextToMjText treats an
// interior empty paragraph as a real (if odd) blank line in
// <p>a</p><p></p><p>b</p>; only hasRichHtml additionally compares this
// function's output against the literal '<p></p>' string to call a *whole*
// input empty.
export function stripQuillEmptyParagraphs(html) {
  let out = String(html ?? '')
    .replace(/<span class="ql-cursor">[\s\S]*?<\/span>/g, '')
    .replace(/\uFEFF/g, '');
  let prev;
  do {
    prev = out;
    out = out.replace(/<(em|strong|s|u|a|span)(\s[^>]*)?><\/\1>/g, '');
  } while (out !== prev);
  return out.replace(/<p><br><\/p>/g, '').trim();
}

// Pure: does this Quill innerHTML carry any real content? Quill's "empty"
// states are enumerated in stripQuillEmptyParagraphs; this function
// additionally treats a cleaned result of exactly '<p></p>' as empty.
export function hasRichHtml(html) {
  if (!html) return false;
  const cleaned = stripQuillEmptyParagraphs(html);
  return !!(cleaned && cleaned !== '<p></p>');
}

// tpl is currently unread (no tpl.* key is read since IDEA-008 dropped the
// brand-colored link default); kept so call sites and fixtures keep the (html, tpl, opts) shape.
export function richTextToMjText(html, tpl, opts = {}) {
  if (!hasRichHtml(html)) return '';
  const {
    fontSize = null,        // mj-text font-size attribute; null = inherit mj-attributes (16px)
    color = null,           // mj-text color attribute; null = inherit (#333333)
    linkColor = null,       // when set, overrides the default #0000ee link-blue on every anchor (URL links, manual phone links, auto-linked phones)
    padding = '0 0 14px 0', // mj-text padding attribute
    blockMargin = 14,       // p/ul/ol bottom margin in px
    convertTypedBullets = true,
    align = null,           // mj-text align attribute; null = inherit MJML's left default
    fontFamily = null,      // mj-text font-family attribute; null = inherit mj-attributes' mj-all
  } = opts;
  // Strip Quill's armed-but-unused artifacts (double-Enter empty paragraphs,
  // and the cursor span + U+FEFF left behind by clicking a format button on
  // an empty selection) before parsing — see stripQuillEmptyParagraphs.
  const cleaned = stripQuillEmptyParagraphs(html);

  // Parse into a DOM so we can normalize styling for email clients, which
  // don't collapse margins like browsers and vary wildly on default list styles.
  const div = document.createElement('div');
  div.innerHTML = cleaned;

  // Quill 2 quirk: ALL lists (bullet and numbered) are stored as <ol> in the DOM,
  // with a data-list attribute on each <li> distinguishing "bullet" vs "ordered".
  // Quill's own CSS renders the correct marker, but email clients see the literal
  // <ol> and render numbered. We convert to semantically correct <ul>/<ol> here,
  // splitting into multiple lists if a single <ol> contains mixed item types.
  div.querySelectorAll('.ql-ui').forEach(n => n.remove());
  div.querySelectorAll('ol').forEach(ol => {
    const items = Array.from(ol.children).filter(c => c.tagName === 'LI');
    if (!items.length) return;
    const groups = [];
    let current = null;
    items.forEach(li => {
      const type = li.getAttribute('data-list') === 'bullet' ? 'ul' : 'ol';
      if (!current || current.type !== type) {
        current = { type, items: [] };
        groups.push(current);
      }
      current.items.push(li);
      li.removeAttribute('data-list');
    });
    if (groups.length === 1 && groups[0].type === 'ol') return; // already correct
    const fragment = document.createDocumentFragment();
    groups.forEach(g => {
      const listEl = document.createElement(g.type);
      g.items.forEach(li => listEl.appendChild(li));
      fragment.appendChild(listEl);
    });
    ol.parentNode.replaceChild(fragment, ol);
  });

  // Typed bullet paragraphs: convert <p> elements whose visible text begins with
  // a bullet glyph in BULLET_PREFIX (followed by whitespace) into real <ul><li> elements so they
  // route through the existing ul/ol and li styling passes below.
  // Placed AFTER the Quill list conversion (toolbar lists are already <ul>/<ol>,
  // not <p>) and BEFORE autoLinkPhones so phone numbers inside bullets are linked.
  // Gated by convertTypedBullets — microcopy passes false because fine print
  // under the CTA button is a sentence, not a list, no matter what glyph it
  // starts with; false skips the BULLET_PREFIX check entirely.
  if (convertTypedBullets) {
    // Recognize the bullet glyphs real editors actually emit, not just U+2022.
    // Copy from Word/Outlook (and content routed through them) yields private-use
    // Symbol-font bullets (U+F0B7 etc.), square/circle bullets, or a middle dot —
    // none of which are a literal U+2022. The character class is what decides
    // membership, not the trailing \s+: U+2013 (en dash) is in the class
    // because Word's paste autoformat emits it as a list marker; U+2014
    // (em dash) is deliberately NOT in the class — "em dash + space" is
    // ordinary prose (an aside, a dialogue dash, an attribution), and
    // including it would silently turn such sentences into one-item lists.
    // \s+ excludes no glyph from the class; it only requires a separator
    // after the glyph, so "*bold*" or "-5 degrees" is not mistaken for a
    // bullet. It is not why U+2014 fails to match ("— when, where..." would
    // match this regex just fine if U+2014 were added to the class).
    const BULLET_PREFIX = /^[*\-\u2022\u25E6\u25AA\u25AB\u2023\u2043\u2219\u00B7\u25CF\u25CB\u25A0\u25A1\u2013\uF0B7\uF0A7\uF076]\s+/;
    const children = Array.from(div.children);
    const runs = [];
    let runStart = -1;
    children.forEach((node, i) => {
      const isBullet = node.tagName === 'P' && BULLET_PREFIX.test(node.textContent.trimStart());
      if (isBullet && runStart === -1) runStart = i;
      if (!isBullet && runStart !== -1) { runs.push([runStart, i]); runStart = -1; }
    });
    if (runStart !== -1) runs.push([runStart, children.length]);

    for (let r = runs.length - 1; r >= 0; r--) {
      const [start, end] = runs[r];
      const ul = document.createElement('ul');
      for (let i = start; i < end; i++) {
        const p = children[i];
        // Strip the leading bullet character from the first child of the paragraph.
        const firstChild = p.firstChild;
        if (firstChild && firstChild.nodeType === Node.TEXT_NODE) {
          if (BULLET_PREFIX.test(firstChild.nodeValue.trimStart())) {
            firstChild.nodeValue = firstChild.nodeValue.replace(/^\s*/, '').replace(BULLET_PREFIX, '');
          }
        } else if (firstChild) {
          // Leading element node with no prior text — fall back to innerHTML strip.
          p.innerHTML = p.innerHTML.replace(BULLET_PREFIX, '');
        }
        const li = document.createElement('li');
        while (p.firstChild) li.appendChild(p.firstChild);
        ul.appendChild(li);
      }
      div.insertBefore(ul, children[start]);
      for (let i = start; i < end; i++) children[i].remove();
    }
  }

  // Auto-link plaintext phone numbers in body copy. Requires separators between
  // the 3-3-4 groups so we don't catch order IDs or other long digit runs.
  autoLinkPhones(div);

  // Every anchor gets standard link-blue #0000ee unless linkColor is set, and
  // target="_blank" is added only for non-phone links. Both auto-linked
  // phones (data-autolinked="phone") and manually-inserted phone links from
  // the link dialog (data-link-type="phone") get no target.
  // The a:not([data-autolinked]):not([data-link-type="phone"]) pass below is
  // what adds target="_blank"; the a[data-link-type="phone"] pass is what
  // removes it again for manual phone links. That removal is undoing the
  // editor, not choosing a policy — Quill's Link blot stamps
  // target="_blank" rel="noopener noreferrer" onto every anchor it creates
  // at insertion time, tel: included.
  const urlLinkColor = linkColor || '#0000ee';
  const phoneLinkColor = linkColor || '#0000ee';
  div.querySelectorAll('a:not([data-autolinked]):not([data-link-type="phone"])').forEach(a => {
    a.setAttribute('style', `color:${urlLinkColor};text-decoration:underline;`);
    a.setAttribute('target', '_blank');
  });
  div.querySelectorAll('a[data-link-type="phone"]').forEach(a => {
    a.setAttribute('style', `color:${phoneLinkColor};text-decoration:underline;`);
    // Strip the marker before emit. Manual links only: auto-linked phones keep
    // data-autolinked="phone" in the output (inert in email clients, and pinned
    // by the "Byte-parity: plaintext phone auto-link" fixture).
    a.removeAttribute('data-link-type');
    // Quill's Link blot stamps target="_blank" rel="noopener noreferrer" on
    // every anchor it creates, including tel: links from the link dialog.
    // Undo that here: a tel: href with target="_blank" can open a blank tab
    // instead of raising the dial intent in some webmail clients.
    a.removeAttribute('target');
    a.removeAttribute('rel');
  });
  // Auto-linked phones already carry color:#0000ee from autoLinkPhones() at
  // creation, so no default pass is needed. A caller that specifies
  // linkColor wants EVERY anchor muted, including these.
  if (linkColor) {
    div.querySelectorAll('a[data-autolinked]').forEach(a => {
      a.setAttribute('style', `color:${linkColor};text-decoration:underline;`);
    });
  }

  // Italics: email clients almost universally honour <em>, but an explicit
  // inline style removes the dependency on their default stylesheet and
  // survives clients that normalise unrecognised inline tags. Deliberately
  // NOT mirrored for <strong> — bold already works with no inline style, and
  // adding one would change existing output for every email that uses bold.
  div.querySelectorAll('em, i').forEach(el => {
    el.setAttribute('style', 'font-style:italic;');
  });

  // Paragraphs: consistent bottom margin, zero top.
  div.querySelectorAll('p').forEach(p => {
    p.setAttribute('style', `margin:0 0 ${blockMargin}px 0;`);
  });

  // Lists: reset default margins, give a predictable indent.
  div.querySelectorAll('ul, ol').forEach(list => {
    list.setAttribute('style', `margin:0 0 ${blockMargin}px 0;padding-left:24px;`);
  });
  div.querySelectorAll('li').forEach(li => {
    li.setAttribute('style', 'margin:0 0 6px 0;');
  });

  // Zero the last block's bottom margin so the mj-text padding doesn't double up.
  const last = div.lastElementChild;
  if (last && ['P', 'UL', 'OL'].includes(last.tagName)) {
    last.setAttribute('style', last.getAttribute('style').replace(/margin:[^;]*;?/, 'margin:0;'));
  }

  const attrs = [
    `padding="${escapeHtml(padding)}"`,
    fontSize ? `font-size="${escapeHtml(fontSize)}"` : '',
    color ? `color="${escapeHtml(color)}"` : '',
    align ? `align="${escapeHtml(align)}"` : '',
    fontFamily ? `font-family="${escapeHtml(fontFamily)}"` : '',
  ].filter(Boolean).join(' ');
  return `        <mj-text ${attrs}>\n          ${div.innerHTML}\n        </mj-text>`;
}

// Pure. Length of the visible microcopy text, ignoring Quill's trailing
// newline(s). Interior newlines (paragraph breaks) count as one char each.
export function plainTextLength(text) {
  return String(text || '').replace(/\n+$/, '').length;
}

// Classify a raw Handlebars 4.7.8 error message into a coarse kind. Pure.
// Classification reads the WHOLE "Expecting ..." token set and the `got` token,
// never the first listed token (the old first-token tests mis-ordered
// CLOSE_RAW_BLOCK). Kinds: 'empty', 'unclosed-block' (EOF while a {{#block}}
// is open), 'stray-braces' (a Lexical error: four or more braces in a row, or
// an unterminated {{!-- comment), 'mismatch' (closer name differs from the
// opener), 'unclosed-tag' (a mustache that is never closed with }} or }}}),
// 'if-args' (#if / #unless given zero or several values), 'parse' (any other
// Parse error) and 'unknown'. The shapes are pinned by the captured corpus in
// scripts/golden/inputs/handlebars-errors.json.
// Handlebars mismatch messages always start with the opener name; anchored so marketer prose inside a Parse-error excerpt cannot match.
const MISMATCH_RE = /^(\S+) doesn't match (\S+)/;

export function classifyTemplateError(message) {
  if (!message) return 'empty';
  const msg = String(message);
  const expectMatch = msg.match(/Expecting ((?:'[A-Z_]+'(?:, )?)+), got '([A-Z_]+)'/);
  const expected = expectMatch ? expectMatch[1].match(/'[A-Z_]+'/g).map(t => t.slice(1, -1)) : [];
  const got = expectMatch ? expectMatch[2] : '';
  if (got === 'EOF' && expected.includes('OPEN_ENDBLOCK')) return 'unclosed-block';
  if (/^Lexical error/i.test(msg)) return 'stray-braces';
  if (MISMATCH_RE.test(msg)) return 'mismatch';
  if (expected.includes('CLOSE') || expected.includes('CLOSE_UNESCAPED')) return 'unclosed-tag';
  if (/requires exactly one argument/.test(msg)) return 'if-args';
  if (/^Parse error/i.test(msg)) return 'parse';
  return 'unknown';
}

// Translate raw Handlebars error messages (compiler internals such as "Parse
// error on line N ... Expecting 'OPEN_ENDBLOCK', got 'EOF'") into something a
// marketer can act on. Every output is built from the classifyTemplateError
// kind and contains no raw library text: the line number refers to compiled
// HTML they never see, and the source excerpt Handlebars attaches is cut to
// about 20 characters so it rarely names the block. Only the opener and closer
// names of a mismatch are echoed back.
//
// The caller owns attribution: `field` names the input the marketer should
// go fix (e.g. 'Preheader', 'CTA microcopy' — see TEMPLATE_ERROR_SOURCES and
// attributeTemplateError (both in js/editor.js), which callers should use to produce it).
// 'Template' is the deliberate neutral default for callers that haven't
// determined, or can't determine, which field the offending token lives in.
export function humanizeTemplateError(message, field = 'Template') {
  switch (classifyTemplateError(message)) {
    case 'empty':
      return `${field}: template syntax error.`;
    case 'unclosed-block':
      return `${field}: a {{#…}} block is never closed — add its closing tag, e.g. {{/if}} for {{#if …}}.`;
    case 'stray-braces':
      return `${field}: a tag has too many braces — write {{name}} or {{{name}}}, never four or more braces in a row, and close any {{!-- comment with --}}.`;
    case 'mismatch': {
      const m = String(message).match(MISMATCH_RE);
      return `${field}: mismatched template tags — {{#${m[1]}}} is closed with {{/${m[2]}}}.`;
    }
    case 'unclosed-tag':
      return `${field}: unclosed {{ tag — check for a missing }}.`;
    case 'if-args':
      return `${field}: {{#if}} and {{#unless}} take exactly one value — remove the extra word inside the tag, or add the missing one.`;
    case 'parse':
      return `${field}: template syntax error — check your {{…}} tags for typos or missing braces.`;
    default:
      return `${field}: a {{…}} tag could not be processed — check its spelling and braces.`;
  }
}

// Pure. True when `text` contains the fault that classifyTemplateError's `kind`
// describes, so attributeTemplateError (js/editor.js) can find the field that
// holds it without relying on Handlebars' truncated source excerpt.
// 'unclosed-block': stack scan over {{#name / {{^name openers and {{/name
// closers (a closer pops the nearest matching opener; a closer with no opener
// is ignored; a bare {{^}} is the inverse keyword, not an opener); true when
// any opener is left. 'stray-braces': four or more braces in a row, or a
// {{!-- comment with no later --}}. Other kinds return false.
export function textHasTemplateFault(text, kind) {
  const s = text == null ? '' : String(text);
  if (kind === 'unclosed-block') {
    const stack = [];
    const re = /\{\{([#^\/])([^\s}~]+)/g;
    let m;
    while ((m = re.exec(s))) {
      if (m[1] === '/') {
        const i = stack.lastIndexOf(m[2]);
        if (i !== -1) stack.length = i;
      } else {
        stack.push(m[2]);
      }
    }
    return stack.length > 0;
  }
  if (kind === 'stray-braces') {
    if (/\{{4,}/.test(s)) return true;
    const open = s.lastIndexOf('{{!--');
    return open !== -1 && s.indexOf('--}}', open + 5) === -1;
  }
  return false;
}

// MJML compiler messages (mjml-browser 4.15.3 soft-mode `errors[].message`, or
// the message of an exception thrown by mjml2html) mapped to plain-English
// sentences. Every output is fixed text: no tag, attribute or value names and
// no line numbers, because those name template internals the marketer never
// sees and cannot fix. Nearly every shape comes from template config, so the
// sentences tell them to ask the template maintainer; the raw text goes to the
// console (see render() in js/editor.js).
// Each rule is anchored to the message start: attribute values and tag names
// are copied into the message, so an unanchored match could be fooled by text
// quoted inside it. Captured shapes live in scripts/golden/inputs/mjml-errors.json.
const MJML_ILLEGAL_RE = /^Attributes? \S+(?:, \S+)* (?:is|are) illegal$/;
const MJML_INVALID_RE = /^Attribute \S+ has invalid value:/;
const MJML_NESTING_RE = /^\S+ cannot be used inside \S+/;
const MJML_UNKNOWN_RE = /^Element \S+ doesn't exist or is not registered$/;

export function humanizeMjmlError(message, { fatal = false } = {}) {
  if (fatal) return 'The email could not be built from the current content. Undo your last change; if it keeps happening, reload the page and tell the template maintainer.';
  const msg = message == null ? '' : String(message);
  if (MJML_ILLEGAL_RE.test(msg)) return 'Layout notice: this template uses a setting the email builder ignores. The email still works; tell the template maintainer.';
  if (MJML_INVALID_RE.test(msg)) return 'Layout notice: a size or colour in this template is in the wrong format and was ignored. Tell the template maintainer.';
  if (MJML_NESTING_RE.test(msg)) return 'Layout notice: part of this template is placed where the email builder does not allow it. Tell the template maintainer.';
  if (MJML_UNKNOWN_RE.test(msg)) return 'Layout notice: this template uses a building block the email builder does not know. Tell the template maintainer.';
  return 'Layout notice: the email builder reported a problem with this template. The email still compiled; tell the template maintainer.';
}

// Storage access is best-effort. A hardened browser profile, blocked site
// data, or an extension stub can make any localStorage call throw, and an
// unguarded throw during module init aborts the rest of the script — no
// toggles, no render. Every PRODUCTION read/write goes through these two
// helpers: a failed read is indistinguishable from an absent key, and a
// failed write is a silent no-op.
//
// The Ctrl+Shift+T harness fixtures deliberately call localStorage
// directly. They assert real persistence behaviour and would be vacuous
// if routed through a swallowing helper — do not "clean them up".
export function readStoredValue(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStoredValue(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

// ---------- Reusable module toggle factory ----------
// Returns { element, isOn } — caller is responsible for DOM insertion.
// State persists under `emailBuilder.module.<id>` in localStorage unless
// `persist` is false, in which case the toggle is session-only: it neither
// reads nor writes storage and always starts at `defaultOn`. The dark-mode
// toggle is the canonical non-persisting caller (IDEA-005 locked its state
// as non-persistent) — do NOT hand-roll a module-toggle element to dodge
// persistence, pass persist: false. Persistence is best-effort: when the
// storage layer throws, the read degrades to `defaultOn` and the write is a
// silent no-op, and the toggle remains fully functional for the session
// (see the readStoredValue helper).
//
// Reserved ids (RESERVED_MODULE_IDS) are not toggles: the URL variable library
// stores JSON under emailBuilder.module.urlVariableLibrary, so a toggle with
// that id would read the JSON as "on" and overwrite it. createModuleToggle
// throws on a reserved id before touching the DOM.
export const URL_VARIABLE_LIBRARY_MODULE_ID = 'urlVariableLibrary';
export const RESERVED_MODULE_IDS = Object.freeze([URL_VARIABLE_LIBRARY_MODULE_ID]);

export function createModuleToggle(id, label, defaultOn, onChange, persist = true) {
  if (RESERVED_MODULE_IDS.includes(id)) throw new Error('createModuleToggle: "' + id + '" is reserved; its emailBuilder.module key holds non-toggle data.');
  const key = `emailBuilder.module.${id}`;
  const stored = persist ? readStoredValue(key) : null;
  // Mirror testDataEnabled init: missing key falls back to defaultOn;
  // explicit 'false'/'true' overrides regardless of defaultOn.
  let state;
  if (stored === null) {
    state = defaultOn;
  } else {
    state = stored !== 'false';
  }

  // Build DOM: <span class="module-toggle" role="switch" tabindex="0">
  //              <span class="track"></span>
  //              label text
  //            </span>
  const element = document.createElement('span');
  element.className = 'module-toggle';
  element.setAttribute('role', 'switch');
  element.setAttribute('tabindex', '0');
  element.setAttribute('aria-checked', String(state));

  const track = document.createElement('span');
  track.className = 'track';
  element.appendChild(track);
  element.appendChild(document.createTextNode(label));

  function sync() {
    element.classList.toggle('on', state);
    element.setAttribute('aria-checked', String(state));
  }

  function flip() {
    state = !state;
    if (persist) writeStoredValue(key, String(state));
    sync();
    onChange(state);
  }

  element.addEventListener('click', flip);
  element.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      flip();
    }
  });

  sync();
  onChange(state);

  return { element, isOn: () => state };
}

export function isValidPhone(value) {
  if (!value) return false;
  // Allow only phone-appropriate chars (digits, spaces, dashes, dots, parens, optional leading +)
  if (!/^\+?[\d\s().\-]+$/.test(value)) return false;
  // 7–15 digits covers US local through international E.164 length.
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isHttpsUrl(value) {
  return typeof value === 'string' && /^https:\/\//i.test(value.trim());
}

// Returns { missing: string[], formatErrors: string[] } — pure, testable.
export function validatePromoFields({ headline, imageUrl, url }) {
  const missing = [];
  const formatErrors = [];
  if (!headline || !headline.trim()) missing.push('promo headline');
  if (!imageUrl || !imageUrl.trim()) missing.push('promo image URL');
  else if (!isHttpsUrl(imageUrl)) formatErrors.push('promo image URL must start with https://');
  if (!url || !url.trim()) missing.push('promo destination URL');
  else if (!isHttpsUrl(url)) formatErrors.push('promo destination URL must start with https://');
  return { missing, formatErrors };
}
