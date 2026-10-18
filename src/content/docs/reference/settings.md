---
title: Settings
description: The settings window and ~/.config/shotori/settings.toml — toolbar layout, keybindings, OCR model, UI language.
sidebar:
  order: 3
---

Shotori's settings live in `~/.config/shotori/settings.toml`, managed
by the settings window (`shotori settings`, the tray menu, or the
toolbar's gear button). Hand edits are fine too — unknown keys and
sections are preserved by the editor; comments are not.

Changes apply the **next time you take a screenshot**: the capture
overlay is a run-and-exit process, so there is deliberately no live
reload — a half-edited file can never corrupt a running session. The
settings window writes straight through to the file.

The General page has *Edit settings* / *Edit theme* buttons that open
both files in your system editor (a missing file is materialized
first).

## What's configurable

- **Toolbar** — which buttons appear on the selection toolbar's row
  and in what order, edited by dragging. A button that's not listed is
  hidden; its keyboard shortcut keeps working. `separator` entries
  draw the thin group breaks. Known button ids: `select`, `rectangle`,
  `ellipse`, `line`, `polyline`, `arrow`, `number`, `pencil`,
  `highlighter`, `mosaic`, `eraser`, `text`, `clear`, `ocr`, `pin`,
  `scroll`, `save`, `copy`, `settings`, `cancel`. The `[toolbar]`
  section also carries `colors` — the seven swatches (opaque
  `#RRGGBBAA`) the annotation palette offers.
- **Keys** — rebind the main commands (copy, save, pin, OCR, long
  screenshot, select screen, settings). See
  [Keyboard shortcuts](shortcuts/).
- **OCR** — the model set (see [OCR](../guides/ocr/)) and the
  "assume upright text" speed toggle.
- **General** — the UI language: Auto (follow the system), English or
  简体中文; plus the smart-region switch and the config-file buttons.
- **Appearance** — colors; see [Themes](themes/).

## Example

```toml
# ~/.config/shotori/settings.toml
language = "auto"

[toolbar]
items = [
  "select", "rectangle", "arrow", "number",
  "separator",
  "ocr", "pin", "scroll", "save", "copy",
  "separator",
  "settings", "cancel",
]

[keys]
pin = "ctrl-p"        # any valid chord; escape/enter are reserved

[ocr]
model = "ppocrv6-small"
assume_upright = false
```

Unknown button ids, unknown shortcut ids and invalid chords degrade to
the factory default with a warning — a file written by a different
Shotori version never bricks your shortcuts or toolbar.
