# CODEFORGE 2.0

## Product direction
A simplified, individual-use web-code preparation tool. The only primary workflow is: enter/paste web code in one popup, preview the result, and download a single HTML document.

## Included
- HTML/CSS/JavaScript input recognition (heuristic, not a full compiler).
- Wraps fragments, CSS-only input, or browser JavaScript in a complete HTML document.
- Adds missing charset, viewport, and title tags to full HTML documents where possible.
- Sandboxed preview.
- Download `index.html` and copy generated HTML.
- Automatic local draft persistence in the browser.
- Legacy account, admin, pricing, languages, and share routes redirect to the homepage.
- Removed BrowserPod, Monaco, Netlify Identity/Blobs, and collaboration/project API dependencies from the frontend deployment.

## Deliberate exclusions
- Non-web languages and native compilation.
- Multi-file workspace and project tree.
- User accounts and cloud project storage.
- Team collaboration and shared rooms.
- Terminal, hosted Node.js server, and backend code execution.
- Full debugger, subscriptions, and admin console.

## Limitations
- The source detection is heuristic. Mixed or ambiguous code should be entered as a complete HTML document with `<style>` and `<script>` tags.
- TypeScript, JSX, TSX, React/Vue/Svelte source, module bundling, npm dependencies, server-side code, and database logic are not compiled.
- External assets and libraries remain external; therefore, not every project can become completely offline/self-contained.
- Preview uses a sandboxed iframe and is not a substitute for browser/device QA or production security review.
