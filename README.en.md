<div align="center">

<img src="frontend/brand-icon.png" width="84" height="84" alt="Peekturn Desktop icon">

<h1>Peekturn Desktop</h1>

**macOS screen lookup tool that explains the English word under your pointer with context and pronunciation**

[中文](README.md) · English · [Project page](https://wake-c.github.io/projects/peekturn-desktop/)

<p>
  <a href="https://github.com/Wake-C/inlineExplain/releases/latest"><img src="https://img.shields.io/badge/release-v0.2.0-0066DC?style=flat-square" alt="Latest release v0.2.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-425268?style=flat-square" alt="Apache-2.0 license"></a>
  <img src="https://img.shields.io/badge/macOS-15%2B%20Apple%20Silicon-425268?style=flat-square" alt="macOS 15+ Apple Silicon">
</p>

</div>

<p align="center">
  <img src="docs/images/en-popover-light.png" width="48%" alt="Peekturn Desktop light popover explaining bank in river context">
  <img src="docs/images/en-popover-dark.png" width="48%" alt="Peekturn Desktop dark popover explaining bank in river context">
</p>

## Features

- **Screen lookup**: Point at a word in web pages, PDFs, or subtitles and press Option+S
- **Contextual meaning**: Reads nearby visible sentences to return meaning, IPA, examples, and related words
- **Local OCR**: Keeps captures in memory with Apple Vision OCR and never saves files
- **Pronunciation**: Plays Youdao US audio with macOS speech fallback; examples use macOS speech
- **Nonactivating panel**: Keeps source app focus and full-screen Space; Escape or outside click closes it
- **Bring your own key**: Supports DeepSeek, OpenAI, OpenRouter, or any Chat Completions-compatible endpoint

## Quick start

Requires macOS 15 or later on Apple Silicon, plus your own model API key.

1. Download the DMG from [Releases](https://github.com/Wake-C/inlineExplain/releases/latest), drag the app to **Applications**, and open it.
2. Open **Settings** from the menu-bar icon, pick a preset, and enter your model and API key. Keys stay in macOS Keychain.
3. Grant **Screen Recording** access. Quit and reopen the app if macOS asks.
4. Point at an English word and press `Option+S`. Switch to `Option+Shift+S` in Settings if the shortcut conflicts.

Settings includes System, Light, and Dark themes. Chinese and English explanations keep separate custom prompts, and automatic word pronunciation is off by default.

<p align="center">
  <img src="docs/images/en-settings.png" width="520" alt="Peekturn Desktop English Settings view">
</p>

<details>
<summary><strong>First launch and code signing</strong></summary>

<br>

Releases use a self-signed certificate and are not notarized by Apple. If macOS blocks the app, open **System Settings → Privacy & Security → Open Anyway** only if you trust this project and your download.

Updating from ad-hoc builds (0.1.6 or earlier) may require granting Screen Recording again. New releases use a fixed signing identity, though permission retention across updates still needs installed-app verification. Updates keep saved provider settings.

</details>

<details>
<summary><strong>Privacy and limits</strong></summary>

<br>

| Content | Handling |
| :--- | :--- |
| Screenshots | Captured only on shortcut, read by local Apple Vision OCR, kept in memory |
| Word and context | Sent to your configured model provider to generate the explanation |
| Word audio | Manual or auto playback sends only the single English word to Youdao's unofficial endpoint |
| API keys | Stored in macOS Keychain per provider origin, never written to the settings file |

The app does not save or log screenshots, reading text, or explanations. This project does not control Youdao endpoint availability.

Protected video, tiny text, and complex layouts can block recognition. Model output can be wrong. This release looks up single words and has no phrase selection, history, flashcards, or auto-update.

</details>

<details>
<summary><strong>Build from source</strong></summary>

<br>

Requirements: macOS 15+ (Apple Silicon), Xcode Command Line Tools, Python 3, Node.js 18+, and the Go version declared in `go.mod`.

```sh
./scripts/build.sh    # Build and sign the local .app
./scripts/test.sh     # Run frontend, Go, Swift, and Apple Vision OCR checks
./scripts/package.sh  # Build the release DMG and checksums
```

See [Development](docs/development.md), [Architecture](docs/architecture.md), and [Packaging and releases](docs/releasing.md).

</details>

## License

Except for third-party dependencies listed in [NOTICE](NOTICE) (including MIT-licensed Phosphor Icons), Peekturn Desktop is licensed under [Apache License 2.0](LICENSE).
