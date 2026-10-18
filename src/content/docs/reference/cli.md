---
title: Command line
description: Every way to run Shotori from a terminal — interactive capture, full-screen capture, tray, settings, and theme flags.
sidebar:
  order: 1
---

Shotori is a single binary; the subcommands follow the usual
screenshot-tool convention. Run `shotori --help` for the authoritative
list.

## `shotori` / `shotori gui`

The interactive overlay — freeze, select, annotate, act. This is the
default when no subcommand is given, and what you want behind your
keybind:

```kdl
Mod+Shift+S { spawn "shotori"; }
```

## `shotori full`

Capture every screen with no overlay — for scripts and automation.
The whole desktop (the union across monitors) is exported through the
same path as the interactive flow.

Without flags the result goes **to the clipboard** as PNG.

| Flag | Effect |
| --- | --- |
| `-c`, `--clipboard` | copy the result to the clipboard (also alongside `--path`) |
| `-p FILE\|DIR`, `--path FILE\|DIR` | write to this file, or into this directory with an auto-generated timestamped name |
| `-d SECONDS`, `--delay SECONDS` | wait before capturing (default 0) |

```bash
shotori full -c                       # straight to the clipboard
shotori full -p ~/shots -d 2.5        # into ~/shots, after 2.5 s
```

## `shotori tray`

Stay resident as a tray icon (StatusNotifierItem; works with waybar,
KDE Plasma, and the GNOME appindicator extension). Activating the icon
starts a screenshot; the menu has Screenshot, Settings and Quit.

## `shotori settings`

Open the settings window directly — same as the toolbar's gear or the
tray menu. See [Settings](settings/).

## Theme flags

These apply to both capture modes:

| Flag | Effect |
| --- | --- |
| `--theme NAME\|FILE` | use a preinstalled theme (`shotori`, `catppuccin-*`, `dracula`, `gruvbox-dark`, `nord`, `rose-pine`, `tokyo-night`) or a TOML theme file, for this run |
| `--print-theme` | print the resolved colors and exit |
| `--no-config` | skip the `theme.toml` / `settings.toml` auto-pickup |

See [Themes](themes/) for the file format and the palette list.
