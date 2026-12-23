# CODEFORGE Product Scope — 2.1.0

CODEFORGE is intentionally focused on individual browser-based web page creation.

## Current product scope
- One code input dialog.
- HTML, CSS and browser JavaScript input.
- HTML document generation.
- Sandboxed browser preview.
- Single-file HTML download.
- Local draft recovery in the same browser.
- Responsive white/pearl/silver interface.
- Public information pages and technical SEO metadata.

## Current non-goals
- Multi-user collaboration.
- User accounts and cloud project storage.
- Native language toolchains outside browser web technologies.
- Persistent application hosting or backend project execution.
- Multi-file project management.

## Next verification priorities
1. Complete a clean Netlify production build.
2. Verify the public routes and mobile layout on the deployed site.
3. Test Netlify Forms end-to-end.
4. Set the actual AdSense publisher ID and verify site connection.
5. Add the real `ads.txt` seller record after confirming the publisher ID.
7. Configure a Google-certified CMP if serving ads to regions where consent is required.


## CODEFORGE 4.0 direction
- Strengthen correctness before adding more automatic code transformations.
- Expand static accessibility, security and maintainability diagnostics while keeping findings explainable and actionable.
- Keep browser-local project storage and sandboxed preview as default privacy boundaries.
- Add automated regression tests and verify the complete Next.js production build in CI before deployment.
- Treat a real language-model integration, cloud sync, accounts and collaboration as separate product decisions; do not imply these capabilities exist in the local rule-based engine.


## CODEFORGE 4.1 — Forge Engine intelligence and quality gate
- Build a local project dependency graph for HTML, CSS, JavaScript/TypeScript imports and assets.
- Add an explainable project quality score across correctness, local references, accessibility, maintainability and size.
- Validate proposed file changes against the current snapshot, reject stale edits and sensitive paths, and block proposals that introduce static-analysis errors.
- Extend Forge AI with project-map and quality-assessment queries.
- Keep all analysis local; the quality score is heuristic and does not replace a production build, runtime tests or a language model.
