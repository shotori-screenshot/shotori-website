import React, { useState } from 'react';
import type { Locale } from '../../lib/docs-nav';
import { ANNOTATION_SWATCHES, BUILTIN_THEMES } from '../../lib/themes';
import { ToolbarIcon, type ToolbarIconId } from './ShotoriIcons';

const PREVIEW_TOOLS: ToolbarIconId[] = [
  'select',
  'rectangle',
  'ellipse',
  'arrow',
  'number',
  'pencil',
  'highlighter',
  'mosaic',
  'eraser',
  'text',
];

export default function ThemeStudio({ locale }: { locale: Locale }) {
  const isZh = locale === 'zh-cn';
  const [selectedId, setSelectedId] = useState('shotori-dark');
  const [copied, setCopied] = useState(false);

  const theme = BUILTIN_THEMES.find((t) => t.id === selectedId) ?? BUILTIN_THEMES[0];

  const tomlSnippet = `# ~/.config/shotori/theme.toml
base = "${theme.id}"

# Optional single-field overrides (adapt_accent keeps WCAG >= 4.5:1):
# accent = "${theme.accent}"
# dim_opacity = ${theme.dimOpacity}`;

  const copyToml = async () => {
    try {
      await navigator.clipboard.writeText(tomlSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-white/10 bg-[#11131b] p-5 sm:p-7 shadow-2xl">
      {/* Left: 16 Built-in Palette Selector */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[#ff8533]">
            {isZh ? '16+ 内置主题预设' : '16+ Built-In Palettes'}
          </span>
          <h3 className="mt-1.5 text-xl font-semibold text-white">
            {isZh ? '与你的 Wayland 桌面配色浑然一体' : 'Matches your rice out of the box.'}
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#9ca1b4]">
            {isZh
              ? '通过 shotori --theme <NAME> 或 ~/.config/shotori/theme.toml 一键切换完整色彩系统，单字段覆写自动重新计算选中态混色与 WCAG 4.5:1 对比度。'
              : 'Switch complete surface ramps via shotori --theme <NAME> or ~/.config/shotori/theme.toml. Single-key overrides automatically derive selected tints and enforce 4.5:1 WCAG contrast.'}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-1.5 max-h-[290px] overflow-y-auto pr-1">
            {BUILTIN_THEMES.map((item) => {
              const active = item.id === theme.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                    active
                      ? 'bg-[#252024] border border-[#ff6a00]/60 text-white'
                      : 'bg-[#161924] border border-white/6 text-[#b9bfd4] hover:border-white/18 hover:text-white'
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full ring-1 ring-white/25"
                    style={{
                      background: `linear-gradient(135deg, ${item.toolbarBg} 45%, ${item.accent} 45%)`,
                    }}
                  />
                  <span className="truncate font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live TOML Config Block */}
        <div className="rounded-xl border border-white/8 bg-[#0b0d14] p-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/8">
            <span className="font-mono text-[11px] text-[#8d92a8]">~/.config/shotori/theme.toml</span>
            <button
              type="button"
              onClick={copyToml}
              className="font-mono text-[11px] text-[#ff8533] hover:underline cursor-pointer"
            >
              {copied ? (isZh ? '✓ 已复制' : '✓ Copied') : isZh ? '复制配置' : 'Copy TOML'}
            </button>
          </div>
          <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-[#cfd4e4]">
            {tomlSnippet}
          </pre>
        </div>
      </div>

      {/* Right: Live GPUI Overlay Surface Preview */}
      <div className="lg:col-span-7 rounded-xl border border-white/10 overflow-hidden relative min-h-[360px] flex flex-col justify-between p-5 sm:p-7 bg-gradient-to-br from-[#1b2238] via-[#151a2c] to-[#23192d]">
        {/* Dim Wash from Theme */}
        <div
          className="pointer-events-none absolute inset-0 transition-colors duration-200"
          style={{ backgroundColor: theme.dimColor, opacity: theme.dimOpacity * 0.65 }}
        />

        {/* Top Info Chip (chip_bg + hint_text + accent) */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-xs shadow-lg transition-colors duration-200"
            style={{
              backgroundColor: theme.chipBg,
              color: theme.btnText,
              border: `1px solid ${theme.toolbarBorder}`,
            }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: theme.accent }}
            />
            <span>shotori --theme {theme.id}</span>
          </div>

          <span
            className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold shadow"
            style={{
              backgroundColor: theme.accent,
              color: theme.isDark ? '#0b0c10' : '#ffffff',
            }}
          >
            720 × 440
          </span>
        </div>

        {/* Center Mock Selection + Floating Pin */}
        <div className="relative z-10 my-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div
            className="sm:col-span-8 rounded-lg bg-[#0f1320]/95 p-4 shadow-2xl transition-colors duration-200"
            style={{ border: `2px solid ${theme.accent}` }}
          >
            <div className="font-mono text-[11px] text-[#7c849e]">// Active selection region</div>
            <div className="mt-1.5 font-mono text-xs sm:text-sm text-[#eef1fa]">
              toolbar_bg = <span style={{ color: theme.accent }}>&quot;{theme.toolbarBg}&quot;</span>
            </div>
            <div className="font-mono text-xs sm:text-sm text-[#eef1fa]">
              accent = <span style={{ color: theme.accent }}>&quot;{theme.accent}&quot;</span>
            </div>
            <div className="mt-2 font-mono text-[11px] text-[#9ca3bc]">
              {theme.isDark ? 'Dark shell mode · WCAG >= 4.5:1' : 'Light shell mode · WCAG >= 4.5:1'}
            </div>
          </div>

          <div
            className="sm:col-span-4 rounded-lg bg-[#141826]/95 p-3 shadow-xl transition-colors duration-200"
            style={{ border: `1.5px solid ${theme.pinBorder}` }}
          >
            <div className="flex items-center gap-1.5 font-mono text-[11px]" style={{ color: theme.accent }}>
              <ToolbarIcon id="pin" size={12} />
              <span>pin_border</span>
            </div>
            <p className="mt-1 text-[11px] text-[#b8bfd4]">
              {isZh ? '贴图边框自动跟随主题强调色' : 'Pin frame auto-tints with active accent'}
            </p>
          </div>
        </div>

        {/* Bottom Authentic 2-Row GPUI Toolbar in Active Theme */}
        <div className="relative z-10 flex flex-col items-start gap-1.5">
          <div
            className="flex flex-wrap items-center gap-0.5 rounded-lg px-1.5 py-1 shadow-2xl transition-colors duration-200"
            style={{
              backgroundColor: theme.toolbarBg,
              border: `1px solid ${theme.toolbarBorder}`,
              color: theme.toolbarText,
            }}
          >
            {PREVIEW_TOOLS.map((iconId) => {
              const isSelected = iconId === 'pencil';
              return (
                <div
                  key={iconId}
                  className="flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-200"
                  style={
                    isSelected
                      ? {
                          backgroundColor: theme.toolbarSelected,
                          color: theme.accent,
                          boxShadow: `inset 0 0 0 1px ${theme.accent}`,
                        }
                      : undefined
                  }
                >
                  <ToolbarIcon id={iconId} size={15} />
                </div>
              );
            })}
            <div
              className="mx-1 h-4 w-px"
              style={{ backgroundColor: theme.toolbarBorder }}
            />
            {(['ocr', 'qr', 'pin', 'scroll', 'save', 'copy'] as ToolbarIconId[]).map((id) => (
              <div key={id} className="flex h-7 w-7 items-center justify-center rounded-md">
                <ToolbarIcon id={id} size={15} />
              </div>
            ))}
          </div>

          {/* Sub-row: Slider + 7 Swatches */}
          <div
            className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 shadow-xl transition-colors duration-200"
            style={{
              backgroundColor: theme.toolbarBg,
              border: `1px solid ${theme.toolbarBorder}`,
              color: theme.toolbarText,
            }}
          >
            <div className="h-1 w-16 rounded-full bg-black/20 overflow-hidden">
              <div className="h-full w-1/2 rounded-full" style={{ backgroundColor: theme.accent }} />
            </div>
            <span className="font-mono text-[11px]">3</span>
            <div className="h-3.5 w-px" style={{ backgroundColor: theme.toolbarBorder }} />
            <div className="flex items-center gap-1">
              {ANNOTATION_SWATCHES.map((hex, i) => (
                <span
                  key={hex}
                  className="h-4 w-4 rounded-[4px]"
                  style={{
                    backgroundColor: hex,
                    border: `1px solid ${theme.swatchBorder}`,
                    boxShadow: i === 0 ? `0 0 0 1.5px ${theme.accent}` : undefined,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
