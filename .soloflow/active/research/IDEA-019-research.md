---
id: IDEA-019-research
idea: IDEA-019
created: 2026-11-10T00:00:00Z
---

# Research Report: Vendor the three runtime libraries

Method note: only the WebFetch and WebSearch tools were available. I could not download files or compute hashes. "Verified" below means I fetched the URL and read the content. WebFetch summarises pages through a small model and truncates large files (the mjml files are about 1.25 MB). Where I only saw the head and tail, I say so. Nothing here has been run in a browser.

## 1. mjml-browser 4.15.3: how to make it importable (highest priority)

### 1.1 What the npm package ships (verified)

File list, from https://data.jsdelivr.com/v1/packages/npm/mjml-browser@4.15.3?structure=flat:

| File | Bytes |
|---|---|
| /lib/index.js | 1,277,502 |
| /LICENSE.md | 1,095 |
| /package.json | 1,059 |
| /README.md | 410 |

- The package has exactly 4 files.
- It ships no combined third-party licence file and no source map.
- `package.json`, from https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/package.json:
  - `"main": "lib/index.js"`, `"files": ["lib"]`, `"license": "MIT"`.
  - There is no `module`, `browser`, `exports` or `type` field.
  - There is no `dependencies` field; the dependencies are inlined in the bundle.
  - It builds with webpack 4 plus uglify (`"build": "webpack"`).
- `lib/index.js` is the single self-contained browser bundle (verified from https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/lib/index.js; I read the head and tail, not all 1.25 MB).
  - It is a webpack UMD, not ESM. It begins `!function webpackUniversalModuleDefinition(e,t){`.
  - The wrapper branches on CommonJS `module.exports`, then AMD `define.amd`, then a plain global.
  - It is invoked with `window` as the root.
  - Loaded by a classic `<script>`, `module` and `define` are absent, so it assigns **`window.mjml`**.
  - It ends with the webpack bootstrap `__webpack_require__(__webpack_require__.s=241)` and `});`, with no sourceMappingURL.
  - It has no `import` or `export` statements, so `import x from './lib/index.js'` from a native ES module will not work. It has no default export, and a bare file import gives no usable binding.
- What `window.mjml` is exactly (the function itself, or an object with `.default`) I did not determine. The esm.sh tail (section 2) handles both with `Wr.default ?? Wr`, so the import site should do the same.

### 1.2 What https://esm.sh/mjml-browser@4.15.3 returns (verified, as fetched by a non-browser client)

- https://esm.sh/mjml-browser@4.15.3 is a thin 3-line module. It re-exports `export * from "/mjml-browser@4.15.3/es2022/mjml-browser.mjs";` and `export { default } from` the same path. That is the only sub-request.
- https://esm.sh/mjml-browser@4.15.3/es2022/mjml-browser.mjs is the real module.
  - It is about 1,251,266 characters.
  - It starts `/* esm.sh - mjml-browser@4.15.3 */` and has esbuild interop helpers (`var Ds=Object.create...`).
  - It contains the entire npm UMD bundle, re-minified by esbuild.
  - The package's inlined webpack modules are kept. The ones I identified are a `process` shim, a `Buffer` implementation, and an `fs` stub that returns null and logs "fs should not be used in browser build".
  - It still calls the UMD as `(function(ke,Le){...})(window, function(){...})`.
  - It ends `var Wr=Fs(Lo()),Hs=Wr.default??Wr;export{Hs as default};` then `//# sourceMappingURL=mjml-browser.mjs.map`.
  - **No `import` statements or `import()` calls appeared** in the first 100k characters or in the tail. I did not read the middle 1.15 MB, but esm.sh imports always sit at the top of the file. So it is self-contained: one file, no `node` polyfill URLs, no dependency sub-requests.
  - The default export is the only export (plus `export *` from the wrapper, which adds nothing).
