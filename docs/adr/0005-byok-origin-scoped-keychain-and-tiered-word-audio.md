---
status: accepted
---

# BYOK Origin-Scoped Keychain and Tiered Word Audio

Peekturn Desktop runs with zero developer backend and zero user accounts, using a Bring-Your-Own-Key streaming Chat Completions client (`internal/explain/client.go`), origin-scoped macOS Keychain storage (`settings.go`), and key-free tiered word pronunciation (`internal/speech/youdao.go`, `speech.go`). API keys never touch `settings.json`; each key is stored in macOS Keychain under a service name derived from `SHA-256(scheme://idna-host:port)` and the local login username, matching `net/http` IDNA host normalization, with redirects disabled and `http://` restricted to localhost. DeepSeek endpoints and `deepseek-*` models receive `thinking: { type: "disabled" }`, and strict JSON decoding (`internal/explain/explanation.go`) enforces the 9-field explanation schema. Single-word pronunciation fetches bounded (`<= 2 MiB`, 4 s timeout, no redirects) MPEG audio for one sanitized English word from Youdao Dictionary and falls back silently to macOS `/usr/bin/say`; example sentences always use `/usr/bin/say`.

## Considered Options

- **Store one global API key or write keys into `settings.json`**: Simpler settings code, but risks sending one provider's secret to a different endpoint or exposing credentials in plaintext backups.
- **Use macOS `say` exclusively or send full sentences to external TTS**: `say` alone often sounds mechanical on isolated headwords, while sending sentences to an external voice endpoint would leak surrounding reading context.

## Consequences

- Changing provider scheme, host, or port isolates credentials cleanly and never guesses or reuses ambiguous legacy keys (`settings_test.go`).
- Settings writes use partial patches (`SettingsPatch`) and monotonic revisions so late refreshes or reopened windows cannot overwrite unsaved edits or card language switches (`scripts/test_frontend.cjs`).
- `speech.WordTerm` rejects phrases and sentences so surrounding reading text never reaches the unofficial Youdao endpoint, and invalid/non-MPEG bodies fall back cleanly to macOS speech without surfacing an error.
