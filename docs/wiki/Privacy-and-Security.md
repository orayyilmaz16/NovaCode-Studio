# Privacy and Security

Full notice: `PRIVACY.md` in the repository.

## Where is your data?
- Your code, chats and voice are **sent nowhere**. AI works only with Ollama on `localhost` and local Whisper. (Exception: input to tools you call on MCP servers you defined.)
- Settings, chat sessions, local history and SSH profiles stay on this device only.
- **Crash log:** if the app crashes, a short record (error type, version, operating system, shortened message and stack) is kept on this device only; paths are reduced to file names, no personal data or content is written, at most 30 entries for 30 days. It is never sent anywhere; copy or delete it in Settings → About.
- **Smart welcome:** a counter of which feature you used and when (only the feature name and time; no file names, paths or content; at most 300 events, 30 days) powers the welcome-page suggestions. It stays on this device and is sent nowhere. Use "Delete data" or "Turn off" on the welcome page to remove it.
- GitHub and sync tokens are stored with OS encryption (`safeStorage`). Passwords are never stored.
- **Usage analytics is currently off:** no collection address is defined. If enabled later, it will run only with your consent, as anonymous counters without identity.

**Agent history (off by default):** if you turn it on, the title, status, duration, changed file paths and step timeline (tool name, duration and result only) of finished agents are kept on this computer for 30 days. Prompts, replies, tool input/output and file content are never stored; turning it off or choosing "Delete history" removes everything.

## Addresses the app connects to
| Address | Why |
|---|---|
| `github.com`, `api.github.com` | sign-in, PRs, updates |
| `open-vsx.org`, `openvsx.eclipsecontent.org` | extension store and its download network |
| `electronjs.org` | Electron version info shown in About |
| The `wss://` address you enter | collaborative editing |
| The SSH address you enter | remote workspace |
| MCP servers you define | tool calls |
| The address in a `.http` file you send | REST client (only when you click "Send request") |

