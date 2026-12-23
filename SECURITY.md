# Security notes — CODEFORGE 2.1.0

- User-entered code is converted in the browser and previewed in a sandboxed iframe.
- The preview iframe intentionally does not receive `allow-same-origin`.
- The tool does not execute user code on any server (static hosting).
- Draft text is stored in the current browser's local storage.
- Do not enter passwords, private API keys, tokens or sensitive personal information in the editor.
- Contact goes through GitHub Issues.
- AdSense publisher ID is a public identifier, not a secret. Never expose private credentials through `NEXT_PUBLIC_` variables.
- Review third-party scripts, consent requirements and publisher policies before enabling advertising.

- ZIP archives are extracted client-side. The workspace rejects archives exceeding 100 MB uncompressed or 500 files and skips hidden/system entries. Preview remains inside a sandboxed iframe.


## 4.0.0 quality notes
- The preview continues to use a sandboxed iframe without `allow-same-origin`; do not add that permission without a separate security review.
- External project handoff remains opt-in and filters common secret filenames. Review project contents before approving transfer to a third-party runtime.
- The local analyzer flags several common accessibility and external-link issues, but it is heuristic and is not a substitute for manual accessibility or security testing.
