// Draws the stills of all 3D pictures again. Run "npm run stills" and open the address it prints in your browser.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp'; // Comes with Astro.
import { shapes } from '../src/lib/shapes.ts';

const file = (path) => fileURLToPath(new URL(`../src/${path}`, import.meta.url));
// The browser draws with the site's own engine and hands each picture back.
const page = `<!doctype html><title>Stills</title><body style="margin:2rem;background:#0a0708;color:#fff;font-family:sans-serif"><p>Drawing</p><canvas style="width:40rem"></canvas>
<script type="module">
import { darkroom } from '/scene.ts';
import { pose, reach, shapes, views } from '/shapes.ts';
const canvas = document.querySelector('canvas'), say = (text) => { document.querySelector('p').textContent = text; }, width = 2000;
const room = await darkroom(canvas, { keep: true });
if (room) {
  for (const name of Object.keys(shapes)) {
    const [across, up] = views[name].span, height = 2 * Math.round((width / 2) * (up / across)), { still = 0.5, pitch, lift } = pose(name);
    [canvas.width, canvas.height] = [width, height];
    room.draw({ from: name, to: name, morph: 1, time: 3, turn: [still, pitch], unit: reach(name, width, height), lift, width, height });
    await fetch('/' + name, { method: 'POST', body: await new Promise((done) => canvas.toBlob(done)) });
    say(name);
  }
  await fetch('/done', { method: 'POST' });
  say('All stills are drawn. You can close this page.');
} else say('This browser draws without hardware graphics. Please try another one.');
</script>`;

const server = createServer(async (request, response) => {
  const name = request.url.slice(1);
  if (request.method === 'POST' && name in shapes) {
    const parts = [];
    for await (const part of request) parts.push(part);
    await sharp(Buffer.concat(parts)).resize(1000).webp({ quality: 86, effort: 5 }).toFile(file(`assets/forms/${name}.webp`));
    console.log(name);
  }
  if (['scene.ts', 'shapes.ts'].includes(name)) response.setHeader('content-type', 'text/javascript').end(stripTypeScriptTypes(readFileSync(file(`lib/${name}`), 'utf8')));
  else response.setHeader('content-type', 'text/html').end(name ? '' : page);
  if (name === 'done') server.close(() => server.closeAllConnections()), server.closeIdleConnections();
});
server.listen(4390, 'localhost', () => console.log('Open http://localhost:4390 in your browser.'));
