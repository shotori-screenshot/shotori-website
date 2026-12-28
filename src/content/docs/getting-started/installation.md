---
title: Installation and downloads
description: Download Shotori 0.23.0 for Windows, macOS or Linux.
section: getting-started
order: 1
---

## Windows x64

Run the [MSI installer](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/Shotori-0.23.0-windows-x64.msi) for your Windows account. Open Shotori from the Start menu to take a screenshot. Tray and settings have separate shortcuts.

Prefer to skip installation? Extract the entire [ZIP archive](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/Shotori-0.23.0-windows-x64.zip) and open `ShotoriLauncher.exe`. Keep the DLLs in the same folder.

Both packages are unsigned. Windows may display a warning. Compare the result of PowerShell’s `Get-FileHash` with the matching `.sha256` file on the [release page](https://github.com/shotori-screenshot/shotori/releases/tag/v0.23.0).

## macOS 14 or later

On Apple Silicon, download the [DMG](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/Shotori-0.23.0-arm64-release.dmg) and drag Shotori into Applications. Grant Screen Recording permission when prompted. The app is ad-hoc signed and not notarized. See the [installation guide](https://github.com/shotori-screenshot/shotori/blob/v0.23.0/docs/macos-build.md).

## Linux (Wayland)

Shotori needs a Wayland compositor with **wlr-screencopy** and **layer-shell** support. Check your desktop before installing. X11 and GNOME Mutter are unsupported.

[Debian amd64](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori_0.23.0_amd64.deb) · [Debian arm64](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori_0.23.0_arm64.deb) · [x86_64 tar.gz](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori-v0.23.0-x86_64.tar.gz) · [aarch64 tar.gz](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori-v0.23.0-aarch64.tar.gz)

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
