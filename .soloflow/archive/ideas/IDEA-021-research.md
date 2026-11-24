---
id: IDEA-021-research
idea: IDEA-021
created: 2026-11-24T00:00:00Z
---

# Research Report: Copy Proof Image Button

Method notes: findings come from WebSearch/WebFetch, including reading library source on jsDelivr (context7 not used). Unverified points are marked. Nothing was prototyped in a browser.

## Library Comparison

| Library | Version (2026-11-24) | Last published | Maintenance / license | Iframe handling | CORS / image handling | Pros | Cons |
|---|---|---|---|---|---|---|---|
| modern-screenshot | 4.7.0 latest; 4.6.8 | 4.7.0 2026-04-16; 4.6.8 2026-01-26 | MIT; html-to-image fork; release every 1–3 months | `createContext` sets `ownerWindow = node.ownerDocument?.defaultView`; `getComputedStyle` calls use `ownerWindow`, so styles resolve in the iframe realm. Only `instanceof` is `RegExp`. | `fetch()` with `cache: 'force-cache'`; `fetch.bypassingCache` off by default; `fetch.placeholderImage` defaults to a 1x1 transparent PNG on failed fetch. | Self-contained ESM (`dist/index.mjs`), no bare imports. Options: `scale`, `backgroundColor`, `width`/`height`, `maximumCanvasSize`, `timeout` (30s), `font`. `domToBlob` falls back to `toDataURL`. | **Failed image fetches silently become transparent placeholders** — conflicts with "fail with humanized CORS message" unless handled. Firefox/Safari multi-draw workaround (`drawImageInterval` 100ms) adds latency. |
| html-to-image | 1.11.13 | 2025-02-14 | MIT; slowing | `cloneCSSStyle` uses **global** `window.getComputedStyle(nativeNode)` — wrong realm for iframe nodes (inference from source). Hard-coded 16384 canvas clamp. | `cacheBust` option appends query (can break CORS/signed URLs). | Mature; `getFontEmbedCSS`. | Cross-realm risk; silent fallback to empty iframe. |
| @zumer/snapdom | 3.8.3 | 2026-11-24 (~weekly) | MIT; ~8.3k stars | Cross-origin iframes are placeholders; same-origin iframe path unverified. | CORS or proxy required. | Fast; `embedFonts: 'auto'`. | Very high release churn; iframe realm behavior unverified. |
| html2canvas-pro | not evaluated | — | html2canvas fork | own renderer (no foreignObject) | — | — | not evaluated in depth |

**Pinned URLs (modern-screenshot, verified to resolve, no imports):**
- `https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs` (2026-04-16)
- `https://cdn.jsdelivr.net/npm/modern-screenshot@4.6.8/dist/index.mjs` (2026-01-26)

Library-specific notes:
- `scale: window.devicePixelRatio` (clamped, see below).
- Pass explicit `width`/`height` from `doc.documentElement.scrollHeight`; the library otherwise uses `getBoundingClientRect()`. Check whether `#preview` is auto-heighted.
- Set `backgroundColor` explicitly (dark bg in dark mode, else white) so the PNG isn't transparent.
- Decide `fetch.placeholderImage` policy: to honor "fail with humanized message", pre-check each `<img src>` with `fetch(url, {mode:'cors'})` in app code, or use a sentinel placeholder and post-check. Whether a falsy `placeholderImage` makes the library throw is unverified.
- Don't enable `fetch.bypassingCache`.

## Best Practices

