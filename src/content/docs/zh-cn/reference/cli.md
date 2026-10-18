---
title: 命令行
description: 从终端运行 Shotori 的每一种方式——交互截图、全屏截图、托盘、设置与主题参数。
sidebar:
  order: 1
---

Shotori 是单个二进制；子命令遵循截图工具的惯例。`shotori --help`
输出权威列表。

## `shotori` / `shotori gui`

交互覆盖层——冻结、选区、标注、操作。不带子命令时这就是默认
行为，也是绑键位时的选择：

```kdl
Mod+Shift+S { spawn "shotori"; }
```

## `shotori full`

不出界面直接截取全部屏幕——脚本与自动化用。整个桌面（跨显示器
取并集）走与交互流程相同的导出路径。

不带参数时，结果**进入剪贴板**（PNG）。

| 参数 | 作用 |
| --- | --- |
| `-c`, `--clipboard` | 结果复制进剪贴板（可与 `--path` 同用） |
| `-p FILE\|DIR`, `--path FILE\|DIR` | 写入该文件；若为目录则自动生成时间戳文件名 |
| `-d SECONDS`, `--delay SECONDS` | 延迟指定秒数后截取（默认 0） |

```bash
shotori full -c                       # 直达剪贴板
shotori full -p ~/shots -d 2.5        # 2.5 秒后存入 ~/shots
```

## `shotori tray`

常驻系统托盘（StatusNotifierItem；waybar、KDE Plasma、GNOME
appindicator 扩展均可用）。点击图标开始截图；菜单有截图、设置、
退出三项。

## `shotori settings`

直接打开设置窗口——与工具栏齿轮、托盘菜单等价。见
[设置](settings/)。

## 主题参数

以下参数对两种截图模式都生效：

| 参数 | 作用 |
| --- | --- |
| `--theme NAME\|FILE` | 本次使用预置主题（`shotori`、`catppuccin-*`、`dracula`、`gruvbox-dark`、`nord`、`rose-pine`、`tokyo-night`）或 TOML 主题文件 |
| `--print-theme` | 打印解析后的颜色并退出 |
| `--no-config` | 跳过 `theme.toml` / `settings.toml` 的自动读取 |

文件格式与色板列表见[主题](themes/)。
