# AI Assistant

Shortcut: `Ctrl+Shift+L`. Requirement: [Ollama installed and a model pulled](Local-AI).

## Modes
- **Ask:** Q&A; does not touch files.
- **Agent:** reads, searches and writes files and runs commands in the workspace. **Writes and commands need your approval**; it cannot access secret files.

## Customization
- `.nova/instructions.md`: project-specific instructions
- `.nova/commands/*.md`: slash commands
- `/` at the start of the input lists commands and every tool of your connected MCP servers, grouped under each server's logo and name (type `/github/` to see only that server's tools). Tools that can change things show a warning icon, read-only tools an eye icon.
- `@` lists plugins (connected MCP servers) and workspace files. Pick a plugin such as `@github` and the agent uses that server's tools; type `@github/` to drill into its tools (↑↓, Enter/Tab, Esc). Only file paths are sent as a hint, never contents.
- Settings → AI → Personalization: answer style (short/balanced/detailed), tone, experience level, a short profile note. These go only to the local model.
- Thinking level and model (separate for Chat and Agent) are set in the panel.

## Other features
- **Inline code completion:** accept with `Tab`, trigger manually with `Alt+\`.
- **Smart title and follow-ups:** after each reply, a title and 3 follow-up questions (can be turned off in Settings).
- **Voice input:** local Whisper.
- Chat sessions are stored only on this device.

## Prompt templates
The bookmark button in the chat header opens your prompt library: save a prompt you use often, then call it by typing `/name` in the chat box. Variables: `{{args}}` (text you type after the command), `{{selection}}` (editor selection) and `{{file}}` (open file name); the last two stay empty for secret files such as `.env`. Up to 50 templates; export and import as a JSON file. Templates are stored only on this device.

**Parameterized templates:** write `{{name:default}}` in a template and, when you send `/name`, those fields are asked in a small form (leave one empty to use the default). A plain `{{name}}` stays literal text, so existing templates keep working.

**Template from a message:** use the bookmark button next to your own message to save it as a template. If the text seems to contain a key, password or token you get a warning and must confirm a second time to save anyway.

**Write to folder:** you can write a template into the workspace as `.nova/commands/<name>.md` (the folder button on a row in the template window, or the template-from-message menu). The folder must be trusted; if a file with the same name exists you are asked before it is overwritten. A text containing a secret is not written to the folder because the file could end up in Git.

**Search in chat:** press `Ctrl+F` in an open chat to search its messages; matches are highlighted, `Enter` goes to the next match, `Shift+Enter` to the previous one and `Esc` closes the bar.

**Parameter types:** `{{name:long}}` opens a multi-line field and `{{name:select(a|b|c)}}` opens a choice list (the first option is the default; 2-20 options). An invalid list stays literal text.

**Manage the folder's commands:** the "Commands in this folder" section of the template window lists the `.nova/commands` files; the pencil loads one into the template form (you are asked before it is overwritten) and the trash can deletes it (cannot be undone, asked first). Editing and deleting need a trusted folder.

**Search across all chats:** the search box in the chat list looks at titles and message text in every chat on this device; each result shows a snippet of the match, and clicking it opens the chat and jumps to that message. The search only runs on the history stored on this device and nothing is sent anywhere. In-chat `Ctrl+F` now also finds matches that cross bold, code or link boundaries.

**Line-by-line acceptance for agent edits:** when the agent proposes a change to a file, "Choose lines" on the approval card lets you accept or reject each changed line separately; "Apply selected" writes only the ones you ticked. Selecting none counts as a rejection. "Approve" still accepts everything. The agent is told that only part of the change was accepted and re-checks the result.

**Ollama model manager:** in Settings → AI, list installed models, download a new one (with a progress bar) or delete one. It talks only to the Ollama on this computer (127.0.0.1); Ollama does the download and uses your internet quota and disk, so you are asked first. A model name must look like `name`, `name:tag` or `namespace/name:tag`.

## Tips
1. Enlarge the context for Agent (`OLLAMA_CONTEXT_LENGTH=16384`).
2. Small models (0.5b) suit completion; use 7b or larger for chat and commit messages.
3. Put project rules in `.nova/instructions.md` instead of repeating them every chat.

## MCP
The agent uses tools from MCP servers you connect, named `mcp__<server>__<tool>`. A project server does not run until you trust it, and every non-read-only tool call needs approval. On the approval card you can pick "Allow this tool for this session": it applies only to that chat session and that one tool, lives in memory only, is not offered for tools marked destructive, and can be revoked from the call it approved. **Note:** input to an MCP tool goes to the server you defined; with a remote server it may leave the country. **Tokens:** when a connector (e.g. GitHub) asks for a token, the dialog shows which key it is, where and how to create it, and the recommended minimum permissions. The token is kept in memory only, never written to disk. A server you added can be removed from the left MCP list, Settings > MCP or the Connectors window (with a confirmation) and undone for 8 seconds. While connecting you see the stage (waiting for key, connecting, loading tools) and can cancel; "Test connection" on a connected connector measures response time without changing any data. In Customizations > MCP servers, clicking a server opens its detail (overview, tools, resources, prompts, security, log). Supabase connects with a personal access token (sbp_…). Every connector's detail page notes that data goes to that service (possibly abroad). A self-hosted Supabase does not connect through the Supabase connector; add it as a custom connector with your own address.

In Settings → MCP, the arrow on a server row slides open a detail panel: **Overview** (status, connection type, version, protocol, server instructions), **Tools** (search; read-only / asks first / destructive badges and an explanation of each tool), **Resources**, **Prompts**, **Security** (trust, authentication, model replies, server questions, local network and where data goes) and **Log**. Every row explains what it means.

## Agents window
The robot button in the title bar (or the command palette) opens a separate **Agent Window** window with its own taskbar entry and icon on Windows. Pick **Chat / Agent** from the middle of the top bar. On the left you get your chats, getting-started steps and **Plugins** (code reviewer, test writer, docs writer, security auditor, simplifier, commit helper, teacher, plus your own); each plugin has its own scope, level of detail, language and file pattern. On the right, the Changes and Files tabs; clicking a file opens it in the main window. **Live** plugins (Live Git, Live MCP tools, Live folder map) read real data from the running app on every message and show their status on the card. **Settings → AI → Agent Window:** keep the window ready in the background (opens instantly; uses some extra memory, turn it off to free it), keep it always on top, and show or hide the title bar button (it is also hidden while no folder is open). Everything runs locally; plugin instructions and live data only go to the local model and are not stored.

### Agent Window right panel
A vertical icon list beside the right panel switches between Plan (live agent steps), Changes, Files, Browser (localhost/127.0.0.1 only), Terminal and Completed. Automations live in the left sidebar and are saved agent prompts that run manually, on window open, every 15 minutes, hourly or daily. A normal agent chat opens and your approval rules apply unchanged. Data stays on this device.

### Agent Window terminal
The **Terminal** button in the top bar opens a panel below the chat with **Terminal** and **Output** tabs. Open several terminals with **+**, split them side by side (up to 4), and close them one by one. The arrow next to **+** lists the shells installed on your computer (PowerShell, CMD, Git Bash, WSL…) and sets the default profile. **Output** shows the agent's tool calls and results. Sessions run only on your computer, in the working folder, and stop when the window closes.

### Agent Window file viewer
Files opened from chat links, Plan, Completed actions, Files or Changes stay inside the Agent Window: they open in a separate editor-style pane between the chat and the right panel, with an animated tab strip and a side-by-side split. A changed file shows the whole code with added lines in green and removed lines in red, a colored bar on the left and a change ruler on the right (click to jump); switch to **Changes** to see only the differences. Use **Open in editor** to jump to the main window. Files are read locally from the working folder only. Code is syntax-colored by language (colors follow the dark/light theme), with indent guides, a language label and a wrap-lines button. The viewer width is adjustable: drag the handle on its left edge (or use ←/→), double-click to reset; the width is remembered on this device. MCP servers are managed in a separate MCP settings screen inside the Agent Window (gear icon next to the collapsible **MCP Servers** list in the left rail), without jumping to the editor. Your GitHub avatar and first name appear in the Agent Window top bar; click it for a separate profile window (bio, repo and follower counts, sign out). Details are read from GitHub with your own token and kept in memory only. The empty-chat heading greets you with your GitHub first name; the profile window lists name, username, public email, company, location and repo/follower counts (no extra permission, memory only). The left rail **GitHub** section lists your connected account's repos (private included) like projects: click one to clone it into a folder you pick and open it; the open project's remote and preferences (private/forks/archived, sort) live there. No extra permission; the token is never written to disk.

Automations opens in the center from its own button in the left rail. The Automations screen uses cards: toggle with the switch, run with ▶ (a check mark confirms), delete with the bin; the new-automation form slides open and frequency is picked with chips. In the left rail, **Chats** are grouped into Today / Yesterday / This week / Older, and **Finished actions** is split into automation runs and tool actions. The **Changes** tab shows the branch, unpushed commit count, which files were added/deleted/modified, staged state and recent commits. The **Remote connections** button in the top bar lists saved SSH servers and their state (address and user are not shown); to connect, "Manage connections" opens the Remote Server dialog in the main window.

## Agent Window: SSH and chat customization
Remote (SSH) connections are added and opened inside the Agent Window. Use **Customize chat** to pick width, text size, spacing, message style and accent color; preferences stay on this device only.

## Location tab
In an empty chat, the **This Computer / folder** tab above the input box opens a menu: choose a folder, reopen one of your last five folders, or connect to a remote over SSH. It works in the editor panel and the Agent Window; a folder chosen in the Agent Window also opens in the main window. Folder paths stay on your computer.

## Agent Window layout
The Agent Window is agent-based: there is no Chat/Agent switch or quick-step buttons. **Completed actions** live in the left sidebar. When you choose a folder, the right panel switches to the **Files** tab and shows that project's files.

## Environment menu
The **This Computer / folder** tab opens an environment menu: current folder, recent folders and choose folder; then Cloud (GitHub Codespaces), GitHub environment (github.dev, when a repo is connected), Tunnel (soon), WSL distributions (when installed on Windows; opens a folder from inside WSL), SSH and manage remote environments. Arrow keys navigate.

In the Agent Window left rail, **Chats** and **Completed actions** collapse and expand by clicking the header; the state is remembered.

## Customizations window
In the Agents window, **Open customizations** opens a separate window with Overview, Agents, Skills, Commands, Instructions, Hooks, Tools, MCP servers, Agent plugins, Editor extensions, Canvases and Automations. Lists come from your real project files (`.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, `*.canvas`) and from the MCP, plugin and automation settings; they refresh by themselves when files change or you return to the window. Nothing is sent anywhere: file contents are only shown on screen.

