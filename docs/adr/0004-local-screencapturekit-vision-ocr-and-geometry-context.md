---
status: accepted
---

# Local On-Demand ScreenCaptureKit and Apple Vision OCR Helper

Peekturn Desktop must work over any visible macOS text—books, PDFs, browsers, terminals, and video subtitles—without sending screenshots off-device or building brittle per-app integrations. We isolate capture and OCR in a dedicated Swift helper binary (`native/Helper.swift`, `native/Capture.swift`, `native/ContextWindow.swift`) invoked on demand by the Go host (`capture.go`). On shortcut press, the helper captures only a `920 × 440 pt` region around the cursor via `ScreenCaptureKit` (excluding the host and helper PIDs), runs Apple `Vision` (`VNRecognizeTextRequest`, `.accurate`), identifies the exact pointed word occurrence by bounding-box geometry (handling repeated words and hyphenated compounds), groups nearby lines in the same reading column, and hands the result to Go's 30-word-per-side sentence-boundary normalizer (`internal/explain/context.go`).

## Considered Options

- **macOS Accessibility API (`AXUIElement`) text extraction**: Avoids Screen Recording permission, but fails or degrades across webviews, PDFs, Electron apps, canvas renderers, and video frames.
- **Send cropped screenshots to a multimodal vision LLM**: Requires less local OCR logic, but violates local-only screen privacy, adds latency and token cost, and risks uploading sensitive on-screen content.

## Consequences

- Screenshots stay strictly in memory on the local Mac and are never saved, logged, or sent to any provider; only normalized text context leaves the device.
- The app requires macOS 15+ (`SCScreenshotManager`), Apple Silicon packaging, and Screen Recording permission verified from an installed signed `.app` bundle; off-screen text, DRM-protected surfaces, and tiny/occluded text remain outside capture scope.
- Word selection relies strictly on OCR bounding-box geometry rather than string search so repeated occurrences of the same word in a sentence are never confused.
