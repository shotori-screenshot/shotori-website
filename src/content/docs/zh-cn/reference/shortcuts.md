---
title: 快捷键与鼠标手势
description: 交互遮罩、14 种标注工具、历史记录与浮动贴图的默认键位及滚轮/修饰键手势速查表。
section: reference
order: 2
---

运行 `shotori settings keys` 可修改操作和工具的快捷键，也可以编辑 `~/.config/shotori/settings.toml` 的 `[keys]` 段。工具栏提示会显示当前键位。

## 系统保留键

| 按键 | 行为说明 |
| --- | --- |
| <kbd>Enter</kbd> | 确认当前文字输入；若不在编辑框内，则**将选区复制到剪贴板**并退出 |
| <kbd>Escape</kbd> | 逐层退出：优先关闭最内层下拉菜单/弹窗/未完成绘制，最后退出截图遮罩或关闭贴图 |

## 微调选区

没有选中标注时，按方向键移动整个选区。要调整单边，按住 <kbd>Ctrl</kbd> 再按对应方向键。

| 按键 | 效果 |
| --- | --- |
| 方向键 | 移动 1 像素 |
| <kbd>Shift</kbd> + 方向键 | 移动 10 像素 |
| <kbd>Ctrl</kbd> + 方向键 | 对应边向外扩展 1 像素 |
| <kbd>Ctrl+Shift</kbd> + 方向键 | 对应边向内收缩 1 像素 |

## 截图与导出快捷键

| 操作 | 默认快捷键 | 配置键名 (`[keys]`) |
| --- | --- | --- |
| 复制到剪贴板 | <kbd>Ctrl+C</kbd> | `copy` |
| 保存（弹窗或直接保存） | <kbd>Ctrl+S</kbd> | `save` |
| 钉为桌面贴图 | <kbd>Ctrl+P</kbd> | `pin` |
| 本地离线 OCR | <kbd>Ctrl+O</kbd> | `ocr` |
| 扫描二维码 | <kbd>Ctrl+Q</kbd> | `qr` |
| 加入拼图（Wayland） | <kbd>Ctrl+J</kbd> | `collage` |
| 录制选区 | <kbd>Ctrl+R</kbd> | `record` |
| 开始滚动长截图 | <kbd>Ctrl+L</kbd> | `scroll` |
| 全选当前焦点屏幕 | <kbd>Ctrl+A</kbd> | `select_screen` |
| 打开图形化设置 | <kbd>Ctrl+,</kbd> | `settings` |

## 标注工具与编辑历史快捷键

| 工具 / 动作 | 默认快捷键 | 配置键名 (`[keys]`) |
| --- | --- | --- |
| 选择 / 移动工具 | <kbd>V</kbd> | `tool_select` |
| 矩形 | <kbd>R</kbd> | `tool_rectangle` |
| 椭圆 | <kbd>E</kbd> | `tool_ellipse` |
| 直线 | <kbd>L</kbd> | `tool_line` |
| 折线 | <kbd>P</kbd> | `tool_polyline` |
| 箭头 | <kbd>A</kbd> | `tool_arrow` |
| 序号气泡 | <kbd>N</kbd> | `tool_number` |
| 画笔 | <kbd>B</kbd> | `tool_pencil` |
| 荧光笔 | <kbd>H</kbd> | `tool_highlighter` |
| 马赛克 / 模糊 | <kbd>M</kbd> | `tool_mosaic` |
| 放大镜 | <kbd>G</kbd> | `tool_magnifier` |
| 聚光灯 | <kbd>Shift+H</kbd> | `tool_spotlight` |
| 整对象橡皮擦 | <kbd>D</kbd> | `tool_eraser` |
| 文字标注 | <kbd>T</kbd> | `tool_text` |
| 撤销 | <kbd>Ctrl+Z</kbd> | `undo` |
| 重做 | <kbd>Ctrl+Y</kbd> | `redo` |
| 删除选中标注 | <kbd>Delete</kbd> | `delete` |
| 清空全部标注 | <kbd>Ctrl+Shift+Delete</kbd> | `clear` |

## 鼠标与滚轮手势

- **智能区域层级缩放**：尚未确定选区前，鼠标悬停滚动**滚轮**可在子控件与外层容器之间逐级放大或缩小识别框，左键单击即锁定。
- **正圆 / 正方形 / 直线角度约束**：绘制矩形、椭圆或画笔时按住 <kbd>Shift</kbd>。
- **结束多段折线**：绘制折线过程中**单击鼠标右键**完成当前折线。
- **框选与多选标注**：使用选择工具 (<kbd>V</kbd>) 拖框，或按住 <kbd>Shift</kbd> 单击/拖拽多选多个图形一并移动。
- **方向键像素微调**：选中一个或多个标注后，按**方向键**可逐像素平移微调位置。
- **笔刷线宽与放大镜滚轮调节**：
  - 激活普通绘图工具时滚动**鼠标滚轮**直接调节线宽或笔刷直径。
  - 悬停在**放大镜**取样框或放大镜头内滚动**滚轮**调节 `1×–8×` 缩放倍率。
  - 在**聚光灯**上使用 <kbd>Shift</kbd>+滚轮缩放高亮区域，<kbd>Ctrl</kbd>+滚轮调节描边粗细。
- **置顶贴图缩放**：在桌面浮动贴图上滚动**鼠标滚轮**（可配修饰键 `pin.zoom_modifier`）平滑缩放贴图大小。
