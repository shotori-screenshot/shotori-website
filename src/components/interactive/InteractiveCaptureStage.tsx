import React, { useCallback, useRef, useState } from 'react';
import type { Locale } from '../../lib/docs-nav';
import { ANNOTATION_SWATCHES } from '../../lib/themes';
import { ToolbarIcon, type ToolbarIconId } from './ShotoriIcons';

interface Box {
  x: number; // percentage 0..100
  y: number;
  w: number;
  h: number;
}

type DrawTool = 'select' | 'rectangle' | 'ellipse' | 'arrow' | 'number' | 'highlighter' | 'mosaic' | 'eraser' | 'text';

interface StageMark {
  id: string;
  kind: Exclude<DrawTool, 'select' | 'eraser'>;
  x1: number; // percentage of stage 0..100
  y1: number;
  x2: number;
  y2: number;
  color: string;
  strokeWidth: number;
  seq?: number;
  label?: string;
}

const INITIAL_MARKS: StageMark[] = [
  {
    id: 'm-rect-1',
    kind: 'rectangle',
    x1: 8.2,
    y1: 27.5,
    x2: 47.5,
    y2: 35.5,
    color: '#FF4545',
    strokeWidth: 2.5,
  },
  {
    id: 'm-seq-1',
    kind: 'number',
    x1: 52.5,
    y1: 23.5,
    x2: 47.8,
    y2: 30.5,
    color: '#FF8A32',
    strokeWidth: 2.5,
    seq: 1,
  },
  {
    id: 'm-hl-1',
    kind: 'highlighter',
    x1: 6.5,
    y1: 65.2,
    x2: 33.5,
    y2: 67.2,
    color: '#FFD43B',
    strokeWidth: 16,
  },
];

interface Props {
  locale: Locale;
  realScreenshotSrc: string;
}

