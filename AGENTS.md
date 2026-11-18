## Development

When starting the dev server, use background mode:

```bash
pnpm astro dev --background
```

Manage the background server with `pnpm astro dev stop`, `pnpm astro dev status`, `pnpm astro dev logs`.

## Architecture

- Package manager is **pnpm** (`pnpm install` / `pnpm dev` / `pnpm build`).
- Stack: **Astro 7** + **React 19** (`@astrojs/react`) + **Tailwind CSS 4** (`@tailwindcss/vite`) + **Astro Content Collections** (`src/content.config.ts`). No Starlight dependency is used on pages, so landing and documentation share one unified design system (`src/styles/global.css`).
- Landing pages (`src/pages/index.astro` and `src/pages/zh-cn/index.astro`) render `src/components/landing/LandingView.astro` with interactive React islands (`src/components/interactive/`):
  - `InteractiveCaptureStage.tsx` (`client:load`): live draggable/resizable Wayland capture overlay + editable GPUI 2-row annotation toolbar + real native screenshot toggle.
  - `InstallBar.tsx` (`client:load`): AUR / Cargo / niri / Hyprland install & keybind copy bar.
  - `WorkflowWorkbench.tsx` (`client:visible`): interactive Long-Capture stitch preview, PP-OCRv6 & v0.18.1 QR decoder, Floating Pins, and Sequence Badge / Whole-Object Eraser demos.
  - `ThemeStudio.tsx` (`client:visible`): live switcher across Shotori's 16+ built-in palettes from `src/lib/themes.ts`.
  - `CliPlayground.tsx` (`client:visible`): subcommand recipes (`gui`, `full`, `ocr`, `qr`, `pin`, `outputs`, `settings`).
  - Keep all landing visuals freeze-safe (every frame renders complete immediately without `opacity: 0` initial hidden states).
- Bilingual site:
  - English docs live in `src/content/docs/<section>/<page>.md` (served at `/<section>/<page>/` via `src/pages/[...slug].astro`).
  - 简体中文 docs live in `src/content/docs/zh-cn/<section>/<page>.md` (served at `/zh-cn/<section>/<page>/` via `src/pages/zh-cn/[...slug].astro`, falling back to English if missing).
  - Keep both trees in sync page-for-page and register new pages in `src/lib/docs-nav.ts`.
- Internal links in Markdown content must stay **relative** with trailing slashes (e.g. `../quick-start/` or `../../reference/cli/`) so they resolve cleanly under any deployment base and per locale. Navigation helpers in `src/lib/docs-nav.ts` (`withBase`, `docHref`, `homeHref`, `switchLocaleHref`) prefix `import.meta.env.BASE_URL` automatically.
- Branding assets under `src/assets/` and `public/` are copied directly from the main `shotori` repository's `assets/` directory (`shotori.svg`, `shotori-512.png`, `selection-and-pins.png`, `icons/*.svg`).
- `site` in `astro.config.mjs` must match the deployed domain (`https://shotori.mengh04.top`).
