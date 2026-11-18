# Shotori Website

Official website and bilingual documentation for [Shotori](https://github.com/shotori-screenshot/shotori) — a Wayland-native screenshot instrument built in Rust with `gpui-kit`.

## Stack

- **Astro 7** + **Content Collections** (`src/content.config.ts`)
- **React 19** (`@astrojs/react`) interactive islands
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- Bilingual routing: English at `/` and 简体中文 at `/zh-cn/`

## Development

```bash
pnpm install
pnpm astro dev --background   # start background dev server at http://localhost:4321
pnpm astro dev status         # check status
pnpm astro dev stop           # stop background dev server
pnpm build                    # build static output into dist/
pnpm preview                  # preview built site locally
```

## Directory Layout

```text
src/
├── assets/                   # Official Shotori branding & Wayland screenshots
├── components/
│   ├── interactive/          # Live Capture Stage, Workbench, Theme Studio, CLI, Search
│   ├── landing/              # Bilingual landing view
│   └── shell/                # Unified header & footer
├── content/docs/             # English docs (root) & 简体中文 docs (zh-cn/)
├── layouts/                  # BaseLayout & 3-column DocsLayout
├── lib/                      # Themes, i18n strings, navigation & search index
├── pages/                    # Landing routes, [...slug] docs routes, 404, sitemap.xml
└── styles/global.css         # Design tokens, keycap styles & documentation typography
```

## Deployment

Deployed as static output on Vercel at [https://shotori.mengh04.top](https://shotori.mengh04.top).
