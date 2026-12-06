# FAQ

**Do I need an account or API key?** No. AI runs on local Ollama. You connect a GitHub account only for GitHub features.

**Is my code sent anywhere?** No. See [Privacy and Security](Privacy-and-Security).

**AI features do not work.** Is Ollama running and have you pulled a model? See [Local AI](Local-AI).

**Commit messages are poor.** Small models (0.5b) are not enough; pull 7b or larger.

**Windows shows a SmartScreen warning.** Packages are unsigned; this is expected.

**macOS does not auto-update.** Unsigned macOS has no auto-update; download the new version manually.

**The debugger does not support Python.** Correct, it is Node/JavaScript only.

**Can I install extensions?** Color themes only. Extensions that run code are not supported.

**No terminal/Git in the web build.** The web build is for development and trying things out; those features need the desktop app.

**How does collaborative editing work?** You run the open-source Yjs sync server (`server/sync-server.mjs`) on your own server; `wss://` is required.

**Found a bug / have a suggestion.** [Open an issue](https://github.com/orayyilmaz16/NovaCode-Studio/issues). For vulnerabilities use the `SECURITY.md` channel.
