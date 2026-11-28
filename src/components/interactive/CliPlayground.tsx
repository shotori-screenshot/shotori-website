import React, { useState } from 'react';
import type { Locale } from '../../lib/docs-nav';

interface CliRecipe {
  id: string;
  tab: { en: string; 'zh-cn': string };
  title: { en: string; 'zh-cn': string };
  desc: { en: string; 'zh-cn': string };
  commands: { cmd: string; comment: { en: string; 'zh-cn': string } }[];
}

const RECIPES: CliRecipe[] = [
  {
    id: 'gui',
    tab: { en: 'Interactive GUI', 'zh-cn': '交互选区与预选' },
    title: {
      en: 'Launch idle, or pre-select a window & arm a tool immediately',
      'zh-cn': '默认冻结全屏，或直接预选焦点窗口并挂载初始标注工具',
    },
    desc: {
      en: 'Bind different chords in niri, Hyprland, or sway for region capture, focused-window annotation, or delayed menus.',
      'zh-cn': '可在 niri、Hyprland 或 sway 中绑定多组快捷键，覆盖自由框选、焦点窗口直标或延时截图。',
    },
    commands: [
      {
        cmd: 'shotori',
        comment: { en: 'Freeze all outputs and drag or snap a selection', 'zh-cn': '冻结全部显示器，自由拖框或智能吸附窗口' },
      },
      {
        cmd: 'shotori gui --window --tool arrow',
        comment: { en: 'Pre-select focused window via IPC and arm Arrow tool', 'zh-cn': '通过合成器 IPC 预选当前焦点窗口并激活箭头工具' },
      },
      {
        cmd: 'shotori gui --delay 3 --screen',
        comment: { en: 'Wait 3s for popups/menus, then pre-select focused screen', 'zh-cn': '等待 3 秒展开菜单后冻结并预选当前屏幕' },
      },
    ],
  },
  {
    id: 'full',
    tab: { en: 'Headless Capture', 'zh-cn': '无界面脚本截图' },
    title: {
      en: 'Zero-UI capture to clipboard, file, directory, or Unix stdout pipe',
      'zh-cn': '无弹窗静默捕获，直通剪贴板、目录或 Unix 标准输出管道',
    },
    desc: {
      en: 'Accepts Shotori CSV (x,y,w,h), slurp geometry (x,y wxh), and X11 geometry (wxh+x+y).',
      'zh-cn': '完整兼容 x,y,w,h、slurp 格式 (x,y wxh) 与 X11 几何格式 (wxh+x+y)。',
    },
    commands: [
      {
        cmd: 'shotori full --screen --path ~/Pictures/Shotori',
        comment: { en: 'Capture focused monitor straight into folder', 'zh-cn': '静默截取当前焦点屏幕并自动命名保存' },
      },
      {
        cmd: 'shotori full --window --clipboard --no-notify',
        comment: { en: 'Copy focused window silently without notification', 'zh-cn': '静默复制当前活动窗口到剪贴板（不弹通知）' },
      },
      {
        cmd: 'shotori full --output DP-1 --stdout > dp1.png',
        comment: { en: 'Stream raw PNG bytes to stdout for scripts', 'zh-cn': '向标准输出写入原始 PNG 字节流供脚本串联' },
      },
    ],
  },
  {
    id: 'ocr-qr',
    tab: { en: 'OCR & QR CLI', 'zh-cn': '离线 OCR 与二维码' },
    title: {
      en: 'Extract text or decode QR payloads from live screens, files, or stdin',
      'zh-cn': '从屏幕区域、本地图片或管道输入直接提取文字与二维码',
    },
    desc: {
      en: 'Run headless recognition in shell pipelines without opening the interactive overlay.',
      'zh-cn': '无需打开交互界面，在终端脚本中即可调用本地 PP-OCRv6 引擎或 QR 解码器。',
    },
    commands: [
      {
        cmd: 'shotori ocr --download --window --clipboard',
        comment: { en: 'Auto-fetch model on first run & copy window text', 'zh-cn': '首次运行自动准备模型并将当前窗口文字写入剪贴板' },
      },
      {
        cmd: 'shotori qr invoice.png',
        comment: { en: 'Decode QR code payload from an image file to stdout', 'zh-cn': '解码本地图片中的二维码内容并打印到终端' },
      },
      {
        cmd: 'wl-paste --type image/png | shotori qr - --clipboard',
        comment: { en: 'Pipe clipboard PNG via stdin (-) into QR decoder', 'zh-cn': '通过标准输入 (-) 读取剪贴板图片并解码二维码' },
      },
    ],
  },
  {
    id: 'pin-sys',
    tab: { en: 'Pins & Outputs', 'zh-cn': '贴图与显示器' },
    title: {
      en: 'Float reference images, inspect Wayland outputs as JSON, or jump into settings',
      'zh-cn': '命令行钉起参考图、以 JSON 查询显示器拓扑，或直达指定设置页',
    },
    desc: {
      en: 'New pins automatically hand off to an existing resident pin/tray owner process over a Unix socket.',
      'zh-cn': '新贴图会通过本地 Unix Socket 自动托管给已常驻的托盘或贴图进程，轻量零冗余。',
    },
    commands: [
      {
        cmd: 'shotori pin mockup.png --output DP-2 --at 48,48',
        comment: { en: 'Float an image file at global logical coords on DP-2', 'zh-cn': '将本地图片钉在 DP-2 显示器的指定逻辑坐标上' },
      },
      {
        cmd: 'shotori outputs --json',
        comment: { en: 'Inspect wl_output + xdg_output scales, modes & bounds', 'zh-cn': '以 JSON 输出全部 Wayland 显示器的缩放、分辨率与坐标' },
      },
      {
        cmd: 'shotori settings export',
        comment: { en: 'Open Settings directly on Save & Export (auto_save)', 'zh-cn': '直接打开设置窗口并跳转到“保存与导出”页面' },
      },
    ],
  },
];

