---
title: 主题
description: 内置色板与 ~/.config/shotori/theme.toml——给覆盖层、工具栏和贴图换配色。
sidebar:
  order: 4
---

Shotori 的颜色存放在 `~/.config/shotori/theme.toml`，由设置窗口
的外观节管理。手动编辑也欢迎——编辑器只写入你改过的键，两者
保持兼容。

## 选一个基底

`base` 选定整套色板——表面与控件状态整体切换：

```toml
base = "tokyo-night"
```

| `base` | |
| --- | --- |
| `shotori` | 默认；跟随系统（深色/浅色） |
| `catppuccin-frappe` / `-macchiato` / `-mocha` / `-latte` | Catppuccin 全部四种口味 |
| `dracula` | Dracula |
| `gruvbox-dark` | Gruvbox |
| `nord` | Nord |
| `rose-pine` | Rosé Pine |
| `tokyo-night` | Tokyo Night |

## 单独覆盖字段

其余每个键都是基底之上的可选覆盖。颜色用不透明的 `#RRGGBB` 或
`#RRGGBBAA`：

```toml
base = "shotori"        # 以下字段任选子集
accent = "#FF6A00"
dim_color = "#000000"   # 冻结屏幕上的暗化色
dim_opacity = 0.55
pin_border = "#FF6A0099"
toolbar_bg = "#202028"
toolbar_text = "#E8E8EE"
toolbar_hover = "#2C2C3A"
```

派生规则：设置 `accent` 会连带改写 `pin_border` 与
`toolbar_selected`，除非这两个键也显式指定。

## 一次性主题

`shotori --theme tokyo-night`（或 `--theme path/to/theme.toml`）
只让这一次截图使用该色板；`shotori --print-theme` 打印解析后的
颜色并退出——调试手改的文件时很方便。`--no-config` 完全跳过
配置文件读取。见[命令行](cli/)。
