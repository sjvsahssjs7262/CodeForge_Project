# CODEFORGE 4.3.0 — Dependency refresh

## Updated
- Next.js 14 -> 16.5 (^16.5.0), React / React DOM 18 -> 19.2, TypeScript 5 -> 6, lucide-react 0.468 -> 1.x.
- @types/react and @types/react-dom -> 19, @types/node -> 24. jszip 3.10.1 and @stackblitz/sdk 1.11.0 were already the latest releases.
- Node.js 20 -> 24 (.nvmrc, .node-version, netlify.toml); engines >=20.9.0.

## Code changes required by the upgrade
- `app/learn/[id]/page.tsx`: `params` is now a Promise (async `generateMetadata` and page).
- `ReactNode` imported explicitly in layouts instead of the global `React` namespace.
- `tsconfig.json`: `jsx: react-jsx`, `types: ["node"]` (TypeScript 6 no longer auto-includes all @types).

## Before deploying
- Next.js publishes a security release on 2026-12-15: run `npm install next@latest` to pick up the patched 16.5.x.
- Run `npm install` (generates the lockfile), then `npm run check`. Not built in the authoring environment (no network).
