---
title: QR Code Scanner
description: Read QR codes on your screen, in an image file or from a pipe.
screenshot:
  name: qr
  alt: A selection around the Shotori website QR code
section: guides
order: 6
---

Shotori decodes the QR code locally. The decoded text or URL goes to your clipboard.

## Scanning from the Overlay (<kbd>Ctrl+Q</kbd>)

1. Run `shotori` and frame a selection containing one or more QR codes (smart region click-snapping works great on QR cards).
2. Click the **QR** button on the toolbar or press <kbd>Ctrl+Q</kbd>.
3. Shotori decodes the QR payload immediately, copies the text/URL to your Wayland clipboard, and posts a desktop notification (configurable via `notify.on_qr`).

> Don't need the QR button visible on the toolbar? Remove `"qr"` from `[toolbar] items` in `shotori settings capture` — the <kbd>Ctrl+Q</kbd> shortcut continues to work whenever you need it!

## Headless CLI Scanning (`shotori qr`)

`shotori qr` decodes QR codes from existing image files, piped `stdin` streams, or live screen captures without opening any UI:

```bash
# Scan an image file and print decoded payload to stdout
shotori qr ticket.png

# Capture the focused screen and copy decoded QR payload to clipboard
shotori qr --screen --clipboard

# Scan only the focused window and write to a file
shotori qr --window --path payload.txt

# Read PNG bytes from stdin (e.g. from clipboard or curl)
wl-paste --type image/png | shotori qr -
```

## Output & Notification Options

- **Default CLI output**: Prints the decoded string to `stdout` when neither `--clipboard` nor `--path` is passed, making it clean to embed inside shell command substitutions such as `xdg-open "$(shotori qr --window --no-notify)"`.
- **Notifications**: Controlled by `[notify] on_qr = true` in `~/.config/shotori/settings.toml`, or suppressed per run with `-n` / `--no-notify`.
- **Shortcut customization**: Rebind `keys.qr = "ctrl-q"` in `shotori settings keys`.
