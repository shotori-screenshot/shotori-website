---
title: 安装与下载
description: 下载 Shotori 0.23.0，选择适合 Windows、macOS 或 Linux 的安装包。
section: getting-started
order: 1
---

## Windows x64

下载 [MSI 安装包](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/Shotori-0.23.0-windows-x64.msi)，双击安装到当前用户账户。在开始菜单打开 Shotori 即可截图，也可以单独启动托盘或设置。

如果不想安装，下载 [ZIP 压缩包](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/Shotori-0.23.0-windows-x64.zip)，完整解压后运行 `ShotoriLauncher.exe`。请将同目录的 DLL 保留在原处。

这两个包尚未签名，Windows 可能显示安全提示。可在[发布页](https://github.com/shotori-screenshot/shotori/releases/tag/v0.23.0)下载对应的 `.sha256` 文件，用 PowerShell 的 `Get-FileHash` 核对下载文件。

## macOS 14 及以上版本

在 Apple 芯片的 Mac 上下载 [DMG 磁盘映像](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/Shotori-0.23.0-arm64-release.dmg)，将 Shotori 拖到“应用程序”。首次启动时按提示授予屏幕录制权限。应用使用临时签名，未经 Apple 公证，详见[安装指南](https://github.com/shotori-screenshot/shotori/blob/v0.23.0/docs/macos-build.md)。

## Linux（Wayland）

请先确认你的 Wayland 合成器支持 **wlr-screencopy** 和 **layer-shell** 协议。Shotori 暂不支持 X11 和 GNOME Mutter。

[Debian amd64](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori_0.23.0_amd64.deb) · [Debian arm64](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori_0.23.0_arm64.deb) · [x86_64 tar.gz](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori-v0.23.0-x86_64.tar.gz) · [aarch64 tar.gz](https://github.com/shotori-screenshot/shotori/releases/download/v0.23.0/shotori-v0.23.0-aarch64.tar.gz)

### Arch Linux

想使用主分支的新功能，可以用 AUR 助手安装开发版：

```bash
paru -S shotori-git
```

如果想使用发布版，预编译包选 `shotori-bin`，在本机编译选 `shotori`。三个包都包含桌面启动项和应用图标。

### GitHub Releases

在 [GitHub Releases](https://github.com/shotori-screenshot/shotori/releases) 下载对应处理器架构的压缩包。解压后，将可执行文件放到 `PATH` 中的目录，例如 `~/.local/bin/shotori`。

### 从源码构建

文档截图展示的是 Native Shell（NSH）界面。要从源码体验，请先安装稳定版 Rust、GTK 4.14 或更高版本、gtk4-layer-shell 1.x 及相关[构建依赖](https://github.com/shotori-screenshot/shotori/blob/main/CONTRIBUTING.md#getting-set-up)，然后执行：

```bash
git clone https://github.com/shotori-screenshot/shotori
cd shotori
cargo install --locked --path crates/shotori
```

要让应用启动器显示 Shotori，在仓库根目录执行：

```bash
sh scripts/install-desktop.sh
```

脚本默认安装到 `~/.local/share`。发行版打包时可使用 `DESTDIR="$pkgdir" sh scripts/install-desktop.sh /usr`。

## 试着截一张图

```bash
shotori
```

拖动鼠标框选一块区域，按 <kbd>Enter</kbd> 复制，再到其他应用中粘贴，确认截图成功。

“另存为”对话框依赖 `xdg-desktop-portal`。想把截图写到固定目录，可以开启[直接保存](../../reference/settings/)。需要桌面通知时，可使用 mako、dunst 或 swaync 等通知服务。

## 绑定合成器快捷键

将 Shotori 绑定到顺手的全局快捷键即可随时唤起：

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

## 可选常驻系统托盘

在桌面自启动中加入 `shotori tray`，即可通过 `StatusNotifierItem` 协议常驻 Waybar、KDE Plasma 或 GNOME AppIndicator 托盘：

```bash
shotori tray
```

左键点击托盘图标即可发起截图，右键菜单可直接打开[图形化设置窗口](../../reference/settings/)。

接下来请阅读[五分钟上手](../quick-start/)了解完整截图工作流。
