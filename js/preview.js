// ============================================================
// SENDGRID HANDLEBARS HELPER SHIMS
//
// Registered helpers:  equals, notEquals, greaterThan, lessThan, insert, formatDate, #and, #or
// Do NOT re-register native Handlebars builtins: #if, #each, #unless, {{{raw}}}.
//
// #and / #or are variadic and use chip-aware truthiness — missing-data chips,
// "", and "false" all count as falsy (matches Handlebars #if string semantics).
//
// Registration happens at module-evaluation time (before any render() or
// applyTestData() call). window.Handlebars is guaranteed defined here because
// the CDN <script src> in <head> is synchronous and loads before this module.
// ============================================================
// Sentinel detection helper: returns true if the value is a missing-path chip
// emitted by buildTestDataContext(). Used by block helpers to treat absent
// test-data paths as falsy (else-branch routing).
export function isMissingChip(val) {
  return (val instanceof Handlebars.SafeString) &&
    String(val).startsWith('<span style="background:#fef08a');
}

// Truthiness predicate used by #and / #or. Treats missing-data chips, empty
// string, and the literal string "false" as falsy — matches Handlebars #if
// string semantics and is consistent with how SendGrid evaluates these values.
export function isTruthy(val) {
  if (isMissingChip(val)) return false;
  if (val === '' || val === 'false') return false;
  return Boolean(val);
}

// Block helper: type-coercing equality (e.g. "1" == 1 → true, per SendGrid semantics).
// Missing-path chips route to the else branch so authors see falsy behavior.
Handlebars.registerHelper('equals', function (a, b, options) {
  if (isMissingChip(a) || isMissingChip(b)) return options.inverse(this);
  return (a == b) ? options.fn(this) : options.inverse(this);
});

// Block helper: logical inverse of equals.
Handlebars.registerHelper('notEquals', function (a, b, options) {
  if (isMissingChip(a) || isMissingChip(b)) return options.inverse(this);
  return (a != b) ? options.fn(this) : options.inverse(this);
});

// Block helper: numeric greater-than; Number() coercion handles string-valued paths.
Handlebars.registerHelper('greaterThan', function (a, b, options) {
  if (isMissingChip(a) || isMissingChip(b)) return options.inverse(this);
  return (Number(a) > Number(b)) ? options.fn(this) : options.inverse(this);
});

// Block helper: numeric less-than; symmetric to greaterThan.
Handlebars.registerHelper('lessThan', function (a, b, options) {
  if (isMissingChip(a) || isMissingChip(b)) return options.inverse(this);
  return (Number(a) < Number(b)) ? options.fn(this) : options.inverse(this);
});

// Block helper: variadic logical AND. Renders fn(this) only when every
// positional arg is truthy (chip-aware; '' and 'false' count as falsy,
// matching Handlebars #if string semantics).
Handlebars.registerHelper('and', function () {
  const options = arguments[arguments.length - 1];
  for (let i = 0; i < arguments.length - 1; i++) {
    if (!isTruthy(arguments[i])) return options.inverse(this);
  }
  return options.fn(this);
});

// Block helper: variadic logical OR. Renders fn(this) when any positional
// arg is truthy (chip-aware; '' and 'false' count as falsy).
Handlebars.registerHelper('or', function () {
  const options = arguments[arguments.length - 1];
  for (let i = 0; i < arguments.length - 1; i++) {
    if (isTruthy(arguments[i])) return options.fn(this);
  }
  return options.inverse(this);
});

// Inline helper: resolve path value from context; fall back to default= literal.
// typeof guard handles Handlebars passing its options object as the last arg
// when no second positional argument is supplied by the caller.
Handlebars.registerHelper('insert', function (value, defaultArg) {
  if (value !== undefined && value !== null && value !== '') return value;
  if (typeof defaultArg === 'string') {
    const m = defaultArg.match(/^default=(.*)$/);
    if (m) return m[1];
  }
  return '';
});

// Inline helper: format a date value using YYYY/MM/DD/HH/mm/ss tokens.
// Returns raw input unchanged when date is invalid or format is not a string.
Handlebars.registerHelper('formatDate', function (value, format) {
  if (typeof format !== 'string') return value;
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  const pad = (n) => String(n).padStart(2, '0');
  return format
    .replace(/YYYY/g, d.getFullYear())
    .replace(/MM/g, pad(d.getMonth() + 1))
    .replace(/DD/g, pad(d.getDate()))
    .replace(/HH/g, pad(d.getHours()))
    .replace(/mm/g, pad(d.getMinutes()))
    .replace(/ss/g, pad(d.getSeconds()));
});

