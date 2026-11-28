import React, { useState } from 'react';
import type { Locale } from '../../lib/docs-nav';

interface InstallOption {
  id: string;
  label: string;
  hint: { en: string; 'zh-cn': string };
  command: string;
  link?: { href: string; text: { en: string; 'zh-cn': string } };
}

const OPTIONS: InstallOption[] = [
  {
    id: 'aur',
    label: 'AUR',
    hint: { en: 'Arch Linux prebuilt binary + desktop entry', 'zh-cn': 'Arch Linux 预编译包（自动装桌面入口）' },
    command: 'paru -S shotori',
  },
  {
    id: 'cargo',
    label: 'Cargo',
    hint: { en: 'Build & strip from crates.io (Rust 2024)', 'zh-cn': '从 crates.io 编译安装（自动 strip）' },
    command: 'cargo install shotori',
  },
  {
    id: 'niri',
    label: 'niri',
    hint: { en: '~/.config/niri/config.kdl keybind', 'zh-cn': '写入 ~/.config/niri/config.kdl' },
    command: 'Mod+Shift+S { spawn "shotori"; }',
  },
  {
    id: 'hyprland',
    label: 'Hyprland',
    hint: { en: '~/.config/hypr/hyprland.conf keybind', 'zh-cn': '写入 ~/.config/hypr/hyprland.conf' },
    command: 'bind = SUPER SHIFT, S, exec, shotori',
  },
  {
    id: 'sway',
    label: 'sway',
    hint: { en: '~/.config/sway/config keybind', 'zh-cn': '写入 ~/.config/sway/config' },
    command: 'bindsym $mod+Shift+s exec shotori',
  },
];

export default function InstallBar({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);

  const current = OPTIONS[selected];
  const isZh = locale === 'zh-cn';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-secure context
    }
  };

  return (
    <div
      id="install"
      className="scroll-mt-24 w-full max-w-2xl rounded-2xl border border-white/12 bg-[#11141e]/95 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 px-2 pb-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {OPTIONS.map((opt, idx) => {
            const active = idx === selected;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelected(idx);
                  setCopied(false);
                }}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                  active
                    ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/45 font-medium'
                    : 'text-[#8c92a7] hover:text-white border border-transparent hover:bg-white/5'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <span className="hidden sm:inline text-[11px] text-[#7c8299] truncate">
          {current.hint[locale]}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 px-3.5 py-3">
        <div className="flex items-center gap-2.5 overflow-x-auto font-mono text-[13px] text-[#eef0f7]">
          <span className="select-none text-[#ff6a00]">$</span>
          <code className="whitespace-nowrap">{current.command}</code>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1b1f2e] px-3 py-1.5 font-mono text-xs text-[#d6dae8] transition hover:border-[#ff6a00]/50 hover:bg-[#24293b] hover:text-white cursor-pointer"
        >
          {copied ? (
            <>
              <svg className="h-3.5 w-3.5 text-[#40C878]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span className="text-[#40C878]">{isZh ? '已复制' : 'Copied'}</span>
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5 text-[#9ca1b4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="14" height="14" x="8" y="8" rx="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
              <span>{isZh ? '复制' : 'Copy'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
