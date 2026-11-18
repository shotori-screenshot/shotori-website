import { getCollection } from 'astro:content';
import { DOCS_NAV, docHref, type Locale } from './docs-nav';
import type { SearchEntry } from '../components/interactive/SearchModal';

export async function getSearchEntries(locale: Locale, base?: string): Promise<SearchEntry[]> {
  const allDocs = await getCollection('docs');

  const entries: SearchEntry[] = [];

  for (const group of DOCS_NAV) {
    for (const navItem of group.items) {
      const targetId = locale === 'zh-cn' ? `zh-cn/${navItem.slug}` : navItem.slug;
      const found =
        allDocs.find((d) => d.id === targetId) ??
        allDocs.find((d) => d.id === navItem.slug);

      if (!found) continue;

      const bodySnippet = (found.body ?? '')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/[#>*_`|\[\]()-]/g, ' ')
        .replace(/\s+/g, ' ')
        .slice(0, 600);

      entries.push({
        title: found.data.title,
        description: found.data.description,
        section: group.title[locale],
        href: docHref(locale, navItem.slug, base),
        keywords: `${navItem.slug} ${bodySnippet}`,
      });
    }
  }

  return entries;
}
