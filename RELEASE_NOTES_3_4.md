# CODEFORGE 3.4.0

- Dark mode: all 162 colours in globals.css are now CSS variables (light values unchanged, dark values lightness-inverted). Follows the system setting by default; a header toggle stores the choice in localStorage; an inline head script prevents a flash on load. Preview iframe stays white so user pages render as authored.
- Home: FAQ accordion (shared data in `lib/faq.ts`, also used by the Guide and its FAQPage schema).
- Workspace: "start with a ready example" button in the empty editor; theme toggle in header.
- PWA/sharing: PNG icons (180/192/512) + apple-touch-icon, manifest updated; theme-color per scheme.
- Fixes: hero code sample no longer mirrored in RTL; header CTA/footer CTA no longer wrap; spacing before the trust section.
- Verified by rendering pages through a small SSR shim and screenshotting light/dark at desktop and mobile (no horizontal overflow). Not verified: `next build` and client-side behaviour (no network here).