// Fallback for top-level path misses that bypass the context Proxy (e.g., a root
// key like {{TotallyMissingKey}} when no parent object exists in testData).
// options.name holds the path string that Handlebars tried to resolve.
Handlebars.registerHelper('helperMissing', function () {
  const options = arguments[arguments.length - 1];
  return new Handlebars.SafeString(
    '<span style="background:#fef08a;padding:0 2px;border-radius:2px;font-family:monospace;font-size:0.9em">[' +
    options.name + ' — not set]</span>'
  );
});

// Fallback for block invocations against an unresolved helper — render else branch.
Handlebars.registerHelper('blockHelperMissing', function (context, options) {
  return options.inverse ? options.inverse(this) : '';
});

// --- Test data (preview-only Handlebars substitution) ---
// Mirrors SendGrid's "test data" panel: parses a JSON object and resolves
// {{Path.To.Value}} tokens in the rendered HTML so authors can see real
// names/links instead of raw tokens. Only affects the iframe preview —
// lastHtml (used by Copy HTML and the raw HTML modal) keeps tokens intact.
export const TEST_DATA_STORAGE_KEY = 'emailBuilder.testData';

export const SAMPLE_TEST_DATA = {
  Client: {
    FirstName: "James",
    LastName: "Harper",
    Email: "jharper78@example.com",
    Phone: "555-123-4567",
    ClientID: "CLJ-20230801-4521"
  },
  Request: {
    UniqueUrl: "https://kellerpostman.com/claim-review/jharper78"
  },
  CaseType: {
    FriendlyName: "personal injury",
    CaseName: "Social Security Disability"
  },
  Case: {
    CaseType: "personal injury"
  },
  InjuredParty: {
    First: "Sofia"
  },
  Matter: {
    IPRelationship: "Child"
  }
};

// buildTestDataContext(data) — wraps the parsed test-data object in a Proxy so
// that any key lookup that resolves to undefined emits a visible yellow chip
// in the preview rather than silently rendering as an empty string.
//
// Design decisions:
//   • `unsubscribe` is pre-seeded on the root data object before the Proxy is
//     constructed so that {{{unsubscribe}}} resolves to '#unsubscribe-preview'
//     with no chip (criterion 5).
//   • Handlebars probes the context object with internal property names
//     (__proto__, constructor, then, toString, valueOf, Symbol.*). Those must
//     return undefined (not a chip) or Handlebars' machinery breaks. They are
//     caught by: (a) a Symbol type-check, (b) an allowlist of string sentinels.
//   • Sub-object keys return a recursively wrapped Proxy so nested paths like
//     Client.FirstName traverse correctly.
//   • Missing leaf keys return a Handlebars.SafeString chip. SafeString prevents
//     double-escaping when output via {{double-brace}} mustaches (criterion 4).
//   • isMissingChip() (above) lets the four block helpers treat these chips as
//     falsy / else-branch (criterion 6).
export function buildTestDataContext(data) {
  // Internal Handlebars property names that must NOT produce chips.
  const INTERNAL_KEYS = new Set([
    '__proto__', 'constructor', 'then', 'toString', 'valueOf',
    'toJSON', 'inspect', 'nodeType', 'call', 'apply', 'bind',
  ]);

  function makeChip(path) {
    return new Handlebars.SafeString(
      '<span style="background:#fef08a;padding:0 2px;border-radius:2px;font-family:monospace;font-size:0.9em">[' +
      path + ' — not set]</span>'
    );
  }

  // Predicate: true if the key should bypass chip injection (Handlebars internals,
  // JS engine probes, Symbols, __-prefixed names). Used by all three traps below
  // so they agree on what's "internal".
  function isInternalKey(prop) {
    if (typeof prop !== 'string') return true;
    if (INTERNAL_KEYS.has(prop)) return true;
    if (prop.startsWith('__')) return true;
    return false;
  }

  function wrapObject(obj, prefix) {
    return new Proxy(obj, {
      get(target, prop) {
        if (isInternalKey(prop)) return target[prop];

        const fullPath = prefix ? prefix + '.' + prop : prop;
        const val = target[prop];

        if (val === undefined || val === null) {
          // Missing leaf — return a SafeString chip.
          return makeChip(fullPath);
        }
        if (typeof val === 'object') {
          // Sub-object — recurse so nested paths are also chip-wrapped.
          return wrapObject(val, fullPath);
        }
        // Primitive value present — return as-is.
        return val;
      },
      // Handlebars 4.7+ guards prototype-chain access via hasOwnProperty checks
      // (lookupProperty in dist/cjs/handlebars/internal/proto-access.js). Without
      // these traps, hasOwnProperty returns false for missing keys and our chip
      // is stripped back to undefined before it reaches the rendered output.
      has(target, prop) {
        if (isInternalKey(prop)) return prop in target;
        return true;
      },
      getOwnPropertyDescriptor(target, prop) {
        const real = Object.getOwnPropertyDescriptor(target, prop);
        if (real) return real;
        if (isInternalKey(prop)) return undefined;
        // Fake descriptor: hasOwnProperty only checks that the descriptor exists,
        // not its contents. The actual value still flows through the `get` trap.
        return { enumerable: true, configurable: true, writable: false, value: undefined };
      }
    });
  }

  // Pre-seed unsubscribe on the root data before wrapping so the Proxy sees it
  // as a present value and returns it directly (no chip emitted).
  const root = Object.assign({}, data, { unsubscribe: '#unsubscribe-preview' });
  return wrapObject(root, '');
}

