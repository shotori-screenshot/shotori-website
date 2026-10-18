---
title: Capturing
description: How a capture works — the screen freezes, you drag a selection, and the result flows to wherever it's needed.
sidebar:
  order: 1
---

Press your keybind (or run `shotori`): **every screen freezes** and a
dim overlay covers each one. Drag out a rectangle — the area inside
stays crisp, the rest stays dimmed, and a size label follows the
selection. When you let go, the toolbar appears below it with the
actions: copy, save, OCR, pin, and long screenshot.

## Making a selection

- **Drag** to select a region, then adjust it in place — drag the
  edges or the corner handles until it fits.
- **Smart regions**: as the pointer moves, Shotori detects the window
  or panel under it and outlines it. Click to snap the selection to
  it. Scroll the wheel to step out and in through the hierarchy —
  element → window → whole screen. The switch lives in the settings
  window (General) if you prefer plain rectangles.
- **Ctrl+A** cycles the selection between the whole current screen and
  the full desktop across all monitors.
- **Esc** cancels the capture; nothing is written.

## Multi-monitor

Selections may span screens. Mixed scales and rotated outputs are
handled — the overlay matches what your compositor reports, and the
export stays pixel-accurate on every display.

## The toolbar

The toolbar sits under the selection:

- **Copy** (Enter or Ctrl+C) — the image goes to the clipboard.
- **Save** (Ctrl+S) — a system "save as" dialog (via
  `xdg-desktop-portal`) picks the file and format.
- **OCR** (Ctrl+O) — read the text inside the selection. See
  [OCR](ocr/).
- **Pin** (Ctrl+P) — float the selection above everything. See
  [Pinning](pin/).
- **Long screenshot** (Ctrl+L) — stitch a scrolling page. See
  [Long screenshots](long-screenshots/).
- **Annotate** first if you like — shapes, arrows, text and more. See
  [Annotating](annotating/).
- **Settings** (Ctrl+,) and **Cancel** (Esc) close out the row.

You can hide or reorder any of these buttons in the settings window —
see [Settings](../reference/settings/). Hidden buttons keep their
keyboard shortcuts.

## Without the overlay

For scripts and automation, `shotori full` captures the entire desktop
without any UI — see [Command line](../reference/cli/).
