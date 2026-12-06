# Editor and Explorer

## Editor
The editor is **Monaco** (VS Code's engine): syntax highlighting, IntelliSense, split editor, Problems panel, user snippets and a keybinding editor. Format on save exists but is off by default.

**Language servers (LSP):** work for Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua and YAML. You install the servers yourself (found on PATH); the app does not. For JS, TS, JSON, CSS and HTML Monaco itself is enough.

## Explorer
- Inline create and rename
- Drag-and-drop move
- Fuzzy filter and sorting
- Local **Suggested** section: frequently opened, co-opened and Git-changed files (data stays on device)

## Search and palette
| What | How |
|---|---|
| Open file | `Ctrl+P` |
| Command palette | `Ctrl+Shift+P` |
| Go to line | `Ctrl+G` |
| Snippet | `$` |
| Search and replace in project | `Ctrl+Shift+F` |

**Smart search** has three modes: Full, Smart and AI. Smart expands terms (Turkish→English, synonyms) and ranks by relevance. AI mode sends only the query text to the local model; file names and contents are not sent.

## Local history
File versions are kept on this device. You can turn it off in settings; turning it off deletes them.

## Settings
Open with `Ctrl+,`: a full page with search and live preview. Theme (dark/light/system, high contrast) and language change here. Right-to-left layout is available for Arabic.

## Extensions
`Ctrl+Shift+X` opens the Open VSX store. **Color themes only**; extensions that run code are not supported.