// resolveTokenPath(path, data) — walk a dot-separated path through `data`.
// Returns the leaf value if it exists and is a non-null primitive, or
// undefined if any segment is missing/null/object-without-the-next-segment.
// Used by safeAttrHtml to decide whether a {{token}} will resolve to a real
// value (leave it alone) or produce a missing-key chip (neutralise it).
export function resolveTokenPath(path, data) {
  const parts = String(path).split('.');
  let cur = data;
  for (const part of parts) {
    if (cur === null || cur === undefined || typeof cur !== 'object') return undefined;
    cur = cur[part];
  }
  // Only consider primitive resolved values (string, number, boolean).
  // An object node means there are more segments; return undefined to be safe.
  return (cur !== null && cur !== undefined && typeof cur !== 'object') ? cur : undefined;
}

// safeAttrHtml — preview pre-processing step.
// Replace {{token}} patterns that sit inside HTML attribute values (="…") with
// a benign placeholder (#) when the token would NOT resolve from current test
// data — i.e. only the tokens that will produce a missing-key chip.
//
// Why: the missing-key Proxy returns a SafeString chip containing HTML
// (e.g. <span style="background:#fef08a;…">[foo — not set]</span>).
// When that chip lands inside an attribute value (e.g. href="{{eligibilityLink}}")
// its embedded double-quotes shatter the attribute and the browser discards the
// element entirely. Replacing the token with # keeps the anchor intact, so the
// CTA button stays visible while still signalling "no real URL".
//
// Tokens that DO resolve in test data (e.g. {{Request.UniqueUrl}}) are left
// as-is so Handlebars can substitute the real value — the button renders with
// the correct href.
//
// Scope: preview path only. `lastHtml` (used by Copy HTML / modal) is never
// passed through this function, so the literal {{token}} is preserved there.
//
// Implementation: iterate over ="…" attribute-value substrings. Any that
// contain a {{…}} token are inspected: tokens whose path resolves in `data`
// are left alone; tokens whose path is missing are replaced with #. The regex
// avoids crossing tag boundaries by limiting the value to [^"<>]* characters.
export function safeAttrHtml(html, data) {
  // Match the attribute-value region between double-quotes, excluding " < >
  // so we stay within one attribute and don't cross tag boundaries.
  return html.replace(/="([^"<>]*)"/g, (match, val) => {
    // Quick bail-out: no {{ anywhere in the value.
    if (!val.includes('{{')) return match;
    // Process triple-brace tokens FIRST ({{{x}}}) so the inner double-brace
    // regex does not partially match them and leave stray { } behind.
    let fixed = val.replace(/\{\{\{([^{}]*)\}\}\}/g, (tok, path) => {
      if (data && resolveTokenPath(path.trim(), data) !== undefined) return tok;
      // Missing triple-brace token: replace whole token with # (safe placeholder).
      return '#';
    });
    // Then handle remaining double-brace tokens ({{x}}), excluding triple-brace
    // sequences: a negative lookbehind/lookahead ensures we don't re-match
    // the interior of any {{{x}}} that was already handled (or kept) above.
    fixed = fixed.replace(/(?<!\{)\{\{([^{}]*)\}\}(?!\})/g, (tok, path) => {
      // If the token resolves to a real primitive in test data, keep it.
      // Handlebars will substitute the resolved value (e.g. a URL).
      // Special built-in: Handlebars 'lookup', 'each', etc. — leave alone.
      if (data && resolveTokenPath(path.trim(), data) !== undefined) return tok;
      // Missing key: replace with # to prevent chip HTML from shattering the attribute.
      return '#';
    });
    if (fixed === val) return match;
    return '="' + fixed + '"';
  });
}

// Preview-only: intercept link clicks inside the iframe so a click opens the
// destination in a new browser tab instead of navigating the preview frame
// (which would replace the rendered email until the next render). In-page
// anchors (e.g. the seeded #unsubscribe-preview) are swallowed harmlessly.
// Never injected into lastHtml / the copied + exported HTML.
export const PREVIEW_LINK_HANDLER = `
<script>
(function(){
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    window.open(href, '_blank', 'noopener');
  }, true);
})();
<\/script>`;

