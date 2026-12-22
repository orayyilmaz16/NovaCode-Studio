# Local AI

NovaCode's only AI provider is local [Ollama](https://ollama.com). Your code and chats never leave your computer.

## Setup
1. Install and start Ollama from [ollama.com](https://ollama.com).
2. Pull a coding model:
   ```bash
   ollama pull qwen2.5-coder:7b     # on a weak machine: qwen2.5-coder:3b
   ```
3. For inline code completion, also pull a small model:
   ```bash
   ollama pull qwen2.5-coder:0.5b
   ```
4. Open the app and pick the model in the AI panel's model menu (Chat and Agent are chosen separately).
5. For Agent mode, enlarge the context: start Ollama with the `OLLAMA_CONTEXT_LENGTH=16384` environment variable.

## Choosing a model
| Task | Suggestion |
|---|---|
| Chat and agent | 7b or larger |
| Inline completion | 0.5b (small for speed) |
| Commit message | 7b or larger; small models like 0.5b are not enough |

The commit message model is picked automatically from installed models.

## Voice input (optional)
Uses local Whisper (whisper.cpp); the app starts and stops the server. A `ggml-*.bin` model is required. Audio never leaves the device.

## Troubleshooting
- **Empty model list:** is Ollama running and have you pulled at least one model?
- **Agent forgets context:** raise `OLLAMA_CONTEXT_LENGTH` as above.
- More in the [FAQ](FAQ).

## See also

[AI Assistant](AI-Assistant) · [Privacy and Security](Privacy-and-Security) · [Installation](Installation)

<!-- vault:lang:start -->
---
🌐 [Türkçe](Yerel-Yapay-Zeka)
<!-- vault:lang:end -->
