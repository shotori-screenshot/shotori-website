---
title: 常见问题
description: 确认桌面兼容性，查找本地文件，排查截图时遇到的问题。
section: reference
order: 6
---

## 我的桌面能用 Shotori 吗？

在 Linux 上，Shotori 需要支持 `wlr-screencopy` 和 `layer-shell` 的 Wayland 合成器。[安装指南](../../getting-started/installation/)提供了 niri、Hyprland 和 sway 的快捷键配置。暂不支持 GNOME Mutter 和 X11。

如果能截图却无法吸附到窗口，先检查 `[capture]` 里的 `window_snap`。窗口识别需要合成器配合。你也可以手动拖出选区，或开启 `smart_region` 根据画面边缘选择区域。

## 识别文字时会上传截图吗？

内置的[文字识别](../../guides/ocr/)和[二维码识别](../../guides/qr/)都在本机处理选区。初次设置 OCR 时，Shotori 可能会询问是否下载 ONNX Runtime 和模型文件。安装后即可离线识别。

[自定义动作](../../guides/custom-actions/)会执行你配置的命令。如果使用了上传脚本，图片或文字可能会发送到其他服务。

## 为什么长截图需要手动滚动？

不同应用处理滚动的方式各不相同。用平时习惯的滚轮、触控板或滚动条移动页面，观察预览里的拼接结果即可。要截取宽表格，先切换到横向模式。

## 为什么预览图不再变长？

先往回滚动，让预览图末尾的几行重新出现在屏幕上，再缓慢向前滚动。如果选区里有持续变化的视频或浮窗，可以重新框选需要滚动的正文。[长截图指南](../../guides/long-screenshots/)介绍了长度上限和恢复步骤。

## 截图窗口关闭了，为什么还有剪贴板进程？

在 Wayland 下，其他应用可能在截图窗口关闭后才请求粘贴数据。Shotori 可以保留一个后台进程提供图片或文字，直到其他内容替换剪贴板中的数据。

## 文件保存在哪里？

| 内容 | 默认位置 |
| --- | --- |
| 设置 | `~/.config/shotori/settings.toml` |
| 主题 | `~/.config/shotori/theme.toml` |
| OCR 模型 | `~/.local/share/shotori/ocr-models` |
| 直接保存的截图 | `~/Pictures/Shotori` |

配置和数据目录会跟随 `XDG_CONFIG_HOME` 与 `XDG_DATA_HOME`。截图保存目录可以在[导出设置](../settings/)中更改。
