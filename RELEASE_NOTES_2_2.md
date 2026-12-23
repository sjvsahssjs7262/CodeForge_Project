# CODEFORGE 2.2.0 — Framework Project Runtime

## Added
- Detect project type from `package.json`: Next.js, React, React + Vite, Vite, TypeScript/Node.js, and generic npm projects.
- Launch npm-based projects in StackBlitz WebContainers through the official `@stackblitz/sdk` integration.
- Pass the project's text files and `package.json` to the runtime, install npm dependencies, and run the detected `dev`, `start`, or `serve` script.
- Show the detected framework and a dedicated runtime launch action in the project upload panel.
- Expanded single-file upload extensions to include JSX, TS, TSX, and JSON.

## Compatibility notes
- Static HTML/CSS/JS preview remains available in CODEFORGE.
- React, Vite, Next.js, and Node/npm projects run in StackBlitz, not in the local static HTML iframe.
- StackBlitz WebContainers require a supported browser and internet access. Npm packages are installed in the StackBlitz environment.
- The StackBlitz SDK accepts text files and SVG, but not binary files such as PNG/JPG, audio, video, archives, or executables. CODEFORGE keeps those files in the original project and ZIP export, but omits them from the StackBlitz launch and displays a note in the project description/status.
- The project must include a valid `package.json` and a `dev`, `start`, or `serve` script. Monorepos requiring a nested workspace root or custom install/build commands may need manual adjustment in StackBlitz.
- Launching in StackBlitz opens a separate tab. Newly generated StackBlitz projects are temporary until the user forks/saves them in their StackBlitz account.