type Compositor = 'niri' | 'hyprland' | 'sway';

interface BindAction {
  id: string;
  label: { en: string; 'zh-cn': string };
  defaultOn: boolean;
  niri: string;
  hyprland: string;
  sway: string;
}

const BIND_ACTIONS: BindAction[] = [
  {
    id: 'region',
    label: { en: 'Interactive region capture', 'zh-cn': '交互选区截图' },
    defaultOn: true,
    niri: '    Mod+Shift+S { spawn "shotori"; }',
    hyprland: 'bind = SUPER SHIFT, S, exec, shotori',
    sway: 'bindsym $mod+Shift+s exec shotori',
  },
  {
    id: 'fullscreen',
    label: { en: 'Instant screen copy (Print)', 'zh-cn': '一键复制当前屏 (Print)' },
    defaultOn: true,
    niri: '    Print       { spawn "shotori" "full" "--screen" "--clipboard"; }',
    hyprland: 'bind = , Print, exec, shotori full --screen --clipboard',
    sway: 'bindsym Print exec shotori full --screen --clipboard',
  },
  {
    id: 'window-arrow',
    label: { en: 'Window snap + Arrow tool', 'zh-cn': '吸附窗口并激活箭头' },
    defaultOn: true,
    niri: '    Mod+Print   { spawn "shotori" "gui" "--window" "--tool" "arrow"; }',
    hyprland: 'bind = SUPER, Print, exec, shotori gui --window --tool arrow',
    sway: 'bindsym $mod+Print exec shotori gui --window --tool arrow',
  },
  {
    id: 'ocr',
    label: { en: 'Quick window OCR to clipboard', 'zh-cn': '焦点窗口离线 OCR' },
    defaultOn: false,
    niri: '    Mod+Shift+O { spawn "shotori" "ocr" "--window" "--clipboard"; }',
    hyprland: 'bind = SUPER SHIFT, O, exec, shotori ocr --window --clipboard',
    sway: 'bindsym $mod+Shift+o exec shotori ocr --window --clipboard',
  },
  {
    id: 'tray',
    label: { en: 'Autostart resident tray', 'zh-cn': '开机自启轻量托盘' },
    defaultOn: true,
    niri: 'spawn-at-startup "shotori" "tray"',
    hyprland: 'exec-once = shotori tray',
    sway: 'exec shotori tray',
  },
];

