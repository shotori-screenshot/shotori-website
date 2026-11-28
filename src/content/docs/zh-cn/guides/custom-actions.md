---
title: 自定义工具栏动作
description: 为 Shotori 选区工具栏挂载自定义 SVG 图标与外部脚本，支持标准化的文件/stdin/OCR 输入与剪贴板、通知、贴图、JSON 协议回流。
section: guides
order: 7
---

Shotori 支持在选区工具栏中扩展**自定义动作（Custom Actions）**——你可以为任意外部脚本或工作流（如上传图床、AI 识图、OCR 翻译、图片加背景阴影美化、Webhook 推送等）配好专属的 **SVG 图标** 与 **快捷键**，无缝融入原生截图体验。

与简单地“跑完就忘”不同，Shotori 提供了一套简洁的 **Unix 标准 I/O 协议**：脚本无需自己处理 Wayland 剪贴板守护进程、临时文件清理或桌面通知，通常一行命令就能闭环。

## 两种配置方式（可混合使用）

1. **写入 `settings.toml`（`[[custom_actions]]`）** — 可直接在 **`shotori settings capture`** 的「自定义工具动作」卡片中可视化管理：新建/编辑/删除动作、**导入 SVG…**、点选内置预设图标、实时预览按钮效果，以及一键加入工具栏。
2. **放入扩展目录 `~/.config/shotori/actions/` 自动发现** — 非常适合 dotfiles 管理、Git 同步或打包分享给他人：
   - 单文件配置：`~/.config/shotori/actions/<id>.toml`
   - 文件夹扩展包：`~/.config/shotori/actions/<id>/action.toml`（同目录下的 `icon.svg` 与脚本路径自动按扩展包目录解析）

若内联配置与扩展目录存在相同 `id`，以 `settings.toml` 中的内联定义优先。往 `~/.config/shotori/actions/` 放入新文件后，可在设置页点击**重新扫描**立即刷新。

## 配置项总览

在 `[toolbar] items` 中加入 `"custom:<id>"`（或直接在设置页工具栏编辑器里从待选区拖拽到工具栏上）：

```toml
[toolbar]
items = [
  "rectangle", "arrow", "text", "separator",
  "ocr", "qr", "pin", "save", "copy", "custom:upload-picgo", "separator",
  "settings", "cancel",
]

[[custom_actions]]
id = "upload-picgo"           # 小写字母/数字/-/_，以字母或数字开头（最长 48 字节）
name = "上传图床"              # 工具栏提示、运行中 OSD 胶囊与通知标题
icon = "cloud-upload"         # 内置图标预设名，或 .svg 图标路径
command = 'picgo upload "$SHOTORI_IMAGE_PATH" | tail -n 1'
working_dir = ""              # 可选（扩展目录动作默认使用自身目录）
input = "file"                # "file" | "stdin" | "ocr_text" | "none"
source = "annotated"          # "annotated" | "raw"
output = "copy_text"          # "copy_text" | "copy_image" | "pin" | "notify" | "json" | "ignore"
close_overlay = true          # true：立即关闭遮罩并显示顶部状态胶囊；false：保持遮罩打开
timeout_secs = 30             # 1..=300 秒超时保护
shortcut = "ctrl-u"           # 可选的截图界面快捷键
```

## 自定义 SVG 图标与内置图标预设

`icon` 字段同时支持用户自定义 `.svg` 文件与内置 Lucide 预设：

- **自定义 `.svg` 图标**：可填写绝对路径、`~/` 路径、位于 `~/.config/shotori/icons/` 下的相对文件名（内联动作），或 `action.toml` 同目录下的相对路径如 `"icon.svg"`（扩展目录动作）。在设置页点击 **导入 SVG…** 会自动校验文件并复制到 `~/.config/shotori/icons/`。
  - 单色 SVG（使用 `currentColor` 或单色路径）会自动跟随当前工具栏主题色与反色规则。
  - 文件大小上限为 256 KiB；路径缺失或非有效 SVG 时会安全回退为 `sparkles` 图标，不会出现空白按钮。
- **内置图标预设（20 个）**：`sparkles`、`cloud-upload`、`upload`、`terminal`、`code`、`bot`、`globe`、`send`、`share-2`、`link`、`webhook`、`zap`、`wand-sparkles`、`plug`、`rocket`、`wrench`、`image`、`folder`、`external-link`、`play`。

## 脚本 I/O 协议说明

### 输入方式（`input` 与 `source`）

| `input` | Shotori 向 `/bin/sh -c <command>` 传递的数据 |
| --- | --- |
| `file` *（默认）* | 按 `[export] format` 编码写入临时图片文件（`$SHOTORI_IMAGE_PATH`），脚本结束后自动清理。 |
| `stdin` | 将编码后的图片字节流直接写入子进程标准输入（不落盘）。 |
| `ocr_text` | 先运行 Shotori 内置离线 OCR，将识别到的 UTF-8 文本写入 `$SHOTORI_TEXT_PATH` 并同时喂给 `stdin`。 |
| `none` | 不传递图像/文本载荷，仅注入选区与输出元数据环境变量。 |

