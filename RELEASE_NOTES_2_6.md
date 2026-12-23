# CODEFORGE 2.6.0 — Smart Project Detection

## Functional updates
- Added project classification for static HTML, Next.js, React/Vite, React, Node/npm, Python, and unknown/general archives.
- Static HTML projects use the in-browser sandbox preview.
- React, Next.js, Vite, and npm projects can be opened in the external StackBlitz WebContainers runtime.
- Python projects and standalone `.py` files are analyzed without executing code; basic package names are extracted from `requirements.txt` and `pyproject.toml`.
- Unknown projects can be explored in the file tree and downloaded as ZIP.
- Added a clear ZIP-download action to the runtime panel.
- Expanded the upload picker to include Python and TOML files.
- Preserved the existing CODEFORGE design system and workspace UI.

## Runtime honesty and limitations
- A preview is not the same as executing the full project runtime.
- Python is analysis-only in this release.
- StackBlitz launch transfers text files only and remains external; binary assets are excluded from the transfer.
- Projects stay in browser memory until downloaded.

## Verification
- TSX transpilation/parser check passed.
- Full Next.js production build was not run because dependency installation timed out in this environment.
