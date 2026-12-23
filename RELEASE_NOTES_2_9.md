# CODEFORGE 2.9.0 — Local project recovery and workspace polish

- Added IndexedDB-backed automatic recovery for uploaded multi-file projects, including binary assets, entry-file selection, and edited contents.
- Restores the most recent project when the workspace is reopened on the same browser/device.
- Keeps standalone code drafts in local storage while project archives use IndexedDB to avoid localStorage size limits.
- Added project file-path search in the explorer and clearer automatic-save messaging.
- Improved archive entry selection so projects without a conventional start file prefer editable text rather than attempting to decode a binary asset.

## Important behavior
- Project drafts remain local to the same browser/device; they are not uploaded to a server or synced across devices.
- ZIP download remains the portable backup/export path.
- Runtime support labels remain explicit: HTML preview, external StackBlitz launch for supported npm projects, Python analysis-only, and generic file browsing.

## Verification
- Source-level review completed.
- Production build could not be run because npm dependency installation timed out in the execution environment; no claim of a successful build is made.
