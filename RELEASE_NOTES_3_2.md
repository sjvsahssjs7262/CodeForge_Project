# CODEFORGE 3.2.0 — Second polish pass

- Workspace: drag-and-drop upload; preview width switcher (full / tablet / mobile).
- Performance: StackBlitz SDK loaded lazily (preloaded for npm-style projects so the popup is not blocked); Adsterra ad scripts load only when a slot nears the viewport.
- Home: new privacy/trust section (local processing, local autosave, opt-in external run).
- Sitemap `lastModified` is now stable instead of changing on every build.
- Still unverified here: `npm run check` (no network in the authoring environment).
