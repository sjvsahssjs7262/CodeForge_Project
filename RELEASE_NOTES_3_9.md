# 3.9.0 — Forge Suite
Added /studio and /learn, and the local engine in frontend/lib/forge (core, analyze, ai, agent, tools, learn, store, zip).
Not verified in this build environment: run `cd frontend && npm install && npm run check` before deploying.
Known limits: the AI is rule-based (no LLM); generated login/contact forms validate on the client only; JS formatting is basic.

## Polish pass
- /workspace opens Forge Studio; previous editor kept at /workspace/classic.
- Copy updated across About, Guide, FAQ (+3 entries), Privacy, footer, metadata keywords and web manifest (start_url /studio).
- Studio: main landmark, Esc closes the projects dialog, Ctrl+` toggles the terminal, shortcut hints.

## SEO pass
- 14 indexable pages at /learn/[id] (static, own title/description/canonical/OG, LearningResource + BreadcrumbList JSON-LD).
- /learn ItemList JSON-LD; Organization node and richer featureList in the root graph.
- sitemap lists all pages with priorities; robots disallows app/utility routes (/workspace, /admin, /account, /share/, /thank-you).

## Motion & power pass
- app/motion.css + components/MotionInit.tsx: hero entrance, scroll reveal (progressive enhancement), card spotlight on hover, scroll progress bar, header shadow on scroll, smooth theme switch. All motion is off under prefers-reduced-motion.
- Studio: command palette (Ctrl+K) for files and actions; animated terminal, toasts, dialogs and proposals.
