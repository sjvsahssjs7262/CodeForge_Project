# CODEFORGE 4.2.0 — Product polish

## Experience
- Reworked small-screen navigation into an accessible, keyboard-operable menu that closes on route changes and Escape.
- Clarified the product story and primary calls to action without changing existing application routes or removing established capabilities.
- Improved responsive spacing, typography, touch targets, card consistency, focus visibility, reduced-motion behavior, and nested scrolling in the studio.

## Compatibility
- Preserved Next.js, React, TypeScript, ZIP import/export, IndexedDB storage, sandboxed preview, Forge diagnostics, learning content, Netlify Forms, and optional ad integrations.
- No client-side CSS/JavaScript workaround is used to tamper with Netlify's edge-injected Powered by Netlify badge. It must be controlled from Netlify project settings when the plan allows it.

## Verification
- A full production build could not be completed in this environment because dependency installation did not finish. Run `npm install` and `npm run check` from `frontend/` before deploying.
