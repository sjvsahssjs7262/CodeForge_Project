# CODEFORGE 4.4.0 — Learn, offline and diagnostics

## Content
- 7 new Forge Learn items (3 lessons, 2 templates, 2 mini projects). All pass the built-in analyzer without warnings.
- Fixed heading-level jumps (h1 -> h3) in the landing and portfolio templates.

## Progress
- Local-only completion tracking (button on lesson pages, progress bar and badges on /learn). Hydration-safe: starts empty, loads after mount. Falls back silently if storage is blocked.
- Prev/next navigation between items of the same kind.

## Offline (PWA)
- Service worker: pages are always fetched from the network when online (no stale HTML, which matters for hydration); cached copy or `/offline.html` only when offline. Hashed `/_next/static/` assets are cache-first. Cross-origin requests (ads, StackBlitz) and Next.js RSC requests are never intercepted.
- Netlify header keeps `/sw.js` revalidated on every visit.
- Limitation: client-side navigation to a page not visited before is unavailable offline; a full load of a previously visited page works.

## Diagnostics (local, rule-based)
- iframe without title, `href="#"` placeholders, mixed content (`http://`), images without size hints, `document.write`, `innerHTML` with concatenated variables.

## Mobile
- `100dvh` fallbacks, `text-size-adjust`, `touch-action: manipulation`.

## Verification
- `lib/forge/*.ts` type-checked with TypeScript 6 (strict) and the analyzer run against every Learn item. Full `npm run check` and a production build still need to be run with dependencies installed.
- Test the service worker only on the deployed https site (it is disabled in `next dev`).
