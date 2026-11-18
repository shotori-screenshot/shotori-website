---
title: FAQ & Troubleshooting
description: Answers to common questions about Wayland compositor compatibility, offline OCR privacy, manual long-screenshot scrolling, and HiDPI setups.
section: reference
order: 6
---

## Which Wayland compositors are supported?

Shotori requires `zwlr-screencopy-v1` (and `wlr-layer-shell-v1` for the interactive overlay), which virtually all wlroots-adjacent compositors implement: **niri**, **Hyprland**, **sway**, **river**, **labwc**, **Wayfire**, **KWin**, and **COSMIC**.

Window-snapping IPC (`window_snap`) currently speaks native IPC on **niri**, **sway**, and **Hyprland**; pixel-based `smart_region` snapping works on every supported compositor.

**GNOME (Mutter)** does not implement `zwlr-screencopy-v1`, and **X11** is not supported.

## Is my screenshot or OCR text ever uploaded anywhere?

**Never.** Shotori contains zero telemetry and zero cloud service calls. The only network request Shotori can ever make is downloading a bundled PP-OCR ONNX model archive once on first OCR use (verified with SHA-256), or never at all if you supply [Custom OCR Models](../ocr-custom-models/) or don't use OCR.

## Why do I scroll manually during long screenshots?

Wayland compositors coalesce and route synthetic scroll-wheel events differently across GTK, Qt, Electron, browsers, and terminal emulators — making automated scroll injection unreliable on Linux desktops. Scrolling naturally yourself works across 100% of applications today (including horizontal tables and pan-only canvas viewers) while Shotori stitches frames live at ~35 fps.

## Why did a long screenshot pause or stop early?

Two safety guards protect your stitched canvas from silent corruption:

1. **Non-scrolling regions**: If a large portion of your selection doesn't move with the scroll (such as a playing video or an unanchored modal), the session stops safely and **keeps everything captured so far**. Re-select just the inner scrolling pane for a clean full-length stitch.
2. **Fast flicks past the overlap window**: If a single wheel flick jumps farther than two frames share in common, Shotori refuses to guess and pauses cleanly — scroll slightly back into the last captured lines and stitching resumes byte-exact.

## My clipboard clears when Shotori exits?

On Wayland, clipboard ownership requires a live client. Shotori automatically spawns a tiny internal `--clipboard-daemon` background helper via `wlr-data-control` when copying PNGs or text so your clipboard contents remain available until another app replaces them.

## Where do configuration and cache files live?

- **Settings**: `~/.config/shotori/settings.toml`
- **Theme**: `~/.config/shotori/theme.toml`
- **Bundled OCR Model Cache**: `~/.local/share/shotori/ocr-models` (`$XDG_DATA_HOME/shotori/ocr-models`)
- **Default Direct-Save Folder**: `~/Pictures/Shotori`
