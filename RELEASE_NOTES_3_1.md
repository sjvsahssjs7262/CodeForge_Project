# CODEFORGE 3.1.0 — Site-wide Polish

## Design and typography
- Arabic font (IBM Plex Sans Arabic via `next/font`, self-hosted at build time) with system fallbacks.
- Removed negative letter-spacing from Arabic headings (it broke letter joining).
- Raised many 9–11px text sizes to readable sizes and darkened low-contrast greys.
- Mobile header: CTA button replaces the cramped nav; hero actions and proof chips wrap cleanly.
- Added print styles and reduced-motion / no-hover handling.

## Consistency
- Shared `SiteHeader` / `SiteFooter` components replace five copies of the markup; all pages now use the same brand mark, nav, "open editor" CTA and footer links.
- Added a branded `error.tsx` and a 404 page with the shared layout and `noindex`.

## Accessibility
- Skip-to-content link and `id="main"` on every page; `aria-current` on the active nav link.
- Decorative icons marked `aria-hidden`; status text uses `role="status"`.
- Workspace dialog: Esc closes, click outside closes, page scroll is locked while open.
- Editor no longer traps keyboard focus: press Esc then Tab to leave (second Esc closes the dialog).

## Bug fixes
- Selecting a binary file showed a literal `\n` in the editor placeholder text; fixed.

## Content accuracy
- About, Guide, Privacy and Terms rewritten to match the real feature set (ZIP projects, IndexedDB autosave, StackBlitz launch, Netlify Forms, Adsterra/AdSense).
- Guide now ships `FAQPage` structured data.

## SEO and sharing
- Open Graph / Twitter image is now an Arabic PNG (`og-codeforge.png`); SVG images are not supported by most social platforms.
- Fixed outdated Twitter card title and manifest description; manifest starts at `/workspace`.

## Deployment
- Added HSTS, COOP and cache headers in `netlify.toml`; removed committed `tsconfig.tsbuildinfo` and ignored `*.tsbuildinfo`.

## Not verified in this environment
- `npm install` / `next build` could not be run (no network). Run `npm run check` in `frontend/` before deploying.