**Project memory file:** put a `NOVA.md` (or `.nova/instructions.md`, or `AGENTS.md`) in your workspace and its first 8000 characters are added to every AI request; the file name is shown above the chat box. Do not put secrets in it. Symlinked files are ignored.

In the Agents window left rail, a collapsible **More** section under Settings lists every customization type with its count (most items first); click one to open the Customizations window on it.

The Agent Window is laid out as separate rounded cards on a dark gray backdrop (left rail, chat, right panel, icon list), with a soft glide-in and a faintly lit top edge on each card. It follows your reduced-motion setting.

In the Agent Window the left rail shares the top bar's surface, so it looks like one piece with it; when it closes, the chat card expands to fill the space.

The right-hand icon list in the Agent Window works like the editor activity bar (Plan, Changes, Files, Browser, Terminal) with a clear active indicator and a changes badge; the panel title bar shows the icon, name and count.

## Terminal menu and side position
The **…** menu in the Agent Window terminal toolbar: scroll to previous/next command (Ctrl+↑/↓), clear terminal, run active file, run selected text, start dictation (local; types only, never presses Enter), go to recent directory (Ctrl+G) and run recent command (Ctrl+Alt+R; commands the agent ran). Keys and commands you type are not recorded. **Move to side** moves the terminal from the bottom to a right side column that expands sideways; the position is remembered.

