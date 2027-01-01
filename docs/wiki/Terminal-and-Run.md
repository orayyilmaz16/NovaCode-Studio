# Terminal and Run

## Terminal
- Real PTY (xterm.js); PowerShell, CMD and Git Bash, detected profiles, multiple sessions.
- `Ctrl+Click` opens `path:line` or a link.
- `Ctrl+F` searches the terminal output: Enter for next, Shift+Enter for previous, Esc closes; match-case and regular-expression options. Long wrapped lines are searched as one line, so matches that cross the wrap boundary are found too.
- `Ctrl+Click` `path:line` links also work on long paths that wrap across terminal lines; links, search matches and selections after wide characters (CJK, emoji) land on the right cell.
- The **Split terminal** button in the header opens a menu: **Split side by side** or **Split stacked** opens a new terminal next to or below the current one. A split holds up to 4 terminals (**Add a terminal to the split**); **Change direction** switches between side by side and stacked, **Equalize sizes** evens out the panes, **Remove split** returns to a single view (the sessions stay in the tabs). Drag the **divider** between terminals with the mouse, or focus it and use the arrow keys (Shift = bigger step) to resize; double-click equalizes. Sizes are remembered on this computer per direction and terminal count. The terminal you type in or click is active. Splitting is available in the real (PTY) terminal only.

- The download button in the header saves the whole output; the **Command output** button copies to the clipboard or saves just **one command's** output (the last command, or the one you navigated to with Ctrl+↑/↓) as a plain text file. The app's main process opens the save dialog and the file is written only where you choose. Output may contain a password, key or token: a short warning appears when something like that is detected, review it before sharing. Command output is available in the real (PTY) terminal only.
- **Shell integration (optional):** turn it on in Settings > Terminal (off by default) and new terminal sessions get command boundaries and exit codes from the shell; failed commands are marked and Ctrl+Up/Down jumps between commands. PowerShell, bash and zsh are supported (not CMD, WSL or SSH). Your profile files are never written; only a temporary init script is given to that session. Sessions opened before you enable it are not affected.
- **Ports to preview:** in the Ports panel the panel-right button opens a detected local port in the in-app preview (localhost only).
- **Re-run a command block:** the block menu has "Re-run last command" / "Re-run command in view" (single-line commands only).
- **Session recording:** block menu → "Start session recording" / "Stop and save (.cast)". Output only, secrets masked, saved only where you choose; plays in any asciinema player.
- **Ask AI about the error:** for a command with a non-zero exit code a button appears in the header. It opens a confirmation dialog showing the full text to be sent and the recipient (local Ollama or the selected cloud model); possible passwords/keys need an extra confirmation. Only the command and the last 200 lines of output are sent, never the folder path; if you cancel, nothing is sent. The same button and confirmation dialog exist in the Agents window terminal (with shell integration on); after you confirm, the text goes to the Agents window chat.
- **Copy as colored HTML:** the command output menu copies a command with its ANSI colors as HTML to the clipboard (clipboard only, sanitized). The same menu exists in the Agent window terminal.
- **Split layout and Alt+Arrow:** direction and sizes are remembered per workspace folder; Alt+Arrow moves to the neighbouring terminal (at an edge the key goes to the shell).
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

## Play terminal recordings
Open a `.cast` recording (asciicast v2) in the editor to play it in-app: play/pause, restart, seek bar, 1x/2x/4x speed. Long idle gaps are shortened. Read-only; nothing leaves your device.

## Copy errors
After a failed command, **Copy errors** extracts just the error lines (with one line of context) to the clipboard. It runs locally; nothing is sent anywhere.

## Commands from plain language
Turn on *Suggest commands from '# request'* in Settings → Terminal. Type `# find large files` at the prompt and press Enter: a local model suggests one command, writes it on the line and labels its risk. It never runs until you press Enter. Your request goes only to Ollama on this computer.

## Fix failing tests with AI
In the Test tab, **Fix with AI** gives the agent the failures, the related test files and the command to re-run. If the same tests still fail after 3 attempts it stops and asks you to look yourself (press again to retry anyway).

## Recently run tasks
The Run Task window lists your recently run tasks (with how many times and when) above the list; click one to run it again. Clear the history from the same list. Exit code and duration are not shown yet.

## Coverage gaps
In the Test tab, "Find coverage gaps" reads `coverage/lcov.info` (or istanbul's `coverage-final.json`) and lists the files with the most uncovered lines and branches. "Suggest tests" starts the agent on exactly those lines. The report stays on your device.

- **Run failed only:** when tests fail in the Test panel (jest, vitest, node test, pytest), one button re-runs just those.

- **Conditional breakpoints and logpoints:** use the pencil button on a breakpoint row in the debug panel to enter a condition (`i > 3`) or a logpoint (`log: i={i}`); a logpoint prints without pausing.

- **Task environment variables:** add `"env": {"NODE_ENV": "test"}` to a task in `.nova/tasks.json`; only safe values are accepted and key/token/password names are rejected.
