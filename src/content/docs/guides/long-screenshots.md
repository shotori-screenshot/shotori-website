---
title: Long screenshots
description: Stitch a scrolling page into one image — you scroll, Shotori stitches, a live preview shows the result growing.
sidebar:
  order: 3
---

The long-screenshot action (toolbar button or Ctrl+L) turns the
selection into a frame over the content. Scroll the page yourself;
Shotori captures while you scroll and stitches every pass into one
tall image. A side panel previews the result as it grows.

## You scroll, it stitches

Shotori never injects scroll events: compositors coalesce injected
wheel events per client, which makes reliable auto-scroll impossible
to promise across apps. Manual scrolling works everywhere, today —
including apps that block synthetic scroll events.

You can also **drag the frame itself** over content that never
scrolls — canvas viewers, image panes, maps.

## Finishing

- **Enter** or **Ctrl+C** — finish and copy the stitched image.
- **Ctrl+S** — finish and save it.
- **Space** — pause or resume sampling without ending the session.
- **Esc** — cancel and discard.

## Reading the status chip

A frame the matcher can't place never ends the session: nothing is
written, the chip on the side panel says why, and the next frame that
lines up folds in as if nothing happened.

| Chip | What it means | What to do |
| --- | --- | --- |
| Waiting for scroll | nothing has moved for a moment — you paused to read | scroll to continue |
| No overlap | you scrolled faster than one capture interval can bridge | scroll a touch slower — the base never moved, the next frame re-links |
| Can't line up | the area won't sit still: an animation, a video, a repainting canvas | slower scrolling won't help; drag the frame over calmer content |
| Can't advance | the region couldn't advance for a couple of seconds — a fixed bar, a video pane, content that never scrolls | drag the frame across it, or finish with the capture so far |

A warning also clears itself the moment a still frame arrives or a
new one links up — pausing mid-flick never leaves the chip stuck.

## When a session does stop early

Only something structural ends a session: the capture region changed
size mid-session, the compositor stopped delivering frames, or ten
minutes went by. Whatever was stitched by then is never discarded —
the partial image is copied (or saved, if Ctrl+S was queued) and a
notification explains what happened.