export function withPreviewLinkHandler(html) {
  return html.indexOf('</body>') !== -1
    ? html.replace('</body>', PREVIEW_LINK_HANDLER + '</body>')
    : html + PREVIEW_LINK_HANDLER;
}

// injectPreviewStyle(html, css) — inserts a <style> block carrying `css`
// into `html`: immediately before </head> when present, else immediately
// after the opening <body ...> tag when present, else prepended to `html`.
// Every .replace() call here uses a function replacer (not a string
// replacement) so that a literal $&, $', $` etc. inside `css` can never be
// interpreted by the JS engine as a substitution pattern.
export function injectPreviewStyle(html, css) {
  // Neutralize a literal </style (case-insensitively) inside `css` before
  // concatenating: without this, an interpolated value carrying that
  // sequence would terminate the injected <style> element early and have
  // its remainder parsed as HTML in the preview iframe, which is
  // same-origin with the app and already hosts an injected <script>
  // (PREVIEW_LINK_HANDLER). Unexploitable while every caller used a
  // compile-time literal; TASK-022's outlookDarkTransform is the first
  // transform whose css could plausibly carry interpolated color values.
  const safeCss = String(css).replace(/<\/style/gi, '<\\/style');
  const styleBlock = '<style type="text/css">' + safeCss + '</style>';
  if (html.indexOf('</head>') !== -1) {
    return html.replace('</head>', () => styleBlock + '</head>');
  }
  const bodyMatch = html.match(/<body[^>]*>/i);
  if (bodyMatch) {
    return html.replace(bodyMatch[0], () => bodyMatch[0] + styleBlock);
  }
  return styleBlock + html;
}

// ---------------------------------------------------------------------
// Dark-mode preview transforms (IDEA-005 / TASK-021, extended by
// TASK-022, TASK-023). Each picker option simulates ONE NAMED SURFACE,
// not "the brand's dark mode" — dark-mode behavior splits by platform,
// not by brand. The surface is disclosed to the marketer via each
// picker button's `title` tooltip.
//
//   Picker option | Simulated surface                 | Why this surface
//   --------------|------------------------------------|----------------------------
//   Gmail         | Gmail mobile app, iOS              | Gmail web leaves the email
//                 |                                    | body untouched (chrome-only
//                 |                                    | dark mode) — simulating it
//                 |                                    | would be a no-op that
//                 |                                    | teaches the marketer
//                 |                                    | nothing. iOS's full CSS
//                 |                                    | filter inversion is both
//                 |                                    | the documented mechanism
//                 |                                    | and the worst case in the
//                 |                                    | Gmail family, matching a
//                 |                                    | risk-spotting preview.
//   Outlook       | Outlook.com / OWA (web)            | Outlook Windows desktop is
//                 |                                    | a full invert, which would
//                 |                                    | render near-identical to
//                 |                                    | Gmail's — uninformative.
//                 |                                    | OWA's selective contrast
//                 |                                    | repair surfaces a different
//                 |                                    | failure class (dark brand
//                 |                                    | colors surviving un-inverted
//                 |                                    | next to newly-darkened
//                 |                                    | surroundings). Implemented
//                 |                                    | in TASK-022.
//   Apple Mail    | Apple Mail macOS 12.4+ / iOS 13+   | The only one of the three
//                 |                                    | that is opt-in rather than
//                 |                                    | forced; its honest behavior
//                 |                                    | against today's compiler
//                 |                                    | output is "renders
//                 |                                    | unchanged". Implemented in
//                 |                                    | TASK-023.
//
// These behaviors are community-reverse-engineered, unversioned by the
// vendors, and should be re-checked against caniemail.com / hteumeuleu's
// email-bugs repo periodically.
// ---------------------------------------------------------------------

// gmailDarkTransform(html) — simulates Gmail's iOS app dark mode: a CSS
// filter double-invert. The whole body is inverted, then media is
// re-inverted so photos/video/svg render right-side-up and correctly
// colored — exactly the mechanism Gmail iOS itself uses.
export function gmailDarkTransform(html) {
  const css = [
    '/* EB-DARKSIM gmail — preview only, never present in copied HTML */',
    // (b) The html background is set explicitly: when <html> has no
    // background of its own, the body's background propagates to the
    // canvas and escapes the body filter — Firefox in particular then
    // paints a white canvas behind the inverted body. #0b0b0b is the
    // inverted equivalent of MJML's default #f4f4f4 body background, so
    // the seam is invisible.
    'html { background-color: #0b0b0b !important; }',
    // (a) hue-rotate(180deg) after invert(100%) restores hue so blues
    // stay blue instead of flipping to orange.
    'body { filter: invert(100%) hue-rotate(180deg) !important; }',
    // (c) Re-applying the identical filter to media cancels the parent
    // inversion — exactly what Gmail iOS does so photos aren't inverted.
    'img, video, svg { filter: invert(100%) hue-rotate(180deg) !important; }',
  ].join('\n');
  // Not simulated: CSS background-image values cannot be counter-filtered
  // by this technique (there is no element to target them with), and
  // Gmail Android is reported to additionally invert small images
  // (<100px) — a divergence deliberately left out of this simulation.
  return injectPreviewStyle(html, css);
}