通过 `source = "annotated"` *（默认）* 传递含标注的合成图，或设为 `source = "raw"` 传递未标注原图（适合外部 OCR 或 AI 视觉模型）。

### 自动注入的环境变量

| 环境变量 | 说明 |
| --- | --- |
| `SHOTORI_ACTION_ID` / `SHOTORI_ACTION_NAME` | 当前动作的 ID 与显示名称 |
| `SHOTORI_IMAGE_PATH` | `input = "file"` 时的临时图片文件路径 |
| `SHOTORI_TEXT_PATH` | `input = "ocr_text"` 时的临时 UTF-8 文本文件路径 |
| `SHOTORI_WIDTH` / `SHOTORI_HEIGHT` | 裁切后的物理像素宽高 |
| `SHOTORI_X` / `SHOTORI_Y` / `SHOTORI_W` / `SHOTORI_H` | 桌面逻辑坐标下的选区位置与尺寸 |
| `SHOTORI_OUTPUT` | 触发截图的 Wayland 显示器名称（如 `DP-1`） |
| `SHOTORI_FORMAT` | 图片扩展名（`png`、`jpg` 或 `webp`） |
| `SHOTORI_ANNOTATED` | `source = "annotated"` 时为 `"1"`，`raw` 时为 `"0"` |

### 输出回流（`output`）

命令以退出码 `0` 结束时，Shotori 按 `output` 处理标准输出（非零退出码或超时会自动提取 `stderr` 关键行并弹出失败通知）：

| `output` | 退出码为 `0` 时的回流行为 |
| --- | --- |
| `copy_text` *（默认）* | 去除首尾空白后将 UTF-8 `stdout` 写入 Wayland 剪贴板并弹通知；若输出为单个 `http://` 或 `https://` 链接，点击通知可直接通过 `xdg-open` 打开浏览器。 |
| `copy_image` | 解码 `stdout` 返回的 PNG/JPEG/WebP 字节流，以 PNG 写入剪贴板并发送带缩略图的通知。 |
| `pin` | 解码 `stdout` 返回的图片字节流，直接以桌面悬浮 [置顶贴图](../pin/) 打开。 |
| `notify` | 将 `stdout` 文本作为桌面通知正文展示（单个 URL 同样支持点击打开）。 |
| `json` | 解析 `stdout` 中的 JSON 对象，同时组合剪贴板、通知、跳转链接与贴图（见下文）。 |
| `ignore` | 纯副作用模式：成功时静默，仅失败时弹出错误通知。 |

#### 结构化 JSON 回流（`output = "json"`）

所有字段均为可选，例如上传图床后同时复制 Markdown 语法，但点击桌面通知直接打开原图链接：

```json
{
  "clipboard_text": "![screenshot](https://cdn.example.com/shot.png)",
  "clipboard_image_path": "/tmp/optional-processed.png",
  "pin_image_path": "/tmp/optional-pin.png",
  "notify_title": "已上传至 R2",
  "notify_body": "Markdown 链接已复制到剪贴板",
  "open_url": "https://cdn.example.com/shot.png"
}
```

## 实用工作流示例

### 1. 上传图床并复制 Markdown（扩展包目录写法）

创建 `~/.config/shotori/actions/r2-upload/action.toml`：

```toml
name = "上传到 R2"
icon = "icon.svg"
command = "./upload.sh"
input = "file"
output = "json"
shortcut = "ctrl-u"
```

同目录放置 `upload.sh`（赋予 `chmod +x`）：

```bash
#!/usr/bin/env bash
set -euo pipefail
key="shots/$(date +%Y%m%d-%H%M%S).${SHOTORI_FORMAT}"
rclone copyto "$SHOTORI_IMAGE_PATH" "r2:my-bucket/$key"
url="https://img.example.com/$key"
printf '{"clipboard_text":"![](%s)","notify_title":"已上传到 R2","notify_body":"%s","open_url":"%s"}\n' "$url" "$url" "$url"
```

### 2. 图片加边框美化后直接变为悬浮贴图

```toml
[[custom_actions]]
id = "beautify-pin"
name = "美化并贴图"
icon = "wand-sparkles"
command = 'magick png:- -bordercolor "#1e1e2e" -border 24 png:-'
input = "stdin"
output = "pin"
```

### 3. 框选文字离线 OCR 后自动翻译

```toml
[[custom_actions]]
id = "translate-ocr"
name = "OCR 划词翻译"
icon = "globe"
command = 'trans -b :zh'
input = "ocr_text"
source = "raw"
output = "copy_text"
shortcut = "alt-t"
```

## 运行反馈与快捷键

- **不阻塞桌面**：`close_overlay = true` *（默认）* 会在触发动作后立即撤掉全屏冻结遮罩，在当前屏幕顶部显示非交互运行状态胶囊（`正在执行 <名称>…`），后台完成后自动回写结果并退出。若需触发后继续标注或再保存，设为 `close_overlay = false`。
- **快捷键绑定**：既可在动作编辑表单中直接填写 `shortcut = "ctrl-u"`，也可在 **`shotori settings keys`** 的「自定义动作」分组中录制或清除快捷键（另见 [快捷键与鼠标手势](../../reference/shortcuts/) 与 [配置项参考](../../reference/settings/)）。
