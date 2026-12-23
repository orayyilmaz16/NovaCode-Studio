# Terminal and Run

## Terminal
- Real PTY (xterm.js); PowerShell, CMD and Git Bash, detected profiles, multiple sessions.
- `Ctrl+Click` opens `path:line` or a link.
- `Ctrl+F` searches the terminal output: Enter for next, Shift+Enter for previous, Esc closes; match-case and regular-expression options. Long wrapped lines are searched as one line, so matches that cross the wrap boundary are found too.
- The **Split terminal side by side** button in the terminal header opens a new terminal next to the current one (two sessions share the width; the one you type in or click is active). **Remove split** returns to a single view; the sessions stay in the tabs. Splitting is available in the real (PTY) terminal only.

- `Ctrl+F` searches the terminal output: Enter for next, Shift+Enter for previous, Esc closes; match-case and regular-expression options. Matches split across a wrapped line are not found.
- The download button in the header saves the output as a plain text file (a save dialog opens; output may contain secrets, review it before sharing).
- A classic pipe terminal can be chosen instead.
- PTY has mostly been tested on Windows; macOS and Linux have not been broadly verified.

## Run (F5)
Runs the saved file in the terminal: Node, TypeScript, Python, Go, PHP.
HTML, SVG and Markdown get a separate-origin sandbox preview. Localhost preview is supported too.

## Debugger
**Node/JavaScript only**: breakpoints, stepping, variables, call stack, expression evaluation and a side-effect-free watch list.

## Restricted mode
A folder you do not trust opens **restricted**: language servers and the debugger are off, Git is read-only. Grant or revoke trust in Settings → Trust and consent.

## See also

[Shortcuts](Shortcuts) · [Editor and Explorer](Editor-and-Explorer) · [Git and GitHub](Git-and-GitHub)

<!-- vault:lang:start -->
---
🌐 [Türkçe](Terminal-ve-Calistirma)
<!-- vault:lang:end -->
