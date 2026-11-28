---
title: FAQ & Troubleshooting
description: Check desktop support, find local files and resolve common capture issues.
section: reference
order: 6
---

## Can I use Shotori on my desktop?

On Linux, Shotori needs a Wayland compositor with `wlr-screencopy` and `layer-shell`. The [installation guide](../../getting-started/installation/) includes bindings for niri, Hyprland and sway. GNOME Mutter and X11 are unsupported.

If selection works but windows don't snap, check `window_snap` in `[capture]`. Window detection uses compositor integration. You can still drag a rectangle or use `smart_region` to find edges in the captured image.

## Does OCR send my screenshots anywhere?

Built-in [OCR](../../guides/ocr/) and [QR scanning](../../guides/qr/) process your selection on your device. OCR may ask to download ONNX Runtime and model files during setup. Once installed, recognition works offline.

[Custom actions](../../guides/custom-actions/) run commands you configure. An upload script, for instance, can send images or text to another service.

## Why do I scroll the page myself?

Each application handles scrolling differently. Use the mouse wheel, trackpad or scrollbar as usual and watch the preview. For a wide table, switch to horizontal capture before scrolling.

## Why did the preview stop growing?

Scroll back until a few lines from the end of the preview are visible. Then move forward slowly. If a video or floating window keeps changing inside the selection, try framing just the moving text. See [Long screenshots](../../guides/long-screenshots/) for length limits and recovery steps.

## Why is a clipboard process still running?

On Wayland, another app may ask for clipboard data after the capture window closes. Shotori can keep a small helper running to supply the image or text until another item replaces it.

## Where are my files?

| Item | Default location |
| --- | --- |
| Settings | `~/.config/shotori/settings.toml` |
| Theme | `~/.config/shotori/theme.toml` |
| OCR models | `~/.local/share/shotori/ocr-models` |
| Direct saves | `~/Pictures/Shotori` |

The configuration and data directories follow `XDG_CONFIG_HOME` and `XDG_DATA_HOME`. Change the save folder in [export settings](../settings/).
