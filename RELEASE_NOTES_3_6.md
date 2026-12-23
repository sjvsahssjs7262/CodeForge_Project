# CODEFORGE 3.6.0

## Restored
- Google site verification file (`public/google18f839179369d674.html`) added back exactly as provided. The `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` meta tag was not restored; the HTML file method is enough.

## Faster
- `content-visibility:auto` on below-the-fold sections, lucide icon import optimization, AVIF/WebP image formats, compression, long-cache headers for icons.
- Ad slot reserves its space (no layout shift) and its host is DNS-prefetched.

## More robust
- `loading.tsx` skeleton and `global-error.tsx` boundary.
- Security/connection headers in `next.config.mjs`.

## Better discoverability
- FAQPage structured data, richer metadata/keywords, PWA shortcuts and scope in the manifest.
