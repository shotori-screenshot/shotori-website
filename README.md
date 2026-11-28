# Shotori Website

The [product page](https://shotori.mengh04.top/) and [user guide](https://shotori.mengh04.top/getting-started/quick-start/) for [Shotori](https://github.com/shotori-screenshot/shotori), a native screenshot tool for Wayland. Both are available in [Simplified Chinese](https://shotori.mengh04.top/zh-cn/).

The pages show real captures of Shotori's Native Shell (NSH) interface. Day and night scenes include the app's own toolbar, selection handles and settings. The site follows the system color scheme until the reader selects a theme in the header.

## Develop locally

Astro 7 builds the static pages from content collections. The site uses Tailwind CSS 4 and React 19 for document search.

```sh
pnpm install
pnpm astro dev --background
```

Open [localhost:4321](http://localhost:4321/). Use `pnpm astro dev status` to check the server and `pnpm astro dev stop` to stop it.

```sh
pnpm build
pnpm preview
```

Vercel serves the contents of `dist/` at [shotori.mengh04.top](https://shotori.mengh04.top/).

## Update the site

- Edit the bilingual product page in `src/components/landing/LandingView.astro`.
- Keep English articles in `src/content/docs/` and their Chinese counterparts under `src/content/docs/zh-cn/`. Register new guides in `src/lib/docs-nav.ts`. Use relative links with trailing slashes between articles.
- Set the documentation version in `src/lib/site.ts`. Shared styles live in `src/styles/global.css` and article typography in `src/styles/prose.css`.

## Add a screenshot

Capture the same task in both app themes. Store the WebP pair in `src/assets/screenshots/`, using `pin.webp` and `night-pin.webp` as a naming example. For screenshots that contain text, include the language suffix on each file, such as `ocr-en.webp`, `night-ocr-en.webp`, `ocr-zh.webp` and `night-ocr-zh.webp`.

The product page and articles share `src/components/NativeShot.astro`. To show a capture at the top of a guide, add its name and a localized description to the article's frontmatter.

```yaml
screenshot:
  name: pin
  alt: A tea set pinned at 140% zoom
```

Run `pnpm build` to check both variants exist. Check each language on desktop and mobile, switch themes, then reload the page to verify that the scene and the toolbar still match the selected theme.
