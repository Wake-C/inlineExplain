# Peekturn Desktop

Peekturn Desktop (`Peekturn for macOS` / `憩页桌面版`) is the macOS menu-bar companion in the Peekturn family. It helps readers understand an unfamiliar English word in its visible on-screen sentence across any macOS application, then return immediately to reading.

## Language

### Product & Surfaces

**Peekturn Family**:
The shared product suite comprising Peekturn for Android, Peekturn for YouTube, and Peekturn Desktop for macOS.
_Avoid_: Standalone app, unrelated tool, InlineExplain

**Menu Bar Companion**:
The background macOS menu-bar utility that stays out of the Dock and app switcher while keeping word lookup and settings one shortcut or click away.
_Avoid_: Tray widget, status bar app, main window app

**Source Application**:
The frontmost macOS application where the reader is viewing text when a lookup begins, whose focus, full-screen Space, and playback intent remain untouched.
_Avoid_: Host app, target window, active document

**Settings Surface**:
The separate configuration window for model provider setup, explanation language, shortcut, pronunciation preferences, and Screen Recording permission.
_Avoid_: Preferences modal, config drawer, lookup toolbar

### Capture & Context

**Hover Lookup**:
A word lookup triggered by pointing at a visible on-screen word and pressing the global lookup shortcut without switching applications or selecting text.
_Avoid_: Selection translate, mouseover tooltip, copy-translate

**OCR Region**:
The bounded patch of visible pixels around the pointer inspected locally on demand to locate the pointed word and its nearby lines.
_Avoid_: Full-screen capture, screenshot archive, screen recording

**Context Capture**:
The exact pointed word occurrence together with its bounded preceding and following visible text from the same reading column, excluding unrelated columns and Peekturn's own windows.
_Avoid_: Screen dump, clipboard capture, document scrape

**Reading Context**:
The normalized, sentence-bounded text surrounding the pointed occurrence—selection, text before, text after, and source application name—passed to the explanation provider as quoted data.
_Avoid_: Prompt body, full passage, reading locator

### Word Lookup & Pronunciation

**Lookup Popover**:
The floating explanation card placed beside the pointed word without stealing focus from the Source Application, sized dynamically in a single pass with no internal scrolling after opening.
_Avoid_: Tooltip, modal, drawer, reading window

**Headword**:
The canonical English word or shortest fixed expression explained in the Lookup Popover, expanding a pointed word to its enclosing idiom or phrasal verb when needed.
_Avoid_: Pointed token, raw word, clicked fragment

**Core Meaning**:
The brief, context-independent sense of the Headword stated in plain everyday language.
_Avoid_: Full dictionary entry, literal gloss

**Context Strip**:
The borderless left-accented explanation stating directly what the Headword means at the exact pointed occurrence in the visible sentence.
_Avoid_: Context box, context card, usage note

**Word Relations**:
The concise inline near-synonyms and antonyms matching the explained sense of the Headword.
_Avoid_: Related tags, synonym pills, thesaurus block

**Pronunciation Accent**:
The spoken English variety—American English (`US`, default for spoken word audio) or British English (`UK`)—represented in phonetic notation and word playback.
_Avoid_: Voice locale, speech region

### Configuration & Credentials

**BYOK Profile**:
The reader's Bring-Your-Own-Key provider configuration—endpoint URL, model name, temperature, and origin-scoped API key—used to generate explanations without a developer-hosted account.
_Avoid_: Cloud account, hosted AI, built-in subscription

**Origin-Scoped Credential**:
An API key bound strictly to one canonical provider origin (scheme, normalized host, and port) and local macOS login account so distinct providers never share secrets.
_Avoid_: Global API key, shared token, plaintext key
