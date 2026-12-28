---
title: Shortcuts & Gestures
description: Default keyboard bindings, reserved overlay keys, and pointer/wheel gestures across selection, annotation, and floating pins.
section: reference
order: 2
---

The action and tool shortcuts below can be customized in `shotori settings keys` or under `[keys]` in `~/.config/shotori/settings.toml`. Toolbar tooltips automatically reflect your custom bindings.

## Reserved Keys

| Key | Behavior |
| --- | --- |
| <kbd>Enter</kbd> | Commit active text input, or **Copy selection to clipboard** and exit |
| <kbd>Escape</kbd> | Dismiss the innermost active menu/popover/draft first, then exit capture or close pin |

## Adjust the selection

With no annotation selected, use the arrow keys to move the crop. Hold <kbd>Ctrl</kbd> to adjust a single edge.

| Keys | Effect |
| --- | --- |
| Arrow | Move by 1 pixel |
| <kbd>Shift</kbd> + Arrow | Move by 10 pixels |
| <kbd>Ctrl</kbd> + Arrow | Extend the corresponding edge by 1 pixel |
| <kbd>Ctrl+Shift</kbd> + Arrow | Shrink that edge by 1 pixel |

## Capture & Exit Chords

| Action | Default Key | Settings Key (`[keys]`) |
| --- | --- | --- |
| Copy to clipboard | <kbd>Ctrl+C</kbd> | `copy` |
| Save (dialog or direct save) | <kbd>Ctrl+S</kbd> | `save` |
| Float as Pin | <kbd>Ctrl+P</kbd> | `pin` |
| On-Device OCR | <kbd>Ctrl+O</kbd> | `ocr` |
| Scan QR Code | <kbd>Ctrl+Q</kbd> | `qr` |
| Add to collage (Wayland) | <kbd>Ctrl+J</kbd> | `collage` |
| Record selection | <kbd>Ctrl+R</kbd> | `record` |
| Long Screenshot | <kbd>Ctrl+L</kbd> | `scroll` |
| Select Focused Screen | <kbd>Ctrl+A</kbd> | `select_screen` |
| Open Settings | <kbd>Ctrl+,</kbd> | `settings` |

## Annotation Tool & History Keys

| Tool / Action | Default Key | Settings Key (`[keys]`) |
| --- | --- | --- |
| Select / Move tool | <kbd>V</kbd> | `tool_select` |
| Rectangle | <kbd>R</kbd> | `tool_rectangle` |
| Ellipse | <kbd>E</kbd> | `tool_ellipse` |
| Line | <kbd>L</kbd> | `tool_line` |
| Polyline | <kbd>P</kbd> | `tool_polyline` |
| Arrow | <kbd>A</kbd> | `tool_arrow` |
| Sequence Badge | <kbd>N</kbd> | `tool_number` |
| Pencil | <kbd>B</kbd> | `tool_pencil` |
| Highlighter | <kbd>H</kbd> | `tool_highlighter` |
| Mosaic / Blur | <kbd>M</kbd> | `tool_mosaic` |
| Magnifier Lens | <kbd>G</kbd> | `tool_magnifier` |
| Spotlight | <kbd>Shift+H</kbd> | `tool_spotlight` |
| Object Eraser | <kbd>D</kbd> | `tool_eraser` |
| Text | <kbd>T</kbd> | `tool_text` |
| Undo | <kbd>Ctrl+Z</kbd> | `undo` |
| Redo | <kbd>Ctrl+Y</kbd> | `redo` |
| Delete selected mark(s) | <kbd>Delete</kbd> | `delete` |
| Clear all annotations | <kbd>Ctrl+Shift+Delete</kbd> | `clear` |

## Pointer & Mouse Wheel Gestures

- **Smart-region hierarchy**: Before committing a selection, roll the **mouse wheel** while hovering to expand or shrink through nested detected UI containers; left-click to snap.
- **Square / Circle / Angle constraints**: Hold <kbd>Shift</kbd> while drawing Rectangles, Ellipses, or Pencil strokes.
- **Finish Polyline**: **Right-click** completes an in-progress multi-segment polyline.
- **Multi-select marks**: <kbd>Shift</kbd>-click marks or sweep a marquee with the Select tool (<kbd>V</kbd>) — or <kbd>Shift</kbd>-drag when no drawing tool is armed.
- **Nudge selected marks**: Use **Arrow keys** to nudge selected annotations pixel-by-pixel inside crop bounds.
- **Tool sizing & lens zoom**:
  - Roll the **mouse wheel** while an annotation tool is active to adjust its primary stroke width or size.
  - Roll the **mouse wheel** directly over a **Magnifier** source or enlarged lens to change its `1×–8×` zoom.
  - On **Spotlights**, use <kbd>Shift</kbd>+Wheel to resize the focus region and <kbd>Ctrl</kbd>+Wheel to adjust outline thickness.
- **Floating Pin zoom**: Roll the **mouse wheel** (plus optional `pin.zoom_modifier`) over any floating pin window to zoom smoothly.
