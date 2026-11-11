import mjml2html from 'https://esm.sh/mjml-browser@4.15.3';
import { REFERRAL_SANS } from './compile.js';
import { escapeHtml } from './helpers.js';
import { buildReferralHeaderTable } from './layouts/referral.js';
import { DEFAULT_UNSUBSCRIBE, templates } from './templates.js';

// Partner newsletter mode (IDEA-010). The one supported partner is hardcoded
// by decision (IDEA-010 Q3: refactor into a partner map when a second partner
// appears). Kept outside the `templates` map on purpose: a partner file is
// not an MJML template and must never reach the template picker or form.
// Later tasks add fields (footer, disclaimer, link rules) to this object.
export const SWEET_JAMES_PARTNER = {
  name: 'Sweet James Accident Attorneys',
  // The KP co-branded header is built from this template's referral config.
  headerTemplateKey: 'kpSweetJamesReferral',
  // Marketer-editable copy: the sentence shown under the co-branded header.
  // Plain text; the partner name inside it is bolded when rendered (partnerSentenceHtml).
  headerSentence: 'Keller Postman is sharing this newsletter from our partner firm, Sweet James Accident Attorneys.',
  // Width (px) the standalone header is compiled at; matches the partner's layout table.
  contentWidth: 660,
  // Background outside the 660px column of the KP header and footer. Matches the
  // gray Sweet James paints around its own sections (the mceSection cells).
  gutterColor: '#f1f1f1',
  // Marks the SJ attorney-advertising disclaimer in their file. Confirmed against
  // the Sep26 export (fixtures/SJ-Newsletter-100126.html): the text begins
  // "Attorney Advertising. SweetJames.com ...".
  // Mailchimp's editor may join the two words with &nbsp; or a line break, so
  // any run of whitespace, those entities or <br> counts.
  disclaimerMatcher: /attorney(?:\s|&nbsp;|&#160;|&#xa0;|<br\s*\/?>)+advertising/i,
  // The three footer lines, styled like kpSweetJamesReferral.disclosureHtml
  // (without its per-recipient "sent to" line, which the partner flow lacks).
  footerLinesHtml: `<p style="font-size:14px;color:#0A1D40;margin:0 0 2px 0;"><strong>Keller Postman LLC</strong></p><p style="margin:0 0 12px 0;">150 North Riverside Plaza, Suite 4100, Chicago, IL 60606</p><p style="margin:0;">Our partner firm: Sweet James Accident Attorneys</p>`,
  // Hosts whose links get UTM tags (an exact host or any subdomain of it).
  domains: ['sweetjames.com'],
  // utm_source and utm_medium always overwrite; utm_campaign is kept when the
  // partner set one. The fallback value came from a tentative answer (IDEA-010
  // Q2) and lives only here.
  utm: { source: 'kellerpostman_newsletter', medium: 'email', campaignFallback: 'kellerpostman_newsletter' }
};

// Partner-mode error messages. Same rule as humanizeTemplateError: never show
// a raw exception message; every message here is plain English, starts with
// "Partner newsletter: " and contains no angle brackets.
export const PARTNER_ERROR_MESSAGES = {
  'not-a-document': 'Partner newsletter: this doesn\'t look like a complete newsletter file. Paste the whole exported file, or use Upload.',
  'file-read-failed': 'Partner newsletter: couldn\'t read that file. Save it again and re-upload, or paste its contents instead.',
  'file-not-html': 'Partner newsletter: that file isn\'t an .html file. Export the newsletter as HTML and upload that.',
  'header-anchor-missing': 'Partner newsletter: couldn\'t find where the Keller Postman header goes. This file doesn\'t have the usual Sweet James layout (the newsletter should sit in a centered block right after the hidden preview text). Re-export it from Mailchimp, or ask Sweet James for the original file.',
  'already-processed': 'Partner newsletter: this file already has the Keller Postman header. It looks like output copied from this tool. Paste the original Sweet James file instead.',
  'header-compile-failed': 'Partner newsletter: the Keller Postman header couldn\'t be built. This is a problem in the app, not in your file. Tell the Email Builder maintainer.',
  'footer-missing': 'Partner newsletter: couldn\'t find Mailchimp\'s footer section, so Sweet James\'s unsubscribe links can\'t be removed safely. Re-export the newsletter from Mailchimp, or ask Sweet James for the original file.',
  'footer-unsafe': 'Partner newsletter: Mailchimp\'s footer couldn\'t be removed without breaking the Outlook layout of this file. Don\'t send it; tell the Email Builder maintainer.',
  'disclaimer-missing': 'Partner newsletter: couldn\'t find Sweet James\'s attorney-advertising disclaimer. It must be included when Keller Postman sends this. Ask Sweet James to confirm it is in this month\'s file.',
  'mailchimp-link-left': 'Partner newsletter: a Mailchimp link is still in the email after cleanup. Don\'t send it; tell the Email Builder maintainer.',
  'footer-compile-failed': 'Partner newsletter: the Keller Postman footer couldn\'t be built. This is a problem in the app, not in your file. Tell the Email Builder maintainer.',
  'internal': 'Partner newsletter: something went wrong while preparing this newsletter. Reload the page and try again; if it keeps happening, tell the Email Builder maintainer.'
};

export function humanizePartnerError(code) {
  return Object.prototype.hasOwnProperty.call(PARTNER_ERROR_MESSAGES, code)
    ? PARTNER_ERROR_MESSAGES[code]
    : 'Partner newsletter: something unexpected happened with this file. Paste the whole exported file again, or reload the page.';
}

// unwrapPartnerHtml(source) -> { html, unwrapped }
// Some exports (e.g. a Dreamweaver "Untitled Document" shell) wrap the real
// newsletter document inside an outer document's <body>. This finds the inner
// document and returns it as a byte-exact slice of the input. It never trims,
// normalizes, parses or re-serializes anything: partner HTML is only ever cut
// at known offsets, because re-serializing would rewrite Outlook conditional
// comments and VML. Anything that does not look wrapped passes through as-is.
export function unwrapPartnerHtml(source) {
  const s = String(source ?? '');
  const passthrough = { html: s, unwrapped: false };
  const bodyOpen = /<body\b[^>]*>/i.exec(s);
  if (!bodyOpen) return passthrough;
  const afterBody = bodyOpen.index + bodyOpen[0].length;
  const innerRel = s.slice(afterBody).search(/<!doctype\b|<html\b/i);
  if (innerRel === -1) return passthrough;
  const innerStart = afterBody + innerRel;
  const closeRel = s.slice(innerStart).search(/<\/html>/i);
  if (closeRel === -1) return passthrough;
  const innerEnd = innerStart + closeRel + 7;
  // The outer document must close after the inner one, otherwise this is just
  // a document with a stray doctype, not a wrapper.
  if (s.slice(innerEnd).search(/<\/html>/i) === -1) return passthrough;
  return { html: s.slice(innerStart, innerEnd), unwrapped: true };
}

// Inline label sizing for the partner header (matches the referral phone-width
// .ref-partner-label rule, which the body-only fragment cannot carry).
export const PARTNER_HEADER_LABEL_STYLE = { labelFontSize: '11px', labelLetterSpacing: '1px' };

// Pure. The header sentence as HTML: the whole sentence is escaped first,
// then the first occurrence of the escaped partner name is wrapped in a
// strong element. No match, or an empty name, returns the escaped sentence
// unchanged. Slice concatenation, not .replace, so $ sequences stay literal.
export function partnerSentenceHtml(sentence, name) {
  const s = escapeHtml(sentence);
  const n = escapeHtml(name);
  if (!n) return s;
  const i = s.indexOf(n);
  if (i === -1) return s;
  return s.slice(0, i) + '<strong>' + n + '</strong>' + s.slice(i + n.length);
}

// Pure. The MJML shell shared by the partner header and footer documents.
export function wrapPartnerMjml(width, sectionsMjml) {
  return `<mjml>
  <mj-head>
    <mj-attributes><mj-all font-family="${REFERRAL_SANS}" /></mj-attributes>
  </mj-head>
  <mj-body width="${width}px" background-color="${SWEET_JAMES_PARTNER.gutterColor}">
${sectionsMjml}
  </mj-body>
</mjml>`;
}

// Pure. Standalone MJML document for the Keller Postman header that sits above
// a partner newsletter: the shared co-branded referral header row, then the
// sharing sentence in a tinted note panel with the partner name bolded. Both
// sections are white at the content width on the gutterColor gutter. Compiled
// on its own (see getPartnerHeaderHtml) at the partner's content width so it
// lines up with their layout table.
export function buildPartnerHeaderMjml(tpl, sentence, width) {
  const c = tpl.referral.colors;
  return wrapPartnerMjml(width, `    <mj-section css-class="kp-partner-header" padding="24px 40px 8px 40px" background-color="#ffffff">
      <mj-column>
        ${buildReferralHeaderTable(tpl, PARTNER_HEADER_LABEL_STYLE)}
      </mj-column>
    </mj-section>
    <mj-section padding="4px 40px 20px 40px" background-color="#ffffff">
      <mj-column>
        <mj-table padding="0" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td bgcolor="#EEF2F7" style="background-color:#EEF2F7;border-left:3px solid ${c.accent};padding:14px 18px;font-family:${REFERRAL_SANS};font-size:14px;line-height:21px;color:${c.ink};">${partnerSentenceHtml(sentence, SWEET_JAMES_PARTNER.name)}</td>
          </tr>
        </mj-table>
      </mj-column>
    </mj-section>`);
}

// Pure. Inner content of the first <body ...>...</body>, or '' when there is
// none. Only the body is spliced into partner HTML: MJML's head <style> (body
// reset, p { margin:13px 0 }) would restyle the partner's own content.
export function extractMjmlBodyFragment(html) {
  const s = String(html ?? '');
  const open = /<body\b[^>]*>/i.exec(s);
  if (!open) return '';
  const start = open.index + open[0].length;
  const close = s.toLowerCase().indexOf('</body>', start);
  if (close === -1) return '';
  return s.slice(start, close);
}

// The partner header and footer never change within a page load, so each is
// compiled once and cached by key. render() must not call mjml2html per
// keystroke in partner mode. Returns { html, error }; isOk(html) decides
// whether the compiled fragment is usable. The MJML exception text is never
// surfaced.
export const partnerFragmentCache = {};

export function compilePartnerFragment(key, buildMjmlFn, isOk, errorCode) {
  if (partnerFragmentCache[key]) return partnerFragmentCache[key];
  let result;
  try {
    const out = mjml2html(buildMjmlFn(), { validationLevel: 'soft' });
    const html = extractMjmlBodyFragment(out.html);
    result = isOk(html) ? { html, error: '' } : { html: '', error: humanizePartnerError(errorCode) };
  } catch (e) {
    result = { html: '', error: humanizePartnerError(errorCode) };
  }
  partnerFragmentCache[key] = result;
  return result;
}

export function getPartnerHeaderHtml() {
  return compilePartnerFragment('header',
    () => buildPartnerHeaderMjml(templates[SWEET_JAMES_PARTNER.headerTemplateKey], SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.contentWidth),
    html => !!html, 'header-compile-failed');
}

// Intentionally non-global so .test() stays stateless.
export const PARTNER_MARKER_RE = /\bkp-partner-(header|footer)\b/;

// pnFindLayoutAnchors(s, comments) -> { bodyOpenEnd, firstCenter, lastCenterCloseEnd, bodyClose }
// (-1 when absent). The header and the footer splice must use the same comment
// rule, so both read their anchors here (FIND-SPRINT-014-25). Every tag
// considered lies outside comments. firstCenter is the first opening center tag
// after bodyOpenEnd and before bodyClose; lastCenterCloseEnd is the end of the
// last closing center tag before bodyClose, with no lower bound.
export function pnFindLayoutAnchors(s, comments) {
  const out = { bodyOpenEnd: -1, firstCenter: -1, lastCenterCloseEnd: -1, bodyClose: -1 };
  let m;
  const openRe = /<body\b[^>]*>/gi;
  while ((m = openRe.exec(s)) !== null) {
    if (pnCommentAt(comments, m.index) === -1) { out.bodyOpenEnd = m.index + m[0].length; break; }
  }
  const closeRe = /<\/body\s*>/gi;
  while ((m = closeRe.exec(s)) !== null) if (pnCommentAt(comments, m.index) === -1) out.bodyClose = m.index;
  const limit = out.bodyClose === -1 ? s.length : out.bodyClose;
  if (out.bodyOpenEnd !== -1) {
    const cRe = /<center\b/gi;
    cRe.lastIndex = out.bodyOpenEnd;
    while ((m = cRe.exec(s)) !== null && m.index < limit) {
      if (pnCommentAt(comments, m.index) === -1) { out.firstCenter = m.index; break; }
    }
  }
  const endRe = /<\/center\s*>/gi;
  while ((m = endRe.exec(s)) !== null) {
    if (m.index < limit && pnCommentAt(comments, m.index) === -1) out.lastCenterCloseEnd = m.index + m[0].length;
  }
  return out;
}

// injectPartnerHeader(html, headerHtml) -> { html, error }
// Splices headerHtml immediately before the first <center outside comments after
// the first <body> outside comments. In Mailchimp exports that is the outer
// layout wrapper, and the hidden preheader divs precede it, so the header lands
// after the preheader. Slice concatenation only (no .replace): headerHtml may
// contain $ sequences.
export function injectPartnerHeader(html, headerHtml) {
  const s = String(html ?? '');
  if (PARTNER_MARKER_RE.test(s)) return { html: s, error: humanizePartnerError('already-processed') };
  const a = pnFindLayoutAnchors(s, findHtmlCommentRanges(s));
  if (a.bodyOpenEnd === -1) return { html: s, error: humanizePartnerError('not-a-document') };
  if (a.firstCenter === -1) return { html: s, error: humanizePartnerError('header-anchor-missing') };
  return { html: s.slice(0, a.firstCenter) + headerHtml + s.slice(a.firstCenter), error: '' };
}

// ---- Mailchimp cleanup and KP footer (TASK-049) ----
// Everything below is string-level on purpose: partner HTML is only ever cut
// and joined at computed offsets, never parsed and re-serialized, because that
// would rewrite Outlook conditional comments and VML. The delimiters are built
// from parts so this module never contains a literal comment opener or closer.
export const PN_COMMENT_OPEN = '<!' + '--';

export const PN_COMMENT_CLOSE = '--' + '>';

export const PN_VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

export const PN_TAG_SRC = '<(\\/?)([a-zA-Z][\\w:.-]*)((?:"[^"]*"|\'[^\']*\'|[^\'">])*)>';

// findHtmlCommentRanges(html) returns [{ start, end, conditional }].
// Each range runs from an opener to the first closer after it. `conditional`
// is true for an Outlook/IE conditional (body starts with "[if"). A
// downlevel-revealed opener closes immediately, so the content it reveals is in
// no range.
export function findHtmlCommentRanges(html) {
  const s = String(html ?? '');
  const out = [];
  let i = 0;
  for (;;) {
    const a = s.indexOf(PN_COMMENT_OPEN, i);
    if (a === -1) break;
    let end;
    if (s[a + 4] === '>') {
      end = a + 5; // an empty comment closes right after its opener
    } else if (s.startsWith('->', a + 4)) {
      end = a + 6;
    } else {
      const b = s.indexOf(PN_COMMENT_CLOSE, a + 4);
      end = b === -1 ? s.length : b + PN_COMMENT_CLOSE.length;
    }
    out.push({ start: a, end, conditional: s.startsWith('[if', a + 4) });
    i = end;
  }
  return out;
}

// Index of the comment range containing `pos`, or -1. `comments` is sorted.
export function pnCommentAt(comments, pos) {
  let lo = 0, hi = comments.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = comments[mid];
    if (pos < c.start) hi = mid - 1;
    else if (pos >= c.end) lo = mid + 1;
    else return mid;
  }
  return -1;
}

