# Installation

Download from [Releases / Latest](https://github.com/orayyilmaz16/NovaCode-Studio/releases/latest).

| OS | File |
|---|---|
| Windows 10/11 (x64) | `NovaCode-Studio-Setup-<version>.exe` |
| macOS (Intel and Apple Silicon) | `NovaCode-Studio-<version>-mac-x64.dmg` / `-mac-arm64.dmg` (`.zip` only in code-signed releases) |
| Linux (x64) | `NovaCode-Studio-<version>-linux-x64.AppImage` or `.deb` |

## Signing warnings
None of the packages are signed.
- **Windows:** SmartScreen may warn.
- **macOS (experimental):** asks for an "open anyway" confirmation on first launch. Unsigned macOS has no auto-update; download new versions manually.

## Verify what you downloaded
Packages are unsigned, so you can check yourself that the file came from this repository unchanged (needs the GitHub CLI):
1. Download the file from the Release page.
2. Run `gh attestation verify <file> -R orayyilmaz16/NovaCode-Studio`. Success means the file was built by this repository's workflow (SLSA build provenance).
3. Also compare `sha512sum <file>` (on Windows `certutil -hashfile <file> SHA512`) with the `sha512` value in the Release's `latest.yml` (it is stored base64-encoded, so convert the hex output to base64 first).
The in-app updater verifies the same `latest.yml` digest automatically.

## Updates
Updates come from GitHub Releases. Update check on launch is on, auto-download is off, and installing needs your approval: "Download and update" installs silently in the background without the installer wizard and reopens the editor on the new version (unsaved changes come back as drafts). On the first launch after an update, a quiet "What's new" badge appears in the status bar (no window is forced open; Help → What's new opens it too); turn it off in Settings → About. You can also pick the Stable or Beta update channel there. The **Versions** tab in the update window lets you switch to any version, including rolling back to an older one (pre-releases are listed on the Beta channel); your files and settings are not deleted, but an older version may not recognise newer settings.

### How updates work per platform
| Platform | Updates |
|---|---|
| Windows (installer) | In-app; an "Updating" window is shown while installing. |
| Linux AppImage | In-app updating is expected; not yet tried on a real Linux machine. |
| Linux `.deb` | Automatic updates are not guaranteed; install the new version manually. |
| macOS | Packages are unsigned, so there is no auto-update; download the new version manually. |

## If opening after an update is slow

Updates install silently: the app closes, the old version is removed, the new files (about 370 MB) are unpacked, and the app restarts. On a fast computer this takes 10–12 s. If it takes noticeably longer (over 20 s), Windows Defender is usually scanning every installed file. Excluding the install folder from scanning shortens it.

1. **Windows Security** → Virus & threat protection → Virus & threat protection settings → **Add or remove exclusions**.
2. **Add an exclusion** → **Folder** → pick `%LOCALAPPDATA%\Programs\NovaCode Studio` (or the folder you chose at install time).
3. Compare the time on your next update. The measured time is the `installMs` value (milliseconds) in `%APPDATA%\NovaCode Studio\update-timing.json`.

Good to know:
- An exclusion removes that folder from real-time scanning. Add only NovaCode Studio's own install folder, never your user folder, your projects or `Downloads`.
- The app does not change this setting by itself and never will; it needs administrator rights and your decision.
- On a managed work computer, exclusions are usually set by IT; ask them.
- You don't have to add it. Updates still work, they may just take longer.

## Run from source
```bash
npm install
npm run electron:dev      # desktop development
npm run dev               # web (Vite): http://localhost:5173
npm run electron:build    # Windows installer (release/)
```
The web build is for development and trying things out; file system, Git, terminal, AI and SSH do not work there.

Next: install Ollama on the [Local AI](Local-AI) page.

## See also

[Shortcuts](Shortcuts) · [Local AI](Local-AI) · [FAQ](FAQ)

<!-- vault:lang:start -->
---
🌐 [Türkçe](Kurulum)
<!-- vault:lang:end -->
