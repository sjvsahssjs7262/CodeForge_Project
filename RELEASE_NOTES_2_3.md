# CODEFORGE 2.3.0

## Visual and usability refinement
- Refined the existing monochrome and silver visual identity without replacing the brand direction.
- Added a clearer header action and a closing call-to-action on the home page.
- Kept useful navigation visible on mobile and adjusted compact header spacing.
- Added visible keyboard focus states and subtle hover feedback.
- Improved workspace and upload surface consistency.

## SEO and deployment consistency
- Unified the default canonical origin across metadata, sitemap and robots with the current Netlify site URL.
- Updated page metadata and structured application feature descriptions to match the ZIP workspace and framework runtime features.
- Updated web manifest theme colors and deployment documentation.

## Preserved functionality
- ZIP project import and export, file explorer and text editing.
- HTML preview and download.
- StackBlitz runtime handoff for supported npm / React / Next.js projects.
- Existing Adsterra integration and Netlify Forms configuration.

## Build
Run `npm install` and `npm run build` from `frontend/`. Netlify uses the root `netlify.toml` configuration.
