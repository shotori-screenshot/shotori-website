---
title: 主题与调色板
description: 切换 Shotori 内置的 19 套深浅色主题，或在 ~/.config/shotori/theme.toml 中按令牌精细定制界面外观。
section: reference
order: 4
---

Shotori 的界面配色存放在 `~/.config/shotori/theme.toml` 中，可通过 `shotori settings appearance` 图形化实时预览修改，也可在命令行传 `shotori --theme <NAME|FILE>` 临时指定。

![Shotori 设置中心 — 外观与内置主题](/media/settings/appearance.webp)

## 内置基础主题一览 (`base`)

| 系列 | 深色主题 (Dark) | 浅色主题 (Light) |
| --- | --- | --- |
| **Shotori 官方** | `shotori-dark` *（默认橙黑）*、`capsule-dark` | `shotori-light`、`capsule-light`、`high_contrast` |
| **Catppuccin** | `catppuccin-mocha`、`catppuccin-macchiato`、`catppuccin-frappe` | `catppuccin-latte` |
| **Tokyo Night** | `tokyo-night` | `tokyo-night-day` |
| **Rosé Pine** | `rose-pine` | `rose-pine-dawn` |
| **Gruvbox** | `gruvbox-dark` | `gruvbox-light` |
| **经典社区配色** | `nord`、`dracula` | `solarized-light`、`github-light` |

> 每套主题都拥有**固定且确定的明暗外观**：即使系统处于深色模式，选择 `catppuccin-latte` 也会在明亮壁纸上呈现清爽的浅色工具栏与设置外壳，不会随桌面日夜切换突兀变色。

## `theme.toml` 单字段覆写

通过 `base` 选定基础色阶后，其余任意字段均可按需单独覆盖：

```toml
# ~/.config/shotori/theme.toml
base = "shotori-dark"

# 可选单字段覆写（支持 #RRGGBB 或 #RRGGBBAA）：
accent = "#FF6A00"
dim_color = "#000000"
dim_opacity = 0.55

pin_border = "#FF6A0099"
chip_bg = "#16161DE6"
hint_text = "#AAAAAA"
btn_text = "#EEEEEE"
btn_hover_bg = "#FFFFFF26"

toolbar_bg = "#202028"
toolbar_text = "#E8E8EE"
toolbar_border = "#3E3E4C"
toolbar_hover = "#2C2C3A"
toolbar_selected = "#3A2823"
swatch_border = "#FFFFFF38"
```

## 自动混色与 WCAG 对比度保障

- **智能联动派生 (`adapt_accent`)**：当你只修改 `accent` 而未显式指定 `toolbar_selected` 或 `pin_border` 时，Shotori 会自动按 `12%` 比例将强调色混入 `toolbar_bg` 生成选中底色，并将贴图边框设为 `60%` 透明度的同色系描边。
- **WCAG 4.5:1 可读性**：尺寸角标文字与选中图标前景色会自动计算相对亮度，无论你把强调色改成纯白、亮黄还是深蓝，文字与图标都清晰可读。
- **查看完整解析结果**：运行 `shotori --theme nord --print-theme` 可在终端输出当前主题全部字段的最终 RGBA 值。

*（注：7 格画笔标注颜色属于工具配置，位于 `settings.toml` 的 `[toolbar] colors` 中，切换界面主题不会覆盖你自定义的画笔色板。）*
