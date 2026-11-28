#!/usr/bin/env python3
"""
Zero-dependency Wayland virtual pointer & input driver for automated demos.

Speaks the Wayland wire protocol directly over $XDG_RUNTIME_DIR/$WAYLAND_DISPLAY
using `zwlr_virtual_pointer_manager_v1` (supported natively by Sway / wlroots)
and invokes `wtype` for keyboard shortcuts on the same isolated Wayland display.

Never touches /dev/uinput, never needs root, and never interferes with your real
desktop session when pointed at a headless Sway instance.
"""

from __future__ import annotations

import math
import os
import socket
import struct
import subprocess
import time
from typing import Dict, Optional, Tuple

BTN_LEFT = 0x110   # 272
BTN_RIGHT = 0x111  # 273
BTN_MIDDLE = 0x112 # 274

STATE_RELEASED = 0
STATE_PRESSED = 1

AXIS_VERTICAL = 0
AXIS_HORIZONTAL = 1

AXIS_SOURCE_WHEEL = 0
AXIS_SOURCE_CONTINUOUS = 2


def _pack_string(s: str) -> bytes:
    raw = s.encode("utf-8") + b"\x00"
    pad = (4 - (len(raw) % 4)) % 4
    return struct.pack("<I", len(raw)) + raw + (b"\x00" * pad)


def _wl_fixed(val: float) -> int:
    return int(round(val * 256.0))


def _ease_in_out_cubic(t: float) -> float:
    if t <= 0.0:
        return 0.0
    if t >= 1.0:
        return 1.0
    if t < 0.5:
        return 4.0 * t * t * t
    return 1.0 - math.pow(-2.0 * t + 2.0, 3.0) / 2.0


def _ease_out_quart(t: float) -> float:
    if t <= 0.0:
        return 0.0
    if t >= 1.0:
        return 1.0
    return 1.0 - math.pow(1.0 - t, 4.0)


class WaylandError(RuntimeError):
    pass


