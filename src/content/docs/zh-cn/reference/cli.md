---
title: 命令行参考 (CLI)
description: 从命令行截图、识别文字和二维码、管理贴图，或打开指定的设置页。
section: reference
order: 1
---

不带任何子命令直接运行 `shotori` 等同于执行 `shotori gui`。

```bash
shotori [GLOBAL_OPTIONS] [COMMAND]
```

## 全局选项

| 参数 | 说明 |
| --- | --- |
| `--theme <NAME\|FILE>` | 指定内置主题名称（如 `shotori-dark`、`catppuccin-mocha`、`tokyo-night`）或自定义 `.toml` 主题文件路径 |
| `--print-theme` | 打印当前解析后的全部 RGBA 颜色令牌并退出 |
| `--no-config` | 本次运行忽略 `~/.config/shotori/` 下的配置文件，使用出厂默认值 |
| `-V`, `--version` | 打印当前 Shotori 版本号 |
| `-h`, `--help` | 查看命令帮助 |

## `shotori gui` — 交互式选区与标注界面

冻结所有已连接的 Wayland 屏幕并进入选区与标注界面。

| 参数 | 说明 |
| --- | --- |
| `-f`, `--full` | 启动时自动预选全部连接的显示器 |
| `-s`, `--screen` | 自动预选当前焦点所在的显示器 |
| `-o`, `--output <NAME>` | 自动预选指定名称的显示器（名称见 `shotori outputs`） |
| `-r`, `--region <GEOM>` | 自动预选指定逻辑矩形（支持 `x,y,w,h`、`x,y wxh` 或 `wxh+x+y`） |
| `-w`, `--window` | 通过合成器 IPC 自动预选当前焦点窗口 |
| `-d`, `--delay <SECONDS>` | 等待 `<SECONDS>` 秒（支持小数）后再冻结屏幕 |
| `-t`, `--tool <TOOL>` | 选区激活后自动挂载指定工具（`select`、`rectangle`/`rect`、`ellipse`、`line`、`polyline`、`arrow`、`number`、`text`、`pencil`、`highlighter`、`mosaic`、`blur`、`magnifier`、`spotlight`、`eraser`） |

## `shotori full` — 无界面静默截图

不显示交互界面，立即完成捕获并输出。未传目标与输出参数时，默认截取全部屏幕并写入剪贴板。

| 参数 | 说明 |
| --- | --- |
| `-f`, `--full` | 截取全部连接的屏幕 *（默认目标）* |
| `-s`, `--screen` | 仅截取当前焦点屏幕 |
| `-o`, `--output <NAME>` | 仅截取指定名称的 Wayland 显示器 |
| `-r`, `--region <GEOM>` | 截取指定桌面逻辑矩形区域 |
| `-w`, `--window` | 通过合成器 IPC 仅截取当前焦点窗口 |
| `-c`, `--clipboard` | 将 PNG 复制到 Wayland 剪贴板 *（未传 `--path` 与 `--stdout` 时的默认行为）* |
| `-p`, `--path <FILE\|DIR>` | 写入指定 `FILE`（传 `-` 代表 stdout），或传入目录 `DIR` 自动按模板生成文件名 |
| `--stdout` | 将编码后的 PNG 字节流直接输出到标准输出 |
| `-d`, `--delay <SECONDS>` | 捕获前等待 `<SECONDS>` 秒 |
| `-n`, `--no-notify` | 禁用本次桌面通知 |

## `shotori ocr [IMAGE]` — 命令行离线文字识别

识别本地图片 `IMAGE`（传 `-` 从 `stdin` 读取）；省略 `IMAGE` 时直接从屏幕捕获识别。

| 参数 | 说明 |
| --- | --- |
| `[IMAGE]` | 可选图片文件路径，或 `-` 从标准输入读取 |
| `-f` / `-s` / `-o` / `-r` / `-w` | 省略 `[IMAGE]` 时的屏幕捕获目标 |
| `-d`, `--delay <SECONDS>` | 屏幕捕获前延时秒数 |
| `-c`, `--clipboard` | 将识别出的文本复制到剪贴板 |
| `-p`, `--path <FILE>` | 将识别文本写入文件（`-` 为 stdout） |
| `--stdout` | 打印识别文本到标准输出 *（未传 `--clipboard` 与 `--path` 时默认启用）* |
| `--download` | 首次缺少模型时自动静默下载所需内置 OCR 模型 |
| `-n`, `--no-notify` | 禁用桌面通知 |

## `shotori qr [IMAGE]` — 命令行二维码扫描

扫描并解码 `IMAGE`（`-` 为 `stdin`）或实时屏幕目标中的二维码。支持与 `shotori ocr` 完全一致的目标选择（`-f`, `-s`, `-o`, `-r`, `-w`, `-d`）与输出参数（`-c/--clipboard`, `-p/--path`, `--stdout`, `-n/--no-notify`）。

## `shotori pin [IMAGE]` — 命令行桌面置顶贴图

将本地图片（`-` 为 `stdin`）或实时屏幕捕获目标（`-f`, `-s`, `-o`, `-r`, `-w`）钉为桌面最顶层贴图小窗。

| 参数 | 说明 |
| --- | --- |
| `[IMAGE]` | 要贴图的图片路径（或 `-` 从标准输入读取） |
| `-c`, `--clipboard` | 贴出剪贴板中的图片或纯文本 |
| `--history` | 打开贴图历史 |
| `--restore` | 恢复最近一条贴图记录 |
| `--restore-id <ID>` | 按历史记录 ID 恢复贴图 |
| `--unlock` | 解除所有贴图的鼠标穿透 |
| `--toggle-hide` | 隐藏或显示所有贴图 |
| `--close-all` | 关闭所有贴图 |
| `-f` / `-s` / `-r` / `-w` | 截取所有屏幕、当前屏幕、指定区域或焦点窗口 |
| `-o`, `--output <NAME>` | 截取指定显示器，或把文件、剪贴板贴图居中放在该显示器上 |
| `--at <X,Y>` | 将贴图左上角放置在全局逻辑坐标 `X,Y`（支持多屏负坐标） |
| `-d`, `--delay <SECONDS>` | 屏幕捕获前的延时秒数 |

## `shotori outputs`、`tray` 与 `settings`

- **`shotori outputs [--json]`** — 列出所有已连接的 Wayland 显示器（`wl_output` + `zxdg_output_v1`）逻辑坐标、物理分辨率与缩放比，支持 `--json` 结构化输出。
- **`shotori tray`** — 以 `StatusNotifierItem` 协议常驻系统托盘，并兼任贴图窗口的本地 Socket 宿主进程。
- **`shotori settings [PAGE]`** — 打开图形化设置窗口，可选直达指定分页：`appearance`、`capture`（别名 `toolbar`）、`annotation`、`export`（别名 `save`）、`desktop`（别名 `notifications`, `pin`）、`keys`（别名 `shortcuts`）、`ocr`、`advanced`（别名 `general`）或 `about`。

## 区域几何格式 (`<GEOM>`)

所有 `--region` 参数均兼容以下三种主流坐标写法（最小尺寸 `2×2` 逻辑像素，支持多屏负坐标）：

```bash
shotori full -r "100,200,800,600"   # Shotori 逗号分隔: x,y,w,h
shotori full -r "100,200 800x600"   # slurp 输出格式: x,y wxh
shotori full -r "800x600+100+200"   # X11 几何语法: wxh+x+y (或 wxh-720-100)
```
