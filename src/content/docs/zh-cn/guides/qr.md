---
title: 二维码识别
description: 直接从交互选区、本地图片文件、stdin 管道或无界面屏幕捕获中离线解码二维码（v0.18.1 新增）。
section: guides
order: 6
badge: v0.18.1
---

自 **v0.18.1** 起，Shotori 基于 `rqrr` 内置原生二维码扫描与解码支持——无需掏出手机扫码，无需任何外部脚本或联网服务，屏幕上的二维码一框即解。

## 从截图遮罩扫码 (<kbd>Ctrl+Q</kbd>)

1. 运行 `shotori`，框选包含二维码的区域（配合智能区域悬停单击可直接吸附二维码卡片）。
2. 点击工具栏上的 **QR** 图标或按下 <kbd>Ctrl+Q</kbd>。
3. 解码后的链接或文本会立即写入 Wayland 剪贴板，并发送桌面通知（可通过 `notify.on_qr` 控制开关）。

> 如果平时想让工具栏更精简，可在 `shotori settings capture` 中将 `"qr"` 移出工具栏——<kbd>Ctrl+Q</kbd> 快捷键依然随时可用。

## 命令行扫码 (`shotori qr`)

`shotori qr` 支持直接解析本地图片、`stdin` 标准输入流或实时屏幕目标：

```bash
# 解析本地图片中的二维码并打印到终端 stdout
shotori qr ticket.png

# 截取当前焦点显示器并将解码内容复制到剪贴板
shotori qr --screen --clipboard

# 扫描当前焦点窗口并将结果写入文件
shotori qr --window --path payload.txt

# 从标准输入管道读取剪贴板图片并直接解码
wl-paste --type image/png | shotori qr -
```

## 输出与通知控制

- **默认标准输出**：未指定 `--clipboard` 或 `--path` 时，`shotori qr` 默认将结果打印到 `stdout`，方便直接嵌入 Shell 命令替换（如 `xdg-open "$(shotori qr --window --no-notify)"`）。
- **通知与快捷键**：通知开关位于 `[notify] on_qr = true`（或单次传 `-n` / `--no-notify` 静默执行）；快捷键可在 `shotori settings keys` 中修改 `keys.qr`。
