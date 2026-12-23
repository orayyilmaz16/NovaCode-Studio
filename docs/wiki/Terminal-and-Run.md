# Terminal and Run

## Terminal
- Real PTY (xterm.js); PowerShell, CMD and Git Bash, detected profiles, multiple sessions.
- `Ctrl+Click` opens `path:line` or a link.
- `Ctrl+F` searches the terminal output: Enter for next, Shift+Enter for previous, Esc closes; match-case and regular-expression options. Long wrapped lines are searched as one line, so matches that cross the wrap boundary are found too.
- `Ctrl+Click` `path:line` links also work on long paths that wrap across terminal lines; links, search matches and selections after wide characters (CJK, emoji) land on the right cell.
- The **Split terminal** button in the header opens a menu: **Split side by side** or **Split stacked** opens a new terminal next to or below the current one. A split holds up to 4 terminals (**Add a terminal to the split**); **Change direction** switches between side by side and stacked, **Equalize sizes** evens out the panes, **Remove split** returns to a single view (the sessions stay in the tabs). Drag the **divider** between terminals with the mouse, or focus it and use the arrow keys (Shift = bigger step) to resize; double-click equalizes. Sizes are remembered on this computer per direction and terminal count. The terminal you type in or click is active. Splitting is available in the real (PTY) terminal only.

- The download button in the header saves the whole output; the **Command output** button copies to the clipboard or saves just **one command's** output (the last command, or the one you navigated to with Ctrl+↑/↓) as a plain text file. The app's main process opens the save dialog and the file is written only where you choose. Output may contain a password, key or token: a short warning appears when something like that is detected, review it before sharing. Command output is available in the real (PTY) terminal only.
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
