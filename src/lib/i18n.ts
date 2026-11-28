import type { Locale } from './docs-nav';

export const UI_STRINGS = {
  en: {
    meta: {
      siteTitle: 'Shotori — Wayland-Native Screenshot Instrument',
      siteDescription:
        'Freeze every screen, snap windows across mixed-HiDPI outputs, edit annotations after placement, float desktop pins, stitch scrolling pages live, and decode QR & on-device OCR — one Rust + gpui-kit binary.',
    },
    nav: {
      stage: 'Live Demo',
      workflows: 'Workflows',
      themes: 'Themes',
      cli: 'CLI & Binds',
      docs: 'Docs',
      search: 'Search docs…',
      searchShort: 'Search',
      github: 'GitHub',
      langSwitch: '简体中文',
    },
    hero: {
      eyebrow: 'v0.19.1 · Rust + gpui-kit · MIT License',
      titleLine1: 'Freeze the desktop.',
      titleLine2: 'Route every pixel locally.',
      subtitle:
        'One native Wayland binary for niri, Hyprland, sway, and wlroots. Capture mixed-HiDPI regions, edit annotations after you draw them, float reference pins, stitch scrolling pages live, and run offline OCR or QR scans.',
      primaryCta: 'Install Shotori',
      secondaryCta: 'Read Documentation',
      installLabel: 'Install & bind in seconds',
      copied: 'Copied',
      copy: 'Copy',
      protocols: ['zwlr-screencopy-v1', 'wlr-layer-shell-v1', 'Offline PP-OCRv6 & QR', 'Zero Telemetry'],
    },
    footer: {
      tagline:
        'Wayland-native capture, post-editable annotations, floating pins, live long-capture stitching, QR decoding, and private local OCR.',
      docsHeading: 'Documentation',
      projectHeading: 'Project',
      architectureHeading: 'Stack & Protocols',
      builtWith: 'Hand-drawn in Rust with gpui-kit. Zero telemetry, zero cloud uploads.',
      license: 'Released under the MIT License.',
    },
    docs: {
      onThisPage: 'On this page',
      menuToggle: 'Documentation Menu',
      previous: 'Previous',
      next: 'Next',
      editOnGithub: 'Edit this page on GitHub',
      reportIssue: 'Report an issue',
      configHint: 'Config lives in ~/.config/shotori/',
    },
    notFound: {
      code: '404 · OUT_OF_BOUNDS',
      title: 'Selection outside desktop geometry.',
      body: 'The page you requested does not exist or moved to another route.',
      backHome: 'Back to Home',
      openDocs: 'Browse Documentation',
    },
  },
  'zh-cn': {
    meta: {
      siteTitle: 'Shotori — Wayland 原生桌面截图利器',
      siteDescription:
        '定格全部屏幕，智能吸附窗口与混合缩放选区，14 种落笔后仍可修改的矢量标注、跨屏置顶贴图、实时预览滚动长截图、离线 OCR 与二维码解码 —— 单一 Rust + gpui-kit 原生二进制。',
    },
    nav: {
      stage: '实机演示',
      workflows: '核心能力',
      themes: '主题画廊',
      cli: 'CLI 与键位',
      docs: '文档',
      search: '搜索文档…',
      searchShort: '搜索',
      github: 'GitHub',
      langSwitch: 'English',
    },
    hero: {
      eyebrow: 'v0.19.1 · Rust + gpui-kit · MIT 开源',
      titleLine1: '定格桌面一瞬，',
      titleLine2: '让像素在本机自由流转。',
      subtitle:
        '专为 niri、Hyprland、sway 等 Wayland 合成器打造的单一原生二进制。跨屏混合缩放像素级对齐，落笔后随时移动改色，集齐置顶贴图、实时长截图拼接、本地离线 OCR 与二维码解码。',
      primaryCta: '立即安装',
      secondaryCta: '阅读完整文档',
      installLabel: '一条命令安装并绑定快捷键',
      copied: '已复制',
      copy: '复制',
      protocols: ['zwlr-screencopy-v1', 'wlr-layer-shell-v1', '本地离线 OCR & QR', '零遥测零上传'],
    },
    footer: {
      tagline:
        'Wayland 原生选区截图、可二次编辑标注套件、置顶浮动贴图、实时滚动长截图拼接、二维码扫描与本地私密 OCR。',
      docsHeading: '文档导航',
      projectHeading: '开源项目',
      architectureHeading: '技术栈与协议',
      builtWith: '使用 Rust 与 gpui-kit 手绘全部界面。零遥测，零云端上传。',
      license: '基于 MIT 协议开源发布。',
    },
    docs: {
      onThisPage: '本页目录',
      menuToggle: '文档目录导航',
      previous: '上一篇',
      next: '下一篇',
      editOnGithub: '在 GitHub 上编辑此页',
      reportIssue: '反馈问题',
      configHint: '配置文件位于 ~/.config/shotori/',
    },
    notFound: {
      code: '404 · 选区越界',
      title: '该路径不在当前桌面坐标内。',
      body: '你访问的页面不存在，或已迁移至新的文档路径。',
      backHome: '返回首页',
      openDocs: '浏览使用文档',
    },
  },
} as const;

export function t(locale: Locale) {
  return UI_STRINGS[locale];
}
