// Checks the built site in dist/. Run "npm run build" first.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const site = 'https://zaydest.github.io';
const pages = globSync('dist/**/*.html').map((file) => {
  const html = readFileSync(file, 'utf8');
  return { file, html, path: file.replace(/^dist/, '').replace(/index\.html$/, '') };
});
const all = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((match) => match[1].replaceAll('&amp;', '&'));

test('the site was built', () => assert.ok(pages.length > 15, 'run "npm run build" first'));

test('every internal link and anchor leads somewhere', () => {
  const broken: string[] = [];
  for (const { path, html } of pages) {
    const ids = all(html, /\sid="([^"]+)"/g);
    broken.push(...ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `${path} uses the id "${id}" twice`));
    for (const href of all(html, /\shref="((?:\/|#)[^"]*)"/g)) {
      const { pathname, hash } = new URL(href, site + path);
      const file = `dist${pathname}${pathname.endsWith('/') ? 'index.html' : ''}`;
      const target = path === pathname ? html : existsSync(file) && readFileSync(file, 'utf8');
      if (target === false || (hash && !target.includes(`id="${hash.slice(1)}"`))) broken.push(`${path} -> ${href}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('nothing is loaded from another company', () => {
  const loads = /<(?:script|img|iframe|source|video)[^>]*\ssrc="(?:https?:)?(\/\/[^"]+)"|<link[^>]*rel="(?:stylesheet|preload|icon|modulepreload)"[^>]*href="https?:/;
  for (const { path, html } of pages) assert.doesNotMatch(html, loads, path);
  for (const css of globSync('dist/_astro/*.css')) assert.doesNotMatch(readFileSync(css, 'utf8'), /url\(["']?(?:https?:)?\/\//, css);
});

test('every page can be found and shared', () => {
  const titles = new Set<string>();
  for (const { path, html } of pages) {
    const [title] = all(html, /<title>([^<]*)<\/title>/g);
    const [description] = all(html, /<meta name="description" content="([^"]*)"/g);
    assert.ok(title && !titles.has(title), `${path} needs a title of its own`);
    titles.add(title);
    assert.ok(description.length >= 20 && description.length <= 200, `${path} description is ${description.length} characters`);
    assert.equal(all(html, /(<h1[\s>])/g).length, 1, `${path} needs exactly one h1`);
    assert.match(html, /http-equiv="content-security-policy"/i, `${path} has no content security policy`);
    if (path !== '/404.html') assert.ok(html.includes(`<link rel="canonical" href="${site}${path}"`), `${path} canonical address`);
    for (const json of all(html, /<script type="application\/ld\+json">([^<]*)<\/script>/g)) JSON.parse(json);
  }
});

test('drafts and templates stay private', () => {
  for (const file of globSync('src/content/articles/*.md')) {
    const id = file.split('/').pop()!.replace('.md', '');
    if (id.startsWith('_') || !/^draft: false$/m.test(readFileSync(file, 'utf8'))) {
      assert.ok(!pages.some(({ html, path }) => path.includes(id) || html.includes(`/insights/${id}/`)), `${id} is a draft but was published`);
    }
  }
});
