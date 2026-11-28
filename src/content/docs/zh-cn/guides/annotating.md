---
title: 标注与编辑工具
description: 深入掌握 Shotori 的 14 种矢量与像素标注工具：落笔后二次编辑、Rubik 序号气泡、放大镜、聚光灯遮罩与整对象橡皮擦。
section: guides
order: 2
---

Shotori 中的每一笔标注都是场景图中的独立可编辑对象，在最终导出前绝不会提前烤死在底图上。你可以随时点击选中已画好的图形进行移动、缩放、改色、多选编组或撤销重做。

<video autoplay loop muted playsinline poster="/media/annotations-suite-poster.webp">
  <source src="/media/annotations-suite.webm" type="video/webm" />
  <source src="/media/annotations-suite.mp4" type="video/mp4" />
</video>

## 14 种内置标注工具

### 几何图形与线条

- **矩形 (<kbd>R</kbd>) 与椭圆 (<kbd>E</kbd>)** — 支持边框/实心填充切换、5 种笔触线型（实线、虚线、点线等）、独立线宽滑块与滚轮调节；矩形支持独立圆角半径调节，椭圆支持扇形/圆弧控制柄。按住 <kbd>Shift</kbd> 锁定正方形或正圆。
- **直线 (<kbd>L</kbd>) 与折线 (<kbd>P</kbd>)** — 支持 5 种线型、起止端点样式及曲线控制点调节；绘制多段折线时**单击右键**即可干净收尾。
- **箭头 (<kbd>A</kbd>)** — 内置 **7 种箭头轮廓**（`open`、`filled`、`triangle`、`outline`、`double_open`、`double_triangle`、`dimension` 尺寸标注线），并可拖拽中点拉出弧形箭头。

### 序号气泡与多语言文字

- **序号气泡 (<kbd>N</kbd>)** — 内嵌 **Rubik SemiBold** 字体与高对比度双环描边：
  - 支持**阿拉伯数字** (`1, 2, 3`)、**字母** (`A, B, C`) 与**罗马数字** (`I, II, III`) 三种编号制式。
  - **单击**放置独立气泡，或**按住向外拖拽**直接拉出带箭头的引出标注（同样可选 7 种箭头样式）。
  - 支持直接修改起始/当前数值；开启 `annotation.renumber_on_delete = true` 后，擦除中间序号会自动重排后续气泡编号。
- **文字标注 (<kbd>T</kbd>)** — 基于 `cosmic-text` 排版引擎，原生支持 Fcitx5 / IBus 中文输入法 (IME)、系统已安装字体切换、粗体/斜体、文字外描边、圆角半透明背景色（HSLA）与自动换行策略（`word` / `character` / `none`）。

### 手绘、脱敏与光学聚焦

- **画笔 (<kbd>B</kbd>)** — 默认开启曲线平滑（`smooth_pencil = true`）；按住 <kbd>Shift</kbd> 可画直线并支持角度约束（`5°`、`10°`、`15°`、`30°`、`45°`）。
- **荧光笔 (<kbd>H</kbd>)** — 支持自由涂抹与矩形涂抹两种模式，提供 `"multiply"`（正片叠底，保留深色文字清晰可读）与 `"translucent"` 两种混合方式。
- **马赛克与模糊 (<kbd>M</kbd>)** — 矩形框选或画笔涂抹脱敏，支持独立调节像素块强度（`4..48`）与笔刷直径。
- **放大镜 (<kbd>G</kbd>)** — `1×–8×` 局部放大镜，支持分离取样源与放大框位置及 4 种连接线样式。默认一并采样底层普通标注（自动避免递归自采样），悬停在镜头上滚动滚轮即可改变倍率。
- **聚光灯 (<kbd>Shift+H</kbd>)** — 压暗选区其余部分（默认 `55%`），仅高亮一个或多个矩形/椭圆焦点区域，多个聚光灯自动共享同一层平滑遮罩。

### 整对象橡皮擦与多选编辑

- **整对象橡皮擦 (<kbd>D</kbd>)** — v0.18 采用整对象擦除设计：无论用**画笔扫过**还是**矩形框选**，触碰到的图形、放大镜、聚光灯或序号气泡都会干净整笔移除，且单次手势合并为一步 <kbd>Ctrl+Z</kbd> 撤销记录。
- **选择工具 (<kbd>V</kbd>)** — 单击选中单个对象并显示控制柄；<kbd>Shift</kbd>+单击或拖出框选框可多选移动整组标注，且自动约束不越出裁剪框边界。
- **清空全部 (<kbd>Ctrl+Shift+Delete</kbd>)** — 一键清除当前所有标注（支持撤销）。

## 定制工具栏与 7 色调色板

在 `shotori settings capture` 与 `shotori settings annotation`（或 `~/.config/shotori/settings.toml`）中：

- 可自由拖拽增删、重排全部 **23 个工具栏按钮**（被隐藏按钮的键盘快捷键依然有效）。
- 自定义 **7 格不透明画笔色板**（`[toolbar] colors`）。
- 为每种工具单独指定初始线宽、字号、箭头样式与默认色槽。
