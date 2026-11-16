import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guide = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/guide' }),
  schema: z.object({
    /** Page title, sentence case. */
    title: z.string(),
    /** One sentence, shown under the title and used as meta description. */
    summary: z.string(),
    /** Lucide icon name without the `lucide:` prefix. */
    icon: z.string(),
  }),
});

export const collections = { guide };
