---
title: 设置
description: 设置窗口与 ~/.config/shotori/settings.toml——工具栏布局、快捷键、OCR 模型、界面语言。
sidebar:
  order: 3
---

Shotori 的设置存放在 `~/.config/shotori/settings.toml`，由设置
窗口管理（`shotori settings`、托盘菜单或工具栏齿轮按钮）。手动
编辑也没问题——编辑器会保留它不认识的键和节；注释不会保留。

更改在**下一次截图时生效**：截图覆盖层是即跑即退的进程，刻意
不做热重载——编辑到一半的文件永远不会破坏进行中的会话。设置
窗口则直接写入文件。

通用页的「编辑设置」「编辑主题」按钮会在系统编辑器中打开两个
配置文件（文件不存在时先按当前状态生成一份）。

## 可配置项

- **工具栏**——选区工具栏上出现哪些按钮、按什么顺序，拖拽编辑。
  未列出的按钮被隐藏，快捷键依然有效。`separator` 是细分隔线。
  按钮id：`select`、`rectangle`、`ellipse`、`line`、`polyline`、
  `arrow`、`number`、`pencil`、`highlighter`、`mosaic`、`eraser`、
  `text`、`clear`、`ocr`、`pin`、`scroll`、`save`、`copy`、
  `settings`、`cancel`。`[toolbar]` 节还有 `colors`——标注色板的
  七个色块（不透明 `#RRGGBBAA`）。
- **快捷键**——重绑主命令（复制、保存、贴图、OCR、长截图、
  全屏选择、设置），见[快捷键](shortcuts/)。
- **OCR**——模型组（见 [OCR 文字识别](../guides/ocr/)）与
  「假定文字直立」提速开关。
- **通用**——界面语言：自动（跟随系统）、English 或 简体中文；
  智能选区开关；配置文件按钮。
- **外观**——颜色，见[主题](themes/)。

## 示例

```toml
# ~/.config/shotori/settings.toml
language = "auto"

[toolbar]
items = [
  "select", "rectangle", "arrow", "number",
  "separator",
  "ocr", "pin", "scroll", "save", "copy",
  "separator",
  "settings", "cancel",
]

[keys]
pin = "ctrl-p"        # 任意合法组合键；escape/enter 为保留键

[ocr]
model = "ppocrv6-small"
assume_upright = false
```

未知的按钮 id、快捷键 id 和非法组合键都会回退到出厂默认并给出
警告——其他版本 Shotori 写出的文件不会弄坏你的工具栏和快捷键。