export default function CliPlayground({ locale }: { locale: Locale }) {
  const isZh = locale === 'zh-cn';
  const [activeTab, setActiveTab] = useState<'builder' | number>('builder');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  // Compositor keybind builder state
  const [compositor, setCompositor] = useState<Compositor>('niri');
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(BIND_ACTIONS.map((a) => [a.id, a.defaultOn]))
  );

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(text);
      setTimeout(() => setCopiedCmd(null), 1500);
    } catch {
      // ignore
    }
  };

  const buildConfigSnippet = (): { filename: string; code: string } => {
    const activeBinds = BIND_ACTIONS.filter((a) => enabled[a.id] && a.id !== 'tray');
    const includeTray = Boolean(enabled.tray);

    if (compositor === 'niri') {
      const lines: string[] = [];
      if (includeTray) {
        lines.push('spawn-at-startup "shotori" "tray"', '');
      }
      lines.push('binds {');
      for (const b of activeBinds) lines.push(b.niri);
      lines.push('}');
      return { filename: '~/.config/niri/config.kdl', code: lines.join('\n') };
    }

    if (compositor === 'hyprland') {
      const lines: string[] = [];
      if (includeTray) lines.push('exec-once = shotori tray', '');
      for (const b of activeBinds) lines.push(b.hyprland);
      return { filename: '~/.config/hypr/hyprland.conf', code: lines.join('\n') };
    }

    const lines: string[] = [];
    if (includeTray) lines.push('exec shotori tray', '');
    for (const b of activeBinds) lines.push(b.sway);
    return { filename: '~/.config/sway/config', code: lines.join('\n') };
  };

  const generated = buildConfigSnippet();
  const recipe = typeof activeTab === 'number' ? RECIPES[activeTab] : null;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#10121b] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
      {/* Top Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/8 bg-[#141723] px-4 py-3">
        <button
          type="button"
          onClick={() => setActiveTab('builder')}
          className={`rounded-lg px-3.5 py-1.5 font-mono text-xs transition cursor-pointer ${
            activeTab === 'builder'
              ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/50 font-medium'
              : 'text-[#9ca1b4] hover:text-white border border-transparent hover:bg-white/5'
          }`}
        >
          {isZh ? '合成器配置生成器' : 'Keybind Builder'}
        </button>

        {RECIPES.map((r, idx) => {
          const active = idx === activeTab;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveTab(idx)}
              className={`rounded-lg px-3.5 py-1.5 font-mono text-xs transition cursor-pointer ${
                active
                  ? 'bg-[#3a2823] text-[#ff8533] border border-[#ff6a00]/50 font-medium'
                  : 'text-[#9ca1b4] hover:text-white border border-transparent hover:bg-white/5'
              }`}
            >
              {r.tab[locale]}
            </button>
          );
        })}
      </div>

      {activeTab === 'builder' ? (
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-1.5">
              {(['niri', 'hyprland', 'sway'] as Compositor[]).map((comp) => (
                <button
                  key={comp}
                  type="button"
                  onClick={() => setCompositor(comp)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs transition cursor-pointer ${
                    compositor === comp
                      ? 'bg-white text-[#090a0f] font-semibold'
                      : 'border border-white/10 bg-[#171a26] text-[#b4bbd0] hover:text-white'
                  }`}
                >
                  {comp === 'hyprland' ? 'Hyprland' : comp}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {BIND_ACTIONS.map((action) => (
                <label
                  key={action.id}
                  className="flex items-center gap-2.5 rounded-lg border border-white/6 bg-[#141723] px-3 py-2 text-xs text-[#cfd4e5] hover:border-white/16 transition cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(enabled[action.id])}
                    onChange={(e) =>
                      setEnabled((prev) => ({ ...prev, [action.id]: e.target.checked }))
                    }
                    className="accent-[#ff6a00]"
                  />
                  <span>{action.label[locale]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-white/10 bg-[#0b0d14] overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/8 bg-[#121521] px-4 py-2.5">
                <span className="font-mono text-xs text-[#9ca2b8]">{generated.filename}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(generated.code)}
                  className="rounded-md border border-white/10 bg-[#191d2b] px-2.5 py-1 font-mono text-[11px] text-[#dce0ef] hover:border-[#ff6a00]/50 hover:text-white transition cursor-pointer"
                >
                  {copiedCmd === generated.code
                    ? isZh
                      ? '✓ 已复制'
                      : '✓ Copied'
                    : isZh
                      ? '复制配置块'
                      : 'Copy Snippet'}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto font-mono text-xs sm:text-[13px] leading-relaxed text-[#eef0f8]">
                {generated.code}
              </pre>
            </div>
          </div>
        </div>
      ) : (
        recipe && (
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="font-mono text-xs text-[#ff8533]">
                shotori [gui | full | ocr | qr | pin | outputs | tray | settings]
              </div>
              <h3 className="text-xl font-semibold text-white leading-snug">
                {recipe.title[locale]}
              </h3>
              <p className="text-sm leading-relaxed text-[#9ca1b4]">
                {recipe.desc[locale]}
              </p>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              {recipe.commands.map((item) => {
                const isCopied = copiedCmd === item.cmd;
                return (
                  <div
                    key={item.cmd}
                    className="group rounded-xl border border-white/8 bg-[#0b0d14] p-3.5 transition hover:border-white/18"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 overflow-x-auto font-mono text-xs sm:text-[13px] text-[#eef0f8]">
                        <span className="select-none text-[#ff6a00]">$</span>
                        <code className="whitespace-nowrap">{item.cmd}</code>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.cmd)}
                        className="shrink-0 rounded border border-white/10 bg-[#171a26] px-2 py-1 font-mono text-[10px] text-[#b9bfd4] hover:border-[#ff6a00]/50 hover:text-white cursor-pointer"
                      >
                        {isCopied ? (isZh ? '已复制' : 'Copied') : isZh ? '复制' : 'Copy'}
                      </button>
                    </div>
                    <div className="mt-1.5 font-mono text-[11px] text-[#7b8197]">
                      # {item.comment[locale]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}
    </div>
  );
}
