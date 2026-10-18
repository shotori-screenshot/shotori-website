---
title: FAQ
description: Which compositors work, where OCR models come from, why long screenshots use manual scrolling, and more.
sidebar:
  order: 5
---

## Which compositors are supported?

Shotori needs `zwlr-screencopy`, which most wlroots-adjacent
compositors implement (niri, sway, Hyprland, KWin, labwc, river,
Wayfire, COSMIC…). So far it has only been tested on niri and
Hyprland — reports from other compositors are welcome. GNOME (Mutter)
does not implement it; X11 is not supported.

## Where do the OCR models come from? Is my text uploaded anywhere?

Models (PP-OCR) are downloaded once, on first use, and inference runs
entirely on your device. No telemetry, no network use afterwards. See
[OCR](../guides/ocr/).

## Why do I scroll myself in long screenshots?

Compositors coalesce injected wheel events per client, which makes
reliable auto-scroll impossible to promise across apps. Manual
scrolling works everywhere, today; you can also drag the frame itself
over content that never scrolls (canvas viewers, image panes). See
[Long screenshots](../guides/long-screenshots/).

## A long screenshot stopped early with a notice.

Early stops are reserved for structural failures: the capture region
changed size mid-session, the compositor stopped delivering frames,
or ten minutes went by. Whatever was stitched is kept — copied, or
saved if Ctrl+S was queued — and the notification says what happened.
A fixed header or a video doesn't end a session; the status chip
flags it while capture continues. See
[Long screenshots](../guides/long-screenshots/).

## How do I get a launcher icon?

Tray and notification icons are embedded, but the launcher entry and
desktop icon are one script away — see
[Installation](../getting-started/installation/).

## Something else?

Shotori is pre-1.0 and moving; the
[issue tracker](https://github.com/shotori-screenshot/shotori/issues)
is open for bugs, rough edges and feature wishes alike.
