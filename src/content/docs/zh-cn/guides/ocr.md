---
title: 本地离线 OCR
description: 基于内置 PP-OCRv6/v5 引擎在本机离线提取中英文及多语种文字，零云端上传，支持命令行批量识别。
section: guides
order: 5
---

Shotori 内置基于 `rapidocr-core` 的本地光学字符识别引擎。**所有文字检测与识别均在你的本机 CPU 上离线完成**——无需注册账号、无需联网 API、零遥测，首次下载模型后不再产生任何网络请求。

## 交互式框选识字 (<kbd>Ctrl+O</kbd>)

1. 运行 `shotori`，框选包含文字的任意屏幕区域（图片、视频字幕、PDF 扫描件、远程桌面或报错弹窗）。
2. 点击工具栏上的 **OCR** 按钮或按下 <kbd>Ctrl+O</kbd>。
3. **仅首次运行**：若所选模型尚未缓存在 `~/.local/share/shotori/ocr-models`（`$XDG_DATA_HOME/shotori/ocr-models`），Shotori 会弹出轻量下载提示（默认 `ppocrv6-small` 约 31 MB），实时显示进度并校验 SHA-256 哈希。
4. 识别出的纯文本会直接写入 Wayland 剪贴板，并可选弹出桌面通知预览。

## 内置模型预设一览

可在 `shotori settings ocr` 或 `~/.config/shotori/settings.toml` 中按需切换 6 套官方模型：

| 模型 ID | 定位 | 适用场景 |
| --- | --- | --- |
| `ppocrv6-tiny` | 极速轻量 | 简短界面标签、低功耗轻薄本 |
| `ppocrv6-small` *（默认）* | 均衡首选 | 日常中英混排、代码与多语种截图（约 31 MB） |
| `ppocrv6-medium` | 更高精度 | 密集长段落、小字号或复杂背景排版 |
| `ppocrv5-en-mobile` | 英文专用 | 纯英文与拉丁字符高速识别 |
| `ppocrv5-ch-mobile` | 中英轻量 | 简体中文与英文混合轻量模型 |
| `ppocrv5-ch-server` | 服务器级高精度 | 复杂文档扫描件与高难度中文排版 |

## 常用 OCR 配置项

```toml
[ocr]
model = "ppocrv6-small"

# 跳过 180° 文本方向分类器——正常正向截图开启后识别更快
assume_upright = false

# 将多行识别结果用空格拼接为单段，而非保留硬换行
join_lines = false
```

## 命令行静默识别 (`shotori ocr`)

无需打开交互遮罩，直接对本地图片、管道流或指定屏幕区域执行文字识别：

```bash
# 识别本地图片并将文字输出到终端 stdout
shotori ocr slide.png

# 截取当前焦点窗口（若缺模型则自动下载）并将文字写入剪贴板
shotori ocr --download --window --clipboard

# 从标准输入管道读取图片并将识别文本写入文件
cat scan.png | shotori ocr - --path notes.txt
```

如果你希望挂载自己微调的 ONNX 检测/识别模型或自定义字典，请参阅[自定义 OCR 模型](../../reference/ocr-custom-models/)。
