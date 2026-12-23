# CODEFORGE 2.7.0 — Workspace refinements

- Added a clear-workspace control after importing a project, allowing the user to reset the workspace and load another project.
- Reset clears project/editor/preview state and removes the single-page local draft key.
- Upload input now resets after selection so the same file can be selected again without needing to pick a different file first.
- Refined project summary and clear control for mobile layouts.

## Verification
- Source-level checks completed for the modified component and stylesheet.
- Full Next.js production build was not completed because dependency installation timed out in this environment.
