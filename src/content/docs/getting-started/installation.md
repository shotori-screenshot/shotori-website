---
title: Installation & Compositors
description: Install Shotori on Linux, take your first screenshot and bind a shortcut in niri, Hyprland or sway.
section: getting-started
order: 1
---

## Choose an installation method

Shotori needs a Wayland compositor with **wlr-screencopy** and **layer-shell** support. Check your desktop before installing. X11 and GNOME Mutter are unsupported.

### Arch Linux

For the latest changes from the main branch, install the development package with your AUR helper:

```bash
paru -S shotori-git
```

For a tagged release, choose `shotori-bin` for a prebuilt binary or `shotori` to build locally. The packages include the desktop entry and application icon.

### GitHub Releases

Download the archive for your architecture from [GitHub Releases](https://github.com/shotori-screenshot/shotori/releases). Extract it and place the executable on your `PATH`, for example at `~/.local/bin/shotori`.

### Build from source

The screenshots in this guide show the Native Shell (NSH) editor. To try it from source, install stable Rust, GTK 4.14 or later, gtk4-layer-shell 1.x and the [build dependencies](https://github.com/shotori-screenshot/shotori/blob/main/CONTRIBUTING.md#getting-set-up). Then run:

```bash
git clone https://github.com/shotori-screenshot/shotori
cd shotori
cargo install --locked --path crates/shotori
```

To add a launcher and icon for your user, run the following from the checkout:

```bash
sh scripts/install-desktop.sh
```

The default destination is `~/.local/share`. Package maintainers can use `DESTDIR="$pkgdir" sh scripts/install-desktop.sh /usr`.

## Test your first capture

```bash
shotori
```

Drag to select a region and press <kbd>Enter</kbd>. Paste the screenshot into another application to verify the clipboard works.

The **Save As** dialog uses `xdg-desktop-portal`. For a fixed destination, enable [direct save](../../reference/settings/). To see notifications, use a notification service such as mako, dunst or swaync.

## Bind a Compositor Shortcut

Screenshot tools feel best bound to a single chord. Add one of the snippets below to your compositor config:

### niri

`~/.config/niri/config.kdl`

```kdl
binds {
    Mod+Shift+S { spawn "shotori"; }
    Print       { spawn "shotori" "full" "--screen" "--clipboard"; }
    Mod+Print   { spawn "shotori" "gui" "--window" "--tool" "arrow"; }
}
```

### Hyprland

`~/.config/hypr/hyprland.conf`

```ini
bind = SUPER SHIFT, S, exec, shotori
bind = , Print, exec, shotori full --screen --clipboard
bind = SUPER, Print, exec, shotori gui --window
```

### sway

`~/.config/sway/config`

```ini
bindsym $mod+Shift+s exec shotori
bindsym Print exec shotori full --screen --clipboard
```

## Optional Resident System Tray

Run `shotori tray` in your session autostart to keep a `StatusNotifierItem` icon in Waybar, KDE Plasma, or GNOME AppIndicator:

```bash
shotori tray
```

Clicking the tray icon triggers an interactive capture; its context menu opens [Settings](../../reference/settings/) directly.

Next, head to [Quick Start](../quick-start/) to walk through your first capture.
