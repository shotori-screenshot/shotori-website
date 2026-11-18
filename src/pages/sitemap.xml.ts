import type { APIRoute } from 'astro';
import { FLAT_DOCS_NAV, docHref, homeHref } from '../lib/docs-nav';

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://shotori.mengh04.top');
  const paths = [
    homeHref('en', '/'),
    homeHref('zh-cn', '/'),
    ...FLAT_DOCS_NAV.map((item) => docHref('en', item.slug, '/')),
    ...FLAT_DOCS_NAV.map((item) => docHref('zh-cn', item.slug, '/')),
  ];

  const urls = paths
    .map((p) => `  <url><loc>${new URL(p, origin).toString()}</loc></url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
