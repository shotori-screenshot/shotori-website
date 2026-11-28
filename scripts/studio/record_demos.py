#!/usr/bin/env python3
"""
Shotori Automated Demo Studio (Headless Wayland).

Spins up an isolated `WLR_BACKENDS=headless sway` compositor at 2560x1440 (scale 2,
1280x720 logical), populates deterministic demo windows, choreographs Shotori via
its CLI + zwlr-virtual-pointer + wtype, captures crisp screenshots (grim) and
60fps videos (wl-screenrec), and transcodes web-ready WebM/MP4/WebP assets into
`public/media/`.

Never touches your live desktop session, real mouse/keyboard, or personal Shotori config.

Usage:
    python3 scripts/studio/record_demos.py --scene mvp
    python3 scripts/studio/record_demos.py --scene themes
    python3 scripts/studio/record_demos.py --scene settings
    python3 scripts/studio/record_demos.py --scene hero
    python3 scripts/studio/record_demos.py --scene long-capture
    python3 scripts/studio/record_demos.py --scene pin
    python3 scripts/studio/record_demos.py --scene ocr-qr
    python3 scripts/studio/record_demos.py --scene all
"""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import math
import os
import shutil
import signal
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageFont

STUDIO_DIR = Path(__file__).resolve().parent
STAGE_DIR = STUDIO_DIR / "stage"
REPO_ROOT = STUDIO_DIR.parent.parent
MEDIA_OUT = REPO_ROOT / "public" / "media"

sys.path.insert(0, str(STUDIO_DIR))
from waypilot import WayPilot  # noqa: E402

LOGICAL_W = 1280
LOGICAL_H = 720
SCALE = 2
PHYS_W = LOGICAL_W * SCALE
PHYS_H = LOGICAL_H * SCALE

# Exact symmetric window layout on 1280x720 logical canvas:
# Left code/article window:  x=42,  y=48, w=736, h=624
# Right inspect/QR/OCR card: x=802, y=48, w=436, h=624
WIN_CODE = (42, 48, 736, 624)
WIN_CARD = (802, 48, 436, 624)

SHOWCASE_THEMES: List[Tuple[str, bool]] = [
    # All 19 built-in shotori v0.19.1 themes: (theme_name, is_light)
    ("shotori-dark", False),
    ("shotori-light", True),
    ("capsule-dark", False),
    ("capsule-light", True),
    ("catppuccin-mocha", False),
    ("catppuccin-macchiato", False),
    ("catppuccin-frappe", False),
    ("catppuccin-latte", True),
    ("tokyo-night", False),
    ("tokyo-night-day", True),
    ("rose-pine", False),
    ("rose-pine-dawn", True),
    ("nord", False),
    ("dracula", False),
    ("gruvbox-dark", False),
    ("gruvbox-light", True),
    ("solarized-light", True),
    ("github-light", True),
    ("high_contrast", False),
]

SETTINGS_PAGES: List[str] = [
    "appearance",
    "capture",
    "annotation",
    "export",
    "desktop",
    "keys",
    "ocr",
    "advanced",
    "about",
]


def log(msg: str) -> None:
    print(f"[studio] {msg}", flush=True)


