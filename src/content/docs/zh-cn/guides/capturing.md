---
title: 区域与窗口截图
description: 多显示器混合缩放物理像素冻结、合成器 IPC 窗口吸附、像素放大镜 HUD、命令行预选目标与无界面静默截图。
section: guides
order: 1
---

Shotori 通过 `zwlr-screencopy-v1` 直接按每块显示器的原始物理分辨率抓取帧缓冲，再通过 `wlr-layer-shell` 在所有屏幕上同步铺开交互遮罩。

## 多显示器与混合缩放适配

在 Linux 桌面上，笔记本高分屏（如 `2×` 或 `1.5×`）搭配外接竖屏或 `1×` 显示器十分常见。Shotori 同时解析 `wl_output` 与 `zxdg_output_v1` 的逻辑坐标与物理像素比：

- 选区可以从一块屏幕拖入另一块屏幕，支持**跨屏截图**。
- 旋转输出（`90°`、`180°`、`270°`）与翻转模式均可正确还原。
- 导出的图像严格保留原始物理像素清晰度，绝不经过模糊重采样。

## 智能区域与窗口吸附

无需每次都手动对齐边缘：

1. **合成器窗口吸附 (`[capture] window_snap = true`)** — 原生对接 **niri**、**sway** (`GET_TREE`) 与 **Hyprland** (`j/clients`) 的本地 IPC Socket，悬停一键吸附整窗边界。
2. **像素边缘智能选区 (`smart_region = true`)** — 自动识别面板、卡片、分栏与按钮轮廓。悬停时滚动**鼠标滚轮**即可在子元素与父容器之间逐级缩放范围，单击即完成选定。

## 辅助瞄准 HUD 配置

在 `shotori settings capture` 或 `~/.config/shotori/settings.toml` 中可按需开启：

- **尺寸角标 (`capture.size_label`)**：可选 `"logical"`（逻辑宽高 `684 × 412`）、`"physical"`（物理像素 `1368 × 824 px`）、`"bounds"`（含起点坐标 `120, 80 · 684 × 412`）或 `"hidden"`。
- **像素放大镜 (`capture.loupe`)**：拖拽选区边角时展示 `2×`–`8×` 像素网格放大镜（可选 `small`、`medium`、`large`）。
- **全屏十字准星 (`capture.crosshair`)**：瞄准时显示贯穿屏幕的横纵对齐参考线。
- **导出后保留遮罩**：开启 `keep_open_after_copy` 或 `keep_open_after_save`，适合从同一帧冻结画面连续导出多张局部截图。

## 命令行预选目标 (`shotori gui`)

若希望唤起截图时直接框好目标并进入标注状态，可使用 `shotori gui` 参数：

```bash
shotori gui --window                  # 自动预选当前焦点窗口
shotori gui --screen                  # 自动预选当前焦点屏幕
shotori gui --output DP-1             # 预选指定名称的 Wayland 显示器
shotori gui --region "100,200 800x600"# 预选指定逻辑坐标区域
shotori gui --full                    # 预选整个桌面所有屏幕
shotori gui --delay 3 --window        # 延时 3 秒（方便展开右键菜单）后冻结预选
shotori gui --window --tool rectangle # 预选焦点窗口并立即挂载矩形工具
```

## 无界面静默截图 (`shotori full`)

不需要交互界面时，`shotori full` 可直接完成捕获并退出，非常适合绑定到 `Print` 键或写入自动化脚本：

```bash
# 静默截取当前屏幕并复制到剪贴板
shotori full --screen

# 截取当前焦点窗口并自动命名保存到目录
shotori full --window --path ~/Pictures/Shotori

# 将 PNG 字节流输出到 stdout 供管道处理（同时关闭桌面通知）
shotori full --region "0,0,1280,720" --stdout --no-notify | magick - -resize 50% thumb.png
```

全部子命令与几何坐标写法详见[命令行参考 (CLI)](../../reference/cli/)。
