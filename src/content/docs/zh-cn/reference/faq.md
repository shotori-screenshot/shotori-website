---
title: 常见问题
description: 支持哪些合成器、OCR 模型从哪来、长截图为什么手动滚动，等等。
sidebar:
  order: 5
---

## 支持哪些合成器？

Shotori 需要 `zwlr-screencopy`，多数 wlroots 系合成器都有实现
（niri、sway、Hyprland、KWin、labwc、river、Wayfire、COSMIC……）。
目前只在 niri 和 Hyprland 上测试过——欢迎试用其他合成器并反馈
结果。GNOME（Mutter）没有实现该协议；不支持 X11。

## OCR 模型从哪来？我的文字会被上传吗？

模型（PP-OCR）只在首次使用时下载一次，推理完全在本地进行。没有
遥测，之后也不再访问网络。见 [OCR 文字识别](../guides/ocr/)。

## 长截图为什么让我自己滚动？

合成器会按客户端合并注入的滚轮事件，可靠的自动滚动无法跨应用
保证。手动滚动在所有应用里都有效；不滚动的内容也可以直接拖动
取景框扫过去（画布查看器、图片窗格）。见[长截图](../guides/long-screenshots/)。

## 长截图提前中止并弹出提示。

提前中止只发生在结构性故障上：捕获区域中途改变大小、合成器停止
送帧、或十分钟过去。已拼好的部分会保留——被复制（若按过 Ctrl+S
则保存），通知会说明原因。固定栏或视频不会中止会话：状态标签会
如实标出，拼接继续。见[长截图](../guides/long-screenshots/)。

## 启动器图标怎么装？

托盘和通知图标已内嵌；启动器入口和桌面图标一条命令装好——见
[安装](../getting-started/installation/)。

## 还有问题？

Shotori 尚在 pre-1.0 快速迭代；
[issue 区](https://github.com/shotori-screenshot/shotori/issues)对
bug、毛边和想要的功能一律开放（中文即可）。
