import { getCollection } from 'astro:content';
import { groupOf } from '@utils/constants';

// Plain-text index of every guide page for the client-side search.
const plain = (mdx: string) =>
  mdx
    .replace(/^---[\s\S]*?---/, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>|[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export async function GET() {
  const entries = await getCollection('guide');
  const rows = entries.map((e) => ({
    id: e.id,
    title: e.data.title,
    group: groupOf(e.id)?.label ?? '',
    summary: e.data.summary,
    headings: Array.from((e.body ?? '').matchAll(/^#{2,3}\s+(.+)$/gm)).map((m) => m[1].trim()),
    text: plain(e.body ?? ''),
  }));
  return new Response(JSON.stringify(rows), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
