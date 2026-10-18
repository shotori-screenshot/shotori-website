---
title: OCR
description: Turn a selection into plain text with on-device recognition — no account, no upload, no cloud.
sidebar:
  order: 5
---

**OCR** (toolbar button or Ctrl+O) reads the text inside the selection
and copies it to your clipboard. Select a paragraph, an error message,
a paused video frame — the text lands in your clipboard as plain text.

## The first run

Recognition models are not bundled: the first time you press Ctrl+O,
a dialog offers the download (~31 MB for the default model) with a
progress bar, cancel and retry. The screenshot you OCR'd is frozen at
press time, so the recognition runs on exactly the crop you selected
once the model is ready. After that one download, nothing ever
touches the network again.

## Privacy

Models (PP-OCR) run entirely on your device via on-device inference.
There is no telemetry and no cloud OCR — your screen is none of our
business.

## Choosing a model

The settings window (OCR page) offers six curated model sets — a
speed/quality ladder plus language variants:

| Model | Covers | Positioning |
| --- | --- | --- |
| PP-OCRv6 tiny | Chinese + English | fastest, smallest download |
| PP-OCRv6 small | Chinese + English | balanced — **the default** |
| PP-OCRv6 medium | Chinese + English | highest accuracy of the v6 line, slower |
| PP-OCRv5 English (mobile) | English | faster and sharper on English-only text |
| PP-OCRv5 Chinese/Japanese (mobile) | zh, en, ja, zh-Hant | adds Japanese/Traditional, mobile speed |
| PP-OCRv5 Chinese/Japanese (server) | zh, en, ja, zh-Hant | adds Japanese/Traditional, top accuracy |

An "assume upright text" switch trades a little accuracy for speed on
already-upright content.

See [Settings](../reference/settings/) for what lives in
`settings.toml` and how it's applied.
