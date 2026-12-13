import { defineConfig } from 'astro/config';
import icon from 'astro-icon';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import pwaOffline from './src/integrations/pwa-offline';

// Config runs in Node at build time, not through Vite, so it reads process.env
// directly rather than import.meta.env.
const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://docs.terracoreapp.co';

export default defineConfig({
  // Port of rules/environments.json in engineering-standards.
  server: { port: 4404 },
  output: 'static',
  trailingSlash: 'always',
  integrations: [icon({ include: { lucide: ['*'] } }), mdx(), sitemap(), pwaOffline()],
  site: SITE_URL,
  devToolbar: { enabled: false },
});