class WayPilot:
    """Persistent zwlr-virtual-pointer client bound to an isolated WAYLAND_DISPLAY."""

    def __init__(
        self,
        width: int,
        height: int,
        wayland_display: Optional[str] = None,
        xdg_runtime_dir: Optional[str] = None,
    ) -> None:
        self.width = int(width)
        self.height = int(height)
        self.wayland_display = wayland_display or os.environ.get("WAYLAND_DISPLAY", "")
        self.xdg_runtime_dir = xdg_runtime_dir or os.environ.get("XDG_RUNTIME_DIR", "")
        if not self.wayland_display:
            raise WaylandError("WAYLAND_DISPLAY is not set")

        if os.path.isabs(self.wayland_display):
            sock_path = self.wayland_display
        else:
            sock_path = os.path.join(self.xdg_runtime_dir, self.wayland_display)

        self._sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        self._sock.connect(sock_path)
        self._buf = bytearray()
        self._next_id = 2
        self._globals: Dict[str, Tuple[int, int]] = {}
        self._done_callbacks: set[int] = set()
        self._t0 = time.monotonic()

        self.x = float(width) * 0.5
        self.y = float(height) * 0.5

        # 1. Discover globals via wl_display.get_registry
        self._registry_id = self._alloc_id()
        self._send(1, 1, struct.pack("<I", self._registry_id))
        self.roundtrip()

        if "zwlr_virtual_pointer_manager_v1" not in self._globals:
            raise WaylandError(
                "Compositor does not expose zwlr_virtual_pointer_manager_v1 "
                f"(found {len(self._globals)} globals)"
            )

        mgr_name, mgr_ver = self._globals["zwlr_virtual_pointer_manager_v1"]
        bind_ver = min(mgr_ver, 2)
        self._mgr_id = self._alloc_id()
        # wl_registry.bind(name, interface_str, version, new_id)
        self._send(
            self._registry_id,
            0,
            struct.pack("<I", mgr_name)
            + _pack_string("zwlr_virtual_pointer_manager_v1")
            + struct.pack("<II", bind_ver, self._mgr_id),
        )

        # Create virtual pointer with null seat (0)
        self._vptr_id = self._alloc_id()
        self._send(self._mgr_id, 0, struct.pack("<II", 0, self._vptr_id))
        self.roundtrip()

    def _alloc_id(self) -> int:
        obj_id = self._next_id
        self._next_id += 1
        return obj_id

    def _now_ms(self) -> int:
        return int((time.monotonic() - self._t0) * 1000.0) & 0xFFFFFFFF

    def _send(self, obj_id: int, opcode: int, payload: bytes = b"") -> None:
        size = 8 + len(payload)
        header = struct.pack("<II", obj_id, (size << 16) | opcode)
        self._sock.sendall(header + payload)

    def _recv_some(self) -> None:
        chunk = self._sock.recv(4096)
        if not chunk:
            raise WaylandError("Wayland compositor closed connection")
        self._buf.extend(chunk)

    def _dispatch_buffered(self) -> None:
        while len(self._buf) >= 8:
            obj_id, size_op = struct.unpack_from("<II", self._buf, 0)
            size = size_op >> 16
            opcode = size_op & 0xFFFF
            if size < 8:
                raise WaylandError(f"Invalid Wayland message size {size}")
            if len(self._buf) < size:
                break
            payload = bytes(self._buf[8:size])
            del self._buf[:size]
            self._handle_event(obj_id, opcode, payload)

    def _handle_event(self, obj_id: int, opcode: int, payload: bytes) -> None:
        if obj_id == 1:
            if opcode == 0:  # wl_display.error
                err_obj, code, str_len = struct.unpack_from("<III", payload, 0)
                msg = payload[12 : 12 + max(0, str_len - 1)].decode("utf-8", errors="replace")
                raise WaylandError(f"wl_display error on obj {err_obj} (code {code}): {msg}")
            # opcode 1 = delete_id (ignore)
        elif obj_id == self._registry_id:
            if opcode == 0:  # wl_registry.global
                name, str_len = struct.unpack_from("<II", payload, 0)
                iface = payload[8 : 8 + max(0, str_len - 1)].decode("utf-8", errors="replace")
                pad = (4 - (str_len % 4)) % 4
                ver_off = 8 + str_len + pad
                (version,) = struct.unpack_from("<I", payload, ver_off)
                self._globals[iface] = (name, version)
        elif opcode == 0:
            # wl_callback.done
            self._done_callbacks.add(obj_id)

    def roundtrip(self) -> None:
        cb_id = self._alloc_id()
        self._send(1, 0, struct.pack("<I", cb_id))
        while cb_id not in self._done_callbacks:
            self._recv_some()
            self._dispatch_buffered()
        self._done_callbacks.discard(cb_id)

    def close(self) -> None:
        try:
            self._send(self._vptr_id, 8)  # destroy virtual pointer
            self._send(self._mgr_id, 1)   # destroy manager
            self.roundtrip()
        except Exception:
            pass
        finally:
            self._sock.close()

    # ---- Low-level pointer events ----

    def _emit_motion_abs(self, x: float, y: float) -> None:
        scale = 10
        x_clamped = max(0.0, min(float(self.width), x))
        y_clamped = max(0.0, min(float(self.height), y))
        self.x = x_clamped
        self.y = y_clamped
        self._send(
            self._vptr_id,
            1,  # motion_absolute
            struct.pack(
                "<IIIII",
                self._now_ms(),
                int(round(x_clamped * scale)),
                int(round(y_clamped * scale)),
                self.width * scale,
                self.height * scale,
            ),
        )
        self._send(self._vptr_id, 4)  # frame

    def _emit_button(self, button: int, state: int) -> None:
        self._send(
            self._vptr_id,
            2,  # button
            struct.pack("<III", self._now_ms(), button, state),
        )
        self._send(self._vptr_id, 4)  # frame

    # ---- High-level smooth choreography primitives ----

    def warp(self, x: float, y: float) -> None:
        self._emit_motion_abs(x, y)
        self.roundtrip()

    def move_to(
        self,
        x: float,
        y: float,
        duration: float = 0.45,
        fps: int = 60,
        arc: float = 0.0,
    ) -> None:
        """Smoothly glide cursor from current (x, y) to target with cubic easing.

        Optional `arc` offsets the midpoint perpendicularly (in px) for a natural hand curve.
        """
        x0, y0 = self.x, self.y
        steps = max(2, int(round(duration * fps)))
        dx, dy = x - x0, y - y0
        dist = math.hypot(dx, dy)
        nx, ny = (-dy / dist, dx / dist) if dist > 1e-3 else (0.0, 0.0)

        start = time.monotonic()
        for i in range(1, steps + 1):
            t = i / steps
            e = _ease_in_out_cubic(t)
            bend = math.sin(math.pi * e) * arc
            cx = x0 + dx * e + nx * bend
            cy = y0 + dy * e + ny * bend
            self._emit_motion_abs(cx, cy)
            target_t = start + (duration * i / steps)
            rem = target_t - time.monotonic()
            if rem > 0:
                time.sleep(rem)
        self.roundtrip()

    def click(self, x: Optional[float] = None, y: Optional[float] = None, button: int = BTN_LEFT, hold: float = 0.05) -> None:
        if x is not None and y is not None:
            self.move_to(x, y, duration=0.35)
        self._emit_button(button, STATE_PRESSED)
        self.roundtrip()
        time.sleep(hold)
        self._emit_button(button, STATE_RELEASED)
        self.roundtrip()

    def double_click(self, x: Optional[float] = None, y: Optional[float] = None) -> None:
        if x is not None and y is not None:
            self.move_to(x, y, duration=0.35)
        self.click(hold=0.04)
        time.sleep(0.06)
        self.click(hold=0.04)

    def drag(
        self,
        x1: float,
        y1: float,
        x2: float,
        y2: float,
        move_duration: float = 0.35,
        drag_duration: float = 0.55,
        button: int = BTN_LEFT,
        pause_before: float = 0.06,
        pause_after: float = 0.08,
    ) -> None:
        self.move_to(x1, y1, duration=move_duration)
        time.sleep(pause_before)
        self._emit_button(button, STATE_PRESSED)
        self.roundtrip()
        time.sleep(0.04)
        self.move_to(x2, y2, duration=drag_duration)
        time.sleep(pause_after)
        self._emit_button(button, STATE_RELEASED)
        self.roundtrip()

    def scroll(
        self,
        steps: int = 8,
        delta_per_step: float = 15.0,
        interval: float = 0.06,
        axis: int = AXIS_VERTICAL,
        discrete_per_step: int = 1,
    ) -> None:
        """Emit smooth mouse wheel scroll ticks (positive = scroll down)."""
        sign = 1 if delta_per_step >= 0 else -1
        for _ in range(steps):
            self._send(self._vptr_id, 5, struct.pack("<I", AXIS_SOURCE_WHEEL))
            self._send(
                self._vptr_id,
                7,  # axis_discrete
                struct.pack(
                    "<IIii",
                    self._now_ms(),
                    axis,
                    _wl_fixed(delta_per_step),
                    discrete_per_step * sign,
                ),
            )
            self._send(self._vptr_id, 4)  # frame
            self.roundtrip()
            time.sleep(interval)

    def scroll_smooth(
        self,
        total_delta: float = 420.0,
        duration: float = 1.2,
        fps: int = 30,
        axis: int = AXIS_VERTICAL,
    ) -> None:
        """Emit continuous smooth scroll deltas (ideal for Live Long-Capture demos)."""
        steps = max(2, int(round(duration * fps)))
        prev = 0.0
        start = time.monotonic()
        for i in range(1, steps + 1):
            cur = total_delta * _ease_out_quart(i / steps)
            delta = cur - prev
            prev = cur
            if abs(delta) > 0.01:
                self._send(self._vptr_id, 5, struct.pack("<I", AXIS_SOURCE_CONTINUOUS))
                self._send(
                    self._vptr_id,
                    3,  # axis
                    struct.pack("<IIi", self._now_ms(), axis, _wl_fixed(delta)),
                )
                self._send(self._vptr_id, 4)  # frame
            target_t = start + (duration * i / steps)
            rem = target_t - time.monotonic()
            if rem > 0:
                time.sleep(rem)
        self._send(self._vptr_id, 6, struct.pack("<II", self._now_ms(), axis))  # axis_stop
        self._send(self._vptr_id, 4)  # frame
        self.roundtrip()

    # ---- Keyboard helper (wtype on same WAYLAND_DISPLAY) ----

    def key(self, key_name: str, modifiers: Tuple[str, ...] = ()) -> None:
        """Press a key / shortcut via wtype on the target WAYLAND_DISPLAY."""
        cmd = ["wtype", "-s", "120"]
        for m in modifiers:
            cmd.extend(["-M", m])
        cmd.extend(["-k", key_name])
        for m in reversed(modifiers):
            cmd.extend(["-m", m])
        cmd.extend(["-s", "80"])
        env = os.environ.copy()
        env["WAYLAND_DISPLAY"] = self.wayland_display
        if self.xdg_runtime_dir:
            env["XDG_RUNTIME_DIR"] = self.xdg_runtime_dir
        subprocess.run(cmd, env=env, check=True)

    def key_char(self, ch: str, modifiers: Tuple[str, ...] = ()) -> None:
        """Press a character key (e.g. 'a', 'l', 'p') with optional modifiers."""
        cmd = ["wtype", "-s", "120"]
        for m in modifiers:
            cmd.extend(["-M", m])
        cmd.extend(["-P", ch, "-p", ch])
        for m in reversed(modifiers):
            cmd.extend(["-m", m])
        cmd.extend(["-s", "80"])
        env = os.environ.copy()
        env["WAYLAND_DISPLAY"] = self.wayland_display
        if self.xdg_runtime_dir:
            env["XDG_RUNTIME_DIR"] = self.xdg_runtime_dir
        subprocess.run(cmd, env=env, check=True)

    def text(self, s: str, delay_ms: int = 25) -> None:
        env = os.environ.copy()
        env["WAYLAND_DISPLAY"] = self.wayland_display
        if self.xdg_runtime_dir:
            env["XDG_RUNTIME_DIR"] = self.xdg_runtime_dir
        subprocess.run(["wtype", "-s", "120", "-d", str(delay_ms), "--", s, "-s", "80"], env=env, check=True)
