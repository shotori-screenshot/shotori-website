---
title: Custom Toolbar Actions
description: Extend Shotori's selection toolbar with custom SVG icons, external scripts, standardized stdin/file/OCR inputs, and clipboard, notification, or floating-pin outputs.
section: guides
order: 7
---

Shotori lets you extend the selection toolbar with **Custom Actions** — custom SVG icons wired to any shell command or workflow script (image-host uploads, AI vision queries, translation pipelines, image beautifiers, or webhook integrations).

Instead of requiring every script to manage Wayland clipboards, temporary files, or desktop notifications itself, Shotori speaks a compact **Unix I/O protocol** so most workflows fit in a single line.

## Two Ways to Define Actions

You can mix and match both sources freely:

1. **Inline in `settings.toml` (`[[custom_actions]]`)** — Editable directly inside **`shotori settings capture`** under **Custom actions** (live SVG icon preview, **Import SVG…** file picker, built-in icon picker, input/output dropdowns, and one-click **Add to bar**).
2. **Drop-in manifests under `~/.config/shotori/actions/`** — Ideal for dotfiles, Git repos, and sharing reusable action bundles:
   - Single-file manifest: `~/.config/shotori/actions/<id>.toml`
   - Folder bundle: `~/.config/shotori/actions/<id>/action.toml` (with sibling `icon.svg` and helper scripts resolved relative to the bundle folder)

Inline `settings.toml` definitions take precedence if both define the same `id`. Click **Rescan** in `shotori settings capture` after adding or editing drop-in files.

## Configuration Schema

Add `"custom:<id>"` to `[toolbar] items` (or drag the action from the toolbar editor palette onto the bar):

```toml
[toolbar]
items = [
  "rectangle", "arrow", "text", "separator",
  "ocr", "qr", "pin", "save", "copy", "custom:upload-picgo", "separator",
  "settings", "cancel",
]

[[custom_actions]]
id = "upload-picgo"           # Lowercase [a-z0-9_-], starts with a-z/0-9 (max 48 chars)
name = "Upload Image"         # Tooltip, palette label, OSD & notification title
icon = "cloud-upload"         # Built-in icon name or .svg path
command = 'picgo upload "$SHOTORI_IMAGE_PATH" | tail -n 1'
working_dir = ""              # Optional (drop-in bundles default to their folder)
input = "file"                # "file" | "stdin" | "ocr_text" | "none"
source = "annotated"          # "annotated" | "raw"
output = "copy_text"          # "copy_text" | "copy_image" | "pin" | "notify" | "json" | "ignore"
close_overlay = true          # true: unmap overlays + top OSD pill; false: keep overlay open
timeout_secs = 30             # 1..=300
shortcut = "ctrl-u"           # Optional overlay keyboard shortcut
```

## Custom SVG Icons & Built-In Presets

`icon` accepts either a built-in Lucide preset name or an `.svg` file path:

- **User `.svg` files**: Pass an absolute path, a `~/` path, a filename inside `~/.config/shotori/icons/` (for inline actions), or a relative path such as `"icon.svg"` next to `action.toml` (for drop-in bundles). Clicking **Import SVG…** in Settings validates the file and copies it into `~/.config/shotori/icons/`.
  - Single-color SVGs (`stroke="currentColor"` / `fill="currentColor"` or monochrome paths) automatically tint to match the active toolbar theme.
  - Files are capped at 256 KiB; invalid or missing icons fall back cleanly to `sparkles`.
- **Curated built-in presets (20)**: `sparkles`, `cloud-upload`, `upload`, `terminal`, `code`, `bot`, `globe`, `send`, `share-2`, `link`, `webhook`, `zap`, `wand-sparkles`, `plug`, `rocket`, `wrench`, `image`, `folder`, `external-link`, `play`.

## Script I/O Protocol

### Input Modes (`input` & `source`)

| `input` | What Shotori passes to `/bin/sh -c <command>` |
| --- | --- |
| `file` *(default)* | Encodes the crop using `[export] format` to a temporary file (`$SHOTORI_IMAGE_PATH`) and deletes it automatically once the command finishes. |
| `stdin` | Pipes the encoded image bytes directly to `stdin` (no temp file). |
| `ocr_text` | Runs Shotori's on-device OCR first, writes UTF-8 text to `$SHOTORI_TEXT_PATH`, and also pipes it to `stdin`. |
| `none` | Passes no payload; only metadata environment variables are injected. |

Set `source = "annotated"` *(default)* to include in-canvas annotations, or `source = "raw"` to send the unannotated screen capture (useful for external OCR or vision models).

### Environment Variables

