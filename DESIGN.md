# Design System — Peekturn Desktop

This document is the single source of truth for visual design, color tokens, iconography, and UI behavior in **Peekturn Desktop** (`Peekturn for macOS` / `憩页桌面版`). It aligns the macOS companion 100% with **Peekturn Android v2.10.1** and **Peekturn for YouTube**, while respecting native macOS ergonomics and nonactivating floating-panel restraint.

## 1. Visual Direction & Principles

- **Peekturn Family parity**: Share the exact **Crystal Liquid Glass** (light) and **Focus Dark** obsidian frost (dark) surface language, **cobalt `#0066DC`** brand accent, **Cat 2 · Pale Cream Layered Paper Cat** (`#F6EDD2` border median) peeking-cat app icon, and **Phosphor Icons (MIT)** Regular + Solid Fill UI iconography.
- **Editorial restraint ("de-slop")**: Establish hierarchy through typography, spacing, alignment, and whisper hairlines. Avoid nested bordered cards inside cards, clunky grey pill bubbles, app toolbars or status footers on the Lookup Popover, and unnecessary secondary helper copy—let the layout explain itself.
- **Quiet continuity**: Help stays brief, close to the pointed word, and effortless to dismiss. The Lookup Popover must preserve the Source Application's focus, full-screen Space, and playback intent; avoid entrance and streaming animations.
- **WCAG AA contrast**: All interactive text, labels, links, error copy, and active accent fills must meet at least `4.5:1` contrast in both light and dark appearances.

## 2. Surface, Color & Theme Tokens

### Surface Style & No-Bleed Backing
- **Crystal Liquid Glass (Light)**: Translucent frosted surfaces (`backdrop-filter: blur(...) saturate(...)`) over a high-opacity light backing (`>= 0.90–0.94` alpha on floating popovers and panels) with crisp specular hairline rim borders and soft tinted elevation shadow. Never allow underlying macOS windows, video frames, or document text to bleed through into double-text.
- **Focus Dark (Obsidian Frost)**: Translucent dark obsidian frost with high-readability dark backing (`>= 0.90–0.94` alpha), subtle light specular hairline borders, and deep elevation shadows so the card stays crisp over dark IDEs, readers, and bright video scenes alike.

### Palette Tokens (Aligned with Peekturn Android v2.10.1)

| Role | Crystal Liquid Glass (Light) | Focus Dark (Dark) | Notes |
| --- | --- | --- | --- |
| **Primary Accent** | `#0066DC` | `#8AB1F5` | Cobalt brand accent (`>= 4.5:1` WCAG AA against surface backing) |
| **On Primary** | `#FFFFFF` | `#0C1829` | Primary button text and active solid fills |
| **Primary Tint / Container** | `#D9EAFF` (or soft cobalt alpha) | Soft translucent cobalt | Active hover fills, Context Strip tint, focus rings |
| **Canvas / Page Background** | `#EEF5FC` | `#1D1E20` | Settings Surface background |
| **Surface / Popover Backing** | `#F9FCFF` (frosted high-alpha) | `#232529` / obsidian frost | High-readability backing with zero bleed-through |
| **Surface Low** | `#F3F8FD` | `#2A2D33` | Quiet grouped inputs and secondary surface steps |
| **Primary Ink** | `#0C1829` | `#F2F5FA` | Headword, Core Meaning, body copy |
| **Muted Ink** | `#425268` | `#A4B0C2` | IPA, part of speech, translations, metadata |
| **Hairline Divider** | `#D2E0EE` (or `7–10%` ink alpha) | Subtle light hairline (`10–14%` white) | Example dividers and Settings section rules |
| **Error** | `#A93530` | High-contrast coral-red (`>= 4.5:1`) | Inline failure text beside recovery actions |
| **App Icon Pale Cream** | `#F6EDD2` | `#F6EDD2` | Border median of the Cat 2 Layered Paper Cat icon (`#FAF5E2`–`#F2E2BE` subtle paper gradient); reserved **exclusively** for the app icon and brand mark—never an in-app UI tint |

### Theme Resolution
- Both the **Lookup Popover** and the **Settings Surface** follow macOS system appearance (`prefers-color-scheme: light | dark`) seamlessly.

## 3. App Icon & Menu Bar Companion Specification

- **macOS App Icon (`.icns`)**: **Cat 2 · Pale Cream Layered Paper Cat** peeking tuxedo cat (`#202731` fur slate, `#D69B7D` inner ear) over an open terracotta book (`#C87B54`) on a soft pale-cream paper gradient (`#F6EDD2` border median, `#FAF5E2` top-left highlight to `#F2E2BE` bottom-right warm tint) framed inside an Apple HIG `n=5` continuous superellipse squircle (`824 × 824` inside `1024 × 1024` transparent canvas with soft dual-layer drop shadow and subtle hairline rim).
  - Clean layered-paper contours and soft depth—zero muddy outer strokes, crisp silhouette separation across every `.icns` slot (`16`, `32`, `128`, `256`, `512` at `1x` and `2x`), and a tight shadowless `192 × 192` squircle (`frontend/brand-icon.png`) for the Settings brand mark.
  - `#F6EDD2` pale cream belongs strictly to the app icon and brand emblem, never to card chrome or controls.
- **Menu Bar Companion Icon**: Monochrome **template** peeking-cat silhouette (`36 × 36 px` Retina PNG containing only pure black and transparent pixels, `IconIsTemplate: true`, with no text title beside it) so macOS renders it cleanly on light, dark, and tinted menu bars.

## 4. In-App Icon System (Phosphor MIT)

