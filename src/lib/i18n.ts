import type { Locale } from './docs-nav';

export const UI_STRINGS = {
  en: {
    meta: {
      siteTitle: 'Shotori — Wayland-Native Screenshot Instrument',
      siteDescription:
        'Freeze every screen, snap a selection, annotate with 14 editable tools, float desktop pins, stitch scrolling pages live, and decode QR & on-device OCR — built in Rust with gpui-kit.',
    },
    nav: {
      stage: 'Live Stage',
      workflows: 'Workflows',
      themes: 'Themes',
      cli: 'CLI',
      docs: 'Docs',
      search: 'Search docs…',
      searchShort: 'Search',
      github: 'GitHub',
      langSwitch: '简体中文',
    },
    hero: {
      eyebrow: 'v0.18.1 · Wayland-Native · Hand-drawn with gpui-kit',
      titleLine1: 'Freeze the desktop.',
      titleLine2: 'Route every pixel locally.',
      subtitle:
        'A GPU-rendered screenshot instrument for niri, Hyprland, sway, and wlroots compositors. Snap windows or mixed-HiDPI regions, edit annotations after placement, float reference pins, stitch scrolling pages live, and extract OCR text or QR payloads offline.',
      primaryCta: 'Read Documentation',
      secondaryCta: 'Explore CLI & Keybinds',
      installLabel: 'Quick install & compositor bind',
      copied: 'Copied',
      copy: 'Copy',
      protocols: ['zwlr-screencopy-v1', 'wlr-layer-shell-v1', 'On-Device PP-OCRv6', 'MIT License'],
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
      editOnGithub: 'Source & Issues on GitHub',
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
        '定格全部屏幕，智能吸附窗口与选区，内置 14 种可二次编辑标注工具、桌面置顶贴图、实时预览滚动长截图、二维码解码与本地离线 OCR —— 基于 Rust 与 gpui-kit 手绘打造。',
    },
    nav: {
      stage: '交互工作台',
      workflows: '核心能力',
      themes: '主题引擎',
      cli: '命令行',
      docs: '文档',
      search: '搜索文档…',
      searchShort: '搜索',
      github: 'GitHub',
      langSwitch: 'English',
    },
    hero: {
      eyebrow: 'v0.18.1 · Wayland 原生 · gpui-kit GPU 手绘界面',
      titleLine1: '定格桌面一瞬，',
      titleLine2: '让像素在本机自由流转。',
      subtitle:
        '专为 niri、Hyprland、sway 等 wlroots 系合成器打造的原生截图工具。支持跨屏混合缩放选区、落笔后仍可随时编辑的矢量标注、跨屏置顶贴图、带实时侧边预览的滚动长截图，以及完全离线的 PP-OCR 文字提取与二维码识别。',
      primaryCta: '阅读完整文档',
      secondaryCta: '查看 CLI 与键位配置',
      installLabel: '快速安装与合成器快捷键绑定',
      copied: '已复制',
      copy: '复制',
      protocols: ['zwlr-screencopy-v1', 'wlr-layer-shell-v1', '本地离线 PP-OCRv6', 'MIT 开源协议'],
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
      editOnGithub: 'GitHub 源码与 Issue 反馈',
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
