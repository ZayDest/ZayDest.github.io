import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// The theme script runs inline before first paint, so the content security policy needs its hash.
const themeScript = readFileSync(new URL('./src/lib/theme.js', import.meta.url), 'utf8');
const themeHash = `sha256-${createHash('sha256').update(themeScript).digest('base64')}`;

export default defineConfig({
  site: 'https://zaydest.github.io',
  trailingSlash: 'always',
  compressHTML: true,
  devToolbar: { enabled: false },
  // The default highlighter writes inline styles, which the content security policy blocks.
  markdown: { syntaxHighlight: false },
  integrations: [react(), sitemap()],
  security: {
    csp: {
      scriptDirective: { hashes: [themeHash] },
      directives: ["default-src 'self'", "img-src 'self' data:", "object-src 'none'", "base-uri 'self'"],
    },
  },
  // Small files stay files. Embedding them as data: addresses would break the content security policy.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
