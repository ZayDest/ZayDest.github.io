// Draws the stills of all 3D pictures again, for the dark page and for the light one. Run "npm run stills" and open the address it prints in your browser.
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
  for (const name of Object.keys(shapes)) for (const theme of ['dark', 'light']) {
    // The engine lights the room like the page it is on.
    document.documentElement.dataset.theme = theme;
    const still = theme === 'light' ? name + '-light' : name;
    const [across, up] = views[name].span, height = 2 * Math.round((width / 2) * (up / across)), { still: turn = 0.5, pitch, lift } = pose(name);
    [canvas.width, canvas.height] = [width, height];
    room.draw({ from: name, to: name, morph: 1, time: 3, turn: [turn, pitch], unit: reach(name, width, height), lift, width, height });
    await fetch('/' + still, { method: 'POST', body: await new Promise((done) => canvas.toBlob(done)) });
    say(still);
  }
  await fetch('/done', { method: 'POST' });
  say('All stills are drawn. You can close this page.');
} else say('This browser draws without hardware graphics. Please try another one.');
</script>`;

const server = createServer(async (request, response) => {
  const name = request.url.slice(1);
  if (request.method === 'POST' && name.replace(/-light$/, '') in shapes) {
    const parts = [];
    for await (const part of request) parts.push(part);
    const still = sharp(Buffer.concat(parts)).resize(1000);
    // A light picture has no ground of its own. Its still gets a white one, which Still.astro multiplies into the page (#f7f4f4).
    if (name.endsWith('-light')) still.flatten({ background: '#f7f4f4' }).linear([255 / 247, 255 / 244, 255 / 244], [0, 0, 0]);
    await still.webp({ quality: 86, effort: 5 }).toFile(file(`assets/forms/${name}.webp`));
    console.log(name);
  }
  if (['scene.ts', 'shapes.ts'].includes(name)) response.setHeader('content-type', 'text/javascript').end(stripTypeScriptTypes(readFileSync(file(`lib/${name}`), 'utf8')));
  else response.setHeader('content-type', 'text/html').end(name ? '' : page);
  if (name === 'done') server.close(() => server.closeAllConnections()), server.closeIdleConnections();
});
server.listen(4390, 'localhost', () => console.log('Open http://localhost:4390 in your browser.'));
