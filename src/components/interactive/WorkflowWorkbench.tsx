import React, { useState } from 'react';
import type { Locale } from '../../lib/docs-nav';
import { ToolbarIcon, type ToolbarIconId } from './ShotoriIcons';

interface Props {
  locale: Locale;
  base: string;
}

type SettingsTab =
  | 'appearance'
  | 'capture'
  | 'annotation'
  | 'export'
  | 'desktop'
  | 'keys'
  | 'ocr'
  | 'advanced'
  | 'about';

const TOOL_PILLS: { id: ToolbarIconId; key: string; en: string; zh: string }[] = [
  { id: 'select', key: 'V', en: 'Select', zh: '选择编辑' },
  { id: 'rectangle', key: 'R', en: 'Rect', zh: '矩形' },
  { id: 'ellipse', key: 'E', en: 'Ellipse', zh: '椭圆' },
  { id: 'line', key: 'L', en: 'Line', zh: '直线' },
  { id: 'polyline', key: 'P', en: 'Polyline', zh: '折线' },
  { id: 'arrow', key: 'A', en: '7 Arrows', zh: '7种箭头' },
  { id: 'number', key: 'N', en: 'Badges', zh: '序号气泡' },
  { id: 'text', key: 'T', en: 'IME Text', zh: '中英文字' },
  { id: 'pencil', key: 'B', en: 'Pencil', zh: '平滑画笔' },
  { id: 'highlighter', key: 'H', en: 'Highlight', zh: '荧光笔' },
  { id: 'mosaic', key: 'M', en: 'Mosaic', zh: '马赛克/模糊' },
  { id: 'magnifier', key: 'G', en: '1–8× Lens', zh: '放大镜' },
  { id: 'spotlight', key: '⇧H', en: 'Spotlight', zh: '聚光灯' },
  { id: 'eraser', key: 'D', en: 'Eraser', zh: '整对象橡皮' },
];

