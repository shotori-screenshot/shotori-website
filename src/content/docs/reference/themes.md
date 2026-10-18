---
title: Themes
description: Built-in palettes and ~/.config/shotori/theme.toml — how to retint the overlay, toolbar and pins.
sidebar:
  order: 4
---

Shotori's colors live in `~/.config/shotori/theme.toml`, managed by
the settings window's Appearance section. Hand edits are welcome —
the editor only writes the keys you override, so both stay compatible.

## Picking a base

`base` selects a complete palette — surfaces and control states switch
together:

```toml
base = "tokyo-night"
```

| `base` | |
| --- | --- |
| `shotori` | the default; follows the system (dark/light) |
| `catppuccin-frappe` / `-macchiato` / `-mocha` / `-latte` | Catppuccin, all four flavors |
| `dracula` | Dracula |
| `gruvbox-dark` | Gruvbox |
| `nord` | Nord |
| `rose-pine` | Rosé Pine |
| `tokyo-night` | Tokyo Night |

## Overriding single fields

Every other key is an optional override on top of the base. Colors
are opaque `#RRGGBB` or `#RRGGBBAA`:

```toml
base = "shotori"        # any subset of the fields below
accent = "#FF6A00"
dim_color = "#000000"   # the dim over the frozen screen
dim_opacity = 0.55
pin_border = "#FF6A0099"
toolbar_bg = "#202028"
toolbar_text = "#E8E8EE"
toolbar_hover = "#2C2C3A"
```

Derivation note: setting `accent` retints `pin_border` and
`toolbar_selected` unless those are set explicitly.

## One-off themes

`shotori --theme tokyo-night` (or `--theme path/to/theme.toml`) runs
a single capture with that palette; `shotori --print-theme` prints
the resolved colors and exits — handy when debugging a hand-edited
file. `--no-config` skips the file pickup entirely. See
[Command line](cli/).
