<div align="center">

<img src="frontend/brand-icon.png" width="76" height="76" alt="Peekturn Desktop pale cream layered paper peeking-cat app icon">

# Peekturn Desktop

**Understand an English word in context, in any app.**

[简体中文](README.md) · **English** · [Project page ↗](https://wake-c.github.io/projects/peekturn-desktop/) · [Download for macOS ↗](https://github.com/Wake-C/inlineExplain/releases/latest) · [Get started](#get-started) · [Privacy](#what-leaves-your-mac)

<sub>macOS 15+ · Apple Silicon · Bring your own model API key · Apache-2.0</sub>

</div>

<p align="center">
  <img src="docs/images/en-popover-light.png" width="48%" alt="Peekturn Desktop light popover (Crystal Liquid Glass) explaining bank in its river context.">
  <img src="docs/images/en-popover-dark.png" width="48%" alt="Peekturn Desktop dark popover (Focus Dark) explaining bank in its river context.">
</p>

<p align="center"><sub>Rendered from the live frontend · Crystal Liquid Glass (light) and Focus Dark popovers</sub></p>

Point at an English word and press <kbd>⌥</kbd> <kbd>S</kbd>. Peekturn Desktop reads **the word and nearby sentences from your screen**, then explains what it means in that context right beside the original text. No browser extension, text selection, or copy and paste required.

## Stay where you are reading

Look up words in web pages, PDFs, documents, or visible video subtitles. Peekturn Desktop uses local screen capture and Apple Vision OCR. Recognition depends on the text being visible, clear, and available for capture.

| Your action | What Peekturn Desktop does |
| :--- | :--- |
| Point at an English word and press **Option+S** | Recognizes the word under your pointer and the visible text around it |
| Read the explanation beside the source | Uses the nearby sentence to explain the meaning, with IPA, examples, and related words |
| Press **Escape** or click outside | Dismisses the card so you can keep reading |

The popover renders as a single-pass, zero-scroll card with **Crystal Liquid Glass** light and **Focus Dark** themes, paired with MIT-licensed **Phosphor Icons** (Regular + Fill weights). It keeps the source app's focus and full-screen Space, and reads only visible text on screen—not the whole document or sentences off screen.

## Hear the word, too

- The speaker beside the headword plays Youdao's US pronunciation, falling back to macOS speech if the service is unavailable.
- Enable **Automatically pronounce word** in Settings to hear each lookup. It is off by default.
- Example sentences use macOS speech.
- Explanations default to Simplified Chinese. Switch to English in Settings; each language keeps its own custom prompt.

## Get started

1. [Download the DMG](https://github.com/Wake-C/inlineExplain/releases/latest), drag the app to **Applications**, and open it from there.
2. Open **Settings** from the menu-bar icon, pick a provider preset, and enter your model and API key. Defaults are `https://api.deepseek.com` and `deepseek-chat`; OpenAI, OpenRouter, other Chat Completions-compatible HTTPS services, and local `localhost` HTTP endpoints also work. Your model provider may charge for requests.
3. Grant **Screen Recording** access. Quit and reopen the app if macOS asks.
4. Point at an English word and press **Option+S**. If that shortcut conflicts with another app, choose **Option+Shift+S** in Settings.

<p align="center">
  <img src="docs/images/en-settings.png" width="540" alt="Peekturn Desktop English Settings view showing provider presets, Keychain API key status, appearance themes, and Screen Recording permission.">
</p>

> **Opening the app for the first time**
>
> Releases use a self-signed certificate and are not notarized by Apple. If macOS blocks the app, use **System Settings → Privacy & Security → Open Anyway** only if you trust this project and your download.
>
> Updating from an ad-hoc build, version 0.1.6 or earlier, may require granting Screen Recording again. New releases use a fixed signing identity, though permission retention across updates still needs installed-app verification. Updates keep your saved model-provider settings.

## What leaves your Mac?

| Content | Where it goes |
| :--- | :--- |
| Screenshots | Captured only on the shortcut, processed by local Apple Vision OCR, and kept in memory |
| The word and a short surrounding context | Sent to your configured model provider for the explanation |
| Word pronunciation | Manual playback or automatic pronunciation sends only the single English word to Youdao's unofficial, key-free endpoint |
| API keys | Stored only in macOS Keychain, isolated per provider origin, and never written to the settings file |

The app does not save or log screenshots, reading text, or explanations. This project does not control the availability of Youdao's endpoint.

**Limits:** protected video, tiny text, and complex layouts may prevent recognition. Model explanations can be wrong. This version looks up individual words; it has no phrase selection, reading history, flashcards, or auto-update.

## Development

[Development](docs/development.md) · [Architecture](docs/architecture.md) · [Packaging and releases](docs/releasing.md)

On macOS 15+ (Apple Silicon) with Xcode Command Line Tools, Python 3, Node.js 18+, and the Go version declared in `go.mod`, run from the repository root:

```sh
./scripts/build.sh    # Build and sign the local .app
./scripts/test.sh     # Run frontend, Go, Swift, and Apple Vision OCR checks
./scripts/package.sh  # Build the release DMG and checksums
```

## License

Except for bundled open-source dependencies listed in [NOTICE](NOTICE) (including MIT-licensed Phosphor Icons and other libraries), Peekturn Desktop is licensed under the [Apache License 2.0](LICENSE). Third-party libraries retain their own licenses.
