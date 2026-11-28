---
title: 桌面置顶贴图
description: 让参考图浮在其他窗口上方，切换应用时也能随时对照。
screenshot:
  name: pin
  alt: 茶具局部贴图，放大至 140%
section: guides
order: 3
---

框选后按 <kbd>Ctrl+P</kbd>，标注也会一起留在贴图上。截完[滚动长图](../long-screenshots/)后，用同一个快捷键就能把整张长图贴到桌面。

## 移动、缩放和关闭

拖住贴图就能移动，也可以跨屏拖动。把指针放在贴图上，滚动滚轮调整大小，按住 <kbd>Ctrl</kbd> 滚动则调整透明度。用完按 <kbd>Escape</kbd> 关闭。

滚轮每格默认缩放 12%。运行 `shotori settings desktop` 可以调整缩放步长和修饰键。

## 找回关掉的贴图

运行下面的命令打开贴图历史，从缩略图中找到之前的参考图。

```bash
shotori pin --history
```

如果只想找回最近一张，直接运行 `shotori pin --restore`。开启鼠标穿透后点不到贴图时，运行 `shotori pin --unlock` 可以解除所有贴图的穿透状态。

默认最多保留 50 条记录。要关闭贴图历史的持久化，在 [settings.toml](../../reference/settings/) 的 `[pin]` 段设置 `max_history = 0`。

## 从文件或剪贴板创建贴图

```bash
# 贴出剪贴板中的图片或纯文本
shotori pin --clipboard

# 把图片居中放在指定显示器上
shotori pin architecture.png --output DP-2

# 把贴图左上角放在桌面坐标 (80, 120)
shotori pin palette.png --at 80,120

# 截取当前焦点窗口并贴到桌面
shotori pin --window

# 从标准输入读取图片
shotori pin - < chart.png
```

批量隐藏、显示和关闭贴图的参数见[命令行参考](../../reference/cli/)。
