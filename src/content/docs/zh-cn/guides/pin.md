---
title: 桌面置顶贴图
description: 将代码片段、设计稿或对比截图钉在所有工作区最顶层，支持跨显示器拖拽与滚轮平滑缩放。
section: guides
order: 3
---

无需为了临时对照一段接口文档、报错信息或配色方案而反复保存临时文件或切分窗口——**贴图 (Pin)**（<kbd>Ctrl+P</kbd>）可将当前选区（连同上面的标注）直接变成置顶无边框浮动小窗，在截图界面关闭后依然常驻桌面。

<video autoplay loop muted playsinline poster="/media/floating-pin-poster.webp">
  <source src="/media/floating-pin.webm" type="video/webm" />
  <source src="/media/floating-pin.mp4" type="video/mp4" />
</video>

## 创建贴图的三种途径

1. **交互截图工具栏**：框选区域（可先添加标注）后点击**贴图**按钮或按下 <kbd>Ctrl+P</kbd>。
2. **滚动长截图面板**：长截图拼接完成后，直接按 <kbd>Ctrl+P</kbd> 或点击面板上的贴图按钮，将整张长图钉在桌面旁对照阅读。
3. **命令行直出 (`shotori pin`)**：无需打开选区遮罩，直接把本地图片、管道流或屏幕区域钉到桌面：

```bash
# 将本地图片居中钉到指定显示器
shotori pin architecture.png --output DP-2

# 将图片钉到全局逻辑坐标 (80, 120)
shotori pin palette.png --at 80,120

# 立即捕获当前焦点窗口并钉成置顶贴图
shotori pin --window

# 从标准输入管道读取 PNG 并生成贴图
cat chart.png | shotori pin -
```

> 当后台已有 `shotori tray` 或贴图宿主进程运行时，新的 `shotori pin` 命令会自动通过本地 Unix Socket 将图像移交给现有常驻进程统一托管。

## 贴图交互操作

- **跨显示器自由拖动**：按住贴图任意位置即可拖动；跨越不同缩放倍率的显示器时，Shotori 会按各屏幕真实物理倍率精确渲染，保持边缘锐利。
- **滚轮平滑缩放**：在贴图上滚动鼠标滚轮即可无级放大或缩小（默认每格 `12%`）。若担心误触滚轮，可在配置中设置 `pin.zoom_modifier = "ctrl"`（或 `"alt"` / `"shift"`）。
- **关闭贴图**：对照完毕后按 <kbd>Escape</kbd> 或右键关闭即可销毁该贴图。

## 贴图配置项 (`[pin]`)

在 `shotori settings desktop` 或 `~/.config/shotori/settings.toml` 中调整贴图外观与行为：

```toml
[pin]
zoom_modifier = "none" # "none" | "ctrl" | "alt" | "shift"
zoom_step = 12         # 5..=50（滚轮每格缩放百分比；12 即 1.12x）
show_border = true     # 显示跟随主题强调色的细边框 (theme.pin_border)
shadow = true          # 开启投影以区分深浅色背景窗口
snap_to_edge = false   # 靠近屏幕边缘时自动吸附
```