- esm.sh already offers a one-file variant (verified):
  - https://esm.sh/mjml-browser@4.15.3?bundle and https://esm.sh/mjml-browser@4.15.3?standalone both return a 3-line wrapper pointing at https://esm.sh/mjml-browser@4.15.3/es2022/mjml-browser.bundle.mjs.
  - That file is about 1,252,572 characters and its tail is `export{Hs as default};` then `//# sourceMappingURL=mjml-browser.bundle.mjs.map`. No imports were seen.
  - It is effectively the same content as the non-bundle `.mjs`. The two files differ in size by about 1.3k characters; I did not diff them.
- The esm.sh README (https://github.com/esm-dev/esm.sh/blob/main/README.md) documents `?standalone` (packs the module and its external deps into one file), `?bundle=false`, and `?target=` (es2015 through es2024, esnext, deno, node). It says that without `?target`, esm.sh picks the target from the **User-Agent**.
- Caveat, unverified: my fetches got `es2022`. A real Edge or Chrome UA could be routed to a different target such as `es2022` or `esnext`. The esm.sh build for the app's current URL could therefore differ slightly from what I saw. To save the exact bytes the app runs today, the implementer should fetch with `?target=es2022` explicitly, or capture the file from the browser Network tab. Treat this as a hash-compare step, not a given.

### 1.3 Approaches

**A. Package's own `lib/index.js` as a classic script, read from a global.** Not an ES-module import.
- Import sites: add `<script src="js/vendor/mjml-browser.js">` in `<head>` next to Quill and Handlebars. The three modules drop the import line and use `const mjml2html = window.mjml.default ?? window.mjml;`.
- That global read would have to be repeated in three modules, or placed in one shared module.
- Code executed: the same webpack bundle, but not byte-for-byte what the app runs today, because esm.sh re-minified it with esbuild. It is the same logic from the same source, with `window` as root in both cases. This is inference.
- Risks:
  - `js/dev/harness.js` is lazily `import()`ed. It needs the global to exist by then. That is fine, since `<head>` scripts run first.
  - Any non-browser caller of `compile.js` or similar (node tests) would not see `window.mjml`.
  - It adds a global.
- Source: https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/lib/index.js (verified head and tail).

**B. Save the esm.sh ESM output as local file(s).**
- Save https://esm.sh/mjml-browser@4.15.3/es2022/mjml-browser.mjs (or the `.bundle.mjs`) as `js/vendor/mjml-browser.mjs` and import it as `import mjml2html from './vendor/mjml-browser.mjs';` (path relative to each importing module; `../vendor/` from `js/dev/`).
- Why it is a single file: the thin wrapper only re-exports the real module, which has no imports. Save only the real module, not the wrapper, and do not keep the wrapper's absolute `/mjml-browser@4.15.3/...` path.
- Strip or keep the trailing `//# sourceMappingURL=mjml-browser.mjs.map` line:
  - Leaving it makes DevTools request a missing `.map` file only when DevTools is open (harmless offline).
  - Stripping it changes the hash relative to the CDN bytes.
  - Pick one and record it in the manifest.
- Code executed: the same code the app runs today, assuming the saved target matches (see 1.2 caveat). This is the only option that can be byte-identical to today's served file.
- Risks:
  - The file is 1.25 MB, committed as one minified line.
  - The esm.sh build shape could change if you ever re-fetch, but there is no refresh script, so that is out of scope.
  - It is not the npm artefact, so provenance is "esm.sh build output of npm 4.15.3". The manifest's source URL should be the exact esm.sh path used.
  - The file needs `.mjs` or `.js` served as a JavaScript MIME type. `golden.mjs` already serves both.
  - Import sites change only in the specifier.

**C. Tiny local ESM wrapper re-exporting a UMD global.**
- Load `lib/index.js` by classic script, then add `js/vendor/mjml-browser.mjs` containing `export default window.mjml.default ?? window.mjml;`. Import sites become relative imports of that wrapper.
- Import sites look like B, but there are two files.
- Code executed: as A (npm UMD, not the esbuild-rewrapped copy).
- Risks:
  - The wrapper depends on the `<script>` having run first, so any consumer that imports it without the script tag fails.
  - The wrapper is not a vendored file (hand-written), so it is outside the manifest hash check or needs its own entry.
  - It gives a nicer ES-module surface than A.

**Recommendation: B.**
- It keeps the three import lines nearly identical (only the specifier changes).
- It runs the exact file the app runs today, which is the only way to meet "byte-identical compiled output" with strong evidence.
- It needs no load-order coupling or global, and it is one hashable file.
- A or C are acceptable fallbacks if provenance from the npm tarball matters more than matching today's build.
- A hash comparison of the saved esm.sh file against what Edge receives from the current URL, plus the golden check, is the verification step. Both are unrun.

### 1.4 Known problems running mjml-browser locally with no internet

- **`mj-include` is ignored** in the browser build. README, verified: https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/README.md. Also `.mjmlconfig` and custom components do not work. The behaviour is the same as today.
- **`fs` stub:** the bundle replaces `fs` with a null-returning stub that logs a console message (verified in the esm.sh file). It is not a runtime fetch.
- **No runtime network fetch observed.** The only URLs seen in the head are Google Fonts `<link>` strings in MJML's default font config. These are emitted into the compiled email HTML as data, not fetched by the library. That fits the idea's out-of-scope note on Google Fonts. I only scanned about the first 100k characters for `fetch`/`XMLHttpRequest` usage, so a negative over the whole file is not verified.
- **Load-time globals:** the wrapper takes `window` as the root and the global-object shim falls back to `window`. There is no `document` at load that I saw (partial scan). It is a browser-only bundle and will not load in plain Node without a `window`. That is relevant only if a node test imports it.
- No esm.sh-specific bug reports were found in a web search (https://www.npmjs.com/package/mjml-browser and similar). That is an absence of evidence only.

## 2. Library Comparison

### Slice 2 (mjml-browser), options only

| Library | Version | Last updated | Pros | Cons |
|---|---|---|---|---|
| mjml-browser (npm UMD `lib/index.js`) | 4.15.3 | n/a | Official npm artefact, 1,277,502 bytes, MIT | UMD only, global `mjml`, no ESM export |
| esm.sh es2022 build of the same | 4.15.3 | n/a | Real default-export ESM, no sub-requests, matches today's app | Third-party-built artefact, UA-dependent target |
| mjml4-in-browser, mjml-web | n/a | n/a | Exist as alternatives | Third-party, may lag releases; not researched further, out of scope (no version change) |

Recommendation: see 1.3 (B).

### Slices 1, 3, 4: no library choice needed

The libraries are fixed by the user's decisions.

## 3. Quill 2.0.3 vendoring details

File list for quill@2.0.3 from https://data.jsdelivr.com/v1/packages/npm/quill@2.0.3?structure=flat (verified):

- Under `/dist`:
  - `quill.js` 209,274 bytes, with `quill.js.map` 879,120 bytes and `quill.js.LICENSE.txt` 159 bytes.
  - `quill.snow.css` 24,606 bytes, with `quill.snow.css.map` 21,255 bytes.
  - `quill.core.js` 156,411 bytes (no theme), `quill.core.css`, `quill.bubble.css`.
- `/LICENSE` is at the package root, 1,561 bytes.

Confirmed:

- `dist/quill.js` and `dist/quill.snow.css` are the right pair. `quill.js` includes the snow and bubble themes (its module map lists `themes/snow`) and all formats and modules. I did not verify beyond the module-registry text.
- `quill.js` does set the global. Its UMD wrapper contains `exports.Quill=e():t.Quill=e()`, with `self` as root. A classic script sets `window.Quill`.
- `quill.js` begins `/*! For license information please see quill.js.LICENSE.txt */` and ends `//# sourceMappingURL=quill.js.map`. So **the minified file does not carry the licence text inline**; it points to a separate `quill.js.LICENSE.txt`.
- `quill.js.LICENSE.txt` is only the copyright lines: "Quill Editor v2.0.3, https://quilljs.com, Copyright (c) 2017-2024, Slab, Copyright (c) 2014, Jason Chen, Copyright (c) 2013, salesforce.com". It is not the licence terms (verified: https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js.LICENSE.txt).
- Implication for the idea's decision "banners stay in the files": for Quill the banner is a pointer. Also vendor `quill.js.LICENSE.txt` (159 bytes) so the pointer is not dangling, and put the full BSD text from `/LICENSE` in the vendor LICENSES note.
- `quill.snow.css` has no `url()`, no `@import`, no `@font-face`. Fonts are named system families only (verified). Its last line is `/*# sourceMappingURL=quill.snow.css.map*/`.
- Source maps: both files end with a relative sourceMappingURL. These only load when DevTools is open and fail quietly if the `.map` is absent. Whether to also vendor the maps (about 900 KB for the JS map) is a choice for the refiner. Not vendoring them is the normal, no-risk path. This does not affect output.
- Dist files reference no other runtime file (no fonts, images, or chunks). Verified for the CSS and the JS head and tail; the middle of `quill.js` was not read in full.

## 4. Licences (verified by fetch)

| Library | Licence | Copyright line | What must accompany a copy |
|---|---|---|---|
| Quill 2.0.3 | BSD 3-Clause | Copyright (c) 2017-2024 Slab; 2014 Jason Chen; 2013 salesforce.com | Clause 2: binary redistribution must reproduce the copyright notice, conditions and disclaimer "in the documentation and/or other materials provided with the distribution". Clause 1 for source copies. Full text: https://cdn.jsdelivr.net/npm/quill@2.0.3/LICENSE |
| Handlebars 4.7.8 | MIT | Copyright (C) 2011-2019 by Yehuda Katz | Copyright notice and permission notice in all copies. The min.js banner already contains the full MIT text and the `handlebars v4.7.8` line (https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.min.js). Licence: https://cdn.jsdelivr.net/npm/handlebars@4.7.8/LICENSE. No sourceMappingURL at the end of the file. |
| mjml-browser 4.15.3 | MIT | Copyright (c) 2016 Mailjet SAS, https://mjml.io | Copyright and permission notice. Text: https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/LICENSE.md |

- **mjml-browser bundles many third-party dependencies, but the package ships no combined third-party licence file.** There are 4 files and `LICENSE.md` does not mention third-party licences (verified). The esm.sh build starts with a plain `/* esm.sh - mjml-browser@4.15.3 */` comment and no licence banner (only the head was read).
- The bundle inlines a Buffer shim, a process shim, an HTML parser, a CSS minifier and a URL parser, among others. Their licences (typically MIT or BSD) are not reproduced in the package. I did not enumerate them, so the licence compatibility of those inlined dependencies is not verified. The upstream repo https://github.com/mjmlio/mjml (not fetched) is where per-package licences would be checked.
- All three primary licences are permissive. Committing copies to a private repo with the licence text kept is consistent with their terms. I am not a lawyer; for client-facing work, a quick review of the inlined-dependency licences is the one open item.

## 5. Best Practices

- **Classic-script load order:** Quill and Handlebars both use the UMD-to-global pattern, so their `<script src>` order and placement in `<head>` is preserved by pointing the tags at local paths. Verified for Quill (`t.Quill=e()` with `self`). Handlebars UMD ends `a.exports=b["default"]}])});`, a standard webpack UMD; I did not verify the global name from the fetched text, but it is the library's well-known `Handlebars` global.
- **Vendoring with a hash manifest:** the common pattern is a committed folder of files, a lock or manifest recording version and digest per file, and a check step. Examples are unpm (https://docs.rs/crate/unpm/latest/source/README.md; has a `check` command, no node_modules, no runtime CDN), pyesm (https://pypi.org/project/pyesm/0.3.5/; lock file with sha384 per file) and vendurl (https://unpkg.com/vendurl@0.3.0/README.md). These are small and new tools, so they are examples, not endorsements.
- **Why vendor:** https://four.htmx.org/essays/vendoring argues for copying source into the project. It also notes that transitive dependencies make this harder. That does not apply here: all three files are single self-contained bundles.
- **Subresource Integrity (SRI) as a complement:** SRI lets the browser check a script against an expected hash before executing it (https://specification.website/spec/security/subresource-integrity/, https://posthog.com/docs/libraries/js/security). It would protect only CDN loads. For same-origin local files its value is small, since the hash would sit in the same repo as the file. The `node --test` manifest check covers the same ground earlier. SRI `integrity` on a local `<script>` works but needs the hash repeated in `index.html`; the manifest already holds it. This is my reasoning, not a sourced claim.
- SHA-256 is what the user decided. SRI uses sha256, sha384 or sha512, so a manifest with sha256 values could be reused for SRI later.
- `node:crypto` `createHash('sha256')` is available offline in `node --test`, so the check needs no dependencies. Inference, standard Node API.

## 6. API Documentation

No external service APIs. Everything loaded after vendoring is local. mjml-browser exposes `mjml2html(mjmlString, options)` (https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/README.md), the same as the `mjml` package, minus `mj-include`.

## 7. Prior Art

- **Source:** https://www.skypack.dev/view/mjml4-in-browser and https://cdn.jsdelivr.net/npm/mjml4-in-browser@1.1.2/README.md. **Approach:** mocks Node modules to make MJML 4 run in a browser. **Relevance:** an alternative bundle, not used here; the user's decision keeps mjml-browser 4.15.3.
- **Source:** https://advancedweb.hu/frontend-dependencies-without-tools/. **Approach:** frontend dependencies without a build tool (copy dist files, ES modules). **Relevance:** general support for committing dist files directly. I saw only the title in search results, not the page.
- **Source:** the esm.sh output itself. **Approach:** esm.sh wraps a CJS or UMD package into one ESM file with a default export, which is exactly option B's artefact. **Relevance:** it shows the "saved esm.sh ESM output" is a single file here.

## 8. Answered Questions

- **Q:** How is mjml-browser 4.15.3 vendored as something a native ES module can import with no build step?
  **A:** Recommended: save the real esm.sh module `https://esm.sh/mjml-browser@4.15.3/es2022/mjml-browser.mjs` as one local file (or the `.bundle.mjs`) and import it by relative path. The npm package itself ships only a UMD `lib/index.js` (global `window.mjml`, no ESM export), usable by classic script plus a read from the global. See section 1.
  **Source:** URLs in section 1.
- **Q:** Where do the vendored files live? / Does a large vendored file break the drift guard? / Where does the manifest live? / Which Quill version? / Licence notices? / Mac bundle and handoff?
  **A:** Decided by the user; nothing external to add. External input relevant to carrying them out: for Quill, vendor `quill.js.LICENSE.txt` as well as the BSD text (section 3). The mjml `.mjs` is about 1.25 MB on one line, so the harness crawl exclusion matters. I did not inspect the harness code.
- **Q (additional, MIME):** Which extensions need serving?
  **A:** `.js`, `.mjs`, `.css`, `.json` are in the golden.mjs MIME table as described in the idea. A `.map` or `.txt` file would be `application/octet-stream` or plain, which is harmless for source maps and licence notes. `.mjs` loaded as an ES module needs a JavaScript MIME type, which is already served (per the idea's description; not re-checked).

## 9. Validated Assumptions

- **Golden snapshots stay byte-identical if the vendored mjml-browser is the same code esm.sh serves.** Evidence: the esm.sh module is the npm UMD bundle re-minified by esbuild and wrapped (sections 1.1, 1.2). Option B saves exactly the esm.sh file, so code is identical if the saved bytes match what Edge receives. There is no evidence for or against a UA-dependent difference. Updated confidence: medium (higher if hash-compared). The golden baseline itself is still unconfirmed in the idea.
- **A usable self-contained mjml-browser build exists that native ES modules can import without a bundler.** Evidence: yes, the esm.sh single-file `.mjs` or `.bundle.mjs` with a default export and no imports; the npm file alone is UMD and cannot be imported. Updated confidence: high, for the esm.sh file.
- **Self-hosted copy of the same build gives identical MJML output to the CDN-served one.** Evidence: no known mechanism for a difference when the bytes are identical; mjml-browser has no runtime fetch that I saw. The `fs` stub, `process` shim and Buffer shim are inlined. No contradicting source found. Updated confidence: high for identical bytes, medium for a re-minified or UMD variant. No direct evidence was found beyond reasoning.
- **App, harness and golden check can run offline once the three libraries are local.** Evidence: Quill CSS has no external references; mjml-browser showed no network fetches in the portion read; `mj-include` is disabled so no includes are fetched. No evidence on the harness or golden.mjs code. Updated confidence: medium.
- **Committing the three libraries is licence-compatible.** Evidence: MIT, MIT and BSD-3-Clause (section 4). The inlined third-party licences in the mjml bundle are unchecked. Updated confidence: high for the three named licences, medium overall.
- **Quill and Handlebars work as local classic scripts.** Evidence: Quill's UMD sets `window.Quill` (verified); Handlebars is a standard UMD min.js. Updated confidence: high.
- **testdata-asts.json "captured via jsdelivr" note is a provenance string.** No external evidence applies; it is a scope decision. Remains unvalidated externally.

## 10. Risks

- **UA-dependent esm.sh output.** esm.sh chooses the build target from the User-Agent (README). The file saved from a non-browser fetch might differ from what Edge gets today. Mitigation: fetch with an explicit `?target=` and hash-compare against the Network tab capture, then run the golden check.
- **Trailing `sourceMappingURL` comments** in the esm.sh `.mjs` and in Quill's JS and CSS point to files not committed. This only produces DevTools warnings. Stripping them changes hashes versus the CDN bytes.
- **Quill's `quill.js` points to `quill.js.LICENSE.txt`.** Omitting that file leaves the banner pointing nowhere; include it (section 3).
- **mjml-browser has no third-party licence file**, and its esbuild-built esm.sh copy has no licence banner, so the "banner stays in the file" decision gives little for this library. The LICENSES note must carry the Mailjet MIT text.
- **mjml-browser is a 1.25 MB single-line file.** Diffs are unreadable, and any editor, formatter or `.gitattributes` autocrlf setting could change its bytes. The manifest hash check will catch that. Consider the repo's line-ending settings (not inspected).
- **UMD global fallback (approaches A and C)** depends on `window.mjml` being either the function or an object with `.default`. This was not determined from the source; the esm.sh tail uses `.default ?? obj`.
- **License of inlined dependencies in mjml-browser** was not enumerated.
- Nothing deprecated or security-flagged was found for the three pinned versions in this research. I did not search the security advisory databases specifically.

Sources:
- https://data.jsdelivr.com/v1/packages/npm/mjml-browser@4.15.3?structure=flat
- https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/package.json
- https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/lib/index.js
- https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/README.md
- https://cdn.jsdelivr.net/npm/mjml-browser@4.15.3/LICENSE.md
- https://esm.sh/mjml-browser@4.15.3
- https://esm.sh/mjml-browser@4.15.3?bundle
- https://esm.sh/mjml-browser@4.15.3?standalone
- https://esm.sh/mjml-browser@4.15.3/es2022/mjml-browser.mjs
- https://esm.sh/mjml-browser@4.15.3/es2022/mjml-browser.bundle.mjs
- https://github.com/esm-dev/esm.sh/blob/main/README.md
- https://data.jsdelivr.com/v1/packages/npm/quill@2.0.3?structure=flat
- https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js
- https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css
- https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js.LICENSE.txt
- https://cdn.jsdelivr.net/npm/quill@2.0.3/LICENSE
- https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.min.js
- https://cdn.jsdelivr.net/npm/handlebars@4.7.8/LICENSE
- https://www.npmjs.com/package/mjml-browser
- https://docs.rs/crate/unpm/latest/source/README.md
- https://pypi.org/project/pyesm/0.3.5/
- https://four.htmx.org/essays/vendoring
- https://specification.website/spec/security/subresource-integrity/
- https://posthog.com/docs/libraries/js/security
