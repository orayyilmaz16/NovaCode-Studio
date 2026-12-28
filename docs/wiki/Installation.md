# Installation

Download from [Releases / Latest](https://github.com/orayyilmaz16/NovaCode-Studio/releases/latest).

| OS | File |
|---|---|
| Windows 10/11 (x64) | `NovaCode-Studio-Setup-<version>.exe` |
| macOS (Intel and Apple Silicon) | `NovaCode-Studio-<version>-mac-x64.dmg` / `-mac-arm64.dmg` (and `.zip`) |
| Linux (x64) | `NovaCode-Studio-<version>-linux-x64.AppImage` or `.deb` |

## Signing warnings
None of the packages are signed.
- **Windows:** SmartScreen may warn.
- **macOS:** asks for an "open anyway" confirmation on first launch. Unsigned macOS has no auto-update; download new versions manually.

## Updates
Updates come from GitHub Releases. Update check on launch is on, auto-download is off, and installing needs your approval: "Download and update" installs silently in the background without the installer wizard and reopens the editor on the new version (unsaved changes come back as drafts). On the first launch after an update, a quiet "What's new" badge appears in the status bar (no window is forced open; Help → What's new opens it too); turn it off in Settings → About. You can also pick the Stable or Beta update channel there. The **Versions** tab in the update window lets you switch to any version, including rolling back to an older one (pre-releases are listed on the Beta channel); your files and settings are not deleted, but an older version may not recognise newer settings.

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
