# CODEFORGE 4.1.0 — Forge Engine

## Project understanding
- Added a deterministic local dependency graph for HTML asset references and page links, CSS `url()` assets, JavaScript/TypeScript static imports, dynamic imports and CommonJS `require()` calls.
- Resolves common extensionless JS/TS imports and index modules against project files.
- Forge AI now answers project-map questions and includes graph context in project explanations.

## Quality and safe changes
- Added a transparent weighted project quality report covering structural correctness, local references, accessibility indicators, maintainability signals and project size.
- Added an approval quality gate that rejects stale proposals, sensitive file paths, unsafe paths and newly introduced static-analysis errors.
- Agent proposals include an advisory post-change quality score and explicitly state that a real build/test run is still required.

## Privacy and limitations
- Analysis remains browser-local; no project source is sent to an external AI service.
- The engine remains deterministic and rule-based, not a large language model.
- The score is heuristic; the graph only recognizes documented static reference patterns; it does not execute code or prove runtime correctness.
- Full Next.js production build still needs verification in an environment with installed dependencies.