// ---------------------------------------------------------------------
// Outlook.com / OWA contrast-repair color primitives (TASK-022).
// relLuminance and contrastRatio implement the formulas published in
// W3C WCAG 2.0 technique G18 (https://www.w3.org/TR/WCAG20-TECHS/G18.html).
//
// COLOR-SPACE SPLIT — the easiest thing here for a maintainer to get
// wrong: classification (light vs. dark) and remapping (remapLightness)
// operate on HSL LIGHTNESS. The 4.5:1 contrast guard (liftForContrast,
// via contrastRatio/relLuminance) operates on WCAG RELATIVE LUMINANCE.
// These are different quantities computed by different formulas over
// the same {r,g,b} — do not conflate them when touching this block.
// ---------------------------------------------------------------------

// A small named-color map covering what this app and MJML actually
// emit. Anything not listed here falls through to the hex/rgb parsers
// in parseCssColor, and anything neither lists nor parses returns null.
export const NAMED_COLORS = {
  white: { r: 255, g: 255, b: 255 },
  black: { r: 0, g: 0, b: 0 },
  red: { r: 255, g: 0, b: 0 },
  blue: { r: 0, g: 0, b: 255 },
  green: { r: 0, g: 128, b: 0 },
  gray: { r: 128, g: 128, b: 128 },
  grey: { r: 128, g: 128, b: 128 },
  silver: { r: 192, g: 192, b: 192 },
};

// parseCssColor(str) — accepts #rgb, #rrggbb, rgb(r,g,b), rgba(r,g,b,a)
// (alpha ignored), and the NAMED_COLORS map above. Returns null — "leave
// this value alone" — for transparent/inherit/initial/currentcolor/none
// and anything else it cannot parse. Conservative by construction: an
// unrecognized value is never rewritten.
export function parseCssColor(str) {
  if (typeof str !== 'string') return null;
  const s = str.trim().toLowerCase();
  if (!s) return null;
  if (s === 'transparent' || s === 'inherit' || s === 'initial' || s === 'currentcolor' || s === 'none') return null;
  if (Object.prototype.hasOwnProperty.call(NAMED_COLORS, s)) {
    const c = NAMED_COLORS[s];
    return { r: c.r, g: c.g, b: c.b };
  }
  let m = /^#([0-9a-f]{3})$/.exec(s);
  if (m) {
    const r = m[1][0], g = m[1][1], b = m[1][2];
    return { r: parseInt(r + r, 16), g: parseInt(g + g, 16), b: parseInt(b + b, 16) };
  }
  m = /^#([0-9a-f]{6})$/.exec(s);
  if (m) {
    return {
      r: parseInt(m[1].slice(0, 2), 16),
      g: parseInt(m[1].slice(2, 4), 16),
      b: parseInt(m[1].slice(4, 6), 16),
    };
  }
  m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*[\d.]+\s*)?\)$/.exec(s);
  if (m) {
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  }
  return null;
}