def generate_wallpaper(path: Path, light: bool = False) -> None:
    """Generate a smooth, minimal 2560x1440 atmospheric wallpaper with subtle optical grid."""
    # Render gradient at 1/4 res then upscale smoothly with bicubic to stay fast (<0.3s)
    gw, gh = PHYS_W // 4, PHYS_H // 4
    img = Image.new("RGB", (gw, gh))
    px = img.load()
    assert px is not None

    if not light:
        # Deep obsidian-slate with warm ember glow near top-center & cool indigo bottom-right
        for y in range(gh):
            ny = y / (gh - 1)
            for x in range(gw):
                nx = x / (gw - 1)
                d_ember = math.hypot((nx - 0.36) * 1.15, (ny - 0.12) * 1.65)
                ember = max(0.0, 1.0 - d_ember / 0.85) ** 2.4
                d_indigo = math.hypot((nx - 0.82) * 1.1, (ny - 0.85) * 1.4)
                indigo = max(0.0, 1.0 - d_indigo / 0.95) ** 2.1

                r = 10 + 10 * ny + 48 * ember + 10 * indigo
                g = 12 + 12 * ny + 20 * ember + 16 * indigo
                b = 18 + 18 * ny + 10 * ember + 44 * indigo
                px[x, y] = (int(min(255, r)), int(min(255, g)), int(min(255, b)))
    else:
        # Crisp warm-paper / cool-slate light desktop wallpaper
        for y in range(gh):
            ny = y / (gh - 1)
            for x in range(gw):
                nx = x / (gw - 1)
                d_warm = math.hypot((nx - 0.3) * 1.2, (ny - 0.15) * 1.5)
                warm = max(0.0, 1.0 - d_warm / 0.9) ** 2.0
                d_cool = math.hypot((nx - 0.8) * 1.1, (ny - 0.85) * 1.3)
                cool = max(0.0, 1.0 - d_cool / 0.95) ** 2.0

                r = 228 - 10 * ny + 18 * warm - 8 * cool
                g = 232 - 9 * ny + 8 * warm - 4 * cool
                b = 240 - 6 * ny - 4 * warm + 10 * cool
                px[x, y] = (
                    int(max(0, min(255, r))),
                    int(max(0, min(255, g))),
                    int(max(0, min(255, b))),
                )

    full = img.resize((PHYS_W, PHYS_H), Image.Resampling.BICUBIC)
    draw = ImageDraw.Draw(full, "RGBA")
    grid_color = (255, 255, 255, 9) if not light else (20, 26, 40, 14)
    step = 96
    for x in range(0, PHYS_W, step):
        draw.line([(x, 0), (x, PHYS_H)], fill=grid_color, width=1)
    for y in range(0, PHYS_H, step):
        draw.line([(0, y), (PHYS_W, y)], fill=grid_color, width=1)
    full.save(path, "PNG", optimize=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:
        pass


class DemoStage:
    """Manages isolated headless Sway + local HTTP server + Chromium prop windows."""

    def __init__(self, tmpdir: Path) -> None:
        self.tmpdir = tmpdir
        self.sway_proc: Optional[subprocess.Popen[bytes]] = None
        self.bg_proc: Optional[subprocess.Popen[bytes]] = None
        self.app_procs: List[subprocess.Popen[bytes]] = []
        self.httpd: Optional[socketserver.TCPServer] = None
        self.http_thread: Optional[threading.Thread] = None
        self.env: Dict[str, str] = {}
        self.pilot: Optional[WayPilot] = None
        self.wp_dark = tmpdir / "wallpaper-dark.png"
        self.wp_light = tmpdir / "wallpaper-light.png"
        self.port = 0

    def start(self) -> None:
        log("Generating 2560x1440 atmospheric wallpapers...")
        generate_wallpaper(self.wp_dark, light=False)
        generate_wallpaper(self.wp_light, light=True)

        # Start local HTTP server for stage HTML props
        handler = functools.partial(QuietHandler, directory=str(STAGE_DIR))
        self.httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
        self.port = self.httpd.server_address[1]
        self.http_thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.http_thread.start()

        # Write isolated Sway config
        env_file = self.tmpdir / "sway.env"
        sway_cfg = self.tmpdir / "sway.conf"
        sway_cfg.write_text(
            f"""
output HEADLESS-1 resolution {PHYS_W}x{PHYS_H} scale {SCALE} bg {self.wp_dark} fill
default_border pixel 1
default_floating_border pixel 1
client.focused          #3a415a #141722 #ffffff #ff6a00 #3a415a
client.unfocused        #242838 #101219 #888888 #242838 #242838
seat * xcursor_theme Adwaita 24
for_window [app_id=".*demo-code.*"] floating enable, resize set {WIN_CODE[2]} {WIN_CODE[3]}, move position {WIN_CODE[0]} {WIN_CODE[1]}
for_window [app_id=".*demo-card.*"] floating enable, resize set {WIN_CARD[2]} {WIN_CARD[3]}, move position {WIN_CARD[0]} {WIN_CARD[1]}
for_window [title=".*shotori/src/capture/stitch.rs.*"] floating enable, resize set {WIN_CODE[2]} {WIN_CODE[3]}, move position {WIN_CODE[0]} {WIN_CODE[1]}
for_window [title=".*Shotori Inspect Panel.*"] floating enable, resize set {WIN_CARD[2]} {WIN_CARD[3]}, move position {WIN_CARD[0]} {WIN_CARD[1]}
for_window [title=".*Shotori Settings.*"] floating enable, resize set 960 620, move position 160 50
exec sh -c 'printf "WAYLAND_DISPLAY=%s\\nSWAYSOCK=%s\\n" "$WAYLAND_DISPLAY" "$SWAYSOCK" > {env_file}'
""",
            encoding="utf-8",
        )

        base_env = os.environ.copy()
        for k in ("WAYLAND_DISPLAY", "DISPLAY", "SWAYSOCK", "I3SOCK"):
            base_env.pop(k, None)
        base_env["WLR_BACKENDS"] = "headless"
        base_env["WLR_LIBINPUT_NO_DEVICES"] = "1"
        base_env["XDG_CURRENT_DESKTOP"] = "sway"

        log("Launching isolated headless Sway (2560x1440 @ 2x)...")
        self.sway_proc = subprocess.Popen(
            ["sway", "-c", str(sway_cfg)],
            env=base_env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )

        for _ in range(80):
            if env_file.exists() and env_file.stat().st_size > 10:
                break
            time.sleep(0.1)
        else:
            err = self.sway_proc.stderr.read().decode(errors="replace") if self.sway_proc.stderr else ""
            raise RuntimeError(f"Headless sway failed to initialize:\n{err}")

        self.env = base_env.copy()
        for line in env_file.read_text(encoding="utf-8").splitlines():
            if "=" in line:
                k, v = line.split("=", 1)
                self.env[k.strip()] = v.strip()
        log(f"Headless Sway ready on WAYLAND_DISPLAY={self.env['WAYLAND_DISPLAY']}")

        # Connect persistent virtual pointer
        self.pilot = WayPilot(
            LOGICAL_W,
            LOGICAL_H,
            wayland_display=self.env["WAYLAND_DISPLAY"],
            xdg_runtime_dir=self.env.get("XDG_RUNTIME_DIR", ""),
        )
        self.pilot.warp(LOGICAL_W * 0.5, LOGICAL_H * 0.5)

        # Launch deterministic Chromium prop windows
        self._launch_prop_windows()

    def _swaymsg(self, *args: str) -> str:
        res = subprocess.run(
            ["swaymsg", *args],
            env=self.env,
            capture_output=True,
            text=True,
        )
        return res.stdout

    def _get_windows(self) -> List[dict]:
        raw = self._swaymsg("-t", "get_tree")
        if not raw.strip():
            return []
        tree = json.loads(raw)
        wins: List[dict] = []

        def walk(node: dict) -> None:
            if node.get("pid") and node.get("name"):
                wins.append(node)
            for child in node.get("nodes", []) + node.get("floating_nodes", []):
                walk(child)

        walk(tree)
        return wins

    def _launch_prop_windows(self) -> None:
        log("Spawning deterministic Chromium prop windows...")
        browser = shutil.which("chromium") or shutil.which("google-chrome-stable")
        if not browser:
            raise RuntimeError("Chromium / Chrome not found for prop windows")

        for idx, (page, rect) in enumerate([("demo-code.html", WIN_CODE), ("demo-card.html", WIN_CARD)]):
            profile_dir = self.tmpdir / f"chrome-profile-{idx}"
            url = f"http://127.0.0.1:{self.port}/{page}"
            cmd = [
                browser,
                f"--app={url}",
                f"--user-data-dir={profile_dir}",
                "--ozone-platform=wayland",
                "--no-first-run",
                "--no-default-browser-check",
                "--disable-features=TranslateUI,Translate",
                "--lang=en-US",
                "--disable-sync",
                "--disable-extensions",
                "--disable-background-networking",
                f"--window-size={rect[2]},{rect[3]}",
            ]
            proc = subprocess.Popen(cmd, env=self.env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            self.app_procs.append(proc)

        # Wait until both windows are mapped in sway tree
        for _ in range(80):
            wins = self._get_windows()
            names = [w.get("name", "") for w in wins]
            has_code = any("stitch.rs" in n for n in names)
            has_card = any("Shotori Inspect Panel" in n for n in names)
            if has_code and has_card:
                break
            time.sleep(0.15)
        else:
            names = [w.get("name", "") for w in self._get_windows()]
            raise RuntimeError(f"Prop windows did not appear in Sway. Seen: {names}")

        # Enforce exact geometry via Sway IPC
        self._swaymsg(
            f'[title=".*stitch.rs.*"] floating enable, resize set {WIN_CODE[2]} {WIN_CODE[3]}, move position {WIN_CODE[0]} {WIN_CODE[1]}'
        )
        self._swaymsg(
            f'[title=".*Shotori Inspect Panel.*"] floating enable, resize set {WIN_CARD[2]} {WIN_CARD[3]}, move position {WIN_CARD[0]} {WIN_CARD[1]}'
        )
        # Focus code window initially
        self._swaymsg('[title=".*stitch.rs.*"] focus')
        time.sleep(0.7)
        log("Stage props positioned and rendered cleanly.")

    def set_wallpaper(self, light: bool) -> None:
        wp = self.wp_light if light else self.wp_dark
        self._swaymsg(f"output HEADLESS-1 bg {wp} fill")
        time.sleep(0.25)

    def reset_code_scroll(self) -> None:
        """Scroll demo-code window back to top via Home key."""
        assert self.pilot is not None
        self._swaymsg('[title=".*stitch.rs.*"] focus')
        self.pilot.click(WIN_CODE[0] + 350, WIN_CODE[1] + 200)
        self.pilot.key("Home")
        time.sleep(0.25)

    def screenshot_png(self, out_png: Path) -> None:
        out_png.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["grim", str(out_png)], env=self.env, check=True)

    def screenshot_webp(self, out_webp: Path, max_width: int = 1920, quality: int = 90) -> None:
        out_webp.parent.mkdir(parents=True, exist_ok=True)
        raw_png = self.tmpdir / f"cap-{time.time_ns()}.png"
        self.screenshot_png(raw_png)
        with Image.open(raw_png) as im:
            if im.width > max_width:
                nh = int(round(im.height * (max_width / im.width)))
                im = im.resize((max_width, nh), Image.Resampling.LANCZOS)
            im.save(out_webp, "WEBP", quality=quality, method=6)
        raw_png.unlink(missing_ok=True)

    def start_recording(self, raw_mp4: Path, fps: int = 60) -> subprocess.Popen[bytes]:
        raw_mp4.parent.mkdir(parents=True, exist_ok=True)
        cmd = [
            "wl-screenrec",
            "--no-hw",
            "--no-damage",
            "-m",
            str(fps),
            "--gop-size",
            "15",
            "--ffmpeg-encoder",
            "libx264",
            "--ffmpeg-encoder-options",
            "crf=16,preset=veryfast",
            "-f",
            str(raw_mp4),
        ]
        proc = subprocess.Popen(cmd, env=self.env, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        time.sleep(0.35)
        return proc

    def stop_recording(self, rec_proc: subprocess.Popen[bytes]) -> None:
        rec_proc.send_signal(signal.SIGINT)
        _, err = rec_proc.communicate(timeout=10)
        if rec_proc.returncode not in (0, None):
            log(f"wl-screenrec exited with {rec_proc.returncode}: {err.decode(errors='replace')[:300]}")

    def transcode_web_video(
        self,
        raw_mp4: Path,
        out_stem: Path,
        width: int = 1600,
        trim_start: float = 0.25,
        poster_time: float = 2.0,
    ) -> None:
        """Transcode raw capture to crisp WebM (VP9) + MP4 (H.264) + freeze-safe WebP poster."""
        out_stem.parent.mkdir(parents=True, exist_ok=True)
        webm_path = out_stem.with_suffix(".webm")
        mp4_path = out_stem.with_suffix(".mp4")
        poster_path = out_stem.parent / f"{out_stem.name}-poster.webp"

        vf = f"scale={width}:-2:flags=lanczos"

        # H.264 MP4 (universal + Safari fallback) — decode from frame 0, then accurate trim (-ss after -i)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(raw_mp4),
                "-ss",
                f"{trim_start:.2f}",
                "-vf",
                vf,
                "-r",
                "60",
                "-an",
                "-c:v",
                "libx264",
                "-preset",
                "slow",
                "-crf",
                "20",
                "-g",
                "60",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "+faststart",
                str(mp4_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        # VP9 WebM (tiny & sharp for Chrome/Firefox/Edge) — encode from the clean CFR MP4 so frame 0 is identical & crisp
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(mp4_path),
                "-an",
                "-c:v",
                "libvpx-vp9",
                "-crf",
                "26",
                "-b:v",
                "0",
                "-g",
                "60",
                "-deadline",
                "good",
                "-cpu-used",
                "2",
                "-row-mt",
                "1",
                "-pix_fmt",
                "yuv420p",
                str(webm_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        # Freeze-safe poster frame (clamp poster_time cleanly within video duration)
        dur_out = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(mp4_path),
            ],
            text=True,
        ).strip()
        dur = float(dur_out) if dur_out else poster_time + 1.0
        safe_poster_t = min(poster_time, max(0.3, dur - 0.35))
        tmp_frame = self.tmpdir / f"{out_stem.name}-poster.png"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-ss",
                f"{safe_poster_t:.2f}",
                "-i",
                str(mp4_path),
                "-frames:v",
                "1",
                str(tmp_frame),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if tmp_frame.exists():
            with Image.open(tmp_frame) as im:
                im.save(poster_path, "WEBP", quality=90, method=6)
            tmp_frame.unlink(missing_ok=True)

        log(
            f"Exported {out_stem.name}: "
            f"mp4={mp4_path.stat().st_size // 1024}KB, "
            f"webm={webm_path.stat().st_size // 1024}KB, "
            f"poster={poster_path.stat().st_size // 1024 if poster_path.exists() else 0}KB"
        )

    def kill_shotori(self, proc: Optional[subprocess.Popen[bytes]] = None) -> None:
        if proc is not None and proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                proc.kill()
        # Also clean up any detached pin child bound ONLY to this headless WAYLAND_DISPLAY
        target_disp = f"WAYLAND_DISPLAY={self.env.get('WAYLAND_DISPLAY', '')}".encode()
        if self.env.get("WAYLAND_DISPLAY"):
            for entry in Path("/proc").iterdir():
                if not entry.name.isdigit():
                    continue
                try:
                    comm = (entry / "comm").read_text().strip()
                    if comm != "shotori":
                        continue
                    environ = (entry / "environ").read_bytes()
                    if target_disp in environ:
                        os.kill(int(entry.name), signal.SIGTERM)
                except OSError:
                    continue
        time.sleep(0.2)

    def close(self) -> None:
        if self.pilot:
            self.pilot.close()
        for p in self.app_procs:
            if p.poll() is None:
                p.terminate()
        for p in self.app_procs:
            try:
                p.wait(timeout=3)
            except subprocess.TimeoutExpired:
                p.kill()
        if self.bg_proc and self.bg_proc.poll() is None:
            self.bg_proc.terminate()
        if self.sway_proc and self.sway_proc.poll() is None:
            self.sway_proc.terminate()
            try:
                self.sway_proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.sway_proc.kill()
        if self.httpd:
            self.httpd.shutdown()
            self.httpd.server_close()


# =============================================================================
# Scene Directors
# =============================================================================


def scene_themes(stage: DemoStage) -> None:
    """S1: Batch capture real Shotori UI across ALL 19 built-in themes."""
    assert stage.pilot is not None
    log(f"=== Scene: themes ({len(SHOWCASE_THEMES)} built-in palettes) ===")
    out_dir = MEDIA_OUT / "themes"
    out_dir.mkdir(parents=True, exist_ok=True)
    stage.reset_code_scroll()

    for theme_name, is_light in SHOWCASE_THEMES:
        stage.set_wallpaper(light=is_light)
        stage.pilot.warp(480, 320)
        sh = subprocess.Popen(
            [
                "shotori",
                "--no-config",
                "--theme",
                theme_name,
                "gui",
                "-r",
                "56,92,708,386",
                "-t",
                "arrow",
            ],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(0.75)
        # Draw one crisp arrow + one sequence badge so toolbar + annotations both shine
        stage.pilot.drag(590, 295, 420, 215, move_duration=0.1, drag_duration=0.15)
        time.sleep(0.12)
        stage.pilot.key_char("n")
        time.sleep(0.12)
        stage.pilot.click(615, 305)
        time.sleep(0.2)

        out_webp = out_dir / f"{theme_name}.webp"
        stage.screenshot_webp(out_webp, max_width=1920, quality=88)
        log(f"  captured theme {theme_name} -> {out_webp.relative_to(REPO_ROOT)} ({out_webp.stat().st_size // 1024}KB)")

        stage.pilot.key("Escape")
        time.sleep(0.18)
        stage.kill_shotori(sh)

    stage.set_wallpaper(light=False)


def scene_settings(stage: DemoStage) -> None:
    """S2: Batch capture ALL 9 real Shotori Settings window pages."""
    assert stage.pilot is not None
    log(f"=== Scene: settings ({len(SETTINGS_PAGES)} pages) ===")
    out_dir = MEDIA_OUT / "settings"
    out_dir.mkdir(parents=True, exist_ok=True)
    stage.set_wallpaper(light=False)

    for page in SETTINGS_PAGES:
        sh = subprocess.Popen(
            ["shotori", "--no-config", "--theme", "shotori-dark", "settings", page],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(1.0)
        stage._swaymsg('[title=".*Settings.*"] floating enable, resize set 960 620, move position 160 50')
        stage._swaymsg('[app_id=".*shotori.*"] floating enable, resize set 960 620, move position 160 50')
        time.sleep(0.35)

        out_webp = out_dir / f"{page}.webp"
        stage.screenshot_webp(out_webp, max_width=1920, quality=88)
        log(f"  captured settings/{page} -> {out_webp.relative_to(REPO_ROOT)} ({out_webp.stat().st_size // 1024}KB)")
        stage.kill_shotori(sh)


def scene_annotations(stage: DemoStage) -> None:
    """V5: 14-tool Annotation Studio showcase — Mosaic, Highlighter, Magnifier, Badges & Object Eraser."""
    assert stage.pilot is not None
    log("=== Scene: annotations (V5 full annotation suite video) ===")
    stage.set_wallpaper(light=False)
    stage.reset_code_scroll()
    stage.pilot.warp(420, 320)
    time.sleep(0.25)

    raw_mp4 = stage.tmpdir / "annotations-raw.mp4"
    rec = stage.start_recording(raw_mp4, fps=60)
    sh = None
    try:
        sh = subprocess.Popen(
            [
                "shotori",
                "--no-config",
                "--theme",
                "shotori-dark",
                "gui",
                "-r",
                "54,88,712,430",
                "-t",
                "highlighter",
            ],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(0.85)

        # 1. Highlighter (H) across line 15
        stage.pilot.drag(110, 178, 535, 178, move_duration=0.32, drag_duration=0.42)
        time.sleep(0.25)

        # 2. Mosaic (M) redacting the comment on line 17
        stage.pilot.key_char("m")
        time.sleep(0.18)
        stage.pilot.drag(395, 224, 650, 248, move_duration=0.3, drag_duration=0.4)
        time.sleep(0.28)

        # 3. Magnifier Lens (G) inspecting the confidence threshold cleanly (compact lens)
        stage.pilot.key_char("g")
        time.sleep(0.18)
        stage.pilot.drag(175, 194, 315, 224, move_duration=0.32, drag_duration=0.45)
        time.sleep(0.35)

        # 4. Ellipse (E) circling "14 Tools" metric card
        stage.pilot.key_char("e")
        time.sleep(0.18)
        stage.pilot.drag(510, 365, 690, 445, move_duration=0.3, drag_duration=0.4)
        time.sleep(0.25)

        # 5. Sequence Badges (N): place 1, 2, 3
        stage.pilot.key_char("n")
        time.sleep(0.18)
        stage.pilot.click(120, 392)
        time.sleep(0.2)
        stage.pilot.click(315, 392)
        time.sleep(0.2)
        stage.pilot.click(495, 392)
        time.sleep(0.32)

        # 6. Whole-Object Eraser (D): erase badge #2 cleanly!
        stage.pilot.key_char("d")
        time.sleep(0.18)
        stage.pilot.drag(290, 385, 340, 405, move_duration=0.3, drag_duration=0.32)
        time.sleep(0.35)

        # Hold clean final showcase frame
        stage.pilot.move_to(720, 470, duration=0.35, arc=16)
        time.sleep(1.0)
    finally:
        stage.stop_recording(rec)
        if sh is not None:
            stage.pilot.key("Escape")
            time.sleep(0.2)
            stage.kill_shotori(sh)

    stage.transcode_web_video(raw_mp4, MEDIA_OUT / "annotations-suite", width=1600, trim_start=0.2, poster_time=9.8)


def scene_hero(stage: DemoStage) -> None:
    """V1: Full Hero workflow — live freeze, drag region, annotate, post-edit with Select."""
    assert stage.pilot is not None
    log("=== Scene: hero (V1 workflow video) ===")
    stage.set_wallpaper(light=False)
    stage.reset_code_scroll()
    stage.pilot.warp(640, 360)
    time.sleep(0.3)

    raw_mp4 = stage.tmpdir / "hero-raw.mp4"
    rec = stage.start_recording(raw_mp4, fps=60)
    sh = None
    try:
        # 1. Brief clean desktop glimpse
        stage.pilot.move_to(260, 210, duration=0.45, arc=-24)
        time.sleep(0.15)

        # 2. Freeze screens with Shotori interactive overlay
        sh = subprocess.Popen(
            ["shotori", "--no-config", "--theme", "shotori-dark", "gui"],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(0.75)

        # 3. Hover right window briefly to showcase Sway IPC window snap, then drag selection on left code window
        stage.pilot.move_to(960, 260, duration=0.45, arc=-30)
        time.sleep(0.3)
        stage.pilot.drag(52, 86, 766, 515, move_duration=0.45, drag_duration=0.65)
        time.sleep(0.35)

        # 4. Arm Rectangle (R) and frame the highlighted line in stitch.rs
        stage.pilot.key_char("r")
        time.sleep(0.18)
        stage.pilot.drag(95, 194, 650, 224, move_duration=0.35, drag_duration=0.45)
        time.sleep(0.25)

        # 5. Arm Arrow (A) and point to the highlighted confidence check
        stage.pilot.key_char("a")
        time.sleep(0.18)
        stage.pilot.drag(605, 310, 485, 226, move_duration=0.32, drag_duration=0.42)
        time.sleep(0.25)

        # 6. Arm Sequence Badge (N) and drop badges 1 & 2
        stage.pilot.key_char("n")
        time.sleep(0.18)
        stage.pilot.click(625, 322)
        time.sleep(0.22)
        stage.pilot.click(230, 392)
        time.sleep(0.3)

        # 7. Arm Select (V) and drag-reposition the arrow (post-editable annotation showcase!)
        stage.pilot.key_char("v")
        time.sleep(0.18)
        stage.pilot.drag(545, 268, 515, 286, move_duration=0.3, drag_duration=0.45)
        time.sleep(0.35)

        # 8. Move cursor gracefully away and hold the hero frame
        stage.pilot.move_to(700, 460, duration=0.4, arc=18)
        time.sleep(1.0)
    finally:
        stage.stop_recording(rec)
        if sh is not None:
            stage.pilot.key("Escape")
            time.sleep(0.2)
            stage.kill_shotori(sh)

    stage.transcode_web_video(raw_mp4, MEDIA_OUT / "hero-workflow", width=1600, trim_start=0.2, poster_time=9.4)


def scene_long_capture(stage: DemoStage) -> None:
    """V2: Live Long-Capture with manual smooth scroll & 254px side stitched preview."""
    assert stage.pilot is not None
    log("=== Scene: long-capture (V2 workflow video) ===")
    stage.set_wallpaper(light=False)
    stage.reset_code_scroll()
    stage.pilot.warp(410, 350)
    time.sleep(0.3)

    raw_mp4 = stage.tmpdir / "long-capture-raw.mp4"
    rec = stage.start_recording(raw_mp4, fps=60)
    sh = None
    try:
        sh = subprocess.Popen(
            ["shotori", "--no-config", "--theme", "shotori-dark", "gui", "-r", "56,92,708,548"],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(0.85)
        stage.pilot.move_to(410, 360, duration=0.3)
        time.sleep(0.2)

        # Trigger Long Screenshot (Ctrl+L)
        stage.pilot.key_char("l", modifiers=("ctrl",))
        time.sleep(0.9)

        # Scroll naturally in 4 smooth waves so the 254px stitched side preview grows live
        for _ in range(4):
            stage.pilot.scroll(steps=6, delta_per_step=24.0, interval=0.07)
            time.sleep(0.55)

        time.sleep(0.9)
    finally:
        stage.stop_recording(rec)
        if sh is not None:
            stage.pilot.key("Escape")
            time.sleep(0.25)
            stage.kill_shotori(sh)

    stage.transcode_web_video(raw_mp4, MEDIA_OUT / "long-capture", width=1600, trim_start=0.2, poster_time=4.5)


def scene_pin(stage: DemoStage) -> None:
    """V3: Floating Pin — detach card via Ctrl+P, drag over editor, zoom with scroll wheel."""
    assert stage.pilot is not None
    log("=== Scene: pin (V3 workflow video) ===")
    stage.set_wallpaper(light=False)
    stage.reset_code_scroll()
    stage.pilot.warp(980, 520)
    time.sleep(0.25)

    raw_mp4 = stage.tmpdir / "pin-raw.mp4"
    rec = stage.start_recording(raw_mp4, fps=60)
    sh = None
    try:
        sh = subprocess.Popen(
            ["shotori", "--no-config", "--theme", "shotori-dark", "gui", "-r", "816,448,408,195"],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(0.85)
        stage.pilot.move_to(1020, 540, duration=0.3)
        time.sleep(0.2)

        # Float as Pin (Ctrl+P)
        stage.pilot.key_char("p", modifiers=("ctrl",))
        time.sleep(0.85)

        # Drag the floating pin over the left editor window
        stage.pilot.drag(1010, 540, 520, 390, move_duration=0.3, drag_duration=0.75)
        time.sleep(0.35)

        # Smoothly zoom larger then slightly back with mouse wheel
        stage.pilot.scroll(steps=5, delta_per_step=-15.0, interval=0.08, discrete_per_step=1)
        time.sleep(0.45)
        stage.pilot.scroll(steps=2, delta_per_step=15.0, interval=0.09, discrete_per_step=1)
        time.sleep(0.85)
    finally:
        stage.stop_recording(rec)
        stage.kill_shotori(sh)

    stage.transcode_web_video(raw_mp4, MEDIA_OUT / "floating-pin", width=1600, trim_start=0.2, poster_time=3.2)


def scene_ocr_qr(stage: DemoStage) -> None:
    """V4: Interactive selection of QR card + OCR card showcasing Ctrl+Q & Ctrl+O."""
    assert stage.pilot is not None
    log("=== Scene: ocr-qr (V4 workflow video) ===")
    stage.set_wallpaper(light=False)
    stage.pilot.warp(980, 340)
    time.sleep(0.25)

    raw_mp4 = stage.tmpdir / "ocr-qr-raw.mp4"
    rec = stage.start_recording(raw_mp4, fps=60)
    sh = None
    try:
        # Part A: Select & scan QR code card
        sh = subprocess.Popen(
            ["shotori", "--no-config", "--theme", "shotori-dark", "gui"],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(0.75)
        stage.pilot.drag(816, 246, 1224, 434, move_duration=0.35, drag_duration=0.55)
        time.sleep(0.4)
        stage.pilot.move_to(960, 340, duration=0.25)
        time.sleep(0.2)
        stage.pilot.key_char("q", modifiers=("ctrl",))
        time.sleep(1.3)
        stage.kill_shotori(sh)

        # Part B: Select & recognize bilingual OCR card
        sh = subprocess.Popen(
            ["shotori", "--no-config", "--theme", "shotori-dark", "gui"],
            env=stage.env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(0.75)
        stage.pilot.drag(816, 96, 1224, 236, move_duration=0.35, drag_duration=0.55)
        time.sleep(0.45)
        stage.pilot.key_char("o", modifiers=("ctrl",))
        time.sleep(1.5)
    finally:
        stage.stop_recording(rec)
        stage.kill_shotori(sh)

    stage.transcode_web_video(raw_mp4, MEDIA_OUT / "ocr-and-qr", width=1600, trim_start=0.2, poster_time=2.2)


def generate_og_image() -> None:
    """S4: Composite a crisp 1200x630 (<200KB) social preview image from hero-workflow-poster.webp."""
    log("=== Scene: og (1200x630 social preview) ===")
    poster_path = MEDIA_OUT / "hero-workflow-poster.webp"
    if not poster_path.exists():
        poster_path = MEDIA_OUT / "themes" / "shotori-dark.webp"
    if not poster_path.exists():
        raise RuntimeError("Run hero or themes scene before generating OG image")

    W, H = 1200, 630
    # Smooth gradient backdrop rendered cleanly via RGB pixels + Lanczos upscale
    gw, gh = W // 4, H // 4
    bg = Image.new("RGB", (gw, gh))
    bpx = bg.load()
    assert bpx is not None
    for y in range(gh):
        ny = y / (gh - 1)
        for x in range(gw):
            nx = x / (gw - 1)
            d1 = math.hypot((nx - 0.18) * 1.1, (ny - 0.22) * 1.4)
            ember = max(0.0, 1.0 - d1 / 0.72) ** 2.4
            d2 = math.hypot((nx - 0.85) * 1.2, (ny - 0.85) * 1.3)
            indigo = max(0.0, 1.0 - d2 / 0.85) ** 2.0
            r = 9 + 7 * ny + 48 * ember + 8 * indigo
            g = 10 + 8 * ny + 20 * ember + 12 * indigo
            b = 15 + 14 * ny + 8 * ember + 36 * indigo
            bpx[x, y] = (int(min(255, r)), int(min(255, g)), int(min(255, b)))
    canvas = bg.resize((W, H), Image.Resampling.BICUBIC).convert("RGBA")

    # Subtle alpha-composited optical grid
    grid_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(grid_layer)
    for x in range(0, W, 48):
        gdraw.line([(x, 0), (x, H)], fill=(255, 255, 255, 11), width=1)
    for y in range(0, H, 48):
        gdraw.line([(0, y), (W, y)], fill=(255, 255, 255, 11), width=1)
    canvas = Image.alpha_composite(canvas, grid_layer)
    draw = ImageDraw.Draw(canvas)

    # Load fonts with safe fallbacks
    def load_font(paths: List[str], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
        for p in paths:
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
        return ImageFont.load_default()

    bold_candidates = [
        "/usr/share/fonts/noto/NotoSans-Bold.ttf",
        "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/inter/Inter-Bold.ttf",
    ]
    reg_candidates = [
        "/usr/share/fonts/noto/NotoSans-Regular.ttf",
        "/usr/share/fonts/TTF/DejaVuSans.ttf",
    ]
    mono_candidates = [
        "/usr/share/fonts/TTF/JetBrainsMono-Medium.ttf",
        "/usr/share/fonts/TTF/DejaVuSansMono.ttf",
    ]

    f_badge = load_font(mono_candidates, 17)
    f_title = load_font(bold_candidates, 54)
    f_sub = load_font(reg_candidates, 22)
    f_pill = load_font(mono_candidates, 15)

    # Logo icon on top-left
    logo_path = REPO_ROOT / "public" / "shotori-512.png"
    if logo_path.exists():
        with Image.open(logo_path).convert("RGBA") as logo:
            logo_sm = logo.resize((48, 48), Image.Resampling.LANCZOS)
            canvas.alpha_composite(logo_sm, (56, 54))

    draw.text((118, 62), "Shotori", font=load_font(bold_candidates, 30), fill=(246, 247, 251, 255))
    draw.rounded_rectangle([244, 65, 342, 95], radius=15, fill=(58, 40, 35, 230), outline=(255, 106, 0, 140), width=1)
    draw.text((261, 70), "v0.19.1", font=f_badge, fill=(255, 138, 58, 255))

    draw.text((56, 142), "Freeze the desktop.", font=f_title, fill=(255, 255, 255, 255))
    draw.text((56, 208), "Route every pixel", font=f_title, fill=(255, 118, 24, 255))
    draw.text((56, 274), "locally.", font=f_title, fill=(255, 148, 72, 255))

    draw.text((56, 362), "Wayland-native screenshot instrument", font=f_sub, fill=(178, 184, 204, 255))
    draw.text((56, 394), "for niri, Hyprland, sway & wlroots.", font=f_sub, fill=(150, 156, 178, 255))

    pills = ["14 Editable Tools", "Live Long-Capture", "Floating Pins", "Offline OCR & QR"]
    px_cur, py_cur = 56, 464
    for i, label in enumerate(pills):
        bw = 196 if i % 2 == 0 else 188
        rx = px_cur if i % 2 == 0 else px_cur + 208
        ry = py_cur + (i // 2) * 44
        draw.rounded_rectangle([rx, ry, rx + bw, ry + 34], radius=8, fill=(22, 26, 38, 240), outline=(255, 255, 255, 34), width=1)
        draw.text((rx + 14, ry + 8), label, font=f_pill, fill=(224, 228, 242, 255))

    draw.text((56, 574), "shotori.mengh04.top  ·  Rust + gpui-kit  ·  MIT License", font=f_pill, fill=(124, 130, 154, 255))

    # Right side: framed real Shotori screenshot slightly cropped & elevated
    with Image.open(poster_path).convert("RGBA") as shot:
        # Crop cleanly around the left code window + toolbar so UI details pop
        sw, sh = shot.size
        crop = shot.crop((0, 0, int(sw * 0.72), sh))
        target_w = 640
        target_h = int(round(crop.height * (target_w / crop.width)))
        shot_resized = crop.resize((target_w, target_h), Image.Resampling.LANCZOS)

        # Rounded mask
        mask = Image.new("L", (target_w, target_h), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, target_w, target_h], radius=16, fill=255)
        framed = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        framed.paste(shot_resized, (0, 0), mask)

        ox, oy = 590, (H - target_h) // 2 + 12
        # Soft drop border
        draw.rounded_rectangle(
            [ox - 2, oy - 2, ox + target_w + 2, oy + target_h + 2],
            radius=18,
            fill=(0, 0, 0, 120),
            outline=(255, 106, 0, 115),
            width=2,
        )
        canvas.alpha_composite(framed, (ox, oy))

    og_out = REPO_ROOT / "public" / "og-preview.png"
    # Save quantized high-quality PNG to stay crisp & lightweight (<250KB)
    rgb = canvas.convert("RGB")
    rgb.save(og_out, "PNG", optimize=True)
    log(f"Exported OG preview -> {og_out.relative_to(REPO_ROOT)} ({og_out.stat().st_size // 1024}KB)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Shotori Automated Headless Wayland Demo Studio")
    parser.add_argument(
        "--scene",
        default="mvp",
        choices=["mvp", "all", "expand", "videos", "workflows", "themes", "settings", "hero", "annotations", "long-capture", "pin", "ocr-qr", "og"],
        help="Which recording scene(s) to run (default: mvp = themes + settings + hero)",
    )
    args = parser.parse_args()

    MEDIA_OUT.mkdir(parents=True, exist_ok=True)

    if args.scene == "og":
        generate_og_image()
        return 0

    with tempfile.TemporaryDirectory(prefix="shotori-studio-") as td:
        stage = DemoStage(Path(td))
        try:
            stage.start()
            if args.scene == "mvp":
                scene_themes(stage)
                scene_settings(stage)
                scene_hero(stage)
                generate_og_image()
            elif args.scene == "expand":
                scene_themes(stage)
                scene_settings(stage)
                scene_annotations(stage)
            elif args.scene == "videos":
                scene_hero(stage)
                scene_annotations(stage)
                scene_long_capture(stage)
                scene_pin(stage)
                scene_ocr_qr(stage)
                generate_og_image()
            elif args.scene == "workflows":
                scene_annotations(stage)
                scene_long_capture(stage)
                scene_pin(stage)
                scene_ocr_qr(stage)
                generate_og_image()
            elif args.scene == "all":
                scene_themes(stage)
                scene_settings(stage)
                scene_hero(stage)
                scene_annotations(stage)
                scene_long_capture(stage)
                scene_pin(stage)
                scene_ocr_qr(stage)
                generate_og_image()
            elif args.scene == "themes":
                scene_themes(stage)
            elif args.scene == "settings":
                scene_settings(stage)
            elif args.scene == "hero":
                scene_hero(stage)
            elif args.scene == "annotations":
                scene_annotations(stage)
            elif args.scene == "long-capture":
                scene_long_capture(stage)
            elif args.scene == "pin":
                scene_pin(stage)
            elif args.scene == "ocr-qr":
                scene_ocr_qr(stage)
        finally:
            stage.close()

    log("Done! All requested assets exported to public/media/.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
