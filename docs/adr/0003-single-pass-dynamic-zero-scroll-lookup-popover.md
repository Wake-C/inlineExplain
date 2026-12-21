---
status: accepted
---

# Single-Pass Dynamic Zero-Scroll Lookup Popover in a Nonactivating NSPanel

Hover lookups must let readers understand a word and immediately resume reading without losing focus or hunting inside scrollbars. The Go desktop host (`main.go`) renders the Lookup Popover inside a frameless, nonactivating `NSPanel` that never activates Peekturn Desktop or switches out of a full-screen Space, and dynamically resizes the panel to its measured content height (`ResizeObserver` → `Desktop.Resize`) so the full explanation renders in one pass with **zero internal scrolling after opening** on standard displays. The card places the speaker button hugging the headword on the left, followed by core meaning, a borderless left-accented context strip, hairline-separated bilingual examples (max 2), and clean inline synonyms/antonyms with no grey pill bubbles.

## Considered Options

- **Fixed-height scrollable popover**: Simplifies window placement, but forces readers to scroll inside a small card to reach examples or word relations, breaking reading flow.
- **Standard activating macOS window**: Gives conventional window chrome, but steals keyboard focus from the source app and pulls users out of full-screen video players and readers.

## Consequences

- `placeCard()` and `Resize()` clamp height only to real display work-area room rather than an artificial low ceiling, flipping anchor direction cleanly before clipping screen edges and re-measuring after streamed fields settle or `Original sentence` expands.
- Prompt templates (`internal/explain/prompts/`) and schema validation (`internal/explain/explanation.go`) enforce concise entries (1–2 examples, single-line relations `<= 160` runes) so complete explanations fit naturally without scrollbars.
- Clicking outside or pressing `Escape` hides the panel and cancels active capture, streaming, and speech unless explicitly pinned; closing either window hides it instead of quitting the Menu Bar Companion (`lifecycle_test.go`).
