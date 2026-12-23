# CODEFORGE 3.0.0 — Complete Workspace Refinement

## 1. Interface and experience
- Clarified the workspace introduction and local-workspace behavior.
- Refined mobile editor sizing, file explorer controls, focus states, and preview actions.
- Added visible local save-state feedback.

## 2. Project management
- Added file rename support and kept the selected entry file synchronized.
- Debounced IndexedDB autosave to reduce repeated storage transactions.
- Added a per-file extraction size guard (25 MB) alongside the 100 MB archive/total limit and 500-file cap.
- Added ZIP generation progress and surfaced download errors.
- Existing ZIP re-import flow remains available to replace the current project; edited projects can be exported as ZIP.

## 3. Preview and runtime
- Kept runtime behavior explicit: HTML preview is local and sandboxed; npm projects are launched externally via StackBlitz after confirmation; Python is analysis-only; generic archives are browse/download-only.
- No claim is made that projects are running when only their files are displayed.

## 4. Quality and stability
- Added clearer failure states for local persistence and ZIP generation.
- Retained archive path traversal checks and excluded symlink entries.
- Build/type-check validation is recorded separately from feature implementation.

## Limitations
- IndexedDB is local to the same browser profile/device and is not cloud synchronization.
- StackBlitz compatibility depends on browser support, project dependencies, and the external service.
- Python and generic project types are not executed inside CODEFORGE.
