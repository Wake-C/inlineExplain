---
status: accepted
---

# Peekturn Desktop Rebrand and Continuity Boundary for Settings, Keychain, and TCC

The macOS desktop app is part of the Peekturn product suite alongside Peekturn for Android and Peekturn for YouTube, so its user-facing brand identity is **Peekturn Desktop** (`Peekturn for macOS` / `憩页桌面版`). Because existing users already have saved provider settings (`~/Library/Application Support/InlineExplain/settings.json`), origin-scoped macOS Keychain API keys (`com.inlineexplain.desktop.provider.<sha256(origin)>`), and macOS Screen Recording TCC grants tied to the bundle and fixed signing identity, the rebrand must explicitly preserve or migrate those boundaries rather than breaking upgrades.

## Considered Options

- **Hard-cut bundle ID, settings folder, and Keychain prefix without migration**: Leaves cleanly named paths everywhere, but silently drops users' saved API keys, custom prompts, and Screen Recording permissions on upgrade.
- **Keep the legacy `InlineExplain` brand permanently**: Zero migration risk, but fragments the Peekturn product family across macOS, Chrome/Brave, and Android.

## Consequences

- Any settings-path or Keychain-namespace transition during the `InlineExplain` → Peekturn Desktop rebrand must preserve existing user configuration and API keys seamlessly while keeping strict origin-scoped isolation (never guessing or reusing ambiguous credentials).
- Local and CI release builds (`scripts/build.sh`, `scripts/package.sh`, `scripts/check_identity.py`) must continue requiring a single fixed code-signing certificate and rejecting ad-hoc signing so macOS TCC permission identity stays stable across releases.
- User-facing READMEs must present Peekturn Desktop on its own terms without "inspired by / referenced from other projects" notes; third-party code, icon, and prompt provenance belongs strictly in `NOTICE`.
