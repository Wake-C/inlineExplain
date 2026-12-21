---
status: accepted
---

# Crystal Liquid Glass, Phosphor Icons, and Cat 2 Icon Parity with Peekturn Family

Peekturn Desktop shares users and visual identity with Peekturn Android v2.10.1 and Peekturn for YouTube, so we adopt the unified Peekturn design system across every macOS surface instead of maintaining a separate light-only sage-green desktop look. The Lookup Popover and Settings Surface use **Crystal Liquid Glass** (light) and **Focus Dark** obsidian frost (dark) with high-opacity frosted backing (`>= 0.90–0.94` alpha, zero underlying-app bleed-through) and the `#0066DC` cobalt accent (`>= 4.5:1` WCAG AA); the app icon uses the approved **Cat 2 · Pale Cream Layered Paper Cat** peeking tuxedo cat on `#F6EDD2` pale cream (`#FAF5E2`–`#F2E2BE` subtle paper gradient, `#202731` fur slate, `#C87B54` terracotta book) paired with a monochrome Retina template menu-bar cat (`IconIsTemplate: true`); all UI controls use official MIT **Phosphor Icons** (`@phosphor-icons/core@2.1.1`) in Regular (default/inactive) and Solid Fill (active) weights.

## Considered Options

- **Retain the legacy light-only `#367359` sage palette and inline custom SVG paths**: Avoids restyling, but splits visual identity across Peekturn products, glares over dark macOS apps, and leaves icon stroke weights inconsistent.
- **Use macOS SF Symbols exclusively**: Native to AppKit, but breaks cross-platform visual parity with Peekturn Android/Extension and complicates deterministic HTML rendering inside WKWebView.

## Consequences

- Hand-coded LLM SVG paths and muddy 20%-alpha duotone strokes are strictly forbidden in `frontend/`; MIT license attribution for Phosphor Icons must be retained in `NOTICE`.
- Frosted glass surfaces must maintain high backing opacity so underlying macOS windows, documents, and videos never bleed through into double-text.
- The menu-bar icon (`assets/tray.png`) must remain a `36 × 36 px` pure-black-and-transparent template PNG with no text label so macOS adapts it cleanly across menu-bar appearances (`tray_test.go`).
