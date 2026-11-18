---
title: Quick Start
description: Freeze your screens, snap a selection, annotate in place, and route pixels to the clipboard, disk, pins, OCR, QR, or stitched long captures.
section: getting-started
order: 2
---

Run `shotori` (or press your bound shortcut). Every connected monitor freezes immediately so transient menus, hover states, and animations never slip away while you aim.

## 1. Frame a Selection

- **Click & hover to snap**: With `smart_region` and `[capture] window_snap` enabled (the default), hovering highlights compositor windows and UI regions automatically. Click once to snap, or roll the mouse wheel to step up/down the detected region hierarchy.
- **Drag freely**: Press and drag anywhere to frame a custom rectangle — even **spanning across multiple monitors** with mixed HiDPI scale factors.
- **Fine-tune handles**: Drag any of the **8 orange handles** (corners and edge midpoints) to adjust the crop. While dragging a handle, a **3× pixel loupe** helps align edges to the exact pixel. Drag inside an unmarked region to reposition the whole crop.

## 2. Annotate (Optional)

Pick any tool from the floating toolbar anchored below your selection (or press its single-key shortcut):

| Key | Tool | Quick Tip |
| --- | --- | --- |
| <kbd>R</kbd> / <kbd>E</kbd> | Rectangle / Ellipse | Adjust stroke width, fill, or corner radius in row two |
| <kbd>A</kbd> | Arrow | Choose from 7 arrow silhouettes; drag midpoint to curve |
| <kbd>N</kbd> | Sequence Badge | Click to place `1, 2, 3` — or drag outward to attach a callout arrow |
| <kbd>B</kbd> / <kbd>H</kbd> | Pencil / Highlighter | Hold <kbd>Shift</kbd> with Pencil for straight segments |
| <kbd>M</kbd> | Mosaic / Blur | Redact credentials with rectangle or brush coverage |
| <kbd>G</kbd> / <kbd>Shift+H</kbd> | Magnifier / Spotlight | Zoom details `1×–8×` or dim everything outside focus areas |
| <kbd>T</kbd> | Text | Full CJK/IME input, font picker, bold/italic, outline & background |
| <kbd>D</kbd> | Eraser | Whole-object brush or rectangle marquee erasure |

> Every annotation remains **live and editable** after placement. Click any mark to move, resize, recolor, or press <kbd>Ctrl+Z</kbd> / <kbd>Ctrl+Y</kbd> to undo and redo.

## 3. Route Your Capture

Choose where the selection goes from the action section of the toolbar:

- **Copy (<kbd>Ctrl+C</kbd> / <kbd>Enter</kbd>)** — Writes crisp PNG bytes to the Wayland clipboard (`wlr-data-control`) and closes the overlay.
- **Save (<kbd>Ctrl+S</kbd>)** — Opens the native portal Save dialog, or writes straight to `~/Pictures/Shotori` with zero prompts when `export.auto_save = true` is enabled in [Settings](../../reference/settings/).
- **Pin (<kbd>Ctrl+P</kbd>)** — Floats the cropped selection as an always-on-top reference window that outlives the capture session. See [Floating Pins](../../guides/pin/).
- **Long Screenshot (<kbd>Ctrl+L</kbd>)** — Starts a live scroll-stitching session with a side preview panel. See [Long Screenshots](../../guides/long-screenshots/).
- **OCR (<kbd>Ctrl+O</kbd>)** — Recognizes text locally via PP-OCRv6 and copies plain text to your clipboard. See [On-Device OCR](../../guides/ocr/).
- **QR Scan (<kbd>Ctrl+Q</kbd>)** — Decodes QR codes inside the selection and copies the payload. See [QR Code Scanner](../../guides/qr/).

Press <kbd>Escape</kbd> at any time to dismiss the innermost active menu/tool first, and then cancel the capture overlay cleanly.