type DragHandle = 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export default function InteractiveCaptureStage({ locale, realScreenshotSrc }: Props) {
  const isZh = locale === 'zh-cn';
  const stageRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<'interactive' | 'screenshot'>('interactive');
  const [box, setBox] = useState<Box>({ x: 5.5, y: 14, w: 54, h: 58 });
  const [tool, setTool] = useState<DrawTool>('arrow');
  const [colorIdx, setColorIdx] = useState<number>(0);
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [crosshair, setCrosshair] = useState<boolean>(false);
  const [marks, setMarks] = useState<StageMark[]>(INITIAL_MARKS);
  const [draftMark, setDraftMark] = useState<StageMark | null>(null);
  const [pointerPct, setPointerPct] = useState<{ x: number; y: number } | null>(null);
  const [activeDrag, setActiveDrag] = useState<DragHandle | null>(null);
  const [pinCount, setPinCount] = useState<number>(1);

  const [toast, setToast] = useState<{
    kind: 'copy' | 'save' | 'ocr' | 'qr' | 'pin';
    title: string;
    detail: string;
  } | null>(null);

  const dragState = useRef<{
    mode: 'box' | 'draw';
    handle?: DragHandle;
    startX: number;
    startY: number;
    origBox: Box;
  } | null>(null);

  const activeColor = ANNOTATION_SWATCHES[colorIdx] ?? '#FF4545';

  const getStagePct = useCallback((clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return { x: 50, y: 50 };
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  }, []);

  const showToast = (kind: 'copy' | 'save' | 'ocr' | 'qr' | 'pin', title: string, detail: string) => {
    setToast({ kind, title, detail });
  };

  const startHandleDrag = (handle: DragHandle, e: React.PointerEvent) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getStagePct(e.clientX, e.clientY);
    setActiveDrag(handle);
    dragState.current = {
      mode: 'box',
      handle,
      startX: pt.x,
      startY: pt.y,
      origBox: { ...box },
    };
  };

  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-toolbar-root="true"]')) return;
    const pt = getStagePct(e.clientX, e.clientY);
    const insideSelection =
      pt.x >= box.x && pt.x <= box.x + box.w && pt.y >= box.y && pt.y <= box.y + box.h;

    if (insideSelection && tool === 'eraser') {
      // Whole-object eraser: delete closest mark near click
      setMarks((prev) =>
        prev.filter((m) => {
          const minX = Math.min(m.x1, m.x2) - 3;
          const maxX = Math.max(m.x1, m.x2) + 3;
          const minY = Math.min(m.y1, m.y2) - 3;
          const maxY = Math.max(m.y1, m.y2) + 3;
          return !(pt.x >= minX && pt.x <= maxX && pt.y >= minY && pt.y <= maxY);
        })
      );
      return;
    }

    if (insideSelection && tool !== 'select') {
      e.currentTarget.setPointerCapture(e.pointerId);
      const nextSeq = marks.filter((m) => m.kind === 'number').length + 1;
      if (tool === 'text') {
        setMarks((prev) => [
          ...prev,
          {
            id: `m-${Date.now()}`,
            kind: 'text',
            x1: pt.x,
            y1: pt.y,
            x2: pt.x + 14,
            y2: pt.y + 6,
            color: activeColor,
            strokeWidth,
            label: isZh ? '零拷贝帧缓冲' : 'Zero-copy buffer',
          },
        ]);
        return;
      }
      dragState.current = {
        mode: 'draw',
        startX: pt.x,
        startY: pt.y,
        origBox: { ...box },
      };
      setDraftMark({
        id: `draft-${Date.now()}`,
        kind: tool,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x + (tool === 'number' ? 4 : 0.5),
        y2: pt.y + (tool === 'number' ? 5 : 0.5),
        color: activeColor,
        strokeWidth,
        seq: tool === 'number' ? nextSeq : undefined,
      });
      return;
    }

    if (insideSelection && tool === 'select') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setActiveDrag('move');
      dragState.current = {
        mode: 'box',
        handle: 'move',
        startX: pt.x,
        startY: pt.y,
        origBox: { ...box },
      };
    }
  };

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getStagePct(e.clientX, e.clientY);
    setPointerPct(pt);

    const st = dragState.current;
    if (!st) return;

    if (st.mode === 'draw' && draftMark) {
      const clampedX = Math.max(box.x + 1, Math.min(box.x + box.w - 1, pt.x));
      const clampedY = Math.max(box.y + 1, Math.min(box.y + box.h - 1, pt.y));
      setDraftMark({ ...draftMark, x2: clampedX, y2: clampedY });
      return;
    }

    if (st.mode === 'box' && st.handle) {
      const dx = pt.x - st.startX;
      const dy = pt.y - st.startY;
      const o = st.origBox;
      let { x, y, w, h } = o;

      if (st.handle === 'move') {
        x = Math.max(1.5, Math.min(98.5 - w, o.x + dx));
        y = Math.max(6, Math.min(82 - h, o.y + dy));
      } else {
        if (st.handle.includes('w')) {
          const newX = Math.max(1.5, Math.min(o.x + o.w - 16, o.x + dx));
          w = o.w + (o.x - newX);
          x = newX;
        }
        if (st.handle.includes('e')) {
          w = Math.max(16, Math.min(98.5 - o.x, o.w + dx));
        }
        if (st.handle.includes('n')) {
          const newY = Math.max(6, Math.min(o.y + o.h - 16, o.y + dy));
          h = o.h + (o.y - newY);
          y = newY;
        }
        if (st.handle.includes('s')) {
          h = Math.max(16, Math.min(82 - o.y, o.h + dy));
        }
      }
      setBox({ x, y, w, h });
    }
  };

  const onStagePointerUp = () => {
    if (dragState.current?.mode === 'draw' && draftMark) {
      const dist = Math.hypot(draftMark.x2 - draftMark.x1, draftMark.y2 - draftMark.y1);
      if (dist > 1.2 || draftMark.kind === 'number') {
        setMarks((prev) => [...prev, draftMark]);
      }
      setDraftMark(null);
    }
    dragState.current = null;
    setActiveDrag(null);
  };

  const pixelW = Math.round(box.w * 12.8);
  const pixelH = Math.round(box.h * 7.2);
  const pixelX = Math.round(box.x * 12.8);
  const pixelY = Math.round(box.y * 7.2);

  const toolbarLeft = Math.max(3, Math.min(40, box.x));
  const toolbarTop = Math.min(82, box.y + box.h + 2.2);

  const toolButtons: { id: DrawTool; icon: ToolbarIconId; label: string; key: string }[] = [
    { id: 'select', icon: 'select', label: isZh ? '选择 / 移动选区' : 'Select / Move', key: 'V' },
    { id: 'rectangle', icon: 'rectangle', label: isZh ? '矩形' : 'Rectangle', key: 'R' },
    { id: 'ellipse', icon: 'ellipse', label: isZh ? '椭圆' : 'Ellipse', key: 'E' },
    { id: 'arrow', icon: 'arrow', label: isZh ? '箭头' : 'Arrow', key: 'A' },
    { id: 'number', icon: 'number', label: isZh ? '序号气泡' : 'Sequence Badge', key: 'N' },
    { id: 'highlighter', icon: 'highlighter', label: isZh ? '荧光笔' : 'Highlighter', key: 'H' },
    { id: 'mosaic', icon: 'mosaic', label: isZh ? '马赛克' : 'Mosaic', key: 'M' },
    { id: 'eraser', icon: 'eraser', label: isZh ? '整对象橡皮擦' : 'Object Eraser', key: 'D' },
    { id: 'text', icon: 'text', label: isZh ? '文字标注' : 'Text', key: 'T' },
  ];

  const allMarks = draftMark ? [...marks, draftMark] : marks;

  return (
    <div className="w-full rounded-2xl border border-[#2a2e3f] bg-[#0e1017] shadow-[0_32px_90px_rgba(0,0,0,0.68)] overflow-hidden">
      {/* Stage Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 bg-[#131620] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('interactive')}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-medium transition cursor-pointer ${
              viewMode === 'interactive'
                ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/50'
                : 'text-[#9ca1b4] hover:text-white border border-transparent hover:bg-white/5'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#ff6a00]" />
            {isZh ? '交互式捕获舞台 (可拖拽 / 标注)' : 'Interactive Overlay (Drag & Draw)'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('screenshot')}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-medium transition cursor-pointer ${
              viewMode === 'screenshot'
                ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/50'
                : 'text-[#9ca1b4] hover:text-white border border-transparent hover:bg-white/5'
            }`}
          >
            {isZh ? '实机原生截图 (Wayland 实拍)' : 'Real Native Capture'}
          </button>
        </div>

        {viewMode === 'interactive' && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="hidden lg:inline text-[#6e748a] mr-1 font-mono">
              {isZh ? '快速吸附:' : 'Snap preset:'}
            </span>
            <button
              type="button"
              onClick={() => {
                setBox({ x: 4, y: 11, w: 56, h: 61 });
                setToast(null);
              }}
              className="rounded border border-white/10 bg-[#1a1d2b] px-2 py-0.5 font-mono text-[#c5cadb] hover:border-[#ff6a00]/50 hover:text-white cursor-pointer"
            >
              {isZh ? '代码窗口' : 'Code Window'}
            </button>
            <button
              type="button"
              onClick={() => {
                setBox({ x: 62, y: 11, w: 34.5, h: 43 });
                setToast(null);
              }}
              className="rounded border border-white/10 bg-[#1a1d2b] px-2 py-0.5 font-mono text-[#c5cadb] hover:border-[#ff6a00]/50 hover:text-white cursor-pointer"
            >
              {isZh ? 'QR 卡片' : 'QR Card'}
            </button>
            <button
              type="button"
              onClick={() => setCrosshair((c) => !c)}
              className={`rounded border px-2 py-0.5 font-mono transition cursor-pointer ${
                crosshair
                  ? 'border-[#ff6a00]/60 bg-[#3a2823] text-[#ff8533]'
                  : 'border-white/10 bg-[#1a1d2b] text-[#9ca1b4] hover:text-white'
              }`}
            >
              {isZh ? '十字准星' : 'Crosshair'}
            </button>
          </div>
        )}
      </div>

      {viewMode === 'screenshot' ? (
        <div className="relative bg-[#090a0f]">
          <img
            src={realScreenshotSrc}
            alt={isZh ? 'Shotori 实机截图：选区、双行工具栏与两张悬浮贴图' : 'Shotori native screenshot showing selection, 2-row toolbar, and floating pins'}
            className="block w-full h-auto"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-[#11131c] px-4 py-2.5 text-xs text-[#9ca1b4]">
            <span>
              {isZh
                ? '实机运行画面：niri (Wayland) 上的 55% 遮罩选区、双行 gpui-kit 标注栏与右侧两张跨屏置顶贴图。'
                : 'Untouched capture on niri (Wayland): 55% dim mask, 2-row gpui-kit annotation bar, and two floating desktop pins.'}
            </span>
            <span className="font-mono text-[#ff8533]">zwlr-screencopy-v1 · gpui-kit</span>
          </div>
        </div>
      ) : (
        <div
          ref={stageRef}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerLeave={() => {
            if (!dragState.current) setPointerPct(null);
          }}
          className="relative select-none w-full aspect-[16/10] min-h-[470px] sm:min-h-[540px] overflow-hidden bg-gradient-to-br from-[#121626] via-[#0f1320] to-[#171321]"
        >
          {/* Ambient Desktop Wallpaper Geometry */}
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                'radial-gradient(circle at 18% 22%, rgba(255, 106, 0, 0.16), transparent 42%), radial-gradient(circle at 82% 26%, rgba(64, 156, 255, 0.14), transparent 40%), radial-gradient(circle at 68% 82%, rgba(64, 200, 120, 0.1), transparent 36%)',
            }}
          />

          {/* Simulated Wayland Top Bar (Waybar / niri) */}
          <div className="pointer-events-none flex items-center justify-between border-b border-white/8 bg-[#0b0d14]/90 px-4 py-1.5 font-mono text-[11px] text-[#9ca1b4]">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#ff6a00]/20 px-1.5 py-0.2 text-[#ff8533] font-semibold">1</span>
              <span className="px-1 text-[#676c82]">2</span>
              <span className="px-1 text-[#676c82]">3</span>
              <span className="text-[#4a4f63]">|</span>
              <span className="text-[#cfd3e2]">niri · DP-1 (2560×1440 @ 2.0×)</span>
            </div>
            <div className="hidden sm:flex items-center gap-3 text-[#8c91a7]">
              <span className="text-[#40C878]">● shotori tray</span>
              <span>00:24</span>
            </div>
          </div>

          {/* Tiled Window 1: Rust Code Editor + Integrated Terminal (Left) */}
          <div
            className="pointer-events-none absolute rounded-xl border border-white/12 bg-[#11131c]/95 shadow-xl overflow-hidden flex flex-col justify-between"
            style={{ left: '4%', top: '11%', width: '56%', height: '61%' }}
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/8 bg-[#171a26] px-3.5 py-2 font-mono text-[11px] text-[#8d93a8]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF4545]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFD43B]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#40C878]/80" />
                  <span className="ml-1 text-[#d5d9e8]">src/platform/screencopy.rs</span>
                </div>
                <span className="text-[10px] text-[#6b7086]">UTF-8 · Rust 2024</span>
              </div>
              <div className="p-3.5 sm:px-4 sm:py-3 font-mono text-[11px] sm:text-xs leading-relaxed text-[#c6cbdc]">
                <div>
                  <span className="text-[#ff8533]">pub fn</span>{' '}
                  <span className="text-[#7aa2f7]">freeze_outputs</span>
                  <span>(conn: &amp;Connection) -&gt; Result&lt;Vec&lt;Frame&gt;&gt; {'{'}</span>
                </div>
                <div className="pl-4">
                  <span className="text-[#ff8533]">let</span> outputs = query_xdg_outputs(conn)?;
                </div>
                <div className="pl-4 text-[#9ece6a]">
                  zwlr_screencopy_manager.capture_all(&amp;outputs)
                </div>
                <div>{'}'}</div>
                <div className="mt-1.5">
                  <span className="text-[#ff8533]">let</span> session ={' '}
                  <span className="text-[#40C878]">ScreenshotSession</span>::new(frames, theme::c());
                </div>
              </div>
            </div>

            {/* Integrated Terminal Split inside Editor Window */}
            <div className="border-t border-white/8 bg-[#0c0e16] px-3.5 py-2.5 font-mono text-[10.5px] sm:text-[11px] leading-relaxed">
              <div className="flex items-center justify-between text-[#7c8299]">
                <span>$ cargo test --release</span>
                <span className="text-[#40C878]">0.18.1</span>
              </div>
              <div className="text-[#e3e7f4]">
                test result: <span className="text-[#40C878] font-semibold">ok</span>. 615 passed; 0 failed; finished in 1.42s
              </div>
              <div className="text-[#8d93a8]">
                outputs: DP-1 (2560×1440 @ 2.0×) + HDMI-A-1 (1920×1080 @ 1.25×)
              </div>
            </div>
          </div>

          {/* Tiled Window 2: Release + QR Target Card (Top Right) */}
          <div
            className="pointer-events-none absolute rounded-xl border border-white/12 bg-[#141722]/95 p-3.5 shadow-xl overflow-hidden"
            style={{ left: '62%', top: '11%', width: '34.5%', height: '43%' }}
          >
            <div className="flex items-center justify-between border-b border-white/8 pb-2">
              <span className="font-mono text-[11px] font-semibold text-[#ff8533]">
                shotori v0.18.1
              </span>
              <span className="rounded bg-[#40C878]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#40C878]">
                PP-OCR + QR
              </span>
            </div>
            <div className="mt-2.5 flex items-start justify-between gap-3">
              <div className="space-y-1.5 text-[11px] text-[#c3c8da]">
                <p className="font-medium text-white">
                  {isZh ? '框选此处试试 OCR 或 QR 解码' : 'Select this card for OCR or QR'}
                </p>
                <p className="text-[#8d92a8] leading-snug">
                  {isZh
                    ? '离线识别中英文排版，或按 Ctrl+Q 直接解码二维码链接。'
                    : 'Extract text offline with PP-OCRv6, or press Ctrl+Q to decode QR.'}
                </p>
                <div className="pt-1 font-mono text-[10px] text-[#7aa2f7]">
                  export.auto_save = true
                </div>
              </div>
              {/* Crisp Stylized QR Matrix */}
              <div className="shrink-0 rounded-lg bg-white p-1.5 shadow">
                <svg width="58" height="58" viewBox="0 0 21 21" fill="#11131a">
                  <path d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2zm12-2h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2zM0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3zM9 1h2v2H9V1zm0 4h1v3H9V5zm3-3h1v4h-1V2zm-2 7h3v2h-3V9zm4 0h2v3h-2V9zm3 2h3v2h-3v-2zM8 13h2v3H8v-3zm3 2h4v2h-4v-2zm5 1h2v4h-2v-4zm-6 3h3v2h-3v-2zm9-1h2v3h-2v-3zM1 9h4v2H1V9zm5 2h2v2H6v-2z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Floating Desktop Pin Window (Bottom Right — floats ABOVE dim mask just like real Shotori!) */}
          <div
            className="pointer-events-none absolute z-10 rounded-lg bg-[#161925] p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.75)]"
            style={{
              left: '64%',
              top: '57.5%',
              width: '31.5%',
              border: '1.5px solid rgba(255, 106, 0, 0.78)',
            }}
          >
            <div className="flex items-center justify-between font-mono text-[10px] text-[#ff8533]">
              <span className="inline-flex items-center gap-1">
                <ToolbarIcon id="pin" size={11} />
                {isZh ? `置顶贴图 ×${pinCount}` : `Floating Pin ×${pinCount}`}
              </span>
              <span className="text-[#8e94aa]">100% · Topmost</span>
            </div>
            <div className="mt-1.5 rounded bg-[#0d0f17] px-2.5 py-1.5 font-mono text-[10px] text-[#b8bed2]">
              <div>save_dir = &quot;~/Pictures/Shotori&quot;</div>
              <div className="text-[#40C878]">model = &quot;ppocrv6-small&quot;</div>
            </div>
          </div>

          {/* SVG Annotation Layer (Rendered across stage, clipped to selection) */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <defs>
              <clipPath id="selection-clip">
                <rect x={box.x} y={box.y} width={box.w} height={box.h} />
              </clipPath>
            </defs>
            <g clipPath="url(#selection-clip)">
              {allMarks.map((m) => {
                const rx = Math.min(m.x1, m.x2);
                const ry = Math.min(m.y1, m.y2);
                const rw = Math.max(0.8, Math.abs(m.x2 - m.x1));
                const rh = Math.max(0.8, Math.abs(m.y2 - m.y1));

                if (m.kind === 'rectangle') {
                  return (
                    <rect
                      key={m.id}
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      rx={0.6}
                      fill="none"
                      stroke={m.color}
                      strokeWidth={m.strokeWidth}
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                }
                if (m.kind === 'ellipse') {
                  return (
                    <ellipse
                      key={m.id}
                      cx={rx + rw / 2}
                      cy={ry + rh / 2}
                      rx={rw / 2}
                      ry={rh / 2}
                      fill="none"
                      stroke={m.color}
                      strokeWidth={m.strokeWidth}
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                }
                if (m.kind === 'highlighter') {
                  return (
                    <line
                      key={m.id}
                      x1={m.x1}
                      y1={(m.y1 + m.y2) / 2}
                      x2={m.x2}
                      y2={(m.y1 + m.y2) / 2}
                      stroke={m.color}
                      strokeOpacity={0.32}
                      strokeWidth={18}
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                }
                if (m.kind === 'mosaic') {
                  return (
                    <g key={m.id}>
                      <rect
                        x={rx}
                        y={ry}
                        width={rw}
                        height={rh}
                        fill="rgba(22,25,37,0.86)"
                        stroke={m.color}
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                }
                if (m.kind === 'arrow' || (m.kind === 'number' && Math.hypot(m.x2 - m.x1, m.y2 - m.y1) > 2)) {
                  const angle = Math.atan2(m.y2 - m.y1, m.x2 - m.x1);
                  const headLen = 1.9;
                  const hx1 = m.x2 - headLen * Math.cos(angle - Math.PI / 6);
                  const hy1 = m.y2 - headLen * Math.sin(angle - Math.PI / 6);
                  const hx2 = m.x2 - headLen * Math.cos(angle + Math.PI / 6);
                  const hy2 = m.y2 - headLen * Math.sin(angle + Math.PI / 6);
                  return (
                    <g
                      key={m.id}
                      stroke={m.color}
                      strokeWidth={m.strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} vectorEffect="non-scaling-stroke" />
                      <polyline
                        fill="none"
                        points={`${hx1},${hy1} ${m.x2},${m.y2} ${hx2},${hy2}`}
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                }
                return null;
              })}
            </g>
          </svg>

          {/* Crisp HTML Overlay Badges for Sequence Numbers & Text Marks (no aspect distortion!) */}
          {allMarks.map((m) => {
            if (m.kind === 'number') {
              return (
                <div
                  key={m.id}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full font-sans text-xs font-bold text-white shadow-[0_2px_8px_rgba(0,0,0,0.55)] ring-2 ring-white/90"
                  style={{ left: `${m.x1}%`, top: `${m.y1}%`, backgroundColor: m.color }}
                >
                  {m.seq ?? 1}
                </div>
              );
            }
            if (m.kind === 'text') {
              return (
                <div
                  key={m.id}
                  className="pointer-events-none absolute rounded px-2 py-0.5 font-sans text-xs font-semibold shadow"
                  style={{
                    left: `${m.x1}%`,
                    top: `${m.y1}%`,
                    backgroundColor: 'rgba(16, 18, 26, 0.88)',
                    color: m.color,
                    border: `1px solid ${m.color}`,
                  }}
                >
                  {m.label}
                </div>
              );
            }
            return null;
          })}

          {/* 4-Quad 55% Dim Mask Outside Selection (Exact Theme::dark().dim_opacity = 0.55) */}
          <div
            className="pointer-events-none absolute left-0 top-0 right-0 bg-black/55"
            style={{ height: `${box.y}%` }}
          />
          <div
            className="pointer-events-none absolute left-0 right-0 bottom-0 bg-black/55"
            style={{ top: `${box.y + box.h}%` }}
          />
          <div
            className="pointer-events-none absolute left-0 bg-black/55"
            style={{ top: `${box.y}%`, height: `${box.h}%`, width: `${box.x}%` }}
          />
          <div
            className="pointer-events-none absolute right-0 bg-black/55"
            style={{ top: `${box.y}%`, height: `${box.h}%`, left: `${box.x + box.w}%` }}
          />

          {/* Optional Alignment Crosshairs */}
          {crosshair && pointerPct && (
            <>
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#ff6a00]/45"
                style={{ left: `${pointerPct.x}%` }}
              />
              <div
                className="pointer-events-none absolute left-0 right-0 h-px bg-[#ff6a00]/45"
                style={{ top: `${pointerPct.y}%` }}
              />
            </>
          )}

          {/* Selection Frame + 8 Shotori Orange Resize Handles */}
          <div
            className={`absolute border-[1.5px] border-[#ff6a00] ${
              tool === 'select' ? 'cursor-move' : tool === 'eraser' ? 'cursor-pointer' : 'cursor-crosshair'
            }`}
            style={{
              left: `${box.x}%`,
              top: `${box.y}%`,
              width: `${box.w}%`,
              height: `${box.h}%`,
            }}
          >
            {/* Top-Left Shotori Orange Dimension Pill */}
            <div className="pointer-events-none absolute -top-6 left-0 inline-flex items-center gap-1.5 rounded bg-[#ff6a00] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0b0c10] shadow">
              <span>
                {pixelW} × {pixelH}
              </span>
            </div>

            {/* 8 Resize Handles */}
            {(
              [
                ['nw', '-left-1.5 -top-1.5 cursor-nwse-resize'],
                ['n', 'left-1/2 -translate-x-1/2 -top-1.5 cursor-ns-resize'],
                ['ne', '-right-1.5 -top-1.5 cursor-nesw-resize'],
                ['e', '-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize'],
                ['se', '-right-1.5 -bottom-1.5 cursor-nwse-resize'],
                ['s', 'left-1/2 -translate-x-1/2 -bottom-1.5 cursor-ns-resize'],
                ['sw', '-left-1.5 -bottom-1.5 cursor-nesw-resize'],
                ['w', '-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize'],
              ] as [DragHandle, string][]
            ).map(([h, posClass]) => (
              <div
                key={h}
                onPointerDown={(e) => startHandleDrag(h, e)}
                className={`absolute h-3 w-3 rounded-full border border-[#12131a] bg-[#ff6a00] shadow hover:scale-125 transition-transform ${posClass}`}
              />
            ))}
          </div>

          {/* 3x Pixel Loupe Magnifier HUD while Resizing */}
          {activeDrag && activeDrag !== 'move' && pointerPct && (
            <div
              className="pointer-events-none absolute z-30 rounded-lg border border-[#3e3e4c] bg-[#16161d]/95 p-2 shadow-2xl"
              style={{
                left: `${Math.min(76, pointerPct.x + 3)}%`,
                top: `${Math.max(8, pointerPct.y - 16)}%`,
              }}
            >
              <div className="grid grid-cols-5 gap-0.5 rounded border border-white/10 p-0.5 bg-[#0c0e15]">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 w-2 ${
                      i === 12
                        ? 'bg-[#ff6a00]'
                        : i % 3 === 0
                          ? 'bg-[#2a3048]'
                          : 'bg-[#171b29]'
                    }`}
                  />
                ))}
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#e8e8ee]">
                {pixelX}, {pixelY} · <span className="text-[#ff8533]">3×</span>
              </div>
            </div>
          )}

          {/* Authentic GPUI 2-Row Floating Toolbar (Theme::dark() exact colors) */}
          <div
            data-toolbar-root="true"
            className="absolute z-20 flex flex-col items-start gap-1.5"
            style={{ left: `${toolbarLeft}%`, top: `${toolbarTop}%` }}
          >
            {/* Row 1: Tools + Separators + Exits */}
            <div className="flex flex-wrap items-center gap-0.5 rounded-lg border border-[#3e3e4c] bg-[#202028]/98 px-1.5 py-1 shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
              {toolButtons.map((btn) => {
                const selected = tool === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    title={`${btn.label} (${btn.key})`}
                    onClick={() => setTool(btn.id)}
                    className={`flex h-7 w-7 items-center justify-center rounded-md transition cursor-pointer ${
                      selected
                        ? 'bg-[#3a2823] text-[#ff6a00] ring-1 ring-[#ff6a00]/80'
                        : 'text-[#e8e8ee] hover:bg-[#2c2c3a]'
                    }`}
                  >
                    <ToolbarIcon id={btn.icon} size={15} />
                  </button>
                );
              })}

              <button
                type="button"
                title={isZh ? '清空标注 (Ctrl+Shift+Del)' : 'Clear marks (Ctrl+Shift+Del)'}
                onClick={() => setMarks([])}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#e8e8ee] hover:bg-[#2c2c3a] cursor-pointer"
              >
                <ToolbarIcon id="clear" size={15} />
              </button>

              <div className="mx-1 h-4 w-px bg-[#3e3e4c]" />

              {/* Exit Actions */}
              <button
                type="button"
                title={isZh ? '本地离线 OCR (Ctrl+O)' : 'On-Device OCR (Ctrl+O)'}
                onClick={() =>
                  showToast(
                    'ocr',
                    isZh ? 'PP-OCRv6 本地识别完成' : 'PP-OCRv6 Text Extracted Locally',
                    'pub fn freeze_outputs(conn: &Connection) -> Result<Vec<Frame>>'
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#e8e8ee] hover:bg-[#2c2c3a] cursor-pointer"
              >
                <ToolbarIcon id="ocr" size={15} />
              </button>

              <button
                type="button"
                title={isZh ? '扫描二维码 (Ctrl+Q)' : 'Scan QR Code (Ctrl+Q)'}
                onClick={() =>
                  showToast(
                    'qr',
                    isZh ? '二维码已解码并复制 (Ctrl+Q)' : 'QR Payload Decoded (Ctrl+Q)',
                    'https://github.com/shotori-screenshot/shotori'
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#e8e8ee] hover:bg-[#2c2c3a] cursor-pointer"
              >
                <ToolbarIcon id="qr" size={15} />
              </button>

              <button
                type="button"
                title={isZh ? '置顶贴图 (Ctrl+P)' : 'Float as Pin (Ctrl+P)'}
                onClick={() => {
                  setPinCount((c) => c + 1);
                  showToast(
                    'pin',
                    isZh ? '已钉为桌面置顶贴图' : 'Pinned to Desktop Layer',
                    `${pixelW} × ${pixelH} px · Drag across screens, wheel to zoom`
                  );
                }}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#e8e8ee] hover:bg-[#2c2c3a] cursor-pointer"
              >
                <ToolbarIcon id="pin" size={15} />
              </button>

              <a
                href="#workflows"
                title={isZh ? '滚动长截图 (Ctrl+L)' : 'Long Screenshot (Ctrl+L)'}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#e8e8ee] hover:bg-[#2c2c3a]"
              >
                <ToolbarIcon id="scroll" size={15} />
              </a>

              <button
                type="button"
                title={isZh ? '直接保存 (Ctrl+S)' : 'Save Screenshot (Ctrl+S)'}
                onClick={() =>
                  showToast(
                    'save',
                    isZh ? '已直接保存截图' : 'Saved via Direct Save',
                    `~/Pictures/Shotori/Shotori_2026-11-18_${pixelW}x${pixelH}.png`
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#e8e8ee] hover:bg-[#2c2c3a] cursor-pointer"
              >
                <ToolbarIcon id="save" size={15} />
              </button>

              <button
                type="button"
                title={isZh ? '复制到剪贴板 (Ctrl+C)' : 'Copy to Clipboard (Ctrl+C)'}
                onClick={() =>
                  showToast(
                    'copy',
                    isZh ? '已写入 Wayland 剪贴板' : 'Copied to Wayland Clipboard',
                    `image/png · ${pixelW} × ${pixelH} px (wlr-data-control)`
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-md bg-[#ff6a00]/18 text-[#ff8533] hover:bg-[#ff6a00]/30 cursor-pointer"
              >
                <ToolbarIcon id="copy" size={15} />
              </button>
            </div>

            {/* Row 2: Parameter Sub-bar (Stroke Width Slider + 7 Factory Swatches) */}
            {tool !== 'select' && tool !== 'eraser' && (
              <div className="flex items-center gap-2.5 rounded-lg border border-[#3e3e4c] bg-[#202028]/98 px-2.5 py-1 shadow-xl">
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  aria-label="Stroke width"
                  className="h-1 w-16 sm:w-20 accent-[#ff6a00] cursor-pointer"
                />
                <span className="w-4 text-center font-mono text-[11px] text-[#e8e8ee]">
                  {strokeWidth}
                </span>
                <div className="h-3.5 w-px bg-[#3e3e4c]" />
                <div className="flex items-center gap-1">
                  {ANNOTATION_SWATCHES.map((hex, i) => {
                    const active = i === colorIdx;
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setColorIdx(i)}
                        aria-label={`Color ${hex}`}
                        className={`h-4 w-4 rounded-[4px] transition cursor-pointer ${
                          active ? 'ring-2 ring-[#ff6a00] ring-offset-1 ring-offset-[#202028] scale-105' : ''
                        }`}
                        style={{
                          backgroundColor: hex,
                          border: '1px solid rgba(255,255,255,0.22)',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Live Desktop Notification / Output Chip */}
          {toast && (
            <div
              data-toolbar-root="true"
              className="absolute right-3 bottom-3 z-30 max-w-xs sm:max-w-sm rounded-xl border border-[#ff6a00]/50 bg-[#16161d]/95 p-3 shadow-2xl backdrop-blur"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#ff8533]">{toast.title}</span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="text-xs text-[#8b90a6] hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="mt-1 rounded bg-[#0d0f16] px-2.5 py-1.5 font-mono text-[11px] text-[#e4e7f2] break-all">
                {toast.detail}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stage Footer Hint Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-[#11131b] px-4 py-2 text-[11px] text-[#8d92a8]">
        <span>
          {isZh
            ? '提示：直接拖拽橙色控制点改变选区大小，或在选区内按住鼠标绘制箭头、矩形、序号气泡。'
            : 'Tip: Drag any orange handle to resize the region, or drag inside the selection to draw arrows, shapes & sequence badges.'}
        </span>
        <div className="flex items-center gap-2 font-mono">
          <span>{marks.length} {isZh ? '个对象' : 'marks'}</span>
          <span>·</span>
          <button
            type="button"
            onClick={() => {
              setMarks(INITIAL_MARKS);
              setBox({ x: 5.5, y: 14, w: 54, h: 58 });
              setToast(null);
            }}
            className="text-[#ff8533] hover:underline cursor-pointer"
          >
            {isZh ? '重置画布' : 'Reset stage'}
          </button>
        </div>
      </div>
    </div>
  );
}
