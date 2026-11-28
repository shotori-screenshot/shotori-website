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

interface Props {
  locale: Locale;
  base: string;
}

export default function ThemeStudio({ locale, base }: Props) {
  const isZh = locale === 'zh-cn';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;

  const [selectedId, setSelectedId] = useState('shotori-dark');
  const [filter, setFilter] = useState<'all' | 'dark' | 'light'>('all');
  const [previewMode, setPreviewMode] = useState<'capture' | 'tokens'>('capture');
  const [copied, setCopied] = useState(false);

  const visibleThemes = BUILTIN_THEMES.filter((item) => {
    if (filter === 'dark') return item.isDark;
    if (filter === 'light') return !item.isDark;
    return true;
  });

  const theme = BUILTIN_THEMES.find((t) => t.id === selectedId) ?? BUILTIN_THEMES[0];
  const darkCount = BUILTIN_THEMES.filter((t) => t.isDark).length;
  const lightCount = BUILTIN_THEMES.length - darkCount;

  const tomlSnippet = `# ~/.config/shotori/theme.toml
base = "${theme.id}"

# Optional single-field override (auto-enforces WCAG >= 4.5:1):
# accent = "${theme.accent}"`;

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
    <div
      className="relative overflow-hidden rounded-2xl border bg-[#10121b] p-5 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.55)] transition-colors duration-300"
      style={{ borderColor: `${theme.accent}44` }}
    >
      {/* Dynamic Ambient Accent Wash tied to selected theme */}
      <div
        className="pointer-events-none absolute -top-32 right-0 h-80 w-96 rounded-full opacity-20 blur-3xl transition-colors duration-300"
        style={{ backgroundColor: theme.accent }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: All 19 Built-in Palettes */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-white/10 bg-[#141723] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`rounded-md px-2 py-0.5 font-medium transition cursor-pointer ${
                    filter === 'all' ? 'bg-white/12 text-white' : 'text-[#9aa0b6] hover:text-white'
                  }`}
                >
                  {isZh ? `全部 (${BUILTIN_THEMES.length})` : `All (${BUILTIN_THEMES.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('dark')}
                  className={`rounded-md px-2 py-0.5 font-medium transition cursor-pointer ${
                    filter === 'dark' ? 'bg-white/12 text-white' : 'text-[#9aa0b6] hover:text-white'
                  }`}
                >
                  {isZh ? `深色 (${darkCount})` : `Dark (${darkCount})`}
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('light')}
                  className={`rounded-md px-2 py-0.5 font-medium transition cursor-pointer ${
                    filter === 'light' ? 'bg-white/12 text-white' : 'text-[#9aa0b6] hover:text-white'
                  }`}
                >
                  {isZh ? `浅色 (${lightCount})` : `Light (${lightCount})`}
                </button>
              </div>
              <span className="font-mono text-[10.5px] text-[#7f869f]">
                {isZh ? '全部含实机截图' : '100% real captures'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5 max-h-[304px] overflow-y-auto pr-1">
              {visibleThemes.map((item) => {
                const active = item.id === theme.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer"
                    style={
                      active
                        ? {
                            backgroundColor: `${item.accent}1f`,
                            border: `1px solid ${item.accent}88`,
                            color: '#ffffff',
                          }
                        : {
                            backgroundColor: '#151823',
                            border: '1px solid rgba(255,255,255,0.06)',
                            color: '#b7bdd2',
                          }
                    }
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/25"
                      style={{
                        background: `linear-gradient(135deg, ${item.toolbarBg} 45%, ${item.accent} 45%)`,
                      }}
                    />
                    <span className="truncate font-medium flex-1">{item.label}</span>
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
                className="font-mono text-[11px] hover:underline cursor-pointer"
                style={{ color: theme.accent }}
              >
                {copied ? (isZh ? '✓ 已复制' : '✓ Copied') : isZh ? '复制配置' : 'Copy TOML'}
              </button>
            </div>
            <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-[#cfd4e4]">
              {tomlSnippet}
            </pre>
          </div>
        </div>

        {/* Right: Real Captured 2x HiDPI Gallery OR Live Token Surface */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          {/* Preview Mode Toggle Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#e5e9f5]">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              <span>shotori --theme {theme.id}</span>
            </div>

            <div className="inline-flex rounded-lg border border-white/10 bg-[#141723] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPreviewMode('capture')}
                className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                  previewMode === 'capture'
                    ? 'bg-white/12 text-white'
                    : 'text-[#9aa0b6] hover:text-white'
                }`}
              >
                {isZh ? '实机 2× 截图' : 'Real 2× Capture'}
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('tokens')}
                className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                  previewMode === 'tokens'
                    ? 'bg-white/12 text-white'
                    : 'text-[#9aa0b6] hover:text-white'
                }`}
              >
                {isZh ? '色彩 Token 预览' : 'Token Surface'}
              </button>
            </div>
          </div>

          {previewMode === 'capture' ? (
            <div className="flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#0b0d14] shadow-2xl">
              <img
                src={`${cleanBase}${theme.previewImage}`}
                alt={`Shotori ${theme.label} theme real Wayland screenshot`}
                loading="lazy"
                className="block aspect-[16/9] w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className="flex-1 rounded-xl border border-white/10 overflow-hidden relative min-h-[340px] flex flex-col justify-between p-5 sm:p-7 transition-colors duration-200"
              style={{
                background: theme.isDark
                  ? 'linear-gradient(135deg, #161b2c 0%, #101422 55%, #1d1626 100%)'
                  : 'linear-gradient(135deg, #dfe4ee 0%, #eef1f7 55%, #e5e1ec 100%)',
              }}
            >
              <div
                className="pointer-events-none absolute inset-0 transition-colors duration-200"
                style={{ backgroundColor: theme.dimColor, opacity: theme.dimOpacity * 0.52 }}
              />

              {/* Top Info Chip */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-xs shadow-lg"
                  style={{
                    backgroundColor: theme.chipBg,
                    color: theme.btnText,
                    border: `1px solid ${theme.toolbarBorder}`,
                  }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.accent }} />
                  <span>{theme.label}</span>
                </div>

                <span
                  className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold shadow tabular-nums"
                  style={{
                    backgroundColor: theme.accent,
                    color: theme.isDark ? '#0b0c10' : '#ffffff',
                  }}
                >
                  708 × 386
                </span>
              </div>

              {/* Center Mock Selection + Floating Pin */}
              <div className="relative z-10 my-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div
                  className="sm:col-span-8 rounded-lg bg-[#0f1320]/95 p-4 shadow-2xl"
                  style={{ border: `2px solid ${theme.accent}` }}
                >
                  <div className="font-mono text-[11px] text-[#7c849e]">// Resolved theme tokens</div>
                  <div className="mt-1.5 font-mono text-xs sm:text-sm text-[#eef1fa]">
                    toolbar_bg = <span style={{ color: theme.accent }}>&quot;{theme.toolbarBg}&quot;</span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm text-[#eef1fa]">
                    accent = <span style={{ color: theme.accent }}>&quot;{theme.accent}&quot;</span>
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-[#9ca3bc]">
                    {theme.isDark ? 'Dark surface · WCAG ≥ 4.5:1' : 'Light surface · WCAG ≥ 4.5:1'}
                  </div>
                </div>

                <div
                  className="sm:col-span-4 rounded-lg bg-[#141826]/95 p-3 shadow-xl"
                  style={{ border: `1.5px solid ${theme.pinBorder}` }}
                >
                  <div className="flex items-center gap-1.5 font-mono text-[11px]" style={{ color: theme.accent }}>
                    <ToolbarIcon id="pin" size={12} />
                    <span>pin_border</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#b8bfd4]">
                    {isZh ? '贴图边框自动同步主题强调色' : 'Pin frame auto-tints with accent'}
                  </p>
                </div>
              </div>

              {/* Bottom Authentic 2-Row GPUI Toolbar */}
              <div className="relative z-10 flex flex-col items-start gap-1.5">
                <div
                  className="flex flex-wrap items-center gap-0.5 rounded-lg px-1.5 py-1 shadow-2xl"
                  style={{
                    backgroundColor: theme.toolbarBg,
                    border: `1px solid ${theme.toolbarBorder}`,
                    color: theme.toolbarText,
                  }}
                >
                  {PREVIEW_TOOLS.map((iconId) => {
                    const isSelected = iconId === 'arrow';
                    return (
                      <div
                        key={iconId}
                        className="flex h-7 w-7 items-center justify-center rounded-md"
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
                  <div className="mx-1 h-4 w-px" style={{ backgroundColor: theme.toolbarBorder }} />
                  {(['ocr', 'qr', 'pin', 'scroll', 'save', 'copy'] as ToolbarIconId[]).map((id) => (
                    <div key={id} className="flex h-7 w-7 items-center justify-center rounded-md">
                      <ToolbarIcon id={id} size={15} />
                    </div>
                  ))}
                </div>

                <div
                  className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 shadow-xl"
                  style={{
                    backgroundColor: theme.toolbarBg,
                    border: `1px solid ${theme.toolbarBorder}`,
                    color: theme.toolbarText,
                  }}
                >
                  <div className="h-1 w-16 rounded-full bg-black/20 overflow-hidden">
                    <div className="h-full w-1/2 rounded-full" style={{ backgroundColor: theme.accent }} />
                  </div>
                  <span className="font-mono text-[11px] tabular-nums">3</span>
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
          )}
        </div>
      </div>
    </div>
  );
}