export default function WorkflowWorkbench({ locale, base }: Props) {
  const isZh = locale === 'zh-cn';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const media = (rel: string) => `${cleanBase}media/${rel}`;

  // OCR / QR interactive output preview
  const [decodeTab, setDecodeTab] = useState<'ocr' | 'qr'>('ocr');
  const [joinLines, setJoinLines] = useState(false);

  // All 9 Settings pages real-screenshot showcase tab
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('capture');

  // Sequence badge + whole-object eraser micro-demo
  const [seqFormat, setSeqFormat] = useState<'decimal' | 'alpha' | 'roman'>('decimal');
  const [deletedSecond, setDeletedSecond] = useState(false);
  const [renumberOnDelete, setRenumberOnDelete] = useState(true);

  const formatBadge = (n: number) => {
    if (seqFormat === 'alpha') return String.fromCharCode(64 + n);
    if (seqFormat === 'roman') return ['I', 'II', 'III'][n - 1] ?? String(n);
    return String(n);
  };

  const rawOcrLines = [
    'Wayland 原生截图工具 · Shotori',
    'Offline PP-OCRv6 recognizes Chinese, English,',
    'and terminal snippets with zero cloud upload.',
  ];

  const settingsTabs: {
    id: SettingsTab;
    label: { en: string; 'zh-cn': string };
    cmd: string;
    caption: { en: string; 'zh-cn': string };
  }[] = [
    {
      id: 'appearance',
      label: { en: 'Appearance', 'zh-cn': '外观与语言' },
      cmd: 'shotori settings appearance',
      caption: {
        en: 'Pick from all 19 built-in dark & light palettes (including Capsule & Catppuccin), switch UI language, or toggle reduced motion.',
        'zh-cn': '内置 19 套深浅主题实时预览切换（含 Capsule、Catppuccin 等），支持中英界面与减弱动态效果。',
      },
    },
    {
      id: 'capture',
      label: { en: 'Capture & Toolbar', 'zh-cn': '截图与工具栏' },
      cmd: 'shotori settings capture',
      caption: {
        en: 'Drag to reorder or hide any of the 23 toolbar buttons visually (hidden tools keep their shortcuts), and tune smart-region & crosshair HUD.',
        'zh-cn': '可视化拖拽排序或隐藏任意工具栏按钮（快捷键依然生效），并配置智能选区、窗口吸附与全屏参考线。',
      },
    },
    {
      id: 'annotation',
      label: { en: 'Annotations', 'zh-cn': '标注与调色板' },
      cmd: 'shotori settings annotation',
      caption: {
        en: 'Customize all 7 annotation color swatches, default fonts, pencil smoothing, highlighter blend mode, mosaic strength, and badge auto-renumbering.',
        'zh-cn': '自定义 7 格标注调色板、默认字体、画笔平滑、荧光笔正片叠底、马赛克强度与序号删除自动重排。',
      },
    },
    {
      id: 'export',
      label: { en: 'Export & Save', 'zh-cn': '保存与导出' },
      cmd: 'shotori settings export',
      caption: {
        en: 'Enable zero-dialog direct save with strftime + {w}×{h} filename templates, PNG/JPEG/WebP quality, and simultaneous copy-on-save.',
        'zh-cn': '开启免弹窗直接保存，自定义时间戳与物理宽高文件名模板、PNG/JPEG/WebP 格式及保存同步复制。',
      },
    },
    {
      id: 'desktop',
      label: { en: 'Pins & Tray', 'zh-cn': '贴图、托盘与通知' },
      cmd: 'shotori settings desktop',
      caption: {
        en: 'Configure floating pin borders, wheel-zoom step & modifier, desktop notification behavior, and resident system tray preferences.',
        'zh-cn': '配置置顶贴图边框、滚轮缩放步长与修饰键、桌面通知策略与系统托盘行为。',
      },
    },
    {
      id: 'keys',
      label: { en: '25 Shortcuts', 'zh-cn': '快捷键定制' },
      cmd: 'shotori settings keys',
      caption: {
        en: 'Record and rebind all 25 capture, export, annotation tool, and undo/redo shortcuts directly — tooltips update automatically.',
        'zh-cn': '直接录制修改全部 25 组截图出口、标注工具与撤销重做键位，工具栏悬浮提示自动同步更新。',
      },
    },
    {
      id: 'ocr',
      label: { en: 'Offline OCR', 'zh-cn': '离线 OCR 模型' },
      cmd: 'shotori settings ocr',
      caption: {
        en: 'Manage all 6 curated PP-OCRv6 model tiers with SHA-256 verification, line-joining behavior, or point to custom local ONNX models.',
        'zh-cn': '一键管理 6 档官方 SHA-256 校验 PP-OCRv6 模型、换行拼接模式，或接入自定义本地 ONNX 模型管道。',
      },
    },
    {
      id: 'advanced',
      label: { en: 'Advanced', 'zh-cn': '高级与长截图' },
      cmd: 'shotori settings advanced',
      caption: {
        en: 'Fine-tune long-screenshot default axis, max height limit, pixel matching strictness, and compositor protocol diagnostics.',
        'zh-cn': '微调滚动长截图默认方向、最大拼接长度、匹配策略与底层协议调试选项。',
      },
    },
    {
      id: 'about',
      label: { en: 'About', 'zh-cn': '关于 Shotori' },
      cmd: 'shotori settings about',
      caption: {
        en: 'Inspect installed version, license details, active Wayland protocol info, and quick links to documentation & issue tracker.',
        'zh-cn': '查看当前版本、MIT 开源许可、Wayland 环境状态及文档与反馈入口。',
      },
    },
  ];

  const activeSettings = settingsTabs.find((s) => s.id === settingsTab) ?? settingsTabs[0];

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* ROW 1: Live Long-Capture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-white/12 bg-[#0b0d14] shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          <div className="relative aspect-[16/9] w-full bg-[#0b0d14]">
            <img
              src={media('long-capture-poster.webp')}
              alt={isZh ? 'Shotori 实时滚动长截图演示' : 'Shotori live long-capture demo'}
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <video
              className="relative z-10 block h-full w-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              poster={media('long-capture-poster.webp')}
            >
              <source src={media('long-capture.webm')} type="video/webm" />
              <source src={media('long-capture.mp4')} type="video/mp4" />
            </video>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6a00]/35 bg-[#2a1f1c] px-3 py-1 font-mono text-xs text-[#ff8a3d]">
              <ToolbarIcon id="scroll" size={14} />
              {isZh ? '滚动长截图' : 'Live Long Capture'}
            </span>
            <kbd>Ctrl + L</kbd>
          </div>

          <h3 className="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-white leading-tight">
            {isZh
              ? '你只管自然滚动，绝不拼错一行'
              : 'Scroll naturally. Never corrupt a single row.'}
          </h3>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#a1a7bb]">
            {isZh
              ? '放弃脆弱的合成滚轮注入：框选区域后按 Ctrl+L，亲自滚浏览器、终端或聊天窗口。右侧 254px 预览窗实时呈现变长的成图，自动忽略固定顶栏与静止背景；遇到动画干扰宁可跳过帧也不糊图。'
              : 'No flaky synthetic scroll injection. Draw a region, hit Ctrl+L, and scroll any browser, terminal, or chat app yourself while a 254px live side panel stitches in real time — stripping sticky headers and rejecting ambiguous frames cleanly.'}
          </p>

          <ul className="space-y-2 pt-1 text-xs sm:text-sm text-[#c6ccde]">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6a00]" />
              <span>
                {isZh
                  ? '同时支持纵向与横向长图拼接，结束后可直接复制、保存或一键钉成贴图'
                  : 'Vertical and horizontal axes, with instant Copy, Save, or Pin right from the preview bar'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6a00]" />
              <span>
                {isZh
                  ? '中途可随时暂停/继续、缩略图回看滑块检查前文，满长自动停驻确认'
                  : 'Pause/resume mid-scroll, scrub the minimap to inspect earlier rows, and hold safely at max length'}
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* ROW 2: 14-Tool Annotation Studio & Optical Suite */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 order-2 lg:order-1 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6a00]/35 bg-[#2a1f1c] px-3 py-1 font-mono text-xs text-[#ff8a3d]">
              <ToolbarIcon id="magnifier" size={14} />
              {isZh ? '14 种可编辑标注与光学套件' : '14 Editable Tools & Optics'}
            </span>
            <kbd>H / M / G / D</kbd>
          </div>

          <h3 className="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-white leading-tight">
            {isZh
              ? '荧光笔、马赛克、8× 放大镜与整笔橡皮擦一应俱全'
              : 'Highlighter, mosaic, 8× magnifier lens, and whole-object eraser.'}
          </h3>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#a1a7bb]">
            {isZh
              ? '每一笔标注都是独立矢量对象而非烤死的像素：支持正片叠底荧光笔、区域/涂抹脱敏马赛克、1–8× 光学放大镜、聚光灯遮罩、Fcitx5/IBus 中英输入法文字，以及一划整对象擦除并自动重排后续序号。'
              : 'Every mark lives on an editable scene graph: multiply highlighter, rectangle & brush mosaic, 1–8× optical magnifier lenses, spotlight masks, full CJK/IME text, and whole-object erasure with automatic sequence renumbering.'}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {TOOL_PILLS.map((tool) => (
              <span
                key={tool.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/8 bg-[#121520] px-2 py-1 text-[11px] text-[#cfd5e7]"
              >
                <ToolbarIcon id={tool.id} size={12} className="text-[#ff8533]" />
                <span>{isZh ? tool.zh : tool.en}</span>
                <span className="font-mono text-[10px] text-[#7c8299]">{tool.key}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2 overflow-hidden rounded-2xl border border-white/12 bg-[#0b0d14] shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          <div className="relative aspect-[16/9] w-full bg-[#0b0d14]">
            <img
              src={media('annotations-suite-poster.webp')}
              alt={isZh ? 'Shotori 14 种标注工具实机演示' : 'Shotori 14-tool annotation studio demo'}
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <video
              className="relative z-10 block h-full w-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              poster={media('annotations-suite-poster.webp')}
            >
              <source src={media('annotations-suite.webm')} type="video/webm" />
              <source src={media('annotations-suite.mp4')} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>

      {/* ROW 3: Floating Desktop Pins */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-white/12 bg-[#0b0d14] shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          <div className="relative aspect-[16/9] w-full bg-[#0b0d14]">
            <img
              src={media('floating-pin-poster.webp')}
              alt={isZh ? 'Shotori 桌面置顶贴图演示' : 'Shotori floating desktop pin demo'}
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <video
              className="relative z-10 block h-full w-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              poster={media('floating-pin-poster.webp')}
            >
              <source src={media('floating-pin.webm')} type="video/webm" />
              <source src={media('floating-pin.mp4')} type="video/mp4" />
            </video>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6a00]/35 bg-[#2a1f1c] px-3 py-1 font-mono text-xs text-[#ff8a3d]">
              <ToolbarIcon id="pin" size={14} />
              {isZh ? '跨屏置顶贴图' : 'Floating Desktop Pins'}
            </span>
            <kbd>Ctrl + P</kbd>
          </div>

          <h3 className="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-white leading-tight">
            {isZh
              ? '把文档、设计稿或色板钉在屏幕最前'
              : 'Keep specs, diffs, and references floating beside your code.'}
          </h3>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#a1a7bb]">
            {isZh
              ? '在选区里按下 Ctrl+P，截图立刻变成一块始终置顶的无边框浮窗。拖动它跨过不同缩放倍率的显示器，滚轮丝滑缩放（默认每格 12%），不用在两个窗口间反复 Alt+Tab。'
              : 'Press Ctrl+P to turn any capture into a borderless always-on-top window that outlives the capture session. Drag across mixed-scale monitors, scroll to zoom smoothly, or float local PNGs straight from the CLI.'}
          </p>

          <div className="rounded-xl border border-white/8 bg-[#10131d] px-4 py-3 font-mono text-xs text-[#cfd4e5] flex items-center justify-between gap-3">
            <span className="truncate">
              <span className="text-[#ff6a00] select-none">$ </span>
              shotori pin mockup.png --at 420,180
            </span>
            <span className="shrink-0 text-[11px] text-[#7f869f]">CLI ready</span>
          </div>
        </div>
      </div>

      {/* ROW 4: On-Device OCR & QR Decoder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 order-2 lg:order-1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#141722] p-0.5">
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
                QR Scanner
              </button>
            </div>
            <kbd>{decodeTab === 'ocr' ? 'Ctrl + O' : 'Ctrl + Q'}</kbd>
          </div>

          <h3 className="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-white leading-tight">
            {decodeTab === 'ocr'
              ? isZh
                ? '本地离线文字识别，零字节出网'
                : 'Private on-device OCR. Zero bytes leave your machine.'
              : isZh
                ? '屏幕、本地图片或管道一键扫二维码'
                : 'Decode QR codes from any selection, file, or pipe.'}
          </h3>

          <p className="text-sm leading-relaxed text-[#a1a7bb]">
            {decodeTab === 'ocr'
              ? isZh
                ? '首次使用一次性拉取约 31 MB 并做 SHA-256 校验的 PP-OCRv6 模型，此后彻底断网运行。支持中英混排、代码片段，也能挂接自定义 ONNX 模型。'
                : 'Downloads a ~31 MB SHA-256-verified PP-OCRv6 model once on first use, then runs 100% offline. Ships 6 curated tiers plus full custom ONNX pipeline support.'
              : isZh
                ? '框选二维码按 Ctrl+Q，或在命令行执行 shotori qr，网址、Wi-Fi 凭据与 OTP 密钥立刻进入剪贴板或标准输出。'
                : 'Frame any QR code and hit Ctrl+Q — or run shotori qr on an image file or stdin pipe — to extract URLs, Wi-Fi payloads, and OTP URIs locally.'}
          </p>

          {/* Compact Decoded Output Preview */}
          <div className="rounded-xl border border-white/10 bg-[#0d1018] p-3.5 space-y-2.5">
            {decodeTab === 'ocr' ? (
              <>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#40C878]">● 0 bytes network · rapidocr-core</span>
                  <label className="inline-flex items-center gap-1.5 text-[#c6ccde] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={joinLines}
                      onChange={(e) => setJoinLines(e.target.checked)}
                      className="accent-[#ff6a00]"
                    />
                    join_lines
                  </label>
                </div>
                <pre className="overflow-x-auto rounded-lg border border-white/8 bg-[#121622] p-2.5 font-mono text-xs leading-relaxed text-[#e6eaf5]">
                  {joinLines ? rawOcrLines.join(' ') : rawOcrLines.join('\n')}
                </pre>
              </>
            ) : (
              <>
                <div className="font-mono text-[11px] text-[#8d93aa]">
                  $ shotori qr --window --clipboard
                </div>
                <div className="rounded-lg border border-[#40C878]/25 bg-[#11191a] px-3 py-2 font-mono text-xs text-[#40C878] truncate">
                  https://shotori.mengh04.top
                </div>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2 overflow-hidden rounded-2xl border border-white/12 bg-[#0b0d14] shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          <div className="relative aspect-[16/9] w-full bg-[#0b0d14]">
            <img
              src={media('ocr-and-qr-poster.webp')}
              alt={isZh ? 'Shotori 离线 OCR 与二维码识别演示' : 'Shotori offline OCR and QR demo'}
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <video
              className="relative z-10 block h-full w-full object-cover"
              autoPlay
              loop
              muted
              playsInline
              poster={media('ocr-and-qr-poster.webp')}
            >
              <source src={media('ocr-and-qr.webm')} type="video/webm" />
              <source src={media('ocr-and-qr.mp4')} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>

      {/* ROW 5: Complete 9-Page Native Settings Center + Whole-Object Eraser Strip */}
      <div className="rounded-2xl border border-white/10 bg-[#10121b] p-5 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
                {isZh
                  ? '完整 9 页图形化设置中心，告别手改配置'
                  : 'Complete 9-page native Settings GUI — backed by clean TOML.'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9ca1b4]">
                {activeSettings.caption[locale]}
              </p>

              {/* All 9 Settings Pages Switcher */}
              <div className="mt-4 grid grid-cols-3 gap-1.5">
                {settingsTabs.map((tab) => {
                  const active = tab.id === settingsTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSettingsTab(tab.id)}
                      className={`rounded-lg px-2.5 py-2 text-left text-[11.5px] font-medium transition cursor-pointer truncate ${
                        active
                          ? 'bg-[#2a1f1c] border border-[#ff6a00]/55 text-[#ff8a3d]'
                          : 'bg-[#161924] border border-white/8 text-[#b5bccf] hover:border-white/18 hover:text-white'
                      }`}
                    >
                      {tab.label[locale]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Sequence Badge & Object Eraser Mini-Demo */}
            <div className="rounded-xl border border-white/8 bg-[#0b0d14] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <div className="flex items-center gap-1">
                  {(['decimal', 'alpha', 'roman'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setSeqFormat(fmt)}
                      className={`rounded px-1.5 py-0.5 cursor-pointer transition ${
                        seqFormat === fmt
                          ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/45'
                          : 'bg-[#161925] text-[#9ca1b4] border border-transparent hover:text-white'
                      }`}
                    >
                      {fmt === 'decimal' ? '1·2·3' : fmt === 'alpha' ? 'A·B·C' : 'I·II·III'}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 text-[#a9b0c5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={renumberOnDelete}
                    onChange={(e) => setRenumberOnDelete(e.target.checked)}
                    className="accent-[#ff6a00]"
                  />
                  {isZh ? '删除自动重排' : 'auto-renumber'}
                </label>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF4545] text-[11px] font-bold text-white ring-2 ring-white/85">
                    {formatBadge(1)}
                  </span>
                  {!deletedSecond && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF8A32] text-[11px] font-bold text-white ring-2 ring-white/85">
                      {formatBadge(2)}
                    </span>
                  )}
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#40C878] text-[11px] font-bold text-[#090a0f] ring-2 ring-white/85">
                    {formatBadge(deletedSecond && renumberOnDelete ? 2 : 3)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setDeletedSecond((d) => !d)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#171b29] px-2.5 py-1 font-mono text-[11px] text-[#dde1ee] hover:border-[#ff6a00]/50 transition cursor-pointer"
                >
                  <ToolbarIcon id="eraser" size={12} />
                  {deletedSecond
                    ? isZh
                      ? '撤销擦除'
                      : 'Undo'
                    : isZh
                      ? '整笔擦除 #2'
                      : 'Erase #2'}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0d14] shadow-2xl">
              <img
                src={media(`settings/${activeSettings.id}.webp`)}
                alt={activeSettings.label[locale]}
                loading="lazy"
                className="block aspect-[16/9] w-full object-cover"
              />
              <div className="flex items-center justify-between border-t border-white/8 bg-[#121520] px-3.5 py-2 font-mono text-[11px] text-[#8d93aa]">
                <span>$ {activeSettings.cmd}</span>
                <span>~/.config/shotori/settings.toml</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
