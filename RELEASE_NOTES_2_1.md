# CODEFORGE release notes

## Visual identity
- Replaced the dark palette with a restrained white, pearl and light-silver design system.
- Added responsive layouts, updated navigation, refined spacing, typography and surface treatments.
- Added a consistent CODEFORGE mark, favicon, web manifest and social preview graphic.

## Product experience
- Removed the legacy slogans and user-facing technical warning panels identified by the owner.
- Removed duplicate calls to the same action from the home page.
- Simplified the workspace to one code-entry dialog, one create action, one preview and one download action.
- Removed the copy action, duplicate preview refresh action and extra reset controls.
- Kept browser-local draft recovery and the existing HTML/CSS/JavaScript conversion behavior.

## Content and AdSense readiness
- Added About, Guide, Privacy, Terms and Contact pages.
- Added a Netlify Forms contact form and a static form definition for deployment discovery.
- Added per-page titles/descriptions/canonicals, Open Graph metadata and SoftwareApplication/WebSite structured data.
- Added generated `robots.txt` and `sitemap.xml`.
- Added optional AdSense script injection through `NEXT_PUBLIC_ADSENSE_CLIENT_ID`.
- Added setup instructions for publisher ID, `ads.txt`, Search Console and consent requirements.

## Important verification notes
- The AdSense script remains inactive until the owner provides the actual publisher ID in Netlify.
- `ads.txt` must be created with the actual seller record from the owner's AdSense account; no placeholder was published.
- Netlify Forms must be verified with a real test submission after deployment.
- AdSense approval, search indexing and rankings are determined by Google and cannot be guaranteed by the code changes.
- A full production `next build` and live Netlify deployment must be completed before calling this release fully verified.


## ZIP project support
- Added client-side ZIP upload and extraction for multi-file web projects.
- Automatically selects `index.html` or the first HTML entry as the preview entry point.
- Inlines local CSS, JavaScript, images and referenced assets for browser preview.
- Added project file count, upload status, size/file-count safeguards, and ZIP re-download.


## CODEFORGE 2.1.2 — Multi-file project workspace
- Retained single-file upload and added ZIP project upload in the same upload control.
- Added a project file explorer with selectable files and folder-path indentation.
- Added per-file text editing for HTML, CSS, JavaScript, TypeScript, JSON, Markdown, XML, configuration and common source formats.
- Kept binary assets in the project and prevented editing them as text.
- Preview now uses the configured HTML entry file without overwriting the original source with generated preview markup.
- ZIP export preserves edits made to individual text files.
- Existing safeguards remain: 100 MB uncompressed project size and 500 files.
- Production build and browser testing still need to be run in an environment with dependencies installed.
