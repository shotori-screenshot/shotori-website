export type Locale = 'en' | 'zh-cn';

export interface DocNavItem {
  slug: string;
  label: {
    en: string;
    'zh-cn': string;
  };
  badge?: {
    en: string;
    'zh-cn': string;
  };
}

export interface DocNavGroup {
  id: 'getting-started' | 'guides' | 'reference';
  title: {
    en: string;
    'zh-cn': string;
  };
  items: DocNavItem[];
}

export const DOCS_NAV: DocNavGroup[] = [
  {
    id: 'getting-started',
    title: {
      en: 'Getting Started',
      'zh-cn': '快速上手',
    },
    items: [
      {
        slug: 'getting-started/installation',
        label: { en: 'Installation & Compositors', 'zh-cn': '安装与合成器配置' },
      },
      {
        slug: 'getting-started/quick-start',
        label: { en: 'Quick Start', 'zh-cn': '五分钟上手' },
      },
    ],
  },
  {
    id: 'guides',
    title: {
      en: 'Core Guides',
      'zh-cn': '核心指南',
    },
    items: [
      {
        slug: 'guides/capturing',
        label: { en: 'Capturing & Regions', 'zh-cn': '区域与窗口截图' },
      },
      {
        slug: 'guides/annotating',
        label: { en: 'Annotation Studio', 'zh-cn': '标注与编辑工具' },
      },
      {
        slug: 'guides/pin',
        label: { en: 'Floating Pins', 'zh-cn': '桌面置顶贴图' },
      },
      {
        slug: 'guides/long-screenshots',
        label: { en: 'Long Screenshots', 'zh-cn': '滚动长截图拼接' },
      },
      {
        slug: 'guides/ocr',
        label: { en: 'On-Device OCR', 'zh-cn': '本地离线 OCR' },
      },
      {
        slug: 'guides/qr',
        label: { en: 'QR Code Scanner', 'zh-cn': '二维码识别' },
        badge: { en: 'v0.18.1', 'zh-cn': 'v0.18.1' },
      },
      {
        slug: 'guides/custom-actions',
        label: { en: 'Custom Toolbar Actions', 'zh-cn': '自定义工具栏动作' },
      },
    ],
  },
  {
    id: 'reference',
    title: {
      en: 'Reference',
      'zh-cn': '参考手册',
    },
    items: [
      {
        slug: 'reference/cli',
        label: { en: 'CLI Subcommands', 'zh-cn': '命令行参考 (CLI)' },
      },
      {
        slug: 'reference/shortcuts',
        label: { en: 'Shortcuts & Gestures', 'zh-cn': '快捷键与鼠标手势' },
      },
      {
        slug: 'reference/settings',
        label: { en: 'Settings & Direct Save', 'zh-cn': '配置项与直接保存' },
      },
      {
        slug: 'reference/themes',
        label: { en: 'Themes & Palettes', 'zh-cn': '主题与调色板' },
      },
      {
        slug: 'reference/ocr-custom-models',
        label: { en: 'Custom OCR Models', 'zh-cn': '自定义 OCR 模型' },
      },
      {
        slug: 'reference/faq',
        label: { en: 'FAQ & Troubleshooting', 'zh-cn': '常见问题解答' },
      },
    ],
  },
];

export const FLAT_DOCS_NAV: DocNavItem[] = DOCS_NAV.flatMap((g) => g.items);

export function withBase(path: string, base: string = import.meta.env.BASE_URL || '/'): string {
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

export function docHref(locale: Locale, slug: string, base?: string): string {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  const prefix = locale === 'zh-cn' ? `zh-cn/${cleanSlug}/` : `${cleanSlug}/`;
  return withBase(prefix, base);
}

export function homeHref(locale: Locale, base?: string): string {
  return locale === 'zh-cn' ? withBase('zh-cn/', base) : withBase('', base);
}

export function switchLocaleHref(pathname: string, targetLocale: Locale, base: string = import.meta.env.BASE_URL || '/'): string {
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  let rel = pathname;
  if (rel.startsWith(cleanBase)) {
    rel = rel.slice(cleanBase.length);
  } else {
    rel = rel.replace(/^\/+/, '');
  }

  if (rel.startsWith('zh-cn/')) {
    rel = rel.slice('zh-cn/'.length);
  } else if (rel === 'zh-cn') {
    rel = '';
  }

  if (rel === '404' || rel === '404/') {
    rel = '';
  }

  if (targetLocale === 'zh-cn') {
    return withBase(rel ? `zh-cn/${rel}` : 'zh-cn/', cleanBase);
  }
  return withBase(rel, cleanBase);
}
