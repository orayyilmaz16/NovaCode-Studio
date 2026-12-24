# FAQ

**Do I need an account or API key?** No. AI runs on local Ollama. You connect a GitHub account only for GitHub features.

**Is my code sent anywhere?** No. See [Privacy and Security](Privacy-and-Security).

**AI features do not work.** Is Ollama running and have you pulled a model? See [Local AI](Local-AI).

**Commit messages are poor.** Small models (0.5b) are not enough; pull 7b or larger.

**Windows shows a SmartScreen warning.** Packages are unsigned; this is expected.

**macOS does not auto-update.** Unsigned macOS has no auto-update; download the new version manually.

**The debugger does not support Python.** Correct, it is Node/JavaScript only.

**Can I install extensions?** Color themes only from the store. Code-running **local** extensions (`.nova/extensions/`) exist behind an experimental setting that is off by default; they run isolated, without network access, and only after your approval.

**No terminal/Git in the web build.** The web build is for development and trying things out; those features need the desktop app.

**How does collaborative editing work?** You run the open-source Yjs sync server (`server/sync-server.mjs`) on your own server; `wss://` is required.

**Found a bug / have a suggestion.** Use Help → Report an issue (or the command palette): version, OS family and channel are written into a ready GitHub draft; you see exactly what goes in and it opens in the browser only if you confirm. Nothing is sent automatically, and what you send is public (do not write secrets). You can also [open an issue](https://github.com/orayyilmaz16/NovaCode-Studio/issues) directly. For vulnerabilities use the `SECURITY.md` channel.

**The app crashed, what should I do?** Copy the record from Settings → About → Crash log and paste it into an [issue](https://github.com/orayyilmaz16/NovaCode-Studio/issues). The record stays on your device; paths are reduced to file names and it contains no personal data. You do not have to share it; "Delete log" removes it.

## See also

[Installation](Installation) · [Shortcuts](Shortcuts) · [Editor and Explorer](Editor-and-Explorer)

<!-- vault:lang:start -->
---
🌐 [Türkçe](SSS)
<!-- vault:lang:end -->
