import React, { useRef, useState } from 'react';
import type { Locale } from '../../lib/docs-nav';
import InteractiveCaptureStage from './InteractiveCaptureStage';

interface Props {
  locale: Locale;
  base: string;
  realScreenshotSrc: string;
}

export default function HeroStageShell({ locale, base, realScreenshotSrc }: Props) {
  const isZh = locale === 'zh-cn';
  const [mode, setMode] = useState<'video' | 'sandbox'>('video');
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const videoWebm = `${cleanBase}media/hero-workflow.webm`;
  const videoMp4 = `${cleanBase}media/hero-workflow.mp4`;
  const posterSrc = `${cleanBase}media/hero-workflow-poster.webp`;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play();
    setPaused(false);
  };

  const chapters = isZh
    ? [
        { key: '1', label: '窗口吸附 & 拖拽选区' },
        { key: '2', label: '红框 · 箭头 · 序号徽章' },
        { key: '3', label: 'Select (V) 落笔后再拖拽编辑' },
      ]
    : [
        { key: '1', label: 'IPC window snap & region drag' },
        { key: '2', label: 'Rect · Arrow · Sequence badges' },
        { key: '3', label: 'Post-edit drag with Select (V)' },
      ];

  return (
    <div className="w-full">
      {/* Mode Switcher Bar */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={isZh ? '演示视图切换' : 'Stage mode'}
          className="inline-flex items-center rounded-xl border border-white/10 bg-[#11141e] p-1 shadow-lg"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'video'}
            onClick={() => setMode('video')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              mode === 'video'
                ? 'bg-[#2a1f1c] text-[#ff8a3d] border border-[#ff6a00]/45'
                : 'text-[#9aa0b6] hover:text-white border border-transparent'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6a00]" />
            <span>{isZh ? 'Wayland 实机录制 (60fps)' : 'Real Wayland Footage (60fps)'}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'sandbox'}
            onClick={() => setMode('sandbox')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              mode === 'sandbox'
                ? 'bg-[#2a1f1c] text-[#ff8a3d] border border-[#ff6a00]/45'
                : 'text-[#9aa0b6] hover:text-white border border-transparent'
            }`}
          >
            <span>{isZh ? '浏览器交互试玩' : 'Interactive Sandbox'}</span>
          </button>
        </div>

        {mode === 'video' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="rounded-lg border border-white/10 bg-[#131622] px-3 py-1.5 font-mono text-[11px] text-[#cfd4e5] hover:border-white/25 hover:text-white transition cursor-pointer"
            >
              {paused ? (isZh ? '▶ 播放' : '▶ Play') : isZh ? '❚❚ 暂停' : '❚❚ Pause'}
            </button>
            <button
              type="button"
              onClick={replay}
              className="rounded-lg border border-white/10 bg-[#131622] px-3 py-1.5 font-mono text-[11px] text-[#cfd4e5] hover:border-white/25 hover:text-white transition cursor-pointer"
            >
              {isZh ? '↺ 重播' : '↺ Replay'}
            </button>
          </div>
        )}
      </div>

      {mode === 'video' ? (
        <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0b0d14] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
          {/* Video Canvas with zero-flash poster backdrop */}
          <div
            className="relative aspect-[16/9] w-full bg-[#0b0d14] bg-cover bg-center"
            style={{ backgroundImage: `url(${posterSrc})` }}
          >
            <img
              src={posterSrc}
              alt={isZh ? 'Shotori Wayland 实机截图演示' : 'Shotori Wayland live capture demo'}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <video
              ref={videoRef}
              className="relative z-10 h-full w-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={posterSrc}
              onPause={() => setPaused(true)}
              onPlay={() => setPaused(false)}
            >
              <source src={videoWebm} type="video/webm" />
              <source src={videoMp4} type="video/mp4" />
            </video>
          </div>

          {/* Caption Strip below Video */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 bg-[#10131c] px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#a5abc0]">
              {chapters.map((c) => (
                <span key={c.key} className="inline-flex items-center gap-2">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ff6a00]/18 font-mono text-[10px] font-semibold text-[#ff8533]">
                    {c.key}
                  </span>
                  <span>{c.label}</span>
                </span>
              ))}
            </div>
            <span className="font-mono text-[11px] text-[#787f98] tabular-nums">
              2560×1440 · 2× HiDPI · shotori v0.19.1
            </span>
          </div>
        </div>
      ) : (
        <InteractiveCaptureStage locale={locale} realScreenshotSrc={realScreenshotSrc} />
      )}
    </div>
  );
}
