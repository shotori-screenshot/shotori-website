---
title: 配置项与直接保存
description: 设置保存目录和文件名规则，调整工具栏布局与桌面通知。
screenshot:
  name: capture
  alt: 截图与工具栏设置
section: reference
order: 3
---

运行 `shotori settings` 打开设置，也可以直接编辑 `~/.config/shotori/settings.toml`。

## 免弹窗直接保存 (`[export]`)

开启 `auto_save = true` 后，点击工具栏**保存**或按下 <kbd>Ctrl+S</kbd> 将跳过系统文件选择框，直接写入 `save_dir`（默认 `~/Pictures/Shotori`），遇到重名文件会自动追加 `-1`、`-2` 无冲突后缀：

```toml
[export]
save_dir = "~/Pictures/Shotori"
auto_save = true
remember_last_dir = false

# 支持 chrono strftime 时间占位符以及物理像素宽高 {w}、{h}：
filename_template = "Shotori_%Y-%m-%d_%H-%M-%S_{w}x{h}"

format = "png"               # "png" | "jpeg" | "webp"（剪贴板与 stdout 固定为无损 PNG）
png_compression = "balanced" # "fast" | "balanced" | "best"
jpeg_quality = 90            # 1..=100
copy_on_save = true          # 保存到磁盘的同时自动复制一份到剪贴板
```

## 通用与捕获 HUD (`[capture]`)

```toml
language = "auto"              # "auto" | "en" | "zh-CN"
smart_region = true            # 像素边缘智能高亮与滚轮层级选择
annotation_auto_select = true  # 新画完的标注自动进入选中态以便微调

[capture]
window_snap = true             # 启用 niri、sway、Hyprland 合成器窗口吸附
crosshair = false              # 瞄准时显示全屏十字对齐线
size_label = "logical"         # "logical" | "physical" | "bounds" | "hidden"
loupe = true                   # 拖拽边角控制点时显示像素放大镜
loupe_zoom = 3                 # 2..=8
loupe_size = "medium"          # "small" | "medium" | "large"
keep_open_after_copy = false
keep_open_after_save = false
reduce_motion = false
```

## 工具栏布局与 7 格画笔色板 (`[toolbar]`)

全部 **23 个内置按钮 ID**（`select`, `rectangle`, `ellipse`, `line`, `polyline`, `arrow`, `number`, `pencil`, `highlighter`, `mosaic`, `magnifier`, `spotlight`, `eraser`, `text`, `clear`, `ocr`, `qr`, `pin`, `scroll`, `save`, `copy`, `settings`, `cancel`）、`"separator"` 分隔线，以及用户自定义动作 **`"custom:<id>"`** 均可自由排列：

```toml
[toolbar]
items = [
  "rectangle", "ellipse", "line", "polyline", "arrow",
  "number", "pencil", "highlighter", "mosaic", "magnifier",
  "eraser", "text", "clear", "separator",
  "ocr", "qr", "pin", "scroll", "save", "copy", "separator",
  "settings", "cancel",
]

# 7 格不透明画笔色槽（#RRGGBB 或 #RRGGBBAA）
colors = [
  "#FF4545FF", "#FF8A32FF", "#FFD43BFF", "#40C878FF",
  "#409CFFFF", "#222222FF", "#FFFFFFFF",
]
```

## 自定义工具栏动作 (`[[custom_actions]]`)

支持在 `settings.toml` 中内联定义或在 `~/.config/shotori/actions/` 中放置独立扩展文件，并在 `[toolbar] items` 中通过 `"custom:<id>"` 引用。完整协议、环境变量与工作流示例请查阅 [自定义工具栏动作指南](../../guides/custom-actions/)。

```toml
[[custom_actions]]
id = "upload-picgo"
name = "上传图床"
icon = "cloud-upload"        # 内置预设名或 .svg 路径（相对路径查 ~/.config/shotori/icons/）
command = 'picgo upload "$SHOTORI_IMAGE_PATH" | tail -n 1'
input = "file"               # "file" | "stdin" | "ocr_text" | "none"
source = "annotated"         # "annotated" | "raw"
output = "copy_text"         # "copy_text" | "copy_image" | "pin" | "notify" | "json" | "ignore"
close_overlay = true
timeout_secs = 30            # 1..=300
shortcut = "ctrl-u"
```

## 标注工具初始默认值 (`[annotation]`)

```toml
[annotation]
text_wrap = "word"             # "word" | "character" | "none"
renumber_on_delete = false     # 删除序号气泡时自动递补重排后续编号
default_color_index = 0        # 0..=6
highlighter_color_index = 2    # 0..=6
stroke_width = 3               # 1..=20
highlighter_width = 20         # 8..=60
highlighter_blend = "multiply" # "multiply" | "translucent"
mosaic_strength = 16           # 4..=48
eraser_size = 32               # 8..=96
text_size = 24                 # 12..=72
number_size = 32               # 16..=64
number_format = "decimal"      # "decimal" | "alphabetic" | "roman"
arrow_style = "open"           # "open" | "filled" | "triangle" | "outline" | "double_open" | "double_triangle" | "dimension"
smooth_pencil = true
spotlight_opacity = 55         # 0..=100
magnifier_zoom = 2             # 1..=8
```

## 桌面通知、贴图与滚动长截图

```toml
[notify]
enabled = true
on_copy = true
on_save = true
on_ocr = true
on_qr = true
show_thumbnail = true
timeout_secs = 10 # 2..=30

[pin]
zoom_modifier = "none" # "none" | "ctrl" | "alt" | "shift"
zoom_step = 12         # 5..=50
show_border = true
shadow = true
snap_to_edge = false
snap_to_pins = true
opacity_modifier = "ctrl"
opacity = 100
double_click = "none"
max_history = 50          # 0 到 200，设为 0 关闭贴图历史持久化

[scroll]
default_axis = "vertical" # "vertical" | "horizontal"
max_length = 20000        # 2000..=100000 逻辑像素
```
