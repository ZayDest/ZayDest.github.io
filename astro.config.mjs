import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// The theme script and the fade between pages are written into each page, so the content security policy needs their hashes.
const hash = (file) => `sha256-${createHash('sha256').update(readFileSync(new URL(file, import.meta.url), 'utf8')).digest('base64')}`;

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
      scriptDirective: { hashes: [hash('./src/lib/theme.js')] },
      styleDirective: { hashes: [hash('./src/lib/fade.css')] },
      directives: ["default-src 'self'", "img-src 'self' data:", "object-src 'none'", "base-uri 'self'", "form-action 'none'"],
    },
  },
  // Small files stay files. Embedding them as data: addresses would break the content security policy.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