// Calls cb(match) for every tag token in [from, to) that is not inside one of
// `comments`; cb returns true to stop.
export function pnForEachTag(s, from, to, comments, cb) {
  const re = new RegExp(PN_TAG_SRC, 'g');
  re.lastIndex = from;
  let m;
  while ((m = re.exec(s)) !== null) {
    if (m.index >= to) break;
    const ci = comments.length ? pnCommentAt(comments, m.index) : -1;
    if (ci !== -1) { re.lastIndex = comments[ci].end; continue; }
    if (cb(m)) return;
  }
}

export function pnIsSelfClosing(m) {
  return PN_VOID_TAGS.has(m[2].toLowerCase()) || /\/\s*$/.test(m[3]);
}

// findElementRange(html, openIndex, comments?) returns { start, end, tag } or null.
// `openIndex` must be the position of an opening tag. Void and self-closed tags
// end at their own `>`. Otherwise same-name opens and closes are counted to
// depth 0, skipping comments (their tags are not part of the document). When
// the open tag itself sits inside a comment (a VML copy), the scan stays inside
// that comment, with no comment skipping. Unbalanced input returns null.
export function findElementRange(html, openIndex, comments) {
  const s = String(html ?? '');
  const open = new RegExp(PN_TAG_SRC, 'y');
  open.lastIndex = openIndex;
  const m = open.exec(s);
  if (!m || m[1]) return null;
  const tag = m[2].toLowerCase();
  const openEnd = openIndex + m[0].length;
  if (pnIsSelfClosing(m)) return { start: openIndex, end: openEnd, tag };
  const cs = comments || findHtmlCommentRanges(s);
  const ci = pnCommentAt(cs, openIndex);
  const limit = ci === -1 ? s.length : cs[ci].end;
  const scanComments = ci === -1 ? cs : [];
  let depth = 1;
  let end = -1;
  pnForEachTag(s, openEnd, limit, scanComments, (t) => {
    if (t[2].toLowerCase() !== tag || t.index + t[0].length > limit) return false;
    if (t[1]) {
      depth--;
      if (depth === 0) { end = t.index + t[0].length; return true; }
    } else if (!pnIsSelfClosing(t)) {
      depth++;
    }
    return false;
  });
  return end === -1 ? null : { start: openIndex, end, tag };
}

