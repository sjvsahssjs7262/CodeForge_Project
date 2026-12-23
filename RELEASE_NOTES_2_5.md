# CODEFORGE 2.5.0 — functional, technical and UX polish

This release improves the existing CODEFORGE workflow without changing the product concept or adding unrelated modules.

## Workspace and editor
- Added editor keyboard shortcuts: Tab/Shift+Tab indentation, Ctrl/⌘+Enter to preview or launch, and Ctrl/⌘+S to download.
- Added a preview refresh control and remount-based refresh so scripts and page state restart cleanly.
- Added clearer draft, upload, and download status feedback.
- Kept local draft restoration for single-file work and clarified that imported ZIP projects should be downloaded to preserve edits before closing the page.
- Improved small-screen editor sizing and keyboard-hint layout.

## ZIP handling and safety
- Added validation for unsafe archive paths, duplicate normalized paths, file count, compressed upload size, and total extracted size.
- Kept extraction in the browser; archive contents are not written to the server filesystem.
- Added an explicit confirmation before sending project text files to StackBlitz.
- Excludes common environment files, package-manager credentials, private-key files, and binary files from StackBlitz transfer. These files remain in the local project ZIP unless the user edits or removes them.

## Preview and visual experience
- Kept the preview in a sandboxed iframe without same-origin permission and added a no-referrer policy.
- Refined the editor, file explorer, preview toolbar, focus states, and mobile layout.
- Preserved the existing home-page identity and the single primary “ابدأ الآن” action.

## Known limits
- React/Next.js/npm projects still run through StackBlitz; CODEFORGE does not host a server-side build environment.
- ZIP projects are held in browser memory during the session; download the ZIP to preserve edits before closing or refreshing the page.
- The production build was not verified in this environment because dependency installation timed out. Confirm `npm run build` in Netlify's deploy log before treating the release as production-tested.
