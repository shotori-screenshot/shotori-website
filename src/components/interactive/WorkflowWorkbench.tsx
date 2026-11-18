import React, { useState } from 'react';
import type { Locale } from '../../lib/docs-nav';
import { ToolbarIcon } from './ShotoriIcons';

export default function WorkflowWorkbench({ locale }: { locale: Locale }) {
  const isZh = locale === 'zh-cn';

  // 1. Long Capture state
  const [scrollSteps, setScrollSteps] = useState(3); // 1..6
  const [scrollPaused, setScrollPaused] = useState(false);
  const [scrollAxis, setScrollAxis] = useState<'vertical' | 'horizontal'>('vertical');

  // 2. OCR & QR state
  const [decodeTab, setDecodeTab] = useState<'ocr' | 'qr'>('ocr');
  const [joinLines, setJoinLines] = useState(false);

  // 3. Pin state
  const [pinZoom, setPinZoom] = useState(112);
  const [pinBorder, setPinBorder] = useState(true);

  // 4. Sequence & Eraser state
  const [seqFormat, setSeqFormat] = useState<'decimal' | 'alpha' | 'roman'>('decimal');
  const [deletedSecond, setDeletedSecond] = useState(false);
  const [renumberOnDelete, setRenumberOnDelete] = useState(true);

  const stitchedPx = 640 + scrollSteps * 380;

  const formatBadge = (n: number) => {
    if (seqFormat === 'alpha') return String.fromCharCode(64 + n);
    if (seqFormat === 'roman') return ['I', 'II', 'III', 'IV'][n - 1] ?? String(n);
    return String(n);
  };

  const rawOcrLines = isZh
    ? [
        'zwlr_screencopy_frame_v1: 零拷贝物理像素捕获',
        '推理引擎: rapidocr-core (PP-OCRv6-small, ~31 MB)',
        '网络请求: 0 bytes · 完全离线本机推理',
      ]
    : [
        'zwlr_screencopy_frame_v1: physical-scale frame capture',
        'Engine: rapidocr-core (PP-OCRv6-small, ~31 MB cache)',
        'Network after setup: 0 bytes · 100% on-device',
      ];

  const scrollBlocks = [
    { id: '01', title: 'fn poll_frame(28ms)', meta: '35 fps budget · zero drift' },
    { id: '02', title: 'fn match_foreground()', meta: 'ignores fixed backdrop & sticky bars' },
    { id: '03', title: 'fn retry_outlier_band()', meta: 'recovers animated widgets safely' },
    { id: '04', title: 'fn fold_into_sheet()', meta: 'exact prefix invariant · zero corruption' },
    { id: '05', title: 'fn downscale_preview()', meta: '1/256 fixed-point area-box filter' },
    { id: '06', title: 'Phase::MaxLength', meta: 'holds for confirmation instead of truncating' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Card 1: Live Long-Screenshot Stitcher */}
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11131b] p-6 shadow-xl">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ff6a00]/35 bg-[#3a2823]/60 px-3 py-1 font-mono text-xs text-[#ff8533]">
              <ToolbarIcon id="scroll" size={14} />
              {isZh ? '实时滚动长截图' : 'Live Long Capture'}
            </span>
            <kbd>Ctrl + L</kbd>
          </div>

          <h3 className="mt-4 text-xl font-semibold tracking-tight text-white">
            {isZh
              ? '你负责自然滚动，Shotori 负责逐帧严密拼接'
              : 'Scroll naturally. Watch the stitched sheet grow live.'}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9ca1b4]">
            {isZh
              ? '摒弃不可靠的合成滚轮注入：框选区域后亲自滚动页面，254px 侧边预览窗以 1/256 定点面积采样实时呈现长图，自动剥离固定背景与顶栏；遇到异常帧宁可拒绝写入也绝不污染画布。'
              : 'Manual scrolling works reliably across every Wayland app. A 254px side panel previews the growing canvas with 1/256-px area-box downscaling, isolates scrolling cards over fixed backdrops, and refuses ambiguous frames rather than corrupting a single row.'}
          </p>
        </div>

        {/* Interactive Stitch Simulator */}
        <div className="mt-5 rounded-xl border border-[#2c3042] bg-[#0b0d14] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/8">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => !scrollPaused && setScrollSteps((s) => (s < 6 ? s + 1 : 1))}
                className="rounded-md bg-[#ff6a00] px-2.5 py-1 font-mono text-xs font-semibold text-[#0b0c10] hover:bg-[#fb7319] transition cursor-pointer"
              >
                {scrollSteps < 6
                  ? isZh
                    ? '+ 向下滚动一屏'
                    : '+ Scroll Viewport'
                  : isZh
                    ? '↺ 重新开始拼接'
                    : '↺ Restart Session'}
              </button>
              <button
                type="button"
                onClick={() => setScrollPaused((p) => !p)}
                className="rounded-md border border-white/12 bg-[#181b28] px-2.5 py-1 font-mono text-xs text-[#cfd3e2] hover:text-white cursor-pointer"
              >
                {scrollPaused ? (isZh ? '继续' : 'Resume') : isZh ? '暂停' : 'Pause'}
              </button>
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setScrollAxis((a) => (a === 'vertical' ? 'horizontal' : 'vertical'))}
                className="rounded border border-white/10 bg-[#161926] px-2 py-0.5 text-[#9ca1b4] hover:text-white cursor-pointer"
              >
                {scrollAxis === 'vertical'
                  ? isZh
                    ? '方向: 纵向 ↕'
                    : 'Axis: Vertical ↕'
                  : isZh
                    ? '方向: 横向 ↔'
                    : 'Axis: Horizontal ↔'}
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-12 gap-3 items-stretch">
            {/* Scrolling Source Region */}
            <div className="col-span-7 rounded-lg border border-[#ff6a00]/70 bg-[#121521] p-2.5 flex flex-col justify-between">
              <div className="flex items-center justify-between rounded bg-[#1d2133] px-2 py-1 font-mono text-[10px] text-[#8d93a8]">
                <span>{isZh ? '固定顶栏 (自动忽略)' : 'Sticky Header (Ignored)'}</span>
                <span className="text-[#40C878]">FIXED</span>
              </div>
              <div className="my-2 space-y-1.5">
                {scrollBlocks.slice(Math.max(0, scrollSteps - 2), scrollSteps + 1).map((blk) => (
                  <div key={blk.id} className="rounded border border-white/6 bg-[#0d1019] px-2.5 py-1.5">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#eef0f8]">{blk.title}</span>
                      <span className="text-[#ff8533]">#{blk.id}</span>
                    </div>
                    <div className="text-[10px] text-[#7c8298]">{blk.meta}</div>
                  </div>
                ))}
              </div>
              <div className="font-mono text-[10px] text-[#777c92] flex justify-between">
                <span>1,040 × 640 px</span>
                <span className="text-[#40C878]">✓ Folded</span>
              </div>
            </div>

            {/* 254px Live Preview Side Panel */}
            <div className="col-span-5 rounded-lg border border-[#3e3e4c] bg-[#202028] p-2.5 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-white/8 pb-1.5 font-mono text-[10px]">
                <span className={scrollPaused ? 'text-[#FFD43B]' : 'text-[#40C878]'}>
                  ● {scrollPaused ? (isZh ? '已暂停' : 'Paused') : isZh ? '拼接中' : 'Capturing'}
                </span>
                <span className="text-[#e8e8ee]">{stitchedPx.toLocaleString()} px</span>
              </div>

              <div className="my-2 flex-1 rounded bg-[#13151e] p-1.5 flex gap-1.5">
                <div className="flex-1 space-y-1">
                  {scrollBlocks.slice(0, scrollSteps).map((blk, idx) => (
                    <div
                      key={blk.id}
                      className={`h-3.5 rounded-sm px-1.5 flex items-center justify-between font-mono text-[9px] ${
                        idx === scrollSteps - 1
                          ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/50'
                          : 'bg-[#1f2333] text-[#9ca1b4]'
                      }`}
                    >
                      <span className="truncate">{blk.title}</span>
                    </div>
                  ))}
                </div>
                {/* Minimap Rail */}
                <div className="w-1.5 rounded-full bg-white/8 relative overflow-hidden">
                  <div
                    className="w-full rounded-full bg-[#ff6a00]"
                    style={{ height: `${Math.round((scrollSteps / 6) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-1 pt-1 border-t border-white/8 text-[#e8e8ee]">
                <span className="mr-auto font-mono text-[9px] text-[#8d92a8]">Pin / Save / Copy</span>
                <span className="p-1 rounded bg-white/6"><ToolbarIcon id="pin" size={11} /></span>
                <span className="p-1 rounded bg-white/6"><ToolbarIcon id="save" size={11} /></span>
                <span className="p-1 rounded bg-[#ff6a00]/25 text-[#ff8533]"><ToolbarIcon id="copy" size={11} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Private On-Device OCR & v0.18.1 QR Scanner */}
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11131b] p-6 shadow-xl">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#171a26] p-0.5">
              <button
                type="button"
                onClick={() => setDecodeTab('ocr')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                  decodeTab === 'ocr'
                    ? 'bg-[#3a2823] text-[#ff8533]'
                    : 'text-[#9ca1b4] hover:text-white'
                }`}
              >
                <ToolbarIcon id="ocr" size={13} />
                PP-OCRv6
              </button>
              <button
                type="button"
                onClick={() => setDecodeTab('qr')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                  decodeTab === 'qr'
                    ? 'bg-[#3a2823] text-[#ff8533]'
                    : 'text-[#9ca1b4] hover:text-white'
                }`}
              >
                <ToolbarIcon id="qr" size={13} />
                QR Scanner · v0.18.1
              </button>
            </div>
            <kbd>{decodeTab === 'ocr' ? 'Ctrl + O' : 'Ctrl + Q'}</kbd>
          </div>

          <h3 className="mt-4 text-xl font-semibold tracking-tight text-white">
            {decodeTab === 'ocr'
              ? isZh
                ? '100% 本地离线文字识别，零云端上传'
                : 'Private on-device OCR. Nothing leaves your machine.'
              : isZh
                ? '框选或命令行一键解码二维码 (v0.18.1)'
                : 'Instant QR decoding from overlay, file, or stdin.'}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9ca1b4]">
            {decodeTab === 'ocr'
              ? isZh
                ? '首次使用时一次性下载约 31 MB 的 PP-OCRv6 模型并做 SHA-256 校验，此后完全断网运行。内置 6 套官方模型预设，也支持挂载自定义 ONNX / rapidocr 管道。'
                : 'Downloads a ~31 MB SHA-256-verified PP-OCRv6 model once on first run, then runs strictly offline. Ships 6 curated model tiers plus full custom ONNX pipeline support.'
              : isZh
                ? 'v0.18.1 新增二维码出口：无论在截图工具栏按下 Ctrl+Q，还是执行 shotori qr [IMAGE] / 管道输入，解码文本都会直接送入剪贴板或标准输出。'
                : 'New in v0.18.1: press Ctrl+Q in the capture overlay or run shotori qr [IMAGE] (or - for stdin) to decode QR payloads straight to clipboard or stdout.'}
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-[#2c3042] bg-[#0b0d14] p-4">
          {decodeTab === 'ocr' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2.5 text-xs">
                <span className="font-mono text-[#7aa2f7]">model = &quot;ppocrv6-small&quot;</span>
                <label className="inline-flex items-center gap-2 font-mono text-[11px] text-[#c5cadb] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={joinLines}
                    onChange={(e) => setJoinLines(e.target.checked)}
                    className="accent-[#ff6a00]"
                  />
                  ocr.join_lines = {String(joinLines)}
                </label>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-white/8 bg-[#121521] p-3 font-mono text-xs leading-relaxed text-[#e6e9f4]">
                {joinLines ? rawOcrLines.join(' ') : rawOcrLines.join('\n')}
              </pre>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#777c92]">
                <span>~/.local/share/shotori/ocr-models</span>
                <span className="text-[#40C878]">SHA-256 verified</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-4 rounded-lg border border-white/8 bg-[#121521] p-3">
                <div className="shrink-0 rounded bg-white p-1.5">
                  <svg width="52" height="52" viewBox="0 0 21 21" fill="#11131a">
                    <path d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2zm12-2h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2zM0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3zM9 1h2v2H9V1zm0 4h1v3H9V5zm3-3h1v4h-1V2zm-2 7h3v2h-3V9zm4 0h2v3h-2V9zm3 2h3v2h-3v-2zM8 13h2v3H8v-3zm3 2h4v2h-4v-2zm5 1h2v4h-2v-4z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1 font-mono text-xs">
                  <div className="text-[11px] text-[#8d92a8]">$ shotori qr --window --clipboard</div>
                  <div className="mt-1.5 truncate rounded bg-[#0b0d14] px-2.5 py-1.5 text-[#40C878]">
                    https://shotori.mengh04.top/getting-started/installation/
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#777c92]">
                <span>rqrr 0.11 · zero network</span>
                <span className="text-[#ff8533]">IMAGE | stdin (-) | live screen</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Card 3: Always-on-Top Floating Pins */}
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11131b] p-6 shadow-xl">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ff6a00]/35 bg-[#3a2823]/60 px-3 py-1 font-mono text-xs text-[#ff8533]">
              <ToolbarIcon id="pin" size={14} />
              {isZh ? '跨屏置顶贴图' : 'Desktop Floating Pins'}
            </span>
            <kbd>Ctrl + P</kbd>
          </div>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-white">
            {isZh
              ? '把参考图钉在桌面最顶层，跨屏拖拽、滚轮缩放'
              : 'Reference crops that float above every workspace.'}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9ca1b4]">
            {isZh
              ? '截图界面退出后贴图依然保留在屏幕上。支持跨越不同物理缩放倍率的显示器、滚轮平滑缩放（默认每格 12%），长截图结束后也能一键直接钉成贴图。'
              : 'Pins outlive the capture overlay so API specs, diffs, and color references stay right beside your editor. Drag across mixed-scale monitors, wheel-zoom smoothly, or pin straight from the CLI and scroll-capture panel.'}
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-[#2c3042] bg-[#0b0d14] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/8 font-mono text-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPinZoom((z) => Math.max(76, z - 12))}
                className="rounded border border-white/12 bg-[#171a27] px-2 py-0.5 text-[#cfd3e2] hover:text-white cursor-pointer"
              >
                −
              </button>
              <span className="w-14 text-center text-[#ff8533]">{pinZoom}%</span>
              <button
                type="button"
                onClick={() => setPinZoom((z) => Math.min(148, z + 12))}
                className="rounded border border-white/12 bg-[#171a27] px-2 py-0.5 text-[#cfd3e2] hover:text-white cursor-pointer"
              >
                +
              </button>
            </div>
            <label className="inline-flex items-center gap-2 text-[11px] text-[#c5cadb] cursor-pointer">
              <input
                type="checkbox"
                checked={pinBorder}
                onChange={(e) => setPinBorder(e.target.checked)}
                className="accent-[#ff6a00]"
              />
              pin.show_border
            </label>
          </div>

          <div className="mt-3 relative h-36 rounded-lg bg-[#121522] overflow-hidden border border-white/6 flex items-center justify-center">
            {/* Simulated Dual-Monitor Seam */}
            <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-white/12" />
            <span className="absolute left-2.5 top-2 font-mono text-[10px] text-[#6d7288]">
              DP-1 · 2.0×
            </span>
            <span className="absolute right-2.5 top-2 font-mono text-[10px] text-[#6d7288]">
              HDMI-A-1 · 1.25×
            </span>

            {/* Floating Pin Card */}
            <div
              className="rounded-lg bg-[#191d2d] p-3 transition-transform shadow-[0_18px_40px_rgba(0,0,0,0.7)]"
              style={{
                transform: `scale(${pinZoom / 100})`,
                border: pinBorder ? '1.5px solid rgba(255, 106, 0, 0.7)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div className="font-mono text-[10px] text-[#ff8533] mb-1">
                pin #1 · resident socket
              </div>
              <div className="font-mono text-xs text-[#e8ebf5]">
                shotori pin spec.png --at 420,180
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 4: Post-Editable Annotations & Whole-Object Eraser */}
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#11131b] p-6 shadow-xl">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ff6a00]/35 bg-[#3a2823]/60 px-3 py-1 font-mono text-xs text-[#ff8533]">
              <ToolbarIcon id="number" size={14} />
              {isZh ? '14 种可编辑标注与整对象橡皮' : '14 Editable Tools & Object Eraser'}
            </span>
            <kbd>R / A / N / D</kbd>
          </div>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-white">
            {isZh
              ? '落笔之后仍可移动、改色、重排编号与整笔擦除'
              : 'Every mark stays live, selectable, and reversible.'}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9ca1b4]">
            {isZh
              ? '涵盖矩形、椭圆、折线、7 种箭头轮廓、带引出箭头的 Rubik 序号气泡（支持 1/A/I 编号及删除自动重排）、1–8× 放大镜、聚光灯遮罩、马赛克与 v0.18 全新整对象橡皮擦。'
              : 'Shapes, 7 arrow silhouettes, Rubik sequence badges with drag-out callouts, 1–8× magnifier lenses, spotlight masks, mosaic/blur, CJK/IME text, and whole-object Brush/Marquee erasure.'}
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-[#2c3042] bg-[#0b0d14] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/8 text-xs">
            <div className="flex items-center gap-1 font-mono">
              {(['decimal', 'alpha', 'roman'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setSeqFormat(fmt)}
                  className={`rounded px-2 py-0.5 transition cursor-pointer ${
                    seqFormat === fmt
                      ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/45'
                      : 'bg-[#171a27] text-[#9ca1b4] hover:text-white border border-transparent'
                  }`}
                >
                  {fmt === 'decimal' ? '1·2·3' : fmt === 'alpha' ? 'A·B·C' : 'I·II·III'}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#c5cadb] cursor-pointer">
              <input
                type="checkbox"
                checked={renumberOnDelete}
                onChange={(e) => setRenumberOnDelete(e.target.checked)}
                className="accent-[#ff6a00]"
              />
              renumber_on_delete
            </label>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-[#121522] p-3.5 border border-white/6">
            <div className="flex items-center gap-4">
              {/* Step 1 */}
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF4545] font-sans text-xs font-bold text-white ring-2 ring-white/90 shadow">
                  {formatBadge(1)}
                </span>
                <span className="font-mono text-xs text-[#cfd3e2]">Capture</span>
              </div>

              {/* Step 2 (erasable!) */}
              {!deletedSecond && (
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF8A32] font-sans text-xs font-bold text-white ring-2 ring-white/90 shadow">
                    {formatBadge(2)}
                  </span>
                  <span className="font-mono text-xs text-[#cfd3e2]">Annotate</span>
                </div>
              )}

              {/* Step 3 (renumbers to 2 when renumberOnDelete is true!) */}
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#40C878] font-sans text-xs font-bold text-[#0b0d14] ring-2 ring-white/90 shadow">
                  {formatBadge(deletedSecond && renumberOnDelete ? 2 : 3)}
                </span>
                <span className="font-mono text-xs text-[#cfd3e2]">Export</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDeletedSecond((d) => !d)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#1b1f2e] px-2.5 py-1.5 font-mono text-xs text-[#e4e7f2] hover:border-[#ff6a00]/50 cursor-pointer"
            >
              <ToolbarIcon id="eraser" size={13} />
              {deletedSecond
                ? isZh
                  ? '撤销擦除 (Ctrl+Z)'
                  : 'Undo Erase'
                : isZh
                  ? '擦除第 2 步'
                  : 'Erase #2'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
