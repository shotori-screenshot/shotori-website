---
title: Annotation Studio
description: Master Shotori's 14 vector & pixel annotation tools, post-placement editing, sequence badges, magnifier lenses, spotlights, and whole-object erasure.
section: guides
order: 2
---

Every annotation in Shotori is an object on a live scene graph — never baked prematurely into flat pixels while you work. You can draw, reselect, move, resize, restyle, group-drag, or undo any mark at any point before exporting.

<video autoplay loop muted playsinline poster="/media/annotations-suite-poster.webp">
  <source src="/media/annotations-suite.webm" type="video/webm" />
  <source src="/media/annotations-suite.mp4" type="video/mp4" />
</video>

## The 14 Annotation Tools

### Shapes & Lines

- **Rectangle (<kbd>R</kbd>) & Ellipse (<kbd>E</kbd>)** — Toggle solid fill or outline, choose from 5 stroke patterns (solid, dashed, dotted, etc.), adjust stroke width with the slider or mouse wheel, and round rectangle corners independently. Ellipses also expose sector/arc handles. Hold <kbd>Shift</kbd> for exact squares and circles.
- **Line (<kbd>L</kbd>) & Polyline (<kbd>P</kbd>)** — Five stroke patterns, configurable endpoint styles and caps/joins, plus curve control points. Right-click finishes an active multi-segment polyline cleanly.
- **Arrow (<kbd>A</kbd>)** — Seven distinct arrowhead silhouettes (`open`, `filled`, `triangle`, `outline`, `double_open`, `double_triangle`, `dimension`) with draggable curve points.

### Callouts & Typography

- **Sequence Badges (<kbd>N</kbd>)** — High-contrast step badges rendered with bundled **Rubik SemiBold** and crisp outer rings.
  - Supports **Decimal** (`1, 2, 3`), **Alphabetic** (`A, B, C`), and **Roman** (`I, II, III`) numbering.
  - **Click** to drop a standalone badge, or **click-and-drag** to pull out a connected callout arrow with any of the 7 arrow silhouettes.
  - Double-click or use the parameter bar to override the current number; enable `annotation.renumber_on_delete = true` to close sequence gaps automatically when a badge is deleted.
- **Text (<kbd>T</kbd>)** — Full Unicode and CJK/IME input powered by `cosmic-text`. Pick any installed system font, toggle **Bold** / *Italic*, add text outlines or rounded background pills with custom HSLA opacity and padding, and configure wrapping (`word`, `character`, or `none`).

### Freehand, Redaction & Optics

- **Pencil (<kbd>B</kbd>)** — Smooth freehand ink (`smooth_pencil = true`). Hold <kbd>Shift</kbd> for straight segments with optional angle snapping (`5°`, `10°`, `15°`, `30°`, `45°`).
- **Highlighter (<kbd>H</kbd>)** — Brush or rectangle area modes with `"multiply"` (preserves dark text legibility underneath) or `"translucent"` blending.
- **Mosaic & Blur (<kbd>M</kbd>)** — Redact sensitive text in rectangle or brush mode with separate pixelation strength (`4..48`) and brush diameter controls.
- **Magnifier Lens (<kbd>G</kbd>)** — Zoom a circular or rectangular region `1×–8×` with separate source and destination lenses and 4 connector styles. Samples completed ordinary annotations automatically without recursive self-sampling; roll the mouse wheel over the lens to adjust zoom.
- **Spotlight (<kbd>Shift+H</kbd>)** — Dims the selection (`spotlight_opacity`, default `55%`) everywhere *except* your highlighted rectangle or ellipse focus zones. Multiple spotlights share a unified mask cleanly.

### Whole-Object Eraser & Selection

- **Object Eraser (<kbd>D</kbd>)** — Sweep in **Brush** mode or drag a **Rectangle** marquee to delete whole touched marks cleanly — including magnifiers, spotlights, and sequence badges — grouping the entire gesture into a single <kbd>Ctrl+Z</kbd> undo entry.
- **Select (<kbd>V</kbd>)** — Click to select a single mark (exposing resize/curve/rotation handles), or <kbd>Shift</kbd>-click / marquee-drag to multi-select and move marks together while keeping geometry contained inside the crop.
- **Clear (<kbd>Ctrl+Shift+Delete</kbd>)** — Removes all annotations in one reversible step.

## Customizing Toolbars & Swatches

In `shotori settings capture` and `shotori settings annotation` (or `~/.config/shotori/settings.toml`), you can:

- Reorder or hide any of the 23 toolbar buttons via drag-and-drop (keyboard shortcuts continue to work even for hidden buttons).
- Customize all **7 opaque palette swatches** (`[toolbar] colors`) using the built-in HSL palette picker.
- Set per-tool startup defaults (`stroke_width`, `arrow_style`, `number_format`, `mosaic_strength`, `magnifier_zoom`, etc.).