// relLuminance({r,g,b}) — WCAG 2.0 G18 relative luminance.
export function relLuminance(rgb) {
  const chan = (c8) => {
    const c = c8 / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * chan(rgb.r) + 0.7152 * chan(rgb.g) + 0.0722 * chan(rgb.b);
}

// contrastRatio(a, b) — WCAG 2.0 G18 contrast ratio. Accepts either a
// parsed {r,g,b} object or a raw color string for each argument (both
// are normalized via parseCssColor internally) so callers can compare
// a working {r,g,b} value directly against a hex constant such as
// OUTLOOK_DARK_SURFACE without an extra parse step at every call site.
export function contrastRatio(a, b) {
  const rgbA = typeof a === 'string' ? parseCssColor(a) : a;
  const rgbB = typeof b === 'string' ? parseCssColor(b) : b;
  const la = relLuminance(rgbA);
  const lb = relLuminance(rgbB);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// rgbToHsl({r,g,b}) — standard conversion. h in [0,360), s and l in [0,1].
export function rgbToHsl({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0, s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn: h = ((gn - bn) / d) % 6; break;
      case gn: h = (bn - rn) / d + 2; break;
      default: h = (rn - gn) / d + 4; break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s, l };
}

// hslToRgb({h,s,l}) — standard conversion, inverse of rgbToHsl. Returns
// unrounded channel values; callers that need a final hex string go
// through toHex, which clamps and rounds.
export function hslToRgb({ h, s, l }) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rp = 0, gp = 0, bp = 0;
  if (h < 60) { rp = c; gp = x; bp = 0; }
  else if (h < 120) { rp = x; gp = c; bp = 0; }
  else if (h < 180) { rp = 0; gp = c; bp = x; }
  else if (h < 240) { rp = 0; gp = x; bp = c; }
  else if (h < 300) { rp = x; gp = 0; bp = c; }
  else { rp = c; gp = 0; bp = x; }
  return { r: (rp + m) * 255, g: (gp + m) * 255, b: (bp + m) * 255 };
}

// toHex({r,g,b}) — lowercase '#rrggbb', each channel clamped to 0-255
// and rounded.
export function toHex({ r, g, b }) {
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + ch(r) + ch(g) + ch(b);
}

// remapLightness({r,g,b}) — preserves hue and saturation; remaps HSL
// lightness with a clamped piecewise remap (Dark Reader's approach, not
// an inversion). Used for BOTH directions: a light input (L>=0.5) is
// pushed dark (background rule), a dark input (L<0.5) is pushed light
// (foreground rule) — the branch that fires depends on the input alone.
export function remapLightness(rgb) {
  const hsl = rgbToHsl(rgb);
  const l2 = hsl.l >= 0.5
    ? 0.10 + (1 - hsl.l) * 0.40   // white 1.0 -> 0.10; mid 0.5 -> 0.30
    : 0.90 - hsl.l * 0.40;        // black 0.0 -> 0.90; 0.49 -> 0.70
  return hslToRgb({ h: hsl.h, s: hsl.s, l: l2 });
}

// liftForContrast(rgb, bgHex, min) — while contrastRatio(rgb, bgHex) is
// below `min` and HSL lightness is below 0.97, raises lightness by 0.02
// and recomputes. Returns `rgb` unchanged if it already passes. The
// iteration count is hard-capped as a defensive guard against a
// non-terminating edge case (there should not be one at these step
// sizes, but the cap costs nothing and removes the possibility).
export function liftForContrast(rgb, bgHex, min) {
  const MAX_ITERATIONS = 50;
  let current = rgb;
  let iterations = 0;
  while (contrastRatio(current, bgHex) < min) {
    const hsl = rgbToHsl(current);
    if (hsl.l >= 0.97 || iterations >= MAX_ITERATIONS) break;
    current = hslToRgb({ h: hsl.h, s: hsl.s, l: Math.min(0.97, hsl.l + 0.02) });
    iterations++;
  }
  return current;
}

// OWA's real fingerprint writes data-ogsc/data-ogsb attributes storing
// the original colors alongside the repaired ones; that is deliberately
// not reproduced here (see the plan's Rejected Alternatives) — it is
// invisible to the marketer and requires tag-level parsing this string
// pass does not do. 4.5:1 is the threshold community reverse-engineering
// attributes to OWA's behavior; it approximates an unpublished,
// unversioned algorithm and should be re-checked periodically against
// caniemail.com and hteumeuleu's email-bugs repo.
export const OUTLOOK_DARK_SURFACE = '#1b1b1b';

// 'bgcolor' is deliberately excluded — it is not a valid style-attribute
// property (only a real HTML attribute), which remapInlineColors handles
// separately via its own bgcolor= regex.
export const BACKGROUND_COLOR_PROPS = ['background-color'];

export const FOREGROUND_COLOR_PROPS = ['color', 'border-color', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color'];

// remapBackgroundValue(value, isShorthand) — shared by remapDeclarations
// (background-color prop) and the bgcolor attribute replacer in
// remapInlineColors. When `isShorthand` is true (the `background` prop),
// any value that is not a single color token (e.g. `#fff url(...)
// no-repeat`) is left verbatim rather than partially rewritten — cutting
// just the color out of a multi-token shorthand would desync the
// declaration. Already-dark backgrounds (HSL lightness < 0.5) survive
// untouched: that is the whole point of this option.
export function remapBackgroundValue(value, isShorthand) {
  const trimmed = value.trim();
  if (isShorthand && /\s/.test(trimmed)) return value;
  const rgb = parseCssColor(trimmed);
  if (!rgb) return value;
  if (rgbToHsl(rgb).l < 0.5) return value;
  return toHex(remapLightness(rgb));
}

// remapForegroundValue(value) — already-light foreground colors (HSL
// lightness >= 0.5) survive untouched; dark ones are lifted via
// remapLightness and then contrast-checked against OUTLOOK_DARK_SURFACE.
export function remapForegroundValue(value) {
  const trimmed = value.trim();
  const rgb = parseCssColor(trimmed);
  if (!rgb) return value;
  if (rgbToHsl(rgb).l >= 0.5) return value;
  return toHex(liftForContrast(remapLightness(rgb), OUTLOOK_DARK_SURFACE, 4.5));
}

// remapDeclarations(decl) — operates on the contents of one `style`
// attribute (the part between the quotes). Splits on ';', dispatches
// each `prop:value` pair to the background or foreground rule by
// property name, and passes every other property through untouched.
// Reassembling with the same separators means a declaration the
// rewriter declines is byte-identical in the output — this is what
// keeps values like `transparent`, `inherit`, and font-family stacks
// containing apostrophes intact.
export function remapDeclarations(decl) {
  return decl.split(';').map((piece) => {
    const idx = piece.indexOf(':');
    if (idx === -1) return piece;
    const rawProp = piece.slice(0, idx);
    const rawValue = piece.slice(idx + 1);
    const prop = rawProp.trim().toLowerCase();
    let newValue = rawValue;
    if (prop === 'background') {
      newValue = remapBackgroundValue(rawValue, true);
    } else if (BACKGROUND_COLOR_PROPS.includes(prop)) {
      newValue = remapBackgroundValue(rawValue, false);
    } else if (FOREGROUND_COLOR_PROPS.includes(prop)) {
      newValue = remapForegroundValue(rawValue);
    }
    return rawProp + ':' + newValue;
  }).join(';');
}

// remapInlineColors(html) — the markup pass. Rewrites `style="..."`
// attribute contents and `bgcolor="..."`/`bgcolor='...'` attribute
// values; every other attribute (including href) is untouched because
// neither regex can match outside those two attribute shapes.
//
// Color literals inside MSO conditional comments (<!--[if mso]> ...
// <![endif]-->) are also rewritten by these regexes; this is inert
// because the browser treats the whole block as an HTML comment and
// never renders it.
//
// Colors declared in the compiled <style> block are NOT covered by this
// pass — today that block holds only `color: inherit` (the Apple
// data-detector override), so coverage is complete in practice. A
// future `mj-style` block adding real color declarations would silently
// escape this remap.
export function remapInlineColors(html) {
  // style="..." — DOUBLE-QUOTE ONLY, deliberately. MJML emits
  // font-family:'Helvetica Neue',... inside style attributes; a pattern
  // that also stopped at ' would truncate mid-value and corrupt the
  // markup. [^"]* cannot escape the attribute, the same boundary
  // guarantee safeAttrHtml relies on. Function replacer throughout so a
  // remapped value's `$` sequences are never treated as substitution
  // patterns.
  let out = html.replace(/style="([^"]*)"/gi, (match, decl) => 'style="' + remapDeclarations(decl) + '"');
  // bgcolor="..." / bgcolor='...' — both quote styles are safe here
  // since a color value never contains a quote.
  out = out.replace(/bgcolor=(["'])([^"']*)\1/gi, (match, quote, value) => 'bgcolor=' + quote + remapBackgroundValue(value, false) + quote);
  return out;
}

// outlookDarkTransform(html) — simulates Outlook.com / OWA's selective
// inline-color contrast repair (chosen over Outlook Windows desktop's
// full invert, which would render near-identical to the Gmail option
// and make the picker uninformative — see the surface-behavior table
// above). Light backgrounds darken, already-dark backgrounds (a navy
// brand band, a brand-colored CTA) survive untouched, dark text is
// lifted and contrast-checked against the simulated surface, and light
// text is left alone. The injected canvas rule below darkens the area
// outside the body box, which the inline remap cannot reach.
export function outlookDarkTransform(html) {
  const css = [
    '/* EB-DARKSIM outlook — preview only, never present in copied HTML */',
    'html { background-color: ' + OUTLOOK_DARK_SURFACE + ' !important; }',
  ].join('\n');
  return injectPreviewStyle(remapInlineColors(html), css);
}

// ---------------------------------------------------------------------
// Apple Mail CSS-respecting simulation (TASK-023).
//
// Apple Mail (macOS 12.4+ / iOS 13+, per caniemail's primary data file)
// is the ONLY one of the three simulated surfaces that is OPT-IN rather
// than forced: it honors the `prefers-color-scheme` media query and the
// `color-scheme` / `supported-color-schemes` meta, and does nothing on
// its own when neither is present. Mail 12 and earlier used a
// meta-tag-only mechanism and is out of scope for this simulation.
//
// Gmail and Outlook (TASK-021/022) are both "forced" clients: they
// repaint every email regardless of what the email itself declares.
// Apple Mail is the "optional dark mode" case in that taxonomy, which is
// precisely why its faithful simulation can be a no-op.
//
// This whole design rests on a premise about THIS APP's compiler:
// buildMjml() emits no dark-mode CSS today (verified: no
// prefers-color-scheme / color-scheme in the compiled output), so the
// honest simulation of "opt-in, nothing to opt into" is identity.
// Harness Section 10's drift-guard fixture asserts that premise against
// the live compiled output on every harness run — see its description
// for the remediation if it ever fails.
// ---------------------------------------------------------------------

// detectAuthorDarkScheme(html) — classifies an HTML string into one of
// three author-dark-CSS states: 'authored' (the string
// `prefers-color-scheme` appears anywhere — today only as an
// @media (prefers-color-scheme: dark) block), 'meta-only' (a
// color-scheme / supported-color-schemes signal — either as a meta name,
// or as a CSS `color-scheme:` property whose value is a recognized
// keyword (`light` / `dark` / `normal`, optionally prefixed `only`) —
// with no dark rules behind it), or 'none' (neither).
//
// BRANCH ORDER IS LOAD-BEARING: the string `prefers-color-scheme`
// contains `color-scheme` as a substring, so the 'authored' check MUST
// run before the 'meta-only' check — swapping these two branches would
// silently misclassify every authored-dark-CSS input as meta-only. Do
// not reorder.
export function detectAuthorDarkScheme(html) {
  if (/prefers-color-scheme/i.test(html)) return 'authored';
  if (/name=["']?(?:color-scheme|supported-color-schemes)/i.test(html)) return 'meta-only';
  // Requires a recognized color-scheme keyword value. Without it, ordinary
  // marketer prose ("Ask about our color-scheme: blue and white") — which
  // contains no HTML-special characters and so survives escapeHtml verbatim
  // into the compiled HTML — would flip Apple Mail out of its identity
  // pass-through into a full partial invert (FIND-SPRINT-007-14). The
  // [;{"'\s] prefix additionally keeps this from matching inside the
  // substring "prefers-color-scheme:", belt-and-braces given the authored
  // check above already short-circuits that case.
  if (/[;{"'\s]color-scheme\s*:\s*(?:only\s+)?(?:light|dark|normal)\b/i.test(html)) return 'meta-only';
  return 'none';
}

// appleMailDarkTransform(html) — see the surface-behavior comment above.
export function appleMailDarkTransform(html) {
  const scheme = detectAuthorDarkScheme(html);
  if (scheme === 'none') {
    // Identity, by design: no marker, no injected stylesheet, nothing.
    // Apple Mail does not force a transform, and this app's compiler
    // authors no dark-mode CSS to opt into, so the faithful simulation
    // is the untouched input. Injecting even the EB-DARKSIM marker here
    // would make the "renders unchanged" claim false and would break
    // the strict-identity fixture (Section 10) that pins it.
    return html;
  }
  if (scheme === 'meta-only') {
    // Apple's documented fallback when color-scheme / supported-color-schemes
    // is present but no dark rules are authored: a partial invert (light
    // backgrounds go dark, dark text goes light). remapInlineColors
    // (TASK-022) already implements exactly that transform, so it is
    // reused as-is rather than duplicated.
    return remapInlineColors(html);
  }
  // scheme === 'authored' — unreachable today (see the Section 10 drift
  // guard). Routed to the same partial-invert fallback as a conservative
  // placeholder so nothing throws if this branch is ever hit ahead of a
  // real fix.
  // TODO: the correct behavior is to honor the author's own rules by
  // unwrapping @media (prefers-color-scheme: dark) blocks into
  // unconditional CSS, rather than approximating with remapInlineColors.
  // Not implemented now — brace-balanced CSS parsing here would be
  // speculative code against a compiler that emits nothing to unwrap
  // (see the plan's Hardest Decision). The Section 10 drift guard will
  // fail loudly the moment this branch becomes reachable, which is the
  // signal to do the real implementation then.
  return remapInlineColors(html);
}

export const DARK_MODE_TRANSFORMS = { gmail: gmailDarkTransform, outlook: outlookDarkTransform, applemail: appleMailDarkTransform };

// DARK_MODE_CLIENT_NOTES — the single source of truth for what the
// preview is currently simulating. Feeds BOTH the visible #darkNote
// caption and the picker buttons' title attributes, so the two can never
// drift. Visible text is what makes this reach keyboard and screen-reader
// users: a title attribute is hover-only and loses the accessible-name
// computation to the button's own text content (FIND-SPRINT-007-19/20).
// Keys must stay in sync with DARK_MODE_TRANSFORMS — harness Section 12
// asserts that.
export const DARK_MODE_CLIENT_NOTES = {
  gmail: 'Simulating Gmail (iOS app): the whole email is inverted, then images are re-inverted so photos stay right.',
  outlook: 'Simulating Outlook.com / OWA: light backgrounds are darkened and low-contrast text is lifted; colors that are already dark are left alone.',
  applemail: 'Simulating Apple Mail: it only goes dark when the email carries its own dark-mode CSS. This email carries none, so the preview is intentionally unchanged.',
};
