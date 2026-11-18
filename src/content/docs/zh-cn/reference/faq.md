---
title: 常见问题解答
description: 关于 Wayland 合成器兼容性、离线 OCR 隐私安全、手动滚动长截图机制与剪贴板守护进程的常见疑问。
section: reference
order: 6
---

## 支持哪些 Wayland 合成器？

Shotori 依赖 `zwlr-screencopy-v1` 协议抓屏（交互遮罩依赖 `wlr-layer-shell-v1`），绝大多数 wlroots 系及兼容该协议的合成器均可运行：**niri**、**Hyprland**、**sway**、**river**、**labwc**、**Wayfire**、**KWin**、**COSMIC** 等。

其中窗口自动吸附（`window_snap`）目前已对接 **niri**、**sway** 与 **Hyprland** 的原生 IPC；基于像素边缘检测的 `smart_region` 智能吸附则在所有受支持的合成器上均可用。

**GNOME (Mutter)** 未实现 `zwlr-screencopy-v1`，**X11** 不在支持范围内。

## 我的截图或 OCR 文字会上传到服务器吗？

**绝不会。** Shotori 不包含任何遥测埋点或云端接口调用。唯一可能发生的联网行为是首次点击 OCR 时下载一次官方 PP-OCR ONNX 模型包（经 SHA-256 哈希校验后缓存在本地），此后完全离线推理；若不使用 OCR 或使用[自定义 OCR 模型](../ocr-custom-models/)，则全程零网络访问。

## 为什么长截图需要我自己手动滚动？

Wayland 下不同客户端（浏览器、Electron、GTK、Qt、终端模拟器）对合成滚轮注入事件的合并与节流行为差异极大，自动注入滚轮很难在所有应用上稳定工作。手动滚动不仅在 100% 的应用中立即可用，还能支持横向宽表格以及不支持滚轮的画布拖拽视图，同时 Shotori 以约 35 fps 实时完成拼接预览。

## 为什么长截图有时会提前停止或提示通知？

为了确保已拼好的长图绝对不会花屏或错位，引擎内置了两道安全保护：

1. **选区包含大面积静止元素**：若选区内有固定悬浮视频、大块静止弹窗或未随内容滚动的区域，会话会安全停止并**完整保留目前已拼好的部分**。重新框选纯滚动内容区即可获得完美长图。
2. **单次猛甩滚轮跨度过大**：若瞬间滚动超出了相邻两帧的重叠范围，引擎会拒绝猜测并暂停等待——只需往回轻滚一点接上画面即可无缝恢复。

## 为什么退出截图后剪贴板里的图片不会丢失？

Wayland 协议要求剪贴板数据必须由存活的客户端进程提供。Shotori 在复制图片或文本时会自动通过 `wlr-data-control` 派生一个极轻量的 `--clipboard-daemon` 后台守护子进程，直到其他程序写入新剪贴板内容后自动退出。

## 配置文件与缓存都存放在哪里？

- **功能设置**：`~/.config/shotori/settings.toml`
- **界面主题**：`~/.config/shotori/theme.toml`
- **内置 OCR 模型缓存**：`~/.local/share/shotori/ocr-models`（`$XDG_DATA_HOME/shotori/ocr-models`）
- **默认直接保存目录**：`~/Pictures/Shotori`