## Security model
- `contextIsolation` and `sandbox` are on; no Node access in the renderer.
- IPC input and file paths are validated in the main process.
- An untrusted folder opens in restricted mode. The first time you open a folder the app asks; the default (Enter) is **Open in restricted mode (Safe)**. The dialog shows what stays available in restricted mode (editing, search, git status, AI chat with approval) and what is off (language servers, debugger, tasks, git writes, the agent's unattended commands). Your choice is remembered, so the same folder does not ask again. Later you can trust it from the **Restricted mode** badge in the status bar or from **Settings → Trust and consent → Open folder**, or remove trust with **Switch to restricted mode**. The remembered choice stays on this device only.
- In a remote workspace, a changed server fingerprint rejects the connection.
- Collaborative editing requires `wss://`; the server runs on your own machine.
- Collaborative editing requires GitHub sign-in: without it, it does not connect. The GitHub access token never reaches the interface; the app sends it once, and only to the server you entered when that server is in GitHub mode. The server only has GitHub verify it, never stores it, and issues a 12-hour session. You must trust the server operator.
- In collaborative editing, other participants see only your GitHub username on your cursor (no avatar or email; it stays in memory for the session). Turn it off in Settings to appear as "Guest".

## Reporting a crash as an issue
Settings → About → crash log has a **Report as an issue** button. It never sends anything by itself: it shows you the exact summary (newest crash entry, already cleaned on your device: paths reduced to file names, emails and user name removed) and, only if you confirm, opens a GitHub issue draft in your browser. The draft is yours to edit; GitHub issues are **public** and the data goes to GitHub (United States), so review it first and never include secrets.

## Withdraw consent
Settings → Trust and consent. The **Data flow summary** at the top of the page shows, based on your current settings, where data can go (anonymous counter, shared editing, update check, local history, AI) at a glance; it is read-only and changes no setting.

## Reporting a vulnerability
Do not post it in a public issue; use the `SECURITY.md` channel in the repository.

## SSH port tunnel
The "Tunnel" row opens a port of your connected SSH server on this computer, bound to `127.0.0.1` only (never the local network). Traffic goes only through your own SSH session; nothing is stored and nothing goes to a third party or abroad.

## See also

[AI Assistant](AI-Assistant) · [Local AI](Local-AI) · [FAQ](FAQ)

> **Workspace settings:** "Write as workspace settings" in Settings → About writes your changed settings to `.nova/settings.json` in the open folder; people who share the folder get the same settings after confirming "Apply workspace settings". It only works in a folder you trust. Consent, identity, server, key and command-running settings (run commands, shell, agent autonomy, AI instructions, update and extension settings) are never written or applied, and the file is always validated against the schema.

<!-- vault:lang:start -->
---
🌐 [Türkçe](Gizlilik-ve-Guvenlik)
<!-- vault:lang:end -->

## Collaboration invites and the agent board
- An invite link carries the room id and server address but **not the token**. An invite from someone else changes the server setting only after you see the server name and confirm (file content goes to that server while co-editing).
- The agent board keeps no prompts or file content; only a label, status and relative file paths, in memory. The optional **History** is off by default: if you turn it on, the title, status, duration and file paths of finished agents are kept only on this computer for 30 days (at most 100 records); turning it off or **Delete history** removes them.


## Extensions and running code
Extensions installed from Open VSX contribute only a **color theme**; no extension code runs inside NovaCode. You can run **local extensions** from `.nova/extensions/<name>/` in your workspace via Settings → Extensions → "Run local extensions (experimental)"; the setting is **off by default**. An extension runs in an isolated environment: no network, no file writes, it can only show messages and (if you allow it) read the text of the active file or search plain text in the workspace (`workspace.search`: secret files excluded, only relative paths and short lines come back, query count limited); data never leaves your device. For each extension its name, version and permissions are shown and your explicit approval is requested (asked again if the code changes; if the files change while it runs, this is detected immediately, the extension is stopped and approval is requested again; only the extension folder is watched). Each extension runs in its own process; its response time, CPU and memory are measured: it warns when slow or memory-hungry and is stopped on overuse (palette: "Show extension status"). You can change the memory warning and stop thresholds in Settings → Extensions (warning 128-512 MB, stop 384-1536 MB; the warning is always below the stop). You can mute the "slow" notice per extension; this only silences the notice, measuring and stopping continue, and the memory warning cannot be muted. Note: Chromium has no hard memory limit; overuse is caught by measurement, after the fact. Measurements stay on your device. It does not run in untrusted folders or remote (SSH) workspaces. The source is unsigned: only run code you know. You can revoke approvals from the palette ("Remove extension approvals for this folder").

**Extension signatures:** if a local extension folder has a `SIGNATURE.json`, the package is verified (Ed25519, file list + SHA-256). On first install the author's fingerprint is shown and you approve it; later versions must come with the same key, and a changed key raises a warning and asks again. If a signed extension's files change later (side files included) the extension **does not run** and the reason is shown; going back to an older version or silently removing the signature is blocked. Unsigned extensions keep working in a visible "developer mode". A signature shows the publisher and that the content has not changed, **not that it is harmless**; the permission model and isolation limit the harm, and permissions still need your approval in a signed package. The author's identity is not verified and no personal data is collected; the stored fingerprint stays on your device. You can sign your own extension offline with `npm run nova-ext -- keygen|sign|verify`.

> **Update channel:** Settings → About → Update channel (Stable by default). Beta also offers GitHub pre-releases; checking sends only your IP and app version to github.com, same as before.

## Collaboration chat and line comments
In a shared editing room you can send short messages (shown at your cursor) and comment on lines. They are **temporary**: only people in the same file room see them, they live in the sync server's memory and disappear when the last person leaves; nothing is written to disk or logs. If the sync server may be outside Türkiye, the feature stays off until **you** give explicit consent (Law No. 6698, Art. 9) — per server, withdrawable at any time. If the server is yours and in Türkiye, you can declare that instead. Data involved: message/comment text, your GitHub username, line position, time. If you run the sync server yourself, it also caps memory per room: document size (`NOVA_SYNC_MAX_DOC_BYTES`, default 64 MB) and number of line comments (`NOVA_SYNC_MAX_COMMENTS`, default 250); a connection that exceeds a cap is closed.

- **My local data:** Settings > About shows a summary of the local entries on this device (values are never shown), lets you export them (preferences only by default) and delete them (content / everything). It all stays on this device.

- **Memory usage:** Settings > About shows memory use by process type and warns above 1,500 MB.

- **Network activity:** Settings > About shows which hosts the app window contacted this session and how often (no paths or content; background requests are out of scope).

- **Security diagnostics report:** Settings > About > Generate report gives versions, window security settings and a CSP summary as copyable text (no paths or personal data).

- **Disk usage:** Settings > About shows the size of app data (local history, extensions, caches); it deletes nothing.

- **Environment check:** Settings > About shows Node, Git and Python versions; you can copy the diagnostics (no paths included).