// findEnclosingElement(html, start, end, comments?) returns the nearest element
// whose range strictly contains [start, end), or null. One forward pass keeps
// a stack of the tags still open before `start`; the stack is then walked from
// the top, each candidate confirmed with findElementRange.
export function findEnclosingElement(html, start, end, comments) {
  const s = String(html ?? '');
  const cs = comments || findHtmlCommentRanges(s);
  const stack = [];
  pnForEachTag(s, 0, start, cs, (m) => {
    if (m.index + m[0].length > start) return true;
    const name = m[2].toLowerCase();
    if (m[1]) {
      const k = stack.map(e => e.tag).lastIndexOf(name);
      if (k !== -1) stack.length = k;
    } else if (!pnIsSelfClosing(m)) {
      stack.push({ start: m.index, tag: name });
    }
    return false;
  });
  for (let k = stack.length - 1; k >= 0; k--) {
    const r = findElementRange(s, stack[k].start, cs);
    if (r && r.start <= start && r.end >= end && (r.start < start || r.end > end)) return r;
  }
  return null;
}

// findPartnerHrefs(html) returns [{ attrStart, valueStart, valueEnd, value, tag, where }].
// `where` is 'comment' (plain comment), 'outlook-vml' (a v: tag inside a
// conditional comment), 'outlook-only' (any other tag inside a conditional
// comment) or 'email'. <link> and <base> owners are skipped.
export function findPartnerHrefs(html, comments) {
  const s = String(html ?? '');
  const cs = comments || findHtmlCommentRanges(s);
  const re = /(?<![\w:-])href\s*=\s*(["'])([\s\S]*?)\1/gi;
  const out = [];
  let m;
  while ((m = re.exec(s)) !== null) {
    const lt = s.lastIndexOf('<', m.index);
    const nm = lt === -1 ? null : /^<([a-zA-Z][\w:.-]*)/.exec(s.slice(lt, lt + 40));
    if (!nm) continue;
    const tag = nm[1].toLowerCase();
    if (tag === 'link' || tag === 'base') continue;
    const valueEnd = m.index + m[0].length - 1;
    const valueStart = valueEnd - m[2].length;
    const ci = pnCommentAt(cs, m.index);
    let where = 'email';
    if (ci !== -1) where = !cs[ci].conditional ? 'comment' : (tag.startsWith('v:') ? 'outlook-vml' : 'outlook-only');
    out.push({ attrStart: m.index, valueStart, valueEnd, value: m[2], tag, where });
  }
  return out;
}

// Pure. Lowercase hostname of an href value ('&amp;' decoded, trimmed), or ''
// when it does not parse as a URL, or, with httpOnly, is not http(s).
export function pnHrefHost(value, { httpOnly = false } = {}) {
  try {
    const u = new URL(String(value).split('&amp;').join('&').trim());
    if (httpOnly && u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.hostname.toLowerCase();
  } catch (e) {
    return '';
  }
}

export const MAILCHIMP_ARTIFACT_HOSTS = ['campaign-archive.com', 'forward-to-friend.com', 'list-manage.com'];

export function isMailchimpArtifactHref(value) {
  const host = pnHrefHost(value);
  if (!host) return false;
  return MAILCHIMP_ARTIFACT_HOSTS.some(h => host === h || host.endsWith('.' + h));
}

export const REMOVABLE_WRAPPER_TAGS = new Set(['a', 'span', 'strong', 'em', 'b', 'i', 'u', 'font', 'p', 'div', 'table', 'tbody', 'tr', 'td', 'th']);

// True when markup shows nothing a reader can see: no text, no image. Comments
// and tags are dropped first; spaces, nbsp and zero-width fillers count as empty.
export function pnIsVisuallyEmpty(fragment) {
  let f = String(fragment);
  const cs = findHtmlCommentRanges(f);
  for (let k = cs.length - 1; k >= 0; k--) f = f.slice(0, cs[k].start) + f.slice(cs[k].end);
  if (/<(img|hr|video|iframe|svg|input|button)\b/i.test(f)) return false;
  const text = f.replace(/<[^>]*>/g, '')
    .replace(/&(nbsp|zwnj|zwj|shy);|&#(160|847|8204|8205|173|xA0|x34F|x200C);/gi, '')
    .replace(/[\s ­͏​-‍﻿]/g, '');
  return text === '';
}

// Outlook table scaffolding inside conditional comments must stay paired. A
// candidate range is refused when the conditional comments inside it open more
// (or fewer) table/tr/td tags than they close.
export function pnConditionalsBalanced(s, start, end, comments) {
  const counts = {};
  for (const c of comments) {
    if (!c.conditional || c.end <= start || c.start >= end) continue;
    const body = s.slice(c.start, c.end);
    const re = /<(\/?)(table|tr|td|th)\b/gi;
    let m;
    while ((m = re.exec(body)) !== null) {
      const k = m[2].toLowerCase();
      counts[k] = (counts[k] || 0) + (m[1] ? -1 : 1);
    }
  }
  return Object.values(counts).every(v => v === 0);
}

export function pnPartialCommentOverlap(start, end, comments) {
  return comments.some(c => {
    if (c.start >= end || c.end <= start) return false;
    const inside = c.start >= start && c.end <= end;
    const contains = c.start <= start && c.end >= end;
    return !inside && !contains;
  });
}

// Inner content range of a td/th element range `el`: just past its open tag to
// the start of its close tag.
export function pnElementInnerRange(s, el) {
  const open = new RegExp(PN_TAG_SRC, 'y');
  open.lastIndex = el.start;
  const m = open.exec(s);
  return { start: el.start + m[0].length, end: s.lastIndexOf('<', el.end - 1) };
}

// Climbs from a removed element outward through wrappers that would be left
// visually empty, never into <body>, <center>, the KP header or a wrapper whose
// conditional comments would be left unpaired. Returns the final range; a
// td/th result is flagged `cell` and only its inner content is removed, so a
// row that still has other cells keeps its shape.
export function pnExpandRemovalRange(s, range, comments) {
  let cur = range;
  for (let n = 0; n < 60; n++) {
    const enc = findEnclosingElement(s, cur.start, cur.end, comments);
    if (!enc || !REMOVABLE_WRAPPER_TAGS.has(enc.tag)) break;
    const outside = s.slice(enc.start, cur.start) + s.slice(cur.end, enc.end);
    if (!pnIsVisuallyEmpty(outside)) break;
    if (PARTNER_MARKER_RE.test(s.slice(enc.start, enc.end))) break;
    if (pnPartialCommentOverlap(enc.start, enc.end, comments)) break;
    if (!pnConditionalsBalanced(s, enc.start, enc.end, comments)) break;
    cur = enc;
  }
  if (cur.tag === 'td' || cur.tag === 'th') {
    const inner = pnElementInnerRange(s, cur);
    return { start: inner.start, end: inner.end, tag: cur.tag, cell: true };
  }
  return { start: cur.start, end: cur.end, tag: cur.tag, cell: false };
}

// removeMailchimpArtifacts(html) returns { html, removed }.
// Removes every Mailchimp-only link (view in browser, forward to a friend, any
// list-manage link) with the wrappers it leaves empty, then the tracking pixel
// placeholder. `removed` holds one link-report record per removed href.
export function removeMailchimpArtifacts(html) {
  let s = String(html ?? '');
  const removed = [];
  let skip = 0;
  for (let n = 0; n < 50; n++) {
    const comments = findHtmlCommentRanges(s);
    const hrefs = findPartnerHrefs(s, comments);
    const hit = hrefs.filter(h => isMailchimpArtifactHref(h.value))[skip];
    if (!hit) break;
    const owner = findElementRange(s, s.lastIndexOf('<', hit.attrStart), comments);
    let range = null;
    if (owner) {
      range = hit.where === 'email' ? pnExpandRemovalRange(s, owner, comments) : { start: owner.start, end: owner.end };
      if (range.end < range.start || pnPartialCommentOverlap(range.start, range.end, comments)) range = null;
    }
    if (!range) { skip++; continue; }
    hrefs.filter(h => isMailchimpArtifactHref(h.value) && h.attrStart >= range.start && h.attrStart < range.end)
      .forEach(h => removed.push({ before: h.value, after: '', status: 'removed: Mailchimp', where: h.where }));
    s = s.slice(0, range.start) + s.slice(range.end);
  }
  const pixelRe = new RegExp(PN_COMMENT_OPEN + '\\s*MCE_TRACKING_PIXEL\\s*' + PN_COMMENT_CLOSE, 'g');
  s = s.replace(pixelRe, () => {
    removed.push({ before: '(Mailchimp tracking pixel placeholder)', after: '', status: 'removed: Mailchimp', where: 'comment' });
    return '';
  });
  return { html: s, removed };
}

// Pure. Standalone MJML document for the KP footer that follows a partner
// newsletter. The disclaimer slot token is replaced after compiling (see
// swapPartnerFooter) so MJML never touches the partner's disclaimer text.
export const PARTNER_DISCLAIMER_SLOT = 'EB_SJ_DISCLAIMER_SLOT';

export function buildPartnerFooterMjml(tpl, width) {
  return wrapPartnerMjml(width, `    <mj-section css-class="kp-partner-footer" padding="24px 40px 32px 40px" background-color="#ffffff">
      <mj-column>
        <mj-text padding="0 0 12px 0" font-size="13px" line-height="1.6" color="${tpl.referral.colors.muted}">${SWEET_JAMES_PARTNER.footerLinesHtml}</mj-text>
        <mj-text padding="0" font-size="12px" line-height="1.6" color="${tpl.referral.colors.muted}">${PARTNER_DISCLAIMER_SLOT}</mj-text>
        <mj-text padding="12px 0 0 0" font-size="12px" color="#6b6b6b">${DEFAULT_UNSUBSCRIBE}</mj-text>
      </mj-column>
    </mj-section>`);
}

// Compiled once and cached through compilePartnerFragment, like the header.
export function getPartnerFooterHtml() {
  return compilePartnerFragment('footer',
    () => buildPartnerFooterMjml(templates[SWEET_JAMES_PARTNER.headerTemplateKey], SWEET_JAMES_PARTNER.contentWidth),
    html => html.includes(PARTNER_DISCLAIMER_SLOT), 'footer-compile-failed');
}

// Elements (outside comments) whose class list includes mceFooterSection,
// outermost only, as ranges.
export function pnFindFooterRanges(s, comments) {
  const found = [];
  pnForEachTag(s, 0, s.length, comments, (m) => {
    if (m[1]) return false;
    const cm = /\bclass\s*=\s*(["'])([\s\S]*?)\1/i.exec(m[3]);
    if (!cm || !cm[2].split(/\s+/).includes('mceFooterSection')) return false;
    if (found.some(f => m.index >= f.start && m.index < f.end)) return false;
    const r = findElementRange(s, m.index, comments);
    if (r) found.push(r);
    return false;
  });
  return found;
}

// Every disclaimerMatcher hit outside comments and tags, with the innermost
// p/div/td around it, or the inline element directly inside a td that holds
// other visible content: [{ index, el }] in document order. Bare text directly
// in a td still carries the whole cell.
export function pnCollectDisclaimerHits(s, comments) {
  const base = SWEET_JAMES_PARTNER.disclaimerMatcher;
  const re = new RegExp(base.source, base.flags.includes('g') ? base.flags : base.flags + 'g');
  const hits = [];
  let m;
  while ((m = re.exec(s)) !== null) {
    if (m[0] === '') { re.lastIndex++; continue; }
    if (pnCommentAt(comments, m.index) !== -1) continue;
    if (s.lastIndexOf('<', m.index) > s.lastIndexOf('>', m.index)) continue;
    let r = { start: m.index, end: m.index + m[0].length };
    for (let n = 0; n < 40; n++) {
      const enc = findEnclosingElement(s, r.start, r.end, comments);
      if (!enc) break;
      if (enc.tag === 'p' || enc.tag === 'div' || enc.tag === 'td') {
        if (enc.tag === 'td' && !(r.start === m.index && r.end === m.index + m[0].length)) {
          const inner = pnElementInnerRange(s, enc);
          if (!pnIsVisuallyEmpty(s.slice(inner.start, r.start) + s.slice(r.end, inner.end))) {
            hits.push({ index: m.index, el: { start: r.start, end: r.end, tag: r.tag } });
            break;
          }
        }
        hits.push({ index: m.index, el: enc });
        break;
      }
      r = enc;
    }
  }
  return hits;
}

// First disclaimerMatcher hit anywhere: { index, el } or null.
export function pnFindDisclaimer(s, comments) {
  return pnCollectDisclaimerHits(s, comments)[0] || null;
}

// Hits inside the footer removal ranges, deduplicated by element, with any
// element nested inside another hit's element dropped: [{ index, el }].
export function pnFooterDisclaimerHits(s, comments, ranges) {
  const inside = pnCollectDisclaimerHits(s, comments)
    .filter(h => ranges.some(x => h.index >= x.start && h.index < x.end));
  const uniq = [];
  for (const h of inside) if (!uniq.some(u => u.el.start === h.el.start && u.el.end === h.el.end)) uniq.push(h);
  return uniq
    .filter(h => !uniq.some(o => o !== h && o.el.start <= h.el.start && h.el.end <= o.el.end))
    .sort((x, y) => x.el.start - y.el.start);
}

// Drops the Mailchimp footer's own CSS rules from <style> blocks (the class
// name must not linger in the output). Selectors that do not mention it stay.
export function pnStripFooterCss(s) {
  const styleRe = /(<style\b[^>]*>)([\s\S]*?)(<\/style\s*>)/gi;
  const pieces = [];
  let last = 0;
  let m;
  while ((m = styleRe.exec(s)) !== null) {
    const css = m[2];
    if (!css.includes('mceFooterSection')) continue;
    const ruleRe = /([^{}]*\bmceFooterSection\b[^{}]*)\{[^{}]*\}/g;
    let out = '';
    let at = 0;
    let r;
    while ((r = ruleRe.exec(css)) !== null) {
      const keep = r[1].split(',').filter(x => !/\bmceFooterSection\b/.test(x));
      out += css.slice(at, r.index);
      if (keep.length) out += keep.join(',') + r[0].slice(r[1].length);
      at = r.index + r[0].length;
    }
    out += css.slice(at);
    const bodyStart = m.index + m[1].length;
    pieces.push(s.slice(last, bodyStart), out);
    last = bodyStart + css.length;
  }
  pieces.push(s.slice(last));
  return pieces.join('');
}

// swapPartnerFooter(html, footerHtml) returns { html, removed, disclaimerHtml, error }.
// Removes the Mailchimp footer (and the wrappers it leaves empty), keeps the
// attorney-advertising disclaimer exactly once, and inserts the KP footer after
// the last </center>. Every disclaimer element inside the removed
// footer is carried verbatim, in document order, into the footer's slot (they
// win over body mentions); one outside stays where it is only when none lies
// inside the footer.
export function swapPartnerFooter(html, footerHtml) {
  const s0 = String(html ?? '');
  const fail = (code) => ({ html: s0, removed: [], disclaimerHtml: '', error: humanizePartnerError(code) });
  const comments = findHtmlCommentRanges(s0);
  const footers = pnFindFooterRanges(s0, comments);
  if (!footers.length) return fail('footer-missing');
  const ranges = footers.map(f => pnExpandRemovalRange(s0, f, comments)).sort((a, b) => a.start - b.start);
  const merged = [];
  for (const r of ranges) {
    const prev = merged[merged.length - 1];
    if (prev && r.start < prev.end) prev.end = Math.max(prev.end, r.end);
    else merged.push({ start: r.start, end: r.end });
  }
  const footHits = pnFooterDisclaimerHits(s0, comments, merged);
  const outside = footHits.length ? null : pnFindDisclaimer(s0, comments);
  if (!footHits.length && !outside) return fail('disclaimer-missing');
  if (merged.some(r => pnPartialCommentOverlap(r.start, r.end, comments))) return fail('footer-unsafe');
  let disclaimerHtml;
  let slotContent = '';
  if (footHits.length) {
    disclaimerHtml = footHits.map(d => {
      const holder = merged.find(r => d.index >= r.start && d.index < r.end);
      const el = d.el;
      let a = el.start;
      let b = el.end;
      if (el.tag === 'td') {
        const inner = pnElementInnerRange(s0, el);
        a = inner.start;
        b = inner.end;
      }
      return s0.slice(Math.max(a, holder.start), Math.min(b, holder.end));
    }).join('');
    slotContent = disclaimerHtml;
  } else {
    disclaimerHtml = s0.slice(outside.el.start, outside.el.end);
  }
  const removed = [];
  findPartnerHrefs(s0, comments)
    .filter(h => merged.some(r => h.attrStart >= r.start && h.attrStart < r.end))
    .forEach(h => removed.push({ before: h.value, after: '', status: 'removed: Mailchimp', where: h.where }));
  let s = s0;
  for (let k = merged.length - 1; k >= 0; k--) s = s.slice(0, merged[k].start) + s.slice(merged[k].end);
  s = pnStripFooterCss(s);
  // Function replacer: a "$&" or "$1" inside the partner's text must stay literal.
  const kpFooter = String(footerHtml).replace(PARTNER_DISCLAIMER_SLOT, () => slotContent);
  const cs = findHtmlCommentRanges(s);
  const a = pnFindLayoutAnchors(s, cs);
  const bodyClose = a.bodyClose === -1 ? s.length : a.bodyClose;
  const at = a.lastCenterCloseEnd === -1 ? bodyClose : a.lastCenterCloseEnd;
  return { html: s.slice(0, at) + kpFooter + s.slice(at), removed, disclaimerHtml, error: '' };
}

// Anything Mailchimp-hosted still linked after cleanup.
export function findMailchimpLeftovers(html) {
  return findPartnerHrefs(html).filter(h => isMailchimpArtifactHref(h.value));
}

// Leftover Mailchimp merge tags outside comments: a notice string, or ''.
export function partnerMergeTagNotice(html) {
  const s = String(html ?? '');
  const cs = findHtmlCommentRanges(s);
  const hits = [];
  const re = /\*\|[A-Z0-9_:]{1,60}\|\*|\[UNIQID\]/gi;
  let m;
  while ((m = re.exec(s)) !== null) {
    if (pnCommentAt(cs, m.index) === -1) hits.push(m[0]);
  }
  if (!hits.length) return '';
  const examples = [...new Set(hits)].slice(0, 3).join(', ');
  const n = hits.length;
  return 'Partner newsletter: ' + n + ' leftover Mailchimp merge tag' + (n === 1 ? '' : 's') + ' (' + examples + ') will show as literal text in SendGrid.';
}

// --- UTM rewriting and link report (IDEA-010, TASK-050) ---
// Social hosts are skipped with their own reason instead of "third-party".
export const PARTNER_SOCIAL_DOMAINS = ['instagram.com', 'facebook.com', 'fb.com', 'youtube.com', 'youtu.be', 'x.com', 'twitter.com', 'linkedin.com', 'tiktok.com'];

export function pnHostMatches(host, domains) {
  return domains.some(d => host === d || host.endsWith('.' + d));
}

// classifyPartnerHref(value) -> 'rewrite' or a 'skipped: ...' reason. `new URL`
// is used only to read the hostname; it never rebuilds the href.
export function classifyPartnerHref(value) {
  const v = String(value ?? '').trim();
  if (v.includes('{{')) return /unsubscribe/i.test(v) ? 'skipped: unsubscribe' : 'skipped: merge field';
  if (v.startsWith('#')) return 'skipped: anchor';
  if (/^tel:/i.test(v)) return 'skipped: phone';
  if (/^mailto:/i.test(v)) return 'skipped: mailto';
  const host = pnHrefHost(v, { httpOnly: true });
  if (!host) return 'skipped: unreadable URL';
  if (pnHostMatches(host, SWEET_JAMES_PARTNER.domains)) return 'rewrite';
  if (pnHostMatches(host, PARTNER_SOCIAL_DOMAINS)) return 'skipped: social';
  return 'skipped: third-party';
}

// rewritePartnerUtm(href, contentLabel) -> the href with utm_* set. String
// surgery only: URL/URLSearchParams would re-encode values, normalize &amp;
// and reorder params. utm_source/utm_medium are overwritten (first occurrence
// in place, later duplicates dropped); utm_campaign and utm_content are fill-only.
export function rewritePartnerUtm(href, contentLabel) {
  const h = String(href ?? '');
  const utm = SWEET_JAMES_PARTNER.utm;
  const sep = h.includes('&amp;') ? '&amp;' : (h.includes('&') ? '&' : '&amp;');
  const hash = h.indexOf('#');
  const fragment = hash === -1 ? '' : h.slice(hash);
  const beforeFrag = hash === -1 ? h : h.slice(0, hash);
  const q = beforeFrag.indexOf('?');
  const path = q === -1 ? beforeFrag : beforeFrag.slice(0, q);
  const query = q === -1 ? '' : beforeFrag.slice(q + 1);
  const pairs = query.split(/&amp;|&/).filter(p => p !== '');
  const keyOf = (p) => { const i = p.indexOf('='); return (i === -1 ? p : p.slice(0, i)).toLowerCase(); };
  const valOf = (p) => { const i = p.indexOf('='); return i === -1 ? '' : p.slice(i + 1); };
  const indexesOf = (name) => pairs.reduce((a, p, i) => (p !== null && keyOf(p) === name ? a.concat(i) : a), []);
  const overwrite = (name, value) => {
    const idx = indexesOf(name);
    if (!idx.length) { pairs.push(name + '=' + value); return; }
    pairs[idx[0]] = name + '=' + value;
    idx.slice(1).forEach(i => { pairs[i] = null; });
  };
  const fill = (name, value) => {
    const idx = indexesOf(name);
    if (!idx.length) { if (value) pairs.push(name + '=' + value); return; }
    const keep = idx.find(i => valOf(pairs[i]) !== '');
    if (keep !== undefined) {
      idx.forEach(i => { if (i !== keep) pairs[i] = null; });
      return;
    }
    if (!value) return;
    pairs[idx[0]] = name + '=' + value;
    idx.slice(1).forEach(i => { pairs[i] = null; });
  };
  overwrite('utm_source', utm.source);
  overwrite('utm_medium', utm.medium);
  fill('utm_campaign', utm.campaignFallback);
  if (contentLabel) fill('utm_content', contentLabel);
  const kept = pairs.filter(p => p !== null);
  return path + (kept.length ? '?' + kept.join(sep) : '') + fragment;
}

// Section headings: <h1>-<h6> (the Sep26 export titles every block with h1/h2).
// A fresh RegExp per call because the pattern is global (lastIndex state).
export function pnHeadingRegex() { return /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi; }

export function pnCollectHeadings(html) {
  const re = pnHeadingRegex();
  const out = [];
  let m;
  while ((m = re.exec(html)) !== null) out.push({ start: m.index, inner: m[2], text: null });
  return out;
}

// Reads text only: DOMParser never serializes anything into the output.
export function pnHeadingText(h) {
  if (h.text === null) {
    const t = new DOMParser().parseFromString(h.inner, 'text/html').body.textContent;
    h.text = String(t || '').replace(/\s+/g, ' ').trim();
  }
  return h.text;
}

export function pnNearestHeadingIn(headings, offset) {
  let found = null;
  for (const h of headings) { if (h.start < offset) found = h; else break; }
  return found ? pnHeadingText(found) : '';
}

export function slugifyPartnerLabel(text) {
  const s = String(text ?? '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return s.slice(0, 50).replace(/_+$/, '');
}

// rewritePartnerLinks(html) -> { html, links }. Only href values change; every
// other byte is a verbatim slice. links: { before, after, status, where, label }
// in document order, one per href occurrence (email, Outlook-only, VML, comment).
export function rewritePartnerLinks(html) {
  const s = String(html ?? '');
  const hrefs = findPartnerHrefs(s);
  const headings = pnCollectHeadings(s);
  const links = [];
  let out = '';
  let pos = 0;
  for (const h of hrefs) {
    let after = h.value;
    let status;
    let label = '';
    if (h.where === 'comment') {
      status = 'skipped: inside comment';
    } else {
      const c = classifyPartnerHref(h.value);
      if (c === 'rewrite') {
        label = slugifyPartnerLabel(pnNearestHeadingIn(headings, h.attrStart));
        after = rewritePartnerUtm(h.value, label);
        status = after === h.value ? 'unchanged (already tagged)' : 'rewritten';
      } else {
        status = c;
      }
    }
    out += s.slice(pos, h.valueStart) + after;
    pos = h.valueEnd;
    links.push({ before: h.value, after, status, where: h.where, label });
  }
  out += s.slice(pos);
  return { html: out, links };
}

export const PARTNER_WHERE_LABELS = { 'email': 'Email', 'outlook-only': 'Outlook-only copy', 'outlook-vml': 'Outlook button (VML)', 'comment': 'Inside a comment' };

// buildLinkReportHtml(links, lint) -> { html, summary }. Every cell and lint
// message goes through escapeHtml. A non-empty lint list is rendered first.
export function buildLinkReportHtml(links, lint = []) {
  const list = Array.isArray(links) ? links : [];
  const warns = Array.isArray(lint) ? lint : [];
  let rewritten = 0, skipped = 0, removed = 0, tagged = 0;
  const rows = list.map((l, i) => {
    const st = String(l.status || '');
    let muted = false;
    if (st === 'rewritten') rewritten++;
    else if (st.startsWith('removed')) removed++;
    else if (st.startsWith('skipped')) { skipped++; muted = true; }
    else if (st.startsWith('unchanged')) tagged++;
    const after = st.startsWith('removed') ? '(removed)' : (l.after === l.before ? '—' : l.after);
    const where = PARTNER_WHERE_LABELS[l.where] || String(l.where || '');
    const stLabel = st ? st.charAt(0).toUpperCase() + st.slice(1) : '';
    return '<tr' + (muted ? ' class="lr-skipped"' : '') + '><td>' + (i + 1) + '</td><td>' + escapeHtml(where) + '</td>'
      + '<td><span class="lr-pill">' + escapeHtml(stLabel) + '</span></td>'
      + '<td class="lr-url">' + escapeHtml(l.before) + '</td><td class="lr-url">' + escapeHtml(after) + '</td></tr>';
  });
  const warnHtml = warns.length
    ? '<h3>Source warnings</h3><ul>' + warns.map(w => '<li>' + escapeHtml(w.message) + '</li>').join('') + '</ul>'
    : '';
  const html = warnHtml + '<table class="lr-table"><thead><tr><th>#</th><th>Where</th><th>Status</th><th>Before</th><th>After</th></tr></thead><tbody>'
    + rows.join('') + '</tbody></table>';
  const summary = list.length + ' links · ' + rewritten + ' rewritten · ' + skipped + ' skipped · ' + removed + ' removed'
    + (tagged ? ' · ' + tagged + ' already tagged' : '')
    + (warns.length ? ' · ' + warns.length + ' source warning' + (warns.length === 1 ? '' : 's') : '');
  return { html, summary };
}

// --- Source lint (IDEA-010, TASK-051) ---
export const PN_MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const PN_MONTH_ABBR = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export const PN_DEV_HOST_TOKENS = ['dev', 'staging', 'stage', 'test', 'qa', 'sandbox'];

// partnerIssueDate(fileName, now) -> { year, month, basis }. MMDDYY from the file
// name when it is a real date, else now's year and month (labelled as such).
export function partnerIssueDate(fileName, now) {
  const name = String(fileName ?? '');
  const re = /(\d{2})(\d{2})(\d{2})(?!\d)/g;
  let m;
  while ((m = re.exec(name)) !== null) {
    const mo = Number(m[1]);
    const day = Number(m[2]);
    if (mo >= 1 && mo <= 12 && day >= 1 && day <= 31) return { year: 2000 + Number(m[3]), month: mo, basis: 'file name ' + name };
  }
  const d = now instanceof Date ? now : new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1, basis: 'current month (no date in a file name)' };
}

export function pnQueryParam(value, name) {
  const q = String(value).split('#')[0];
  const i = q.indexOf('?');
  if (i === -1) return '';
  const pairs = q.slice(i + 1).split(/&amp;|&/);
  for (const p of pairs) {
    const e = p.indexOf('=');
    if ((e === -1 ? p : p.slice(0, e)).toLowerCase() === name) return e === -1 ? '' : p.slice(e + 1);
  }
  return '';
}

// lintPartnerSource(sourceHtml, outputHtml, issue) -> [{ code, message, url, inOutput }].
// Pure and non-blocking: reads strings only. inOutput says whether the URL
// (compared without its query, since UTM rewriting changes the query) is still
// in the final KP html.
export function lintPartnerSource(sourceHtml, outputHtml, issue) {
  const src = String(sourceHtml ?? '');
  const out = String(outputHtml ?? '');
  const iss = issue || partnerIssueDate('', new Date());
  const found = [];
  const seen = new Set();
  const add = (code, text, url, outKey) => {
    const key = code + '|' + url;
    if (seen.has(key)) return;
    seen.add(key);
    const inOutput = out.includes(outKey);
    const note = inOutput ? '' : (code === 'dev-image' || code === 'generic-tiktok'
      ? ' (Not in the Keller Postman version \u2014 removed with the Mailchimp footer.)'
      : ' (Not in the Keller Postman version.)');
    found.push({ code, message: 'Sweet James file: ' + text + note, url, inOutput });
  };
  const baseOf = (u) => { const i = u.search(/[?#]/); return i === -1 ? u : u.slice(0, i); };
  const hostOf = (u) => { const m = /^https?:\/\/([^\/?#:@]+)/i.exec(u.trim()); return m ? m[1].toLowerCase() : ''; };
  const imgRe = /(?<![\w:-])(?:src|background)\s*=\s*(["'])([\s\S]*?)\1/gi;
  let m;
  while ((m = imgRe.exec(src)) !== null) {
    const host = hostOf(m[2]);
    if (host && host.split(/[.-]/).some(t => PN_DEV_HOST_TOKENS.includes(t))) {
      add('dev-image', 'an image is hosted on a development server (' + host + ') and may disappear. Ask Sweet James to host it on their live site.', m[2], baseOf(m[2]));
    }
  }
  const hrefs = findPartnerHrefs(src).filter(h => h.where !== 'comment');
  const monthRe = /(?:^|[^a-z])(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?![a-z])[-_ ]?(\d{2}(?:\d{2})?)?/i;
  for (const h of hrefs) {
    const v = h.value.trim();
    const host = hostOf(v);
    if (!host) continue;
    const path = v.replace(/^https?:\/\/[^\/?#]*/i, '').split(/[?#]/)[0];
    if (host === 'tiktok.com' || host === 'www.tiktok.com') {
      if (path === '' || path === '/') add('generic-tiktok', 'the TikTok link goes to tiktok.com\u2019s home page, not Sweet James\u2019s profile.', v, baseOf(v));
    }
    if (path.includes('//')) add('double-slash', 'a link has a double slash in its address (' + v + '), which may break on Sweet James\u2019s site.', v, baseOf(v));
    if (pnHostMatches(host, SWEET_JAMES_PARTNER.domains)) {
      const camp = pnQueryParam(v, 'utm_campaign');
      const mm = camp ? monthRe.exec(camp) : null;
      if (mm) {
        const month = PN_MONTH_ABBR.indexOf(mm[1].toLowerCase().slice(0, 3)) + 1;
        const yr = mm[2] ? (mm[2].length === 4 ? Number(mm[2]) : 2000 + Number(mm[2])) : 0;
        if (month !== iss.month || (yr && yr % 100 !== iss.year % 100)) {
          add('campaign-month', 'campaign tag ' + camp + ' points to ' + PN_MONTH_NAMES[month - 1] + (yr ? ' ' + yr : '') + ' but this issue is ' + PN_MONTH_NAMES[iss.month - 1] + ' ' + iss.year + ' (based on ' + iss.basis + ').', camp, baseOf(v));
        }
      }
    }
  }
  const OPEN = '{' + '{';
  const CLOSE = '}' + '}';
  if (src.includes(OPEN) || src.includes(CLOSE)) {
    // The KP footer always carries the unsubscribe token; ignore it when asking if the partner's braces survive.
    const outLeft = out.split(OPEN + '{unsubscribe}}}').join('');
    const survives = outLeft.includes(OPEN) || outLeft.includes(CLOSE);
    found.push({ code: 'handlebars-braces', message: 'Sweet James file: the file contains ' + OPEN + ' or ' + CLOSE + ', which SendGrid will try to treat as a merge field. Ask Sweet James to remove them.' + (survives ? '' : ' (Not in the Keller Postman version.)'), url: '', inOutput: survives });
  }
  return found;
}

export function defaultPartnerParts() {
  const h = getPartnerHeaderHtml();
  const f = getPartnerFooterHtml();
  return { headerHtml: h.html, headerError: h.error, footerHtml: f.html, footerError: f.error };
}

// buildPartnerNewsletter(source, parts, opts) -> {
//   empty,      // true when the input is blank (not an error)
//   html,       // the string that Copy HTML / View HTML export
//   sourceHtml, // the unwrapped partner string, before the header splice and any later transforms
//   unwrapped,  // true when an outer wrapper document was removed
//   links,      // removed-link records { before, after: '', status: 'removed: Mailchimp', where } followed by one
//               { before, after, status, where, label } per remaining href (rewritePartnerLinks), in document order
//   notices,    // non-fatal warnings (strings), e.g. leftover Mailchimp merge tags
//   lint,       // lintPartnerSource findings { code, message, url, inOutput } ([] on error); never blocks
//   error       // '' or a humanizePartnerError message
// }
// Pure and string-only. `parts` = { headerHtml, headerError, footerHtml, footerError }
// carries the precompiled KP header and footer (default: the memoized ones);
// tests pass stubs. A parts object missing any key gets the memoized header or footer for it.
// Order: unwrap, body check, header splice, Mailchimp cleanup, footer swap,
// UTM rewrite, leftover guards, source lint. opts.issue = { year, month, basis }
// sets the issue month for the campaign check (default: the current month).
// Later tasks extend this shape and add parameters.
const PARTNER_PART_KEYS = ['headerHtml', 'headerError', 'footerHtml', 'footerError'];

export function buildPartnerNewsletter(source, parts = defaultPartnerParts(), opts = {}) {
  const p = PARTNER_PART_KEYS.every(k => k in parts) ? parts : { ...defaultPartnerParts(), ...parts };
  const raw = String(source ?? '');
  const result = { empty: false, html: '', sourceHtml: '', unwrapped: false, links: [], notices: [], lint: [], error: '' };
  if (!raw.trim()) { result.empty = true; return result; }
  const un = unwrapPartnerHtml(raw);
  result.unwrapped = un.unwrapped;
  result.sourceHtml = un.html;
  result.html = un.html;
  if (!/<body\b/i.test(un.html)) { result.error = humanizePartnerError('not-a-document'); return result; }
  if (p.headerError) { result.error = p.headerError; return result; }
  const inj = injectPartnerHeader(un.html, p.headerHtml);
  if (inj.error) { result.error = inj.error; return result; }
  if (p.footerError) { result.error = p.footerError; return result; }
  const cleaned = removeMailchimpArtifacts(inj.html);
  const swapped = swapPartnerFooter(cleaned.html, p.footerHtml);
  if (swapped.error) { result.error = swapped.error; return result; }
  const tagged = rewritePartnerLinks(swapped.html);
  if (findMailchimpLeftovers(tagged.html).length) { result.error = humanizePartnerError('mailchimp-link-left'); return result; }
  result.links = cleaned.removed.concat(swapped.removed, tagged.links);
  const mergeNotice = partnerMergeTagNotice(tagged.html);
  if (mergeNotice) result.notices.push(mergeNotice);
  result.html = tagged.html;
  result.lint = lintPartnerSource(un.html, tagged.html, opts.issue);
  return result;
}
