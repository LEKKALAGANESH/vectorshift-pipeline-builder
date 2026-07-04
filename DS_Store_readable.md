# `.DS_Store` files — readable dump

`.DS_Store` is a **macOS Finder metadata binary** (Desktop Services Store). It records
per-folder view settings (icon positions, window size, sort order) and an index of the
entries that existed in that folder when Finder last opened it. It carries **no project
value** — markitdown does not support the format, so this is a decoded strings/UTF-16BE dump.

> Recommendation: delete both and add `.DS_Store` to `.gitignore` (macOS-only junk).

## `/.DS_Store` (8196 bytes)
Directory entries recorded by Finder:
- `VectorShift ... Frontend Technical Assessment Instructions.pdf`
- `backend`
- `frontend`
- (nested references seen: `nodes`, `toolbar.js`, `ui.js`)

## `/frontend/.DS_Store` (6148 bytes)
Directory entries recorded by Finder:
- `README.md`
- `package-lock.json`
- `package.json`
- `public`
- `src`

Nothing here needs to be acted on beyond deletion + gitignore.
