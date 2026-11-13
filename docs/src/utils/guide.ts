import { getCollection } from 'astro:content';
import { GROUPS, type NavGroup } from './constants';

export interface NavPage {
  id: string;
  title: string;
  summary: string;
  icon: string;
}
export interface ResolvedGroup extends Omit<NavGroup, 'pages'> {
  pages: NavPage[];
}

/** Navigation tree with titles and icons resolved from the content frontmatter. */
export async function getNav(): Promise<ResolvedGroup[]> {
  const entries = await getCollection('guide');
  const byId = new Map(entries.map((e) => [e.id, e]));
  return GROUPS.map((g) => ({
    ...g,
    pages: g.pages.flatMap((id) => {
      const e = byId.get(id);
      return e ? [{ id, title: e.data.title, summary: e.data.summary, icon: e.data.icon }] : [];
    }),
  }));
}