Every custom action receives:

| Variable | Description |
| --- | --- |
| `SHOTORI_ACTION_ID` / `SHOTORI_ACTION_NAME` | Configured action slug and display name |
| `SHOTORI_IMAGE_PATH` | Temporary image path when `input = "file"` |
| `SHOTORI_TEXT_PATH` | Temporary UTF-8 OCR text path when `input = "ocr_text"` |
| `SHOTORI_WIDTH` / `SHOTORI_HEIGHT` | Cropped physical pixel dimensions |
| `SHOTORI_X` / `SHOTORI_Y` / `SHOTORI_W` / `SHOTORI_H` | Desktop logical selection bounds |
| `SHOTORI_OUTPUT` | Triggering Wayland output name (e.g. `DP-1`) |
| `SHOTORI_FORMAT` | Image extension (`png`, `jpg`, or `webp`) |
| `SHOTORI_ANNOTATED` | `"1"` when `source = "annotated"`, `"0"` when `source = "raw"` |

### Output Handling (`output`)

On exit code `0`, Shotori processes `stdout` according to `output` (non-zero exits or timeouts always surface a desktop error notification with the first meaningful `stderr` line):

| `output` | Behavior on exit `0` |
| --- | --- |
| `copy_text` *(default)* | Trims UTF-8 `stdout`, copies it to the Wayland clipboard, and posts a notification. If the result is a single `http://` or `https://` URL, clicking the notification opens it via `xdg-open`. |
| `copy_image` | Decodes PNG/JPEG/WebP image bytes from `stdout`, copies the result as PNG to the clipboard, and posts a thumbnail notification. |
| `pin` | Decodes image bytes from `stdout` and opens the result directly as a floating desktop [Pin](../pin/). |
| `notify` | Displays trimmed UTF-8 `stdout` as the notification body (clickable when it is a URL). |
| `json` | Parses a JSON object from `stdout` for combined actions (see below). |
| `ignore` | Side-effect only; stays quiet on success and notifies only on error. |

#### Structured JSON Output (`output = "json"`)

Every field is optional so a single script can copy Markdown while opening the raw URL on notification click:

```json
{
  "clipboard_text": "![screenshot](https://cdn.example.com/shot.png)",
  "clipboard_image_path": "/tmp/optional-processed.png",
  "pin_image_path": "/tmp/optional-pin.png",
  "notify_title": "Uploaded to R2",
  "notify_body": "Markdown link copied to clipboard",
  "open_url": "https://cdn.example.com/shot.png"
}
```

## Practical Recipes

### 1. Upload to an Image Host & Copy Markdown (Drop-in Bundle)

Create `~/.config/shotori/actions/r2-upload/action.toml`:

```toml
name = "Upload to R2"
icon = "icon.svg"
command = "./upload.sh"
input = "file"
output = "json"
shortcut = "ctrl-u"
```

With sibling `upload.sh` (`chmod +x`):

```bash
#!/usr/bin/env bash
set -euo pipefail
key="shots/$(date +%Y%m%d-%H%M%S).${SHOTORI_FORMAT}"
rclone copyto "$SHOTORI_IMAGE_PATH" "r2:my-bucket/$key"
url="https://img.example.com/$key"
printf '{"clipboard_text":"![](%s)","notify_title":"Uploaded to R2","notify_body":"%s","open_url":"%s"}\n' "$url" "$url" "$url"
```

### 2. Beautify / Add Drop Shadow & Float as a Pin

```toml
[[custom_actions]]
id = "beautify-pin"
name = "Beautify & Pin"
icon = "wand-sparkles"
command = 'magick png:- -bordercolor "#1e1e2e" -border 24 png:-'
input = "stdin"
output = "pin"
```

### 3. Translate Selected Screen Text via OCR

```toml
[[custom_actions]]
id = "translate-ocr"
name = "Translate OCR"
icon = "globe"
command = 'trans -b :en'
input = "ocr_text"
source = "raw"
output = "copy_text"
shortcut = "alt-t"
```

## Shortcuts & Overlay Behavior

- **Overlay feedback**: With `close_overlay = true` *(default)*, Shotori unmaps all frozen overlays immediately and displays a non-interactive top-center status pill (`Running <name>…`) while the script runs in the background. Set `close_overlay = false` to keep annotating or exporting after triggering the action.
- **Shortcuts**: Set `shortcut = "ctrl-u"` in the action editor or record/clear inline action shortcuts in **`shotori settings keys`** under **Custom actions** (see [Shortcuts & Gestures](../../reference/shortcuts/) and [Settings Reference](../../reference/settings/)).
