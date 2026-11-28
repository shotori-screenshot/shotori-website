---
title: On-Device OCR
description: Copy text from screenshots, scanned pages or video frames. Recognition runs locally once the required files are installed.
screenshot:
  name: ocr
  alt: A photograph’s title selected for recognition
section: guides
order: 5
---

## Interactive OCR (<kbd>Ctrl+O</kbd>)

1. Run `shotori` and drag a selection around any text — an image, video frame, PDF scan, error dialog, or remote desktop window.
2. Click the **OCR** button on the toolbar or press <kbd>Ctrl+O</kbd>.
3. If files are missing, confirm the download of ONNX Runtime and the selected model. Shotori verifies the files and caches them in `$XDG_DATA_HOME/shotori/ocr-models` (usually `~/.local/share/shotori/ocr-models`).
4. Recognized text is copied straight to your Wayland clipboard, with an optional desktop notification preview.

## Bundled Model Presets

Choose your preferred accuracy/speed tier in `shotori settings ocr` or `~/.config/shotori/settings.toml`:

| Model ID | Tier | Best For |
| --- | --- | --- |
| `ppocrv6-tiny` | Fastest | Quick upright UI labels and low-power laptops |
| `ppocrv6-small` *(default)* | Balanced | Everyday multilingual / English + CJK screenshots (~31 MB) |
| `ppocrv6-medium` | Higher accuracy | Dense paragraphs, small font sizes, stylized UI text |
| `ppocrv5-en-mobile` | English compact | Dedicated Latin/English recognition |
| `ppocrv5-ch-mobile` | Chinese + EN mobile | Lightweight Simplified Chinese & English |
| `ppocrv5-ch-server` | Maximum accuracy | Heavy document scans and complex mixed CJK layouts |

## Useful OCR Preferences

```toml
[ocr]
model = "ppocrv6-small"

# Skip the 180° orientation classifier — faster for normal upright screenshots
assume_upright = false

# Join multi-line paragraphs with spaces instead of hard line breaks
join_lines = false
```

## Headless CLI OCR (`shotori ocr`)

Recognize text directly from an image file, `stdin`, or a live screen target without opening the interactive overlay:

```bash
# Recognize text from a file and print to stdout
shotori ocr slide.png

# Capture the focused window, auto-download models if missing, and copy to clipboard
shotori ocr --download --window --clipboard

# Pipe an image from stdin and write recognized text to a file
cat scan.png | shotori ocr - --path notes.txt
```

Need to run your own fine-tuned ONNX detector, recognizer, or custom dictionary? See [Custom OCR Models](../../reference/ocr-custom-models/).
