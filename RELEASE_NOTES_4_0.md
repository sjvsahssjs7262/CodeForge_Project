# CODEFORGE 4.0.0 — Quality, Safety & Reliability

## Analysis and accessibility
- Added static diagnostics for form controls without accessible labels, buttons and links without accessible names, skipped heading levels, and `target="_blank"` links missing `noopener`.
- Kept existing diagnostics for HTML structure, missing assets, duplicate IDs, images without alt text, CSS/JS structure and JSON validity.

## Safer source utilities
- Reworked JavaScript comment removal to preserve quoted strings, template literals, regular-expression literals, division operators and line positions.
- Changed JavaScript cleanup to preserve whitespace and line breaks rather than claiming unsafe aggressive minification.
- Protected JavaScript literals during indentation formatting.
- Reworked CSS whitespace/comment cleanup so quoted content and whitespace inside strings are preserved.
- Made JSON-to-CSV reject null, primitive and nested-array rows with a clear validation message.
- Changed Base64 encoding to process large UTF-8 input in bounded chunks instead of spreading the entire byte array into one call.

## Verification
- TypeScript strict check passed for the dependency-free Forge core, analyzer and tools modules.
- Runtime smoke tests passed for JavaScript literal/regex/division preservation, CSS string preservation, and the new accessibility/security diagnostics.
- Full Next.js typecheck and production build were not run: dependency installation could not complete in this environment. Run `npm install` and `npm run check` from `frontend/` before deployment.

## Known limits
- Forge intelligence remains local and rule-based, not a large language model.
- JavaScript formatting and static analysis are conservative heuristics, not a full ECMAScript parser.
- Client-only form validation does not submit data to a backend by itself.