## Connectors
The **Connectors & Plugins** window (opened from the Agent Window's left nav; a separate window with a blurred backdrop) connects the agent live to real apps (GitHub, Linear, Notion, Sentry, Supabase, Figma, Stripe and more) through their official remote MCP servers. Search, pick a category, click a card to read about it, press **Connect**; sign-in opens in your browser, and "Connected" is not shown until you are signed in (a **Sign in** button appears instead). Tools that change data ask for your approval every time, and **Disconnect** removes access. The **Plugins** tab reads Claude-compatible marketplaces on GitHub live (the official one by default; you can add your own `owner/repo` marketplace); only a plugin's remote (https) servers are added, local commands and secret-bearing ones are skipped. Reading a marketplace and plugin logos (the repo's GitHub avatar) are requested anonymously, but your IP is visible to GitHub (outside Türkiye); while connected, tool calls and replies go to that service (possibly abroad).

## See also

[Local AI](Local-AI) · [Privacy and Security](Privacy-and-Security) · [Shortcuts](Shortcuts)

<!-- vault:lang:start -->
---
🌐 [Türkçe](Yapay-Zeka-Asistani)
<!-- vault:lang:end -->

## Which file is sent?
The chip above the chat box shows the active file that will go to the AI and its size (selected lines, character count, or "first 20K characters"). Click it to turn the context off. Secret files such as `.env`, `.pem`, `id_rsa` or credentials are never sent; the chip says "secret file, not sent".

## Plan first and test generation (Agent mode)
`/plan <task>` makes the agent write a numbered plan only; tick the steps you approve and press "Apply selected" — unticked steps are skipped. `/tests` writes, runs and fixes tests for the selected code (or the active file).

## Context meter
Above the chat box, "Context: 3.2k / 32k" shows the last prompt's tokens against the model's reported maximum context (local Ollama). It turns amber above 80%. The effective window can be smaller; nothing is trimmed automatically.

## Trim long chats automatically
Settings → AI → **Trim long chats automatically (context budget)**. Off by default. When on, the oldest messages are left out of what is sent to the model once your chosen token budget is exceeded; the chat itself is kept.

## Agent safety: risk labels, profiles, action log
- Approval cards now show a **risk label** (writes files / uses the network / destructive / needs privileges). Network, destructive and privileged commands always ask, even in full autonomy.
- Settings → AI → **Agent restriction profile**: *Consult (read-only)*, *write to one folder only*, *tests only* or full.
- Content that looks like a key, token or password is never written automatically; you get a warning and must approve.
- If the agent fails the same action repeatedly it stops and asks you (limit in settings).
- **What did the agent do?** under an agent reply lists every tool call (kept in memory only) and exports to Markdown.

## Agent flow: step mode, verification, session permissions
- **Step-by-step mode** (Settings → AI): the agent pauses after every tool round and asks before continuing.
- **Verify automatically before finishing** (off by default): after changing files the agent runs your project's own typecheck/lint/test commands (same approval rules) and tries to fix failures; if it cannot, it says it could not verify.
- Edit approval cards offer **Always approve this tool in this session**; active permissions are listed above the input and can be revoked in one click. Commands never get session permissions.
- Repeated file reads are served from a per-run cache (invalidated by any write or command).

## @ context mentions
Type `@` in the chat box: **@diff** (working-tree changes, secret files excluded), **@errors** (Problems panel), **@selection** (selected code) and **@folder/** (its file names). Content is gathered locally, secrets are masked, and it only goes to your local model.

## Explain or fix from the Problems panel
Hover an error or warning in the Problems panel: **explain** (chat, no changes) or **fix** (agent). The error and the lines around it go to your local model; secret files are never read for this.

## Drag and drop
Drag a file, folder or tab from the explorer onto the chat box to add it as an `@` mention (secret files and paths outside the workspace are refused).

## Deny with a reason
On an edit approval card choose **Deny + reason**; your note (max 300 characters) goes back to the agent so it does not repeat the change.

## Files changed by the agent
Files the agent changed in its last run get a dot in the explorer; the bar under the chat opens them one by one for review.

## Ask about selected code
Select code in the editor and right-click: **AI: explain this / simplify / review performance / any security issue?** The answer appears in a small card (copy it or move it to the chat). Code from secret files is never sent; everything stays with your local model.

## Task templates
With a folder open, type `/task-fix`, `/task-test`, `/task-refactor`, `/task-docs` or `/task-deps` (optionally followed by details). The agent gets a ready brief and verifies with your project's own commands; `/task-deps` only reviews and installs nothing. Write your own templates in `.nova/commands/`.

## Task board
The plan from `/plan` is now a live board: add, remove and reorder steps before applying. While the agent works, each step shows as to do, in progress, done or blocked.

## Prompt-injection warning
If a file, command output or MCP result the agent reads contains text aimed at the model ("ignore previous instructions", "run this command"…), chat shows a warning and, for the rest of that run, edits and commands are no longer auto-approved. It is a heuristic, not a guarantee.

## Export and import chats
In the chat list, export a chat as Markdown or JSON (secret-like values are masked; tool output is not included). Import a JSON chat with the upload icon at the bottom; the file is validated and added as a new chat.

## Reasoning trace
For models that think before answering (`<think>` blocks), the reasoning is shown folded and dimmed. It is left out when you copy a message, export a chat, and from the history sent to the model.

## Context sets
Send a message with your `@file` mentions and instruction, then type `/ctx-save name` to keep it. In any chat, `/ctx name` puts it back in the input box (edit before sending), `/ctx` lists sets and `/ctx-del name` removes one. Stored only on this device; messages containing secrets are not saved.

## Read replies aloud
Use the speaker button under a finished reply. It uses your device's own speech voices only; if there is none for your language, nothing is read (cloud voices are never used). Code blocks and links are skipped.

## Edit a message and regenerate
Hover one of your messages and click the pencil: the chat is cut back to just before it, your text goes back into the input box, and the old version is kept as a separate chat named "(previous version)".

## Bookmarks in a chat
Click the bookmark icon on any message to mark it. A bookmark list appears in the chat header; click an entry to jump to that message. Bookmarks stay on this device.

## Prompt template history
When you edit a saved prompt template, the old text is kept (up to 10 versions). Open "Previous versions" while editing and click one to put it back in the box; saving is up to you. Deleting a template deletes its history.

## Local usage statistics
Settings > AI shows a few counters: agent runs, average run time, tokens reported by the model, and how many agent approvals and inline edits you accepted. Counters only (no content), stored on this device, never sent anywhere; reset them any time.

## Analyze a crash log
In Settings > About > Crash log, "Analyze with AI (local)" asks your local model what may have happened. Secret-like values and user-name paths are hidden first; nothing is stored or sent elsewhere.

## Chat branches
Use the branch icon under a reply to continue from that point in a new chat while the original stays untouched. Related chats appear as tabs above the conversation (Main chat, Branch 1, ...).

## Summarize trimmed messages
With the context budget on, you can also turn on "Summarize trimmed older messages (local model)" in Settings > AI. Instead of just being dropped, the oldest messages become a short summary shown above the chat; you can edit or delete it. Off by default; it is made by your local model and never leaves your device.

## Suggested files
While you type a question with a folder open, small chips suggest related files: ones imported by the open file, ones whose name matches your question, and recently opened ones. Click a chip to add `@file` to your message; nothing is added automatically.

## Memory layers
Beyond a project-level `NOVA.md`/`AGENTS.md`, you can keep (1) a global memory in `~/.nova/NOVA.md` that applies to every project, and (2) folder memories: a `NOVA.md` or `AGENTS.md` in a subfolder is shown to the agent only when it works on a file in that folder. The line above the chat box tells you how many of each exist. Keep personal data and secrets out of these files.

## Block an MCP tool for the agent
In Settings > MCP, open a server's Tools tab, expand a tool and press "Block for the agent". The agent no longer sees it and it cannot run. This only restricts; approval rules do not change.

## Keyboard approval and screen readers
With the chat panel focused, press `Alt+Y` to approve or `Alt+N` to deny the oldest pending action. Alt+Y only works for low-risk file edits and non-destructive MCP tools; commands and risky actions must be approved with the button. Streaming text is not read aloud; screen readers only hear "approval needed" and "response finished".

## A separate model for explanations
Settings > AI > Explain and summary model: a small, fast local model used for code explanations, error analysis, chat summaries and "why this line". Leave it empty (or if the model is not installed) and one is picked automatically. Chat, agent and completion models are set separately.

## Recommended local models
Settings > AI > Ollama manager lists recommended Qwen2.5-Coder models with their typical role, approximate size and whether they fit your memory ("fits", "tight", "not enough memory"). "Select" only fills the name box; the download starts after you confirm and Ollama does it (uses data and disk).

## Compare models
With two or more installed models, Settings > AI > Ollama manager has "Compare models": type a question, pick models A and B, and see both answers side by side with a line-similarity summary. Models run one after the other. The question only goes to your local Ollama and is not stored; copy the answer you prefer.

## Agent board view
The Agents window board has a List / Board switch. Board view groups runs into In progress, Review (awaiting approval) and Done columns with step, changed-file count and a conflict badge. It only shows status; stopping a run stays in the list view.

## Learn from a failed session
When a chat or agent session had errors, "Learn from this session" appears above the chat. The local model drafts 2 to 5 short lessons (what was tried, what did not work). You can edit them; they are appended to your project memory file (NOVA.md, or the instructions file you already have) only after you confirm. Nothing is written automatically.

## Reference library
Settings > AI > Reference library lets you pick your own folder of documents (md, txt, html). Type `@library` in a chat message and your message is searched in those files by keyword; the best passages are added for the local model. Nothing is downloaded from the internet, the index lives only in memory, and only the folder path is stored.

## Symbol context: @refs
Type `@refs` in a chat message to add where the name under your cursor (or your selection) is defined, which files import it and where it is used. It is a text search over your workspace (not a language server), is masked for secrets and goes only to the local model.

## Agent evaluations
Settings > AI > Agent evaluations reads task definitions from `.nova/evals/*.json` in your workspace (a prompt plus checks such as file exists, file contains, file must not contain, or a command). "Send prompt" gives the task to the agent; afterwards "Verify" shows pass/fail per check. Command checks run only after you confirm and only if they are safe build/test commands. Change the model or instructions and re-run to compare.

## Dependency security scan
Settings > AI > Dependency security scan runs `npm audit` after you confirm (package names and versions go to the npm registry; your code does not), explains the findings with your local model and drafts an upgrade plan (non-breaking fixes first, breaking ones flagged). The agent only gets the upgrade if you click "Hand the upgrade to the agent", and it still asks approval for every file and command. npm projects only (needs `package-lock.json`).

## Serve NovaCode as an MCP server
Settings > AI > Serve NovaCode as an MCP server lets other tools on your computer (local agents, IDEs) see the open workspace **read-only**: list folders, read files, search. It is off by default and every time the app starts; turning it on asks for confirmation. It listens only on `127.0.0.1` and needs a token that changes on every start (copy it from the same panel). There is no writing and no command tool; secret files stay blocked. The connecting program decides what it does with what it reads, so share the token only with programs you trust.

## Extension tools for the agent
A local extension can add tools for the agent if its `extension.json` asks for the `agent.tool` permission and lists them under `contributes.tools` (you see the permission when you approve the extension). In the extension, `nova.agent.registerTool('name', async (text) => 'result')` receives and returns plain text only. The agent asks for your approval **on every call**, the output is treated as untrusted content, and the read-only, folder and tests profiles keep these tools off.

## Checkpoints: undo an agent step
When the agent has written files, a "Checkpoints" link appears under its message. Pick a step and "Go back to before this step": you see which files come back, which created ones are deleted, and files **you** changed after the agent are flagged and left unselected. Restoring asks for confirmation and saves the current version to local history first, so it can be undone too. Checkpoints are kept on this device for 7 days (only reopened when the same folder is open). Files changed, created or deleted by a **command the agent ran** (`run_command`) are tracked too, in a git repository: they appear in the same list and come back the same way (files ignored by `.gitignore`, binary and very large files are skipped). **Git history is not undone**: if a command made a commit or switched branch, the tool output says so and suggests `git reset --soft <old>`; nothing is reset automatically.

## Refactoring recipes
In the Search panel's Replace area, the **Recipes** list fills the search and replace fields from a recipe (built in, or your own JSON files in `.nova/recipes/`). Nothing is applied by the recipe itself: "Replace all" shows the usual line-by-line preview and you choose the lines. Recipes with a `prompt` (for example `var` → `const/let`, callback → async/await) are handed to the agent only when you pick them, and the agent asks for your approval on every file change. Example file: `{ "name": "Remove console.log", "search": { "query": "console\\.log\\(.*\\);?", "replacement": "", "regex": true, "include": "src/**/*.js" } }`.

## Semantic code index
Settings > AI > Local semantic code index splits your workspace into pieces and embeds them with a local embedding model in Ollama (for example `ollama pull nomic-embed-text`). Then type `@code` in chat: your message becomes the query and the most relevant code pieces are added ("where is login handled?"). Building asks for confirmation, runs in the background and can be cancelled. File contents go only to the Ollama on this computer; the index lives as vectors in `.nova-cache/` in the workspace (no code text, secret and binary files excluded) and "Delete index" removes it. Update it by hand after big changes.

## Background agent tasks
Agent tasks keep running in the background while you work; the Agents window shows them. Only one agent writes files in a folder at a time: a second agent waits up to 90 seconds for its turn and is then refused, so two agents never overwrite each other. When a task finishes (or fails) you get a desktop notification with the label and counts (files changed, commands, seconds) if the app is in the background or the task took 20 seconds or more; clicking it brings the window forward. No prompt or output text is put in the notification.

## Parallel agent sessions (separate worktree)
Turn on **Settings > AI > Use a separate worktree** and each agent task runs in its own git worktree and branch outside your project, so several agents can work in parallel without touching your files. When a task finishes you can show its diff, **merge** it into your current branch, **undo the merge** (only if nothing newer was committed) or **discard** it; each asks for confirmation. Your folder must be the root of a trusted git repository with at least one commit, and uncommitted changes are not visible to the agent. Conflicts open in the Git panel's conflict resolver. Nothing is pushed anywhere.

## Subtask delegation
Under **Settings > AI > Subtask delegation** choose how many sub-agents may run at once (off by default, 2 recommended). The agent can then split a big job into up to 4 independent subtasks. You approve the plan first; each subtask runs in its own agent session (in a separate worktree when the folder is a git repository), shows on the Agents board as "↳ title", and its approval requests appear in the main chat. The main agent gets a short summary of each result; the changes are never merged automatically, you merge them from the same settings page.

## Next edit suggestion
Turn on **Settings > AI > Next edit suggestion** (off by default). After you change a piece of a line (for example rename `userName` to `userId`) and pause, the next place in the file with the same piece is underlined: **Tab** jumps there, **Tab** again applies it and moves to the next one, **Esc** dismisses. It only reacts to meaningful single-line changes, never fires with a suggestion box open, and uses no model: nothing leaves your device.

## Agent commands in a dev container
Under **Settings > AI > Agent commands in a dev container**, start a local Docker container (from `.devcontainer/devcontainer.json`; you see and approve the full `docker run` command). The commands the agent runs then execute inside the container with only your folder mounted (no privileges, no Docker socket, no host network); file tools still work on the folder. Tick **disable network** to start it with `--network none`. Agents in separate worktrees do not use it. The container is removed when you stop it or quit the app.

## No-network mode (partial)
**Settings > AI > No-network mode** (off by default) gives the agent's commands proxy and offline environment variables (npm, pip, cargo, go, git) and makes network commands ask for approval with a warning. **It is not full isolation**: a program that ignores these variables can still reach the network. For real isolation start the dev container with "disable network".

## Agent debugging (read-only)
In agent mode the AI can ask to run a Node/JS file with up to 5 breakpoints (`debug_inspect`). **Every call needs your approval.** At the first stop it reads the call stack, local variables and watch expressions, then closes the session: no writes (watch expressions that would change something are rejected). Variables with secret-looking names are hidden. It will not start while your own debug session is open.

**Loop guard:** if the model calls the same tool with the same input and keeps getting the same result, the third call is **not run** (no approval prompt either); it is told to change its approach, and if it keeps repeating, the agent stops with a message.

**Python (`.py`):** uses only the standard library (nothing to install). Besides the first stop it supports **conditional breakpoints** (`conditions`, e.g. `i == 3`), **stopping on the Nth hit** (`hit_count`) and **stepping** up to 20 lines (`steps`, `step_mode`: into / over / out) with the local variables that changed at each step. Conditions and watch expressions are evaluated on a safe whitelist (names, `.attribute`, `[index]`, arithmetic, comparisons, `and/or/not`, `in`, `len/abs/min/max/str/int`) on plain built-in values only: your classes' `__eq__`, `__bool__`, `__repr__` and properties **never run**, and conditions that mention secret-looking names are refused.

## Structural search and replace
In the Search panel, **Structural search** finds code by its syntax tree instead of text. Write a code snippet as the pattern: `$NAME` captures one expression, `$$$NAME` a list. Example: `console.log($$$ARGS)` finds every call (not comments or strings); `try { $$$B } catch ($E) {}` finds empty catch blocks. Add a replacement template (`logger.debug($$$ARGS)`), preview, tick the matches and apply (with confirmation). Each file is re-parsed and not written if the result would be invalid code. JS/TS only; local parser, no network.

## Workspace folders (multi-root, partial)
Under **Settings > Trust > Workspace folders** you can add up to 8 extra folders next to the open one. Search and Git work in them and their files can be opened and saved; the file tree, language servers and AI tools still work only in the main folder. A folder is added only from the folder picker, after you confirm read/write access, and it must be trusted. The home folder, drive roots and folders containing or inside another root are refused. The list can be exported/imported as `.nova-workspace.json` (imports also need your confirmation).
