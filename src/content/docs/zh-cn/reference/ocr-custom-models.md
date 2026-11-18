---
title: 自定义 OCR 模型
description: 通过 rapidocr-core TOML 配置文件接入你自己的 ONNX 文本检测、方向分类与字符识别模型。
section: reference
order: 5
---

除了内置的 6 套 PP-OCR 模型预设外，如果你有自己微调过的 ONNX 检测器、社区识别模型或专用词典，可以让 Shotori 直接加载一份标准的 `rapidocr-core` 管道配置。

## 启用方式

打开 **`shotori settings ocr`** → **自定义模型 (Custom model)**：

- **从模板新建 (New from template…)** — 选择保存位置后，Shotori 会将当前所选内置模型的完整超参数（归一化均值/方差、阈值、输入张量尺寸）导出为一份可直接编辑的 `.toml` 文件，你只需把其中的 ONNX 模型与词典路径改为自己的文件即可。
- **选择现有配置 (Choose file…)** — 选中已有的 `.toml` 管道文件立即生效。
- **打开配置 / 清除 (Open config / Clear)** — 调用系统编辑器修改配置，或一键切回内置模型。

也可直接写入 `~/.config/shotori/settings.toml`（手动编辑前请先关闭 `shotori settings` 窗口）：

```toml
[ocr]
custom_config = "~/models/my-ocr.toml"
```

当 `custom_config` 处于启用状态时，它会完全接管 `ocr.model` 下拉选项，且绝不触发任何网络下载。

## 管道 TOML 格式规范

顶层标量参数必须写在所有 `[section]` 表头**之前**：

```toml
# 必填顶层标量参数
text_score = 0.5
min_side_len = 30
max_side_len = 2000
min_height = 30
width_height_ratio = 8.0  # 设为 -1.0 可关闭宽高比过滤

[pipeline]
use_det = true
use_cls = false
use_rec = true

[det]
model_path = "det.onnx"
limit_side_len = 960
limit_type = "Max"        # "Max" | "Min"
mean = [0.485, 0.456, 0.406]
std = [0.229, 0.224, 0.225]
thresh = 0.3
box_thresh = 0.6
max_candidates = 1000
unclip_ratio = 1.6
min_size = 3

[rec]
model_path = "rec.onnx"
dict_path = "dict.txt"    # 每行一个字符/词元
image_shape = [3, 48, 320]
batch_size = 16
```

## 路径解析与校验规则

- **按需配置阶段**：仅当对应的 `use_* = true` 时才需要提供 `[det]`、`[cls]` 或 `[rec]` 段。例如只对已裁剪单行区域做识别时（`use_det = false`, `use_rec = true`），只需保留 `[rec]` 段。
- **相对路径基准**：以 `~` 开头的路径自动展开为用户主目录；其余相对路径一律相对于**该自定义 TOML 文件所在的目录**解析，不受快捷键启动进程时工作目录影响。
- **即时错误诊断**：若 TOML 语法有误或缺少 ONNX / 字典文件，设置页状态栏与桌面通知会直接提示 `Unusable: <具体原因>`。
