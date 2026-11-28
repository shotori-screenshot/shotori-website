---
title: Long Screenshots
description: Capture a scrolling page or a wide table and check the result in the side preview.
screenshot:
  name: scroll
  alt: A 734 × 1585 stitched page beside the current viewport
section: guides
order: 4
---

In the example above, the page has reached the waterfall. The preview still includes the lake from the first screen.

## Capture a scrolling page

1. Run `shotori`. Select just the part of the page that moves. Leave out the browser tabs, sidebars and any playing videos.
2. Press <kbd>Ctrl+L</kbd>. For a wide table, switch the direction to **Horizontal** before you start scrolling.
3. Scroll down the page or to the right across the table. Keep a few lines in common between views and watch the preview grow.
4. Press <kbd>Enter</kbd> or <kbd>Ctrl+C</kbd> to copy, <kbd>Ctrl+S</kbd> to save, or <kbd>Ctrl+P</kbd> to pin the whole image.

## Check the preview

Scroll through the preview to inspect an earlier section. Return to the end to follow new content. If you need to dismiss a pop-up, pause the capture first. Return to the same part of the page before resuming.

## If the preview stops growing

Scroll back until you recognize the last few lines in the preview. Shotori needs overlapping content to align the next image. Then scroll forward in smaller steps. Keep the window and selection in place once stitching starts. Moving or resizing the region can end the capture early.

At **Max length**, save the current image and start a new capture. In the `[scroll]` section of [settings.toml](../../reference/settings/), `max_length` defaults to 20,000 logical pixels. You can set a value from 2,000 to 100,000. The 512 MiB memory limit may apply sooner on a high-resolution display.
