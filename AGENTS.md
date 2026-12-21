# AGENTS.md — Peekturn Desktop

**Peekturn Desktop** (`Peekturn for macOS` / `憩页桌面版`, Apache-2.0) is the macOS menu-bar companion in the Peekturn family alongside **Peekturn for Android** and **Peekturn for YouTube**. It pairs a Go desktop host (`mygo` WKWebView + nonactivating `NSPanel`), a local Swift `ScreenCaptureKit` + Apple `Vision` OCR helper, and a zero-build vanilla HTML/CSS/JS frontend.

## Documentation Map

Read the relevant single-source-of-truth doc before making changes:

- **[CONTEXT.md](CONTEXT.md)** — Pure domain glossary (use these canonical terms and avoid listed aliases in prose, UI copy, and reviews).
- **[DESIGN.md](DESIGN.md)** — Authoritative Peekturn Desktop design system aligned with Peekturn Android v2.10.1 and Peekturn for YouTube: Crystal Liquid Glass / Focus Dark tokens, `#0066DC` cobalt accent, Cat 2 Pale Cream (`#F6EDD2`) Layered Paper Cat app icon & monochrome template menu-bar cat, Phosphor Regular+Fill icon contract, single-pass zero-scroll Lookup Popover anatomy, and Settings progressive disclosure.
- **[docs/adr/](docs/adr/)** — Architecture Decision Records:
  - [0001 — Peekturn Desktop Rebrand and Continuity Boundary](docs/adr/0001-peekturn-desktop-rebrand-and-settings-migration-boundary.md)
  - [0002 — Crystal Liquid Glass, Phosphor Icons, and Cat 2 Icon Parity](docs/adr/0002-crystal-liquid-glass-phosphor-icons-and-a1-icon-parity.md)
  - [0003 — Single-Pass Dynamic Zero-Scroll Lookup Popover](docs/adr/0003-single-pass-dynamic-zero-scroll-lookup-popover.md)
  - [0004 — Local ScreenCaptureKit and Apple Vision OCR Helper](docs/adr/0004-local-screencapturekit-vision-ocr-and-geometry-context.md)
  - [0005 — BYOK Origin-Scoped Keychain and Tiered Word Audio](docs/adr/0005-byok-origin-scoped-keychain-and-tiered-word-audio.md)
- **[docs/architecture.md](docs/architecture.md)** — Integration owners, data flow, and native acceptance limits.
- **[docs/development.md](docs/development.md)** — Prerequisites, build, automated tests, and popup preview workflow.
- **[docs/releasing.md](docs/releasing.md)** — Fixed signing certificate setup, local DMG packaging, and manual GitHub release workflow.
- **[NOTICE](NOTICE)** — Third-party code, icon, and prompt provenance.

## Build, Test & Packaging Commands

Requires **macOS 15+** (Apple Silicon), Xcode Command Line Tools, Go (version declared in [`go.mod`](go.mod); set `INLINEEXPLAIN_GO` if not on `PATH`), Python 3, and Node.js 18+. The frontend has no package install or build step.

```sh
./scripts/test.sh      # identity check, frontend Settings tests (Node), build/package failure tests (Python),
                       # go test -race ./..., Swift ContextWindowTests + Apple Vision OCRTests
./scripts/build.sh     # optimized ARM64 Go + Swift build, .icns export, fixed-cert codesign, bundle verification
./scripts/package.sh   # builds and verifies signed HFS+ DMG + SHA256SUMS.txt in build/release/
```

- **Optional live provider test**: Set `INLINEEXPLAIN_LIVE_KEYCHAIN_SERVICE` and `INLINEEXPLAIN_LIVE_KEYCHAIN_ACCOUNT` to an explicitly authorized Keychain JSON profile (`endpoint`, `apiKey`, optional `model`) before running `./scripts/test.sh`.
- **Popup preview**: Serve the repo root (`python3 -m http.server 8765 --bind 127.0.0.1`) and open `/docs/popup-preview.html` (or `?lang=en`).
- **Verification boundary**: Automated tests, browser previews, and DMG checks do not prove installed-app Screen Recording TCC grants, nonactivating focus, or full-screen Space continuity. Report passed, failed, and unavailable checks separately.

## Architecture & macOS Trust Boundaries

