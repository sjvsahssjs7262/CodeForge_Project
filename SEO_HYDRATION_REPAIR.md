# CODEFORGE — SEO and Hydration repair notes

This patch is based on the supplied CODEFORGE 4.2.0 source archive.

## Changes included

- Corrected `SITE_URL` to `https://codeforgetenthousand.netlify.app`, matching the production URL supplied for this repair. Confirm this is the site's primary Netlify domain before deployment.
- Removed the broad `/workspace` disallow. The workspace routes now remain crawlable so Google can fetch Next.js RSC resources and read their `noindex,follow` metadata; private utility routes remain disallowed.
- Marked `/studio` as `noindex,follow` and removed it from the sitemap because it is an application workspace rather than a public landing page.
- Changed `MotionInit` to use `useEffect`; its DOM animation setup does not need a layout effect.
- Added a hydration-stable copyright year component. The server and first client render both start with 2026; the browser updates the year after mount.

## Important limitation

The supplied source archive does not contain the Search Console live-test trace, browser console stack traces, or source maps. Therefore the patch addresses confirmed configuration defects and removes a few avoidable hydration-risk patterns, but it cannot prove that these changes alone explain every React #418/#423 error. A production build and a real-browser reproduction are still required.

## Deploy

1. Confirm `frontend/lib/site.ts` matches the exact primary domain configured in Netlify.
2. From the project root, run `cd frontend && npm ci && npm run check` if a lockfile is present. This archive currently has no package lock; do not run `npm ci` until one is generated and committed. Use `npm install` to resolve dependencies, then run `npm run check`.
3. Push the patched project to the Git repository connected to Netlify, or deploy it using the site's normal Netlify workflow. Keep the configured base directory `frontend`, build command `npm run build`, publish directory `.next`, and `@netlify/plugin-nextjs` plugin.
4. Wait for the production deploy to succeed. Do not treat a local static check as proof that the Netlify deploy succeeded.

## Verify

- Open `/robots.txt`. Confirm `/workspace` is not disallowed and the intended private utility routes remain disallowed.
- Open `/sitemap.xml`. Confirm its URLs use the primary domain and `/studio` is absent.
- Inspect `/` and `/learn` and confirm their canonical URLs use the primary domain.
- In Search Console, run Live URL Test on `/`. Open View Tested Page and inspect both HTML and screenshot. Confirm there are no hydration errors and the key page content is rendered.
- Run Live URL Test on `/workspace` and `/workspace/classic`. Confirm their RSC resources load and the rendered HTML contains `noindex,follow`.
- Recheck the two exact RSC requests in the Page resources panel. They should no longer be blocked by the site's robots rules.
- For React #418/#423, reproduce in a clean browser profile with extensions disabled, collect the full console message and component stack, and compare server HTML with the first client render. Do not use `suppressHydrationWarning` as a blanket fix.