**Clipboard write that survives a slow first load**
- Call `navigator.clipboard.write([new ClipboardItem({'image/png': promiseOfBlob})])` synchronously in the click handler; do the import + render inside the Promise. ([MDN ClipboardItem](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem/ClipboardItem))
- Safari rejects `write()` with NotAllowedError after an `await` from the gesture ([WebKit 244812](https://bugs.webkit.org/show_bug.cgi?id=244812)); passing a Promise value is the workaround ([WebKit 222262](https://bugs.webkit.org/show_bug.cgi?id=222262), [MacWright](https://macwright.com/2022/07/11/activation)). Chromium and Firefox accept the same form.
- Skeleton: `const blobP = (async () => { const {domToBlob} = await import(PINNED_URL); return domToBlob(doc.documentElement, opts); })(); await navigator.clipboard.write([new ClipboardItem({'image/png': blobP})]);`
- Feature-detect `typeof ClipboardItem`, `navigator.clipboard?.write`, `ClipboardItem.supports?.('image/png')`.
- A rejected blob Promise rejects `write()` with the same error — map it in the humanizer.
- Nothing may be awaited before `write()`.

**Capture**
- Pass nodes from the iframe's own document ([Mozilla 1109033](https://bugzilla.mozilla.org/show_bug.cgi?id=1109033)).
- Iframe must not be `display:none` at capture (Firefox null computed styles: [1471231](https://bugzilla.mozilla.org/show_bug.cgi?id=1471231), [795520](https://bugzilla.mozilla.org/show_bug.cgi?id=795520)).
- Wait for `contentDocument.readyState === 'complete'` and image load.
- Web fonts in foreignObject can be unreliable on first render (render twice or pre-embed font CSS). Check compiled email `<head>` for font links; email fonts are usually fallback stacks, so lower risk.

## API Documentation

- **Async Clipboard API** — secure context + transient activation. Support: Chrome 76, Edge 79, Firefox 127 (2024-06-11), Safari 13.1 ([web.dev](https://web.dev/articles/clipboard/copy-images), [Firefox 127 notes](https://www.mozilla.org/firefox/127.0/releasenotes)). `ClipboardItem()` Baseline 2025. Firefox writes only text/plain, text/html, image/png. Docs: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write
- **modern-screenshot** — `domToBlob`, `domToCanvas`, `domToPng`; options per [index.d.ts](https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.d.ts). Docs: https://github.com/qq15725/modern-screenshot

## Prior Art

- modern-screenshot `cloneIframe` clones `contentDocument.body` when accessible, else empty `cloneNode(false)` — sandboxed partner iframe would yield a blank frame (supports hiding the button in partner mode).
- html-to-image `cloneIFrameElement` swallows access errors → blank result.
- Community iframe-capture pattern: wait for load, pass an element from `contentDocument` ([positioniseverything](https://www.positioniseverything.net/how-to-capture-an-iframe-with-html2canvas/), [cssscript snapDOM](https://www.cssscript.com/dom-to-image-capture/)) — weak evidence.
- [Pico issue 6](https://www.github.com/rsify/pico/issues/6): `instanceof` against top-window globals broke iframe capture; no equivalent in modern-screenshot source.

## Answered Questions

- **Q1 partner mode:** user chose hide/disable; supported by evidence (blank iframe clone, no error).
- **Q2 library:** modern-screenshot 4.7.0 at the pinned URL above. Dynamic `import()` can't use SRI — pin exact version.
- **Q3 CORS:** decision stands, but foreignObject libraries rarely taint the canvas; failed images are silently replaced. Explicit failure requires app-side image pre-checks or a placeholder sentinel.
- **Q4 error surface:** no external input needed.
- **Q5 scale:** `scale` supported; clamp advised. `maximumCanvasSize` compares each dimension, not area, so area clamp must be app-side.
- **Q6 no ClipboardItem:** humanized error is fine; only old browsers affected.

## Validated Assumptions

- **Dark mode captured (medium → medium-high):** computed styles of rendered DOM are copied; `prefers-color-scheme` rules would follow the OS, not the toggle — none found in `js/editor.js`. Pseudo-elements copied.
- **Table/MJML fidelity (medium):** no email-specific evidence; foreignObject uses the browser's own layout, `bgcolor` maps to computed background. CSS counters not cloned. Needs prototype.
- **Full-height via scrollHeight (medium):** explicit `width`/`height` supported; unconfirmed in browser.
- **Image CORS `*` (medium):** no new evidence; non-CORS hosts fall back to placeholder.
- **Golden snapshots unaffected (low):** codebase question; working tree baseline not clean.

## Canvas Size Limits

- Chrome/Edge: ~32,767 px per side, ~268,435,456 px area ([pqina](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/), approximate).
- iOS Safari: historically 16,777,216 px area ([WebKit 145998](https://bugs.webkit.org/show_bug.cgi?id=145998)); doubling proposal ([271002](https://bugs.webkit.org/show_bug.cgi?id=271002)) unconfirmed. Desktop Safari limits not found.
- Example: 600px email at DPR 3 = 1800px wide; Chrome area cap allows ~149k CSS px height. Typical 3–8k px newsletters at DPR 2–3 are 3.6M–43M px.
- Suggested clamp: `scale = max(1, min(dpr, 16384 / cssHeight, sqrt(268e6 / (cssW*cssH))))`, stricter area cap for Safari, plus humanized "image too large" for blank output (SVG/data-URL decode limits too).

## Risks

- Silent placeholder substitution hides missing images (conflicts with chosen failure behavior).
- foreignObject first-render quirks (fonts; Safari/Firefox multi-draw).
- Safari activation: `write()` must be synchronous with Promise-valued ClipboardItem.
- Canvas limits, strictest on iOS Safari.
- Maintenance: modern-screenshot last release 7 months ago; html-to-image 1 release in 21 months; snapdom very high churn.
- All MIT. No SRI on dynamic import; CDN/offline failure needs humanized message.
- html-to-image realm bug class.
- Capture must not run while preview iframe is `display:none`.

## Recommendation

1. **Library:** modern-screenshot, pin `https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs` (fallback 4.6.8). Capture an element from `iframe.contentDocument` (prototype `documentElement` vs `body`).
2. **Options:** `scale: clampedDpr`, explicit `backgroundColor`, `width`/`height` from scroll dimensions, `bypassingCache` off, early `placeholderImage` policy (pre-check images or detect placeholders).
3. **Clipboard:** synchronous `navigator.clipboard.write` with Promise-valued `ClipboardItem`; feature-detect; map rejections in humanizer.
4. **Clamp:** scale clamp above with conservative Safari area cap.
5. **Prototype before locking refinement:** (a) 3–4 brand templates incl. dark + mobile vs live preview; (b) long newsletter for height/Safari limits; (c) missing-CORS image: throw vs silent replace; (d) Firefox/Safari cold-load first-click timing.
6. **Codebase-only questions:** golden snapshot churn, exact `applyDarkMode` mechanism, whether `#preview` is auto-heighted, fonts loaded by compiled email.

Sources: [modern-screenshot repo](https://github.com/qq15725/modern-screenshot), [4.6.8 ESM](https://cdn.jsdelivr.net/npm/modern-screenshot@4.6.8/dist/index.mjs), [4.7.0 ESM](https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs), [4.7.0 types](https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.d.ts), [deps.dev modern-screenshot](https://api.deps.dev/v3/systems/npm/packages/modern-screenshot), [deps.dev snapdom](https://api.deps.dev/v3/systems/npm/packages/%40zumer%2Fsnapdom), [deps.dev html-to-image](https://api.deps.dev/v3/systems/npm/packages/html-to-image), [html-to-image clone-node.js](https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/es/clone-node.js), [html-to-image util.js](https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/es/util.js), [snapdom repo](https://github.com/zumerlab/snapdom), [MDN ClipboardItem](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem/ClipboardItem), [MDN Clipboard.write](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write), [web.dev copy images](https://web.dev/articles/clipboard/copy-images), [WebKit 244812](https://bugs.webkit.org/show_bug.cgi?id=244812), [WebKit 222262](https://bugs.webkit.org/show_bug.cgi?id=222262), [MacWright](https://macwright.com/2022/07/11/activation), [Firefox 127 notes](https://www.mozilla.org/firefox/127.0/releasenotes), [pqina canvas limits](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/), [WebKit 145998](https://bugs.webkit.org/show_bug.cgi?id=145998), [WebKit 271002](https://bugs.webkit.org/show_bug.cgi?id=271002), [Mozilla 1109033](https://bugzilla.mozilla.org/show_bug.cgi?id=1109033).
