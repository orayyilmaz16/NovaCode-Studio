# Editor and Explorer

## Editor
The editor is **Monaco** (VS Code's engine): syntax highlighting, IntelliSense, split editor, Problems panel, user snippets and a keybinding editor. Format on save exists but is off by default.

**Mermaid diagrams:** a ```` ```mermaid ```` block in a Markdown file is drawn in the preview as a diagram. The library downloads on first use, runs on your device and makes no network calls; the output is sanitized and shown as an image, so nothing inside it can run.

**REST client:** in `.http` / `.rest` files each request gets a "Send request" line above it. Separate requests with `###`, define variables with `@name = value` and use `{{name}}`. The request is sent only when you click; the response opens in a new tab. Limits: 30 s, 1 MB request body, 2 MB response, redirects are not followed. Public addresses work; for a local server write `localhost` or an IP address directly.

**Jupyter notebooks (`.ipynb`):** notebook files open in a cell view; add, move and run code and text cells. Python cells run **on this computer** in the workspace folder (no Jupyter install needed; a `.venv` in the folder is used if present) and nothing is sent anywhere. Code runs only when you click Run and only in a **folder you trust**. Outputs are shown as text and images only; HTML/JavaScript outputs are never rendered. Outputs are written to the notebook file when you save. Each cell has **clear output**, **duplicate cell** (copy without output) and **run from here to the end** buttons.

**SQLite viewer:** `.db`, `.sqlite`, `.sqlite3` and `.db3` files open with a table list and a results grid. The view is **read-only**: only `SELECT`, `WITH` and `EXPLAIN` run and the database cannot be changed. Queries are stopped after 5 seconds, at most 500 rows are shown and binary (BLOB) content is not displayed. The file is read only on this computer and is never sent anywhere. You can **save the result as CSV** (through a save dialog, only where you choose) or **copy it to the clipboard**; export re-runs the query and is not limited to the 500 rows shown on screen (up to 50,000 rows; you are told if it is cut). Text cells starting with `=`, `+`, `-` or `@` get a leading `'` so spreadsheets do not run them as formulas. The **query history** button lists the last 25 queries of this session; history lives in memory only and is deleted when you close the app.

**Language servers (LSP):** work for Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua and YAML. You install the servers yourself (found on PATH); the app does not. For JS, TS, JSON, CSS and HTML Monaco itself is enough.

## Explorer
- Inline create and rename
- Drag-and-drop move
- **Multi-select:** Ctrl+click adds/removes, Shift+click selects a range, Ctrl+A selects all, Esc clears; copy, cut, drag and delete work in bulk
- **Properties and copying:** the context menu has Copy name and Properties (size, date, item count); with several items selected, Copy paths. Shortcuts: Alt+Enter Properties, Shift+Alt+C copies the path (add Ctrl for the relative path)
- **Bookmark list:** Go menu → Bookmarks… (or `*` in the palette): search bookmarks across files and jump to the line
- **Sorting:** the explorer view menu can sort by last modified or size
- **Adding tasks to the explorer menu:** add `"explorer": "file"` (or `folder`, `any`) to a task in `.nova/tasks.json`; it shows in the right-click menu and the command can use `${file}`, `${rel}`, `${dir}`, `${name}` (e.g. `npx prettier --write ${file}`). The task will not run on items whose path has shell-special characters
- **Remote (SSH) workspace:** copy/paste/duplicate and properties now work remotely too (symlinks are not copied; remote copies cannot be undone because the server has no trash) The server list is sorted by last use, each server shows the folder you opened last, and the folder picker starts there after connecting (the path stays on this computer). Use **duplicate** to copy a saved server (the key file is asked again for safety).
- **Compress / Extract ZIP:** right-click to zip the selection next to itself or extract a `.zip` into a new folder beside it. Never overwrites; leaves secret files and symlinks out; rejects suspicious archives entirely (path traversal, zip bombs, encrypted); undoable
- **Import:** right-click → Import… copies files/folders chosen in the native picker into the workspace (never overwrites, skips secret files and symlinks; undoable). Drag-and-drop is deliberately not supported: for security the source can only come from the picker
- **Bulk rename:** select several items in one folder, right-click → Bulk rename; pattern `{ad}`, `{ext}`, `{n}`, `{n:3}` (e.g. `photo-{n:3}{ext}`), live preview, blocked when names collide
- **Compare:** select two files, right-click → Compare selected; a side-by-side diff tab opens (no git needed, unsaved edits included)
- **Compare with saved file:** right-click a tab (or use the palette) → Compare with saved file; unsaved content opens side by side with the file on disk (line-ending-only differences are ignored)
- **Changed files only:** explorer view menu (…) → Changed files only; keeps Git-changed files and the folders leading to them (Git decorations must be on)
- **Filter by file type:** type `ext:ts`, `ext:ts,tsx` or `.md` in the explorer filter box (Ctrl+F); combine it with a name part (`ext:ts auth`)
- **Changed files only, persistent:** Settings → Files → "Show only changed files in Explorer" or the view menu; outside a Git repository the tree is shown as usual
- **Walk through changed files:** command palette → Next / Previous changed file (wraps around; needs Git status and a connected GitHub account, otherwise it tells you why)
- **Tab groups:** command palette → Tab groups; save your open tabs under a name, click a row to restore, delete, or Forget all. Only paths of files inside the workspace folder are stored on this device (no content); restoring does not close your current tabs and skips files that cannot be found
- **Changed-file walk, details:** new folders that Git collapses into one line are walked too; if your workspace is a subfolder of the Git repository, only changes inside that folder show up (explorer marks, walk, search preset). Shortcuts: Ctrl+Alt+PageDown (next) / Ctrl+Alt+PageUp (previous); you can change them in the Keyboard Shortcuts editor
- **Tab groups, folder scope:** when saving, "Show the new group only in this folder" is ticked by default (it is not listed in other folders); when restoring you can tick "Close tabs outside the group". If a tab has unsaved changes you are asked Save / Don't save / Cancel, and Cancel leaves every tab untouched
- **Filter exclusion and folders:** in the filter box `-ext:map` (or `-.map`) hides that type and `is:folder` shows only folders (they combine, e.g. `ext:ts -ext:map auth`)
- **Search recently modified:** Search → file scope → "Recently modified" and a time window (5 min, 15 min, 1 hour, 4 hours, 1 day); it only reads local file times and stops at 5000 files (and says so)
- **Snippet export/import:** in the Snippets window use Export / Import (JSON, up to 256 KB); if the text looks like it contains a key, password or token you get a warning and must click export a second time
- **Selection → snippet:** select code and choose "Turn selection into snippet" in the editor context menu; a draft is added to your snippets in the Snippets window and nothing is written until you press Save.
- **Large files (5 MB and above):** opened without freezing, read-only and piece by piece (start, previous, next, end, jump to a percentage); editing and saving are off and the window says so. Large remote (SSH) files are not opened in this view
- **Unsaved marker:** after undoing back to the saved content, the dot on the tab goes away
- **Indent conversion can be undone:** after converting indentation and pressing Ctrl+Z, the indentation setting returns too (Ctrl+S will not convert the text again)
- **Pinned tabs:** click the pin on a tab to move it to the front; it will not close with Ctrl+W, middle-click or the X until you unpin it (stored on this device only)
- **Tab menu:** right-click a tab (or the Menu key / Shift+F10): Close others / to the right / saved, copy path, pin, split right. Bulk close skips pinned and unsaved tabs
- **Sync scrolling:** with the editor split, the arrows button in the tab bar makes both groups scroll together (proportionally, off by default).
- **Breadcrumb menu:** click a folder in the path bar above the editor to list its contents and open a file (or step into a subfolder); click the file name to jump to a symbol in the file.
- **Go to path in large JSON:** the large-JSON viewer has a path box (`$.a.b[3]`) that jumps straight to a node without loading the whole file.
- **Parquet preview:** `.parquet` files open read-only (schema + first 200 rows, snappy/gzip). Everything stays on your device.
- **Indentation menu:** click "Spaces: 4" in the status bar: spaces/tabs, width (2/3/4/8), convert indentation to spaces or tabs, detect from file (this document only)
- **Line and text commands:** in the command palette (Ctrl+Shift+P): sort lines, remove duplicates, reverse, remove blank lines; UPPER/lower case, camelCase, snake_case, kebab-case, PascalCase, CONSTANT_CASE. Each is one undo step
- **Bookmarks:** Ctrl+Alt+K toggles a bookmark on the line, Ctrl+Alt+L / Ctrl+Alt+J jump to the next / previous one; stored on this device only
- **Line endings:** click LF/CRLF in the status bar to convert the file's line endings (undoable)
- **Keyboard selection:** Shift+Up/Down selects a range, Ctrl+Space adds/removes the focused item; the selection count is announced to screen readers
- **Undo (Ctrl+Z):** undoes the last move, rename, copy and new file/folder creation (a copy goes to the trash, never permanently deleted)
- **Copy / Cut / Paste** (right-click or Ctrl+C / Ctrl+X / Ctrl+V): uses an in-app clipboard; pasting a copy duplicates, pasting a cut moves
- **Ctrl (Option on macOS) held while dragging** copies instead of moving
- **Duplicate** (right-click): copies a file or folder next to the original as "name copy.ext"; never overwrites, works only inside the local workspace
- Fuzzy filter and sorting
- Local **Suggested** section: frequently opened, co-opened and Git-changed files (data stays on device)

## Smart welcome
The welcome page shows a **For you** section: three suggestion cards ranked by how you use the app, short "What I noticed" insights and three cards that explain the algorithms with their live result (frequent and recent, next-step prediction, time of day). Everything is computed on this device. Only the feature name and time are stored (no file names or content), at most 300 events for 30 days. **Delete data** clears it and **Turn off** stops and deletes it.

## Search and palette
| What | How |
|---|---|
| Open file | `Ctrl+P` |
| Command palette (your most recent commands come first on an empty query) | `Ctrl+Shift+P` |
| Go to line | `Ctrl+G` |
| Snippet | `$` |
| Back up / move snippets | Export and Import in the snippets editor (JSON file, 256 KB at most) |
| Open a file at a line | `Ctrl+P` → `file:line` (e.g. `app.tsx:42`) |
| Search and replace in project | `Ctrl+Shift+F` |
| Limit search to some files | Filter button in the Search panel: "Files to include" (`src/**, *.ts`) and "Files to exclude" (`**/*.test.ts, docs`); the replace preview follows the same scope; it also applies to Smart/AI search and to remote (SSH) workspace search |
| Limit search to open tabs or Git changes | Filter button → Quick scope: "Open tabs only" / "Changed in Git" (greyed out with the reason when there is no Git session) |
| Save Markdown as HTML | Download button in the preview bar (single script-free file; use Print to get a PDF) |
| Multiple cursors | `Alt` + click (can be switched to `Ctrl/Cmd` in Settings → Editor → Cursor) |
| TODO and FIXME lines in the project | Command palette → "Find TODO and FIXME" |

**Recent folders:** on the Welcome page and in the empty Explorer, the X next to a row removes that folder from the list and the X on top clears the list. Only the record on this device is deleted; the folder itself is untouched.

**Smart search** has three modes: Full, Smart and AI. Smart expands terms (Turkish→English, synonyms) and ranks by relevance. AI mode sends only the query text to the local model; file names and contents are not sent.

- **Search in a remote folder (SSH):** with a remote folder open, Ctrl+Shift+F searches plain text only (regex is off). It runs over SFTP within file, folder, size and time limits; in large folders results may be partial and the panel says so. `.env`, keys, binary files and symlinks are skipped. File contents never leave this machine.

## Local history
File versions are kept on this device. You can turn it off in settings; turning it off deletes them.

## Settings
Open with `Ctrl+,`: a full page with search and live preview. Theme (dark/light/system, high contrast) and language change here. Right-to-left layout is available for Arabic.

**Markdown preview tools:** the preview bar has a table of contents (jump to a heading) and a "Scroll together with the editor" toggle (on by default). In Settings, the **Modified** button lists only the settings that differ from the default and can reset them in one go.

**Preview content:** the Markdown preview shows tables (with column alignment), task lists (`- [ ]` / `- [x]`, read-only checkboxes) and a Copy button on code blocks. With "Scroll together with the editor" on, scrolling the preview also moves the editor to the matching line (both directions). Saving as HTML writes checkboxes as ☑/☐ and leaves buttons out of the file.

**Theme gallery:** you have up to 5 custom theme slots (Settings > Appearance > Theme gallery). Save the current theme to a slot, apply any with one click or delete it (you are asked before deleting or overwriting). An imported theme goes to the first free slot. Themes stay on this device only.

**Footnotes and table sorting in the preview:** the Markdown preview shows `[^1]` footnotes (a number in the text, a "Footnotes" section below with a "Back to text" link); clicking a table header cycles the column through ascending, descending and the original order (numeric columns sort as numbers). Sorting is on screen only; the file does not change.

**Theme export/import:** in Settings > Appearance you can write the active color theme to a JSON file or open a theme file. An opened theme is previewed before it is applied; the color format and readability (text/background contrast of at least 4.5:1) are checked and a bad file is rejected. If you like it, choose "Apply as custom theme".

**Theme editor:** **Edit theme** in the same section lets you change the active theme's colors one by one (background, sidebar, text, accent and 7 syntax colors) with a live preview and contrast ratios. You cannot save if text contrast drops below 4.5. The result is saved into one of the custom theme slots.

**Export only changed settings:** the button in Settings > About writes only the settings that differ from the default. Identity, consent (analytics), the collaboration server and key-like settings are never written; importing the file applies it over your current settings.

## Extensions
`Ctrl+Shift+X` opens the Open VSX store. Only **color themes** are installed from the store; store extensions' code never runs. Separately, if you turn on "Run local extensions (experimental)" in Settings → Extensions (off by default), extensions in `.nova/extensions/<name>/` (`extension.json` + `main.js`) of a trusted local folder run in an isolated environment and their commands appear in the command palette. An approval dialog appears on first use; see Privacy and Security. The palette command **Create extension template** writes a permission-free sample extension (`extension.json` + `main.js`) under `.nova/extensions/<name>/`; it asks for a name, asks for confirmation before writing and never overwrites an existing folder.

## Customize layout
The layout button in the title bar (or the View menu and command palette) opens a VS Code-like window, navigable with arrow keys and Enter. Toggle menu, activity, side, secondary (AI), panel and status bars; move the sidebar left/right; pick the command palette position and layout density; turn on full screen (`F11`), Zen mode (`Ctrl+K Z`, exit with `Esc Esc`) and centered layout. The undo button at the top resets everything.

## See also

[Shortcuts](Shortcuts) · [Git and GitHub](Git-and-GitHub) · [Terminal and Run](Terminal-and-Run)

<!-- vault:lang:start -->
---
🌐 [Türkçe](Editor-ve-Gezgin)
<!-- vault:lang:end -->

## New project from template
**File → New project from template…** (or the command palette): pick a web page, Node.js, Python, REST (.http), Python notebook, Node API, Markdown notes, React + Vite or Flask template (for React and Flask you run `npm install` / `pip install` yourself in your terminal) and type a project name; you choose the parent folder in the system dialog. An existing folder is **never overwritten**. No commands run and no network is used.

## Dev Container
From the command palette run **Create Dev Container configuration** (or **… (with Dockerfile)** for a starter Dockerfile you can extend), then **Open terminal in Dev Container**. Docker must be installed. Only a prebuilt `image` (or a `Dockerfile` inside the workspace, via **Build Dev Container image**) and ports are read; a Dockerfile's `RUN` steps run project code with internet access during the build, so that step has its own confirmation showing the full command and a Dockerfile summary; the container runs unprivileged, mounts only your workspace, and starts only in a folder you trust after you confirm the command.

## Viewers and remote files
- **CSV/TSV, JSON, images:** on a CSV/JSON/SVG file the toolbar table button opens a read-only viewer (CSV grid: sorting, filtering; JSON tree: search, copy `$.a.b[0]` paths). png, jpg, gif and webp images open directly (zoom, size info, transparency background). Files over the size limit stay in the text editor.
- **Large JSON, image compare, CSV export:** on a JSON file over 5 MB the toolbar viewer button opens it as a **stream** (up to 64 MB): the file is scanned from disk in pieces and only the nodes you open are loaded ("Load more"); `C` copies the path, `V` the value. The version on disk is shown. In an image, "Compare with another image" (images open in tabs): **side by side** (scrolling and zoom linked) or **overlay** (slider). In the CSV viewer the download button exports the visible (filtered/sorted) or all rows to a file; text cells starting with `=`, `+`, `-` or `@` get a leading `'` as formula protection. In SQLite you can pick a column and filter with "contains" (bound as a query parameter; `%` and `_` are plain characters). **Collaboration:** the Explorer shows who is in a file with colored dots (this session only, from state already shared; no new data is sent; only people in the same file are visible).
- **SFTP transfers:** Remote menu "SFTP transfers" or right-click a remote file in the Explorer: download / upload here. Progress bar and cancel; only the system dialog picks the local path. **Folders** can be uploaded and downloaded too ("Upload folder…"; right-click a remote folder in the Explorer, "Download folder via SFTP…"): at most 5000 files, 2000 subfolders, 16 levels and 2 GB in total; if a limit is exceeded nothing is transferred. Symbolic links, special files and, on upload, secret files such as `.env`/keys are skipped; an existing folder is never overwritten. You can **drag and drop** files or folders onto the area in the SFTP window; a system confirmation appears before anything is sent (the upload buttons above are the keyboard alternative). If the connection drops, a file transfer becomes "Interrupted": when the connection is back, **Resume** continues where it stopped (only if the source is unchanged and the server fingerprint is the same; otherwise the partial file is deleted). The password is never stored, so it is asked again when reconnecting; when the network returns, the agent method retries right away. If remote terminals were open when the connection dropped, a "Reopen terminals" offer appears. Images on the remote server (up to 16 MB) open in the viewer; nothing is written to disk.

- **Viewer tools:** in CSV, column width, freeze the first column and copy a cell/column/visible rows; in JSON, copy a value (`V`) and JSONPath filtering (e.g. `$.items[*].name`); in images, drag to pan, a color picker (HEX to clipboard) and an EXIF summary (warns when location data exists, hidden by default; everything is read locally); in notebooks, Markdown/HTML export and saving a cell output separately.
- **SFTP transfers:** Remote menu "SFTP transfers" or right-click a remote file in the Explorer: download / upload here. Progress bar and cancel; only the system dialog picks the local path.
- **Automatic reconnect:** after an SSH drop it retries with backoff. Passwords are never stored; asked unless using the agent. If the server fingerprint changed it never connects automatically.
- **SQLite:** table paging, column sorting, schema view, CSV delimiter choice, copy as JSON. **Notebook:** export as .py, cell timing. **Collaboration:** go to/follow a participant; nickname and color stay on this device.
- **OpenAPI preview:** for `openapi.yaml`, `swagger.json` and similar files the viewer button lists operations by tag with a filter, and copies a request (or all shown) as a `.http` file (REST Client format, example bodies from the schema; no network calls, only a `<TOKEN>` placeholder for auth).

## Rename across the project (with preview)
Command palette → **Rename symbol across project (with preview)** (Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua, YAML via the language server): type the new name, review every file's before/after lines, tick the files and apply. Files with unsaved changes are skipped. TypeScript/JavaScript use the editor's own F2 rename.

## Search inside huge JSON
In the large-JSON tree view, type in **Search keys/values**: matches are found across the whole file (up to 50) and you can step through them with Enter / Shift+Enter or the arrows.

## Inline edit with AI
Select code and press `Ctrl+K Ctrl+I` (or right-click → Edit with AI), describe the change, review the diff and accept, reject or retry. Accepting only changes the open document; `Ctrl+Z` undoes it. Selections up to 1500 characters; secret files are never sent; the local model only.

## Add doc comments with AI
Select functions or classes and choose "Add doc comment (AI, if missing)" from the context menu. Only missing doc comments are added; you review the diff before accepting (Ctrl+Z undoes it).

## Generate code from a comment
Put the cursor on a comment line (or select several) and choose "Generate code from comment (AI)" from the context menu. The comment stays and the implementation is added below; you review the diff first.

## CPU profile viewer
Open a `.cpuprofile` file (Chrome DevTools or Node `--cpu-prof`) to see the most expensive functions by self time, with file and line, plus a few plain hints (hot function, garbage collection, idle time). Read-only; nothing leaves your device.

## Go to symbol in workspace
Press `Ctrl+T` (or type `#` in the palette) and type part of a class, function or type name. Definitions across the workspace are listed; Enter opens the file at that line. It finds lines that start a definition, not a full language index.

## AI commands in the palette
Type `>` then "AI" in the command palette to run the editor's AI actions (inline edit, explain, simplify, performance, security, why this line, doc comment, code from comment). Actions that work on a selection need one.

## Who changed it (Timeline)
In the Timeline each version shows who replaced it: You, Agent or Deletion. Filter by All / You / Agent. Agent edits are now saved to local history too, so you can restore a file after an agent changed it. Older versions show as 'You'.

## Named layouts
In the command palette type `>` then "Layout": Focus (everything closed), Review (Git sidebar), Debugging (debug sidebar + terminal), or "Save current layout" to keep your own. Saved layouts appear in the same list and can be deleted there. Only panel visibility is saved, not open tabs or panel widths.

## Masked .env values
In `.env` files the value after `=` is covered by a grey bar. Run "Show/hide .env secret values" from the command palette to reveal them for this session. This is only visual: selecting and copying still gives the value. `.env` files are never sent to the AI.

## Project brain (note browser)
If the project folder has `docs/brain`, type "Project brain" in the command palette: you browse the notes inside the app **read-only** (full-text search inside notes, jump through double-bracket links, "notes linking here", a table of contents, a link graph (the note and its neighbours), notes that watch the open file, pinned and recent notes, "Open in editor"). Notes are read on this computer only and are never sent anywhere (the pinned and recent lists stay in this computer's local settings); there is no writing, deleting or running commands.

- **.editorconfig:** trimming trailing whitespace and adding a final newline on save follow the project's `.editorconfig` (`trim_trailing_whitespace`, `insert_final_newline`); when defined it overrides the setting. The file is read locally only.

- **Tab menu:** right-click "Show in file manager" opens the file selected in the OS file manager.

- **Settings search synonyms:** English/Turkish synonyms such as "font", "autosave", "prettier" and "wrap" find the right setting.

- **Extension trust summary:** each installed extension card shows its source, publisher, install date and whether it runs code.

- **Formatter choice:** Settings > Files > Formatter picks Prettier, Biome (JS/TS/JSON/CSS) or Black (Python). External tools must be on your PATH and the folder trusted; binaries inside the project are never run.

- **Text tools:** select text and use right-click or F1 to encode/decode URL, JSON escapes and Base64; invalid input leaves the text untouched.

- **Status bar items:** hide the last commit, indentation, encoding, line author and line ending items individually in Settings > Appearance.

- **Power saving:** Settings > Appearance > Power saving; in Automatic mode animations are turned off while on battery.

- **Saved searches:** use the bookmark button in the search panel to save a query with its options and scope under a name and re-apply it in one click.

- **Pin recent projects:** use the pin next to a recent folder on the welcome screen to keep it at the top of the list.

- **Log files:** `.log` files are highlighted by timestamp, level (ERROR/WARN/INFO/DEBUG) and stack trace lines.

- **More languages:** `.toml`, `.zig` and `.kdl` files are syntax highlighted.

- **Folding:** the command palette offers fold/unfold all, fold block comments and fold level 1-3.

- **Hex view:** the "Hex view" palette command shows the active file's raw bytes, read-only.

- **Markdown tools:** in a Markdown file, right-click for "insert table of contents" and, with a table selected, "align table".

- **Folds and position are remembered:** when you reopen a file, its cursor, scroll position and folded regions are restored from this device.

- **.editorconfig indent and line endings:** `indent_style`, `indent_size` and `tab_width` apply to the opened file; `end_of_line` applies on save.

- **Timed invite:** in Settings > collaboration choose a role (read-only / can edit) and a lifetime to create an invite link. Read-only participants cannot write. The server needs `NOVA_SYNC_INVITE_SECRET` set.

- **Symbol search filters:** when searching with `#` in the command palette, add filters such as `t:class`, `t:function`, `t:type` and `d:ts` after the name; results show a kind icon.

- **Debugging:** large arrays and objects open in pages of 200 ("Show more"); in the console, ↑/↓ recalls earlier expressions (memory only, never written to disk).

- **Removing people from a shared session:** someone invited with the "Admin (can remove people)" role can remove a participant from the list with two clicks. The removed person cannot rejoin that room with the same invite. The list shows role badges.
