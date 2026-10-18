---
title: Keyboard shortcuts
description: Every default shortcut in the capture overlay, the long-capture session and pins — and how to rebind the main commands.
sidebar:
  order: 2
---

Shortcuts are one place Shotori refuses to surprise you: **Esc**
always cancels, **Enter** always copies, and neither can be rebound.

## In the capture overlay

| Key | Action |
| --- | --- |
| `V` `R` `E` `L` `P` `A` | select, rectangle, ellipse, line, polyline, arrow |
| `N` `B` `H` `M` `D` `T` | number, pencil, highlighter, mosaic, eraser, text |
| `Ctrl+A` | cycle the selection: this screen → whole desktop |
| `Ctrl+Z` | undo |
| `Ctrl+Y` / `Ctrl+Shift+Z` | redo |
| `Delete` / `Backspace` | delete the selected annotation |
| `Ctrl+Shift+Del` | clear every annotation (one undoable step) |
| `Enter` / `Ctrl+C` | copy to clipboard |
| `Ctrl+S` | save |
| `Ctrl+P` | pin |
| `Ctrl+O` | OCR |
| `Ctrl+L` | long screenshot |
| `Ctrl+,` | settings |
| `Esc` | cancel the capture |

Enter also finishes a polyline while one is being drawn; with the
text tool, Enter commits and Esc cancels the box.

The scroll wheel has two jobs: before a selection, it steps the
smart-region hierarchy under the pointer; with a tool lit, it steps
that tool's S/M/L size.

## Rebinding

The main commands — copy, save, pin, OCR, long screenshot, select
screen and settings — are rebindable in **Settings → Keys**: click a
row, press the new chord, done. Overrides are stored in
`settings.toml` under `[keys]`; see
[Settings](settings/).

## During a long capture

| Key | Action |
| --- | --- |
| `Enter` / `Ctrl+C` | finish and copy |
| `Ctrl+S` | finish and save |
| `Space` | pause / resume sampling |
| `Esc` | cancel |

## On a pin

| Key | Action |
| --- | --- |
| drag | move (across monitors) |
| scroll | zoom |
| `Shift+F10` | open the context menu |
| `Esc` | close the menu, or the topmost pin |
