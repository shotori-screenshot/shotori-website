---
title: Floating Pins
description: Keep a screenshot in sight while you work in another window.
screenshot:
  name: pin
  alt: A tea set pinned at 140% zoom
section: guides
order: 3
---

Select a region and press <kbd>Ctrl+P</kbd>. Your annotations stay on the pin. You can also pin the entire result of a [scrolling capture](../long-screenshots/) with the same shortcut.

## Move, zoom and close

Drag a pin to move it, even across displays. Scroll over the pin to zoom, or hold <kbd>Ctrl</kbd> while scrolling to change its opacity. Press <kbd>Escape</kbd> to close it.

To change either modifier, open `shotori settings desktop`. The default wheel step is 12% per notch.

## Recover a pin

Open the history window to find a reference you closed earlier.

```bash
shotori pin --history
```

Run `shotori pin --restore` to bring back the most recent entry. If a click-through pin is out of reach, run `shotori pin --unlock` to make all pins interactive again.

Shotori keeps up to 50 entries by default. To turn off persistent pin history, set `max_history = 0` in the `[pin]` section of [settings.toml](../../reference/settings/).

## Pin a file or clipboard item

```bash
# Pin an image or plain text from the clipboard
shotori pin --clipboard

# Center a file on a named display
shotori pin architecture.png --output DP-2

# Place the top left corner at a specific desktop position
shotori pin palette.png --at 80,120

# Capture and pin the focused window
shotori pin --window

# Read an image from standard input
shotori pin - < chart.png
```

See the [command reference](../../reference/cli/) for options to show, hide or close all pins.