| Layer | Files | Responsibility & Boundary |
| --- | --- | --- |
| **Desktop Host** | [`main.go`](main.go), [`locale.go`](locale.go) | Lookup orchestration, cancellation, nonactivating `NSPanel` Lookup Popover, Settings window, global shortcut (`Option+S` / `Option+Shift+S`), and Menu Bar Companion. |
| **Local Capture & OCR** | [`capture.go`](capture.go), [`native/Helper.swift`](native/Helper.swift), [`native/Capture.swift`](native/Capture.swift), [`native/ContextWindow.swift`](native/ContextWindow.swift) | Separate ARM64 Swift helper invoked on demand. Captures a local `920 × 440 pt` region via `ScreenCaptureKit` (excluding own PIDs), runs Apple `Vision` OCR, selects exact word occurrence by geometry, and groups same-column lines. |
| **Context & BYOK Client** | [`internal/explain/context.go`](internal/explain/context.go), [`client.go`](internal/explain/client.go), [`explanation.go`](internal/explain/explanation.go), [`prompts/`](internal/explain/prompts/) | Sentence-boundary & 30-word-per-side context policy; streaming Chat Completions client (HTTPS or localhost HTTP, no redirects, `thinking: { type: "disabled" }` for DeepSeek); strict 9-field JSON schema parser. |
| **Pronunciation** | [`speech.go`](speech.go), [`internal/speech/youdao.go`](internal/speech/youdao.go) | Key-free Youdao MPEG fetch for one plain English word (`US` default, `<= 2 MiB`, 4 s timeout, no redirects; never sends context) with silent fallback to `/usr/bin/say`. Example sentences use `/usr/bin/say` only. |
| **Settings & Keychain** | [`settings.go`](settings.go) | Atomic JSON preferences with `SettingsPatch` + revisioned replies; API keys stored exclusively in macOS Keychain keyed by `SHA-256(scheme://idna-host:port)` and local login user. |
| **Presentation** | [`frontend/index.html`](frontend/index.html), [`app.js`](frontend/app.js), [`style.css`](frontend/style.css), [`i18n.js`](frontend/i18n.js) | Strict-CSP (`connect-src 'none'`) WKWebView UI for Lookup Popover and Settings Surface. Zero OCR, credential, or provider policy in the frontend. |
| **Packaging & Identity** | [`packaging/Info.plist`](packaging/Info.plist), [`scripts/build.sh`](scripts/build.sh), [`scripts/package.sh`](scripts/package.sh), [`scripts/check_identity.py`](scripts/check_identity.py) | Single canonical version source (`Info.plist`), fixed certificate signing (ad-hoc rejected), bundle and DMG integrity verification. |

## Non-Negotiable Owner Preferences & Invariants

1. **Brand & Ecosystem Scope**: Brand identity is **Peekturn Desktop** (`Peekturn for macOS` / `憩页桌面版`), part of the Peekturn family alongside Peekturn Android and Peekturn for YouTube. This repository owns only the macOS app; shared prompt provenance does not make other Peekturn workspaces part of this project.
2. **README Hygiene**: Never add "inspired by / referenced from other projects" notes in user-facing READMEs (`README.md`, `README.en.md`). Keep all third-party code, icon, and prompt provenance strictly in [`NOTICE`](NOTICE).
3. **Visual & Icon Invariants**: Follow [`DESIGN.md`](DESIGN.md) strictly:
   - **Cat 2 Pale Cream Layered Paper Cat** (`#F6EDD2` border median) peeking-cat app icon + pure-black monochrome template menu-bar cat (`IconIsTemplate: true`).
   - Official MIT **Phosphor Icons** (`@phosphor-icons/core@2.1.1`) only: **Regular** for inactive/default states, **Solid Fill** for active states. Strictly ban hand-coded LLM SVG paths and muddy 20%-alpha duotone strokes.
   - **Crystal Liquid Glass** (light) and **Focus Dark** (dark) with high-readability frosted backing (zero underlying-app bleed-through) and `#0066DC` cobalt accent (`>= 4.5:1` WCAG AA).
4. **Lookup Popover Invariant**: Single-pass, dynamically sized to content with **zero internal scrolling after open**, nonactivating `NSPanel` preserving Source Application focus, full-screen Space, and playback intent; speaker button hugging the headword on the left, borderless left-accented Context Strip, hairline-separated bilingual examples (max 2), and clean inline synonyms/antonyms (no clunky grey pill bubbles). Keep provider setup and occasional controls on the separate Settings Surface.
5. **Privacy & Credential Isolation**: Keep screen capture and OCR strictly local and on demand. Never save or log screenshots, reading text, model answers, or credentials. Store API keys only in macOS Keychain with canonical origin isolation; never guess or reuse ambiguous legacy credentials. Keep public defaults independent of company services and accounts.
6. **Migration & Signing Continuity**: Preserve user macOS Keychain API keys and saved provider settings across the `InlineExplain` → **Peekturn Desktop** rebrand. Require a fixed code-signing certificate (never ad-hoc) so macOS Screen Recording TCC permissions remain intact across updates.
7. **Repo & Release Hygiene**: Keep task reports and one-off validation artifacts out of the repository (`~/Documents/tmp/`); retain reusable regression tests beside the code or in `scripts/`. Commit, push, tag, and publish only on explicit user request.
