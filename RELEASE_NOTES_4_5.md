# CODEFORGE 4.5.0 — Sitemap integrity and release polish

## SEO and deployment
- Preserve the existing Next.js `sitemap.xml` generator without changing its route or URL set.
- Generate `public/sitemap-capa.xml` and the exported `out/sitemap-capa.xml` as byte-for-byte copies of the generated `out/sitemap.xml`.
- Keep the alternate sitemap synchronized automatically on every production build.
- Extend static-export verification to require both sitemap files, verify exact content parity, and check that sitemap URLs are unique and remain under the configured site URL.

## Compatibility
- No new runtime dependencies.
- No change to the existing sitemap route, robots.txt policy, or application data.
