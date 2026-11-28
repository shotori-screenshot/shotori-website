---
title: 安装与合成器配置
description: 在 Linux 上安装 Shotori，试着截一张图，再为 niri、Hyprland 或 sway 绑定快捷键。
section: getting-started
order: 1
---

## 选择安装方式

请先确认你的 Wayland 合成器支持 **wlr-screencopy** 和 **layer-shell** 协议。Shotori 暂不支持 X11 和 GNOME Mutter。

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