- **Single source**: Official MIT-licensed **Phosphor Icons** (`@phosphor-icons/core@2.1.1`) only. License attribution stays in [NOTICE](NOTICE).
- **Weight pairing**:
  - **Regular** (clean outline) for default / inactive states (speaker, copy, pin, settings, retry).
  - **Solid Fill** for active / pressed states (actively speaking pronunciation button, pinned card toggle, active confirmation states).
- **Hard bans**:
  - **Never** hand-code custom LLM SVG paths for standard UI icons.
  - **Never** use muddy 20%-alpha duotone strokes.
  - **Never** regress to ad-hoc stroke icons or mismatched libraries across `frontend/`.

## 5. Typography Hierarchy

- **Headword & Core Meaning (Editorial Serif)**: Set the Headword (`<h1>`) and Core Meaning in a calm reader serif stack (`Georgia`, `"Songti SC"`, serif) so the explanation reads like a fine print dictionary.
- **Supporting Copy & Controls (macOS System Sans)**: Set IPA/part of speech, Context Strip, examples, Word Relations, controls, and the Settings Surface in `-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif` with antialiased rendering.
- **Language parity**: One language preference (`zh` Simplified Chinese default; `en` English available) governs UI copy, native macOS menu-bar items, and explanation prompt selection. Keep custom prompts separate per language in [`internal/explain/prompts/`](internal/explain/prompts/); never trim or rewrite model output to enforce prose style.

## 6. Lookup Popover Contract

The Lookup Popover is Peekturn Desktop's core surface and must preserve every rule below:

### Single-Pass Anatomy (Top to Bottom)
1. **Header**: Headword (`<h1>`) with the primary word-pronunciation **speaker button hugging the headword immediately on its left**, quiet secondary actions (such as copy) aligned cleanly on the right, and a draggable header strip; followed by compact inline `UK` / `US` IPA and part-of-speech metadata.
2. **Core Meaning**: Plain-language primary sense in editorial serif.
3. **Context Strip**: **Borderless left-accented strip** (vertical cobalt accent bar on the left over a subtle, clean tint—**no** heavy inner bordered box) stating what the Headword means in this exact sentence directly, without filler prefixes such as `"此处指"`, `"这里指"`, `"Here it means"`, or `"It describes"`. Keep the original captured sentence available on demand (`Original sentence` / `查看原句`) with the exact pointed occurrence highlighted.
4. **Examples**: Up to two complete sentences (English + Simplified Chinese translation in `zh` mode; English only in `en` mode) separated by crisp **hairline dividers**, each with a compact inline speaker button—**no** nested bordered card around each example.
5. **Word Relations**: Near-synonyms (`Similar` / `近义词`) and antonyms (`Opposite` / `反义词`) rendered as **clean inline text rows**—**never** clunky grey pill bubbles or boxed chips.
6. **Recovery State**: Inline error copy with quiet `Try again` and `Settings` text actions when capture or model lookup fails.
7. **No chrome bloat**: Never add an app toolbar, brand banner, or status footer to the Lookup Popover.

### Dynamic Zero-Scroll Sizing & Placement
- Measure the rendered content height and dynamically resize the floating panel so **zero internal scrolling occurs after the Lookup Popover opens** on standard desktop displays.
- Do **not** impose a cramped fixed height cap that forces scrolling on normal explanations; clamp height only to real available display work area (`WorkArea.Height - margin`).
- Anchor beside the OCR-measured word bounding box (flipping left or above before clipping display work-area edges) and re-measure when streamed fields complete or `Original sentence` expands.

### Focus, Playback & Dismissal
- Render inside a **nonactivating `NSPanel`** so the Source Application keeps keyboard focus, active full-screen Space, and media playback intent.
- `Escape` or outside click dismisses the Lookup Popover immediately (unless explicitly pinned) and stops any in-flight capture, provider stream, or speech playback.
- Avoid entrance and streaming animations.

## 7. Settings Surface & Progressive Disclosure

- Settings lives on its own dedicated window opened from the Menu Bar Companion or first-run onboarding—never inside the Lookup Popover.
- Organize into calm, progressively disclosed sections with clear grouping and generous breathing room:
  1. **Explanation Service (BYOK Profile)**: Provider endpoint URL, model, and macOS Keychain API key (showing saved/missing status for the canonical origin without ever revealing the secret). Keep secondary tuning controls (such as temperature and editable per-language prompts) visually quiet or collapsible so initial setup stays uncluttered.
  2. **Language, Shortcut & Audio**: Explanation/UI language (`简体中文` / `English`), global Hover Lookup shortcut (`Option+S` / `Option+Shift+S`), and optional automatic word pronunciation (off by default).
  3. **Screen Recording Permission**: Live permission state, direct button to open macOS Privacy settings, and concise local-only privacy statement.
- Avoid redundant secondary labels where the field label and layout already explain the control; retain clear save feedback, validation errors, and permission recovery guidance.

## 8. Accessibility, Contrast & Ownership

- Every interactive button carries a clear `aria-label` and tooltip (`title`), visible `:focus-visible` cobalt ring, and keyboard reachability (`Escape` dismissal, standard form navigation).
- Live status regions (`role="status"`, `aria-live="polite"`) announce loading, save confirmation, and errors without stealing focus.
- Respect `@media (prefers-reduced-motion: reduce)` and keep transitions minimal or absent.
- [`frontend/style.css`](frontend/style.css) owns exact CSS visual tokens and type sizes; [`main.go`](main.go) owns native panel bounds, corner radius, and display-work-area placement.
