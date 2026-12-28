import type { Locale } from './docs-nav';

export const UI_STRINGS = {
  en: {
    meta: {
      siteTitle: 'Shotori — Screenshots for Linux, Windows and macOS',
      siteDescription: 'Capture a region, annotate it, pin a reference or extract text offline on Linux, Windows and macOS.',
    },
    nav: { docs: 'Docs', langSwitch: '简体中文' },
    docs: {
      onThisPage: 'On this page',
      menuToggle: 'All guides',
      previous: 'Previous',
      next: 'Next',
      editOnGithub: 'Edit on GitHub',
      reportIssue: 'Report an issue',
    },
    notFound: {
      title: 'Page not found',
      body: 'This page may have moved. Try searching the documentation.',
      backHome: 'Home',
      openDocs: 'Browse the docs',
    },
  },
  'zh-cn': {
    meta: {
      siteTitle: 'Shotori — 跨平台截图与录屏工具',
      siteDescription: '在 Linux、Windows 和 macOS 上截图、标注、置顶贴图和离线识别文字。',
    },
    nav: { docs: '文档', langSwitch: 'English' },
    docs: {
      onThisPage: '本页目录',
      menuToggle: '全部文档',
      previous: '上一篇',
      next: '下一篇',
      editOnGithub: '在 GitHub 上编辑',
      reportIssue: '反馈问题',
    },
    notFound: {
      title: '找不到这个页面',
      body: '页面可能已移至其他位置，试试搜索文档。',
      backHome: '返回首页',
      openDocs: '浏览文档',
    },
  },
} as const;

export function t(locale: Locale) {
  return UI_STRINGS[locale];
}
