import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp'; // Comes with Astro.
import { chapters, first, opening } from '../src/data/story.ts';
import { opening as work, useCases } from '../src/data/useCases.ts';
import { foot, pose, project, reach, room, shapes, ways, type ShapeName } from '../src/lib/shapes.ts';

const scenes = [first, opening, ...chapters, work, ...useCases];
// The picture on phones, a tablet upright and lying down, and two laptops.
const sizes = [[375, 300], [390, 312], [697, 336], [590, 664], [737, 616], [830, 796]];

test('labels in the 3D pictures never touch, also while the picture turns', () => {
  const touching = new Set<string>();
  for (const { shape, tags } of scenes) {
    const { still = 0.5, pitch, lift } = pose(shape);
    for (const [width, height] of sizes) for (const turn of [-0.41, -0.2, 0, 0.2, 0.41]) {
      const boxes = tags.map(({ text, at: [x0, y0, z0] }) => {
        const [x, y] = project([x0 * room(shape, width, height), y0, z0], still + turn, pitch).map((v, k) => (v + (k ? lift : 0)) * reach(shape, width, height));
        // A little wider than the text really is.
        const half = (text.length * 7 + 18) / 2;
        const left = Math.max(half + 8, Math.min(width - half - 8, width / 2 + x));
        const top = Math.max(21, Math.min(height - 21, height / 2 - y));
        return { text, left: left - half, right: left + half, top: top - 13, bottom: top + 13 };
      });
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) touching.add(`${shape} at ${width}x${height}: "${a.text}" and "${b.text}"`);
      }));
    }
  }
  assert.deepEqual([...touching], []);
});

test('every picture shows one place where a person comes in', () => {
  for (const { shape, tags } of scenes) assert.equal(tags.filter(({ person }) => person).length, 1, shape);
});

test('every round comes to rest before second 6, the moment of the still picture', () => {
  // The same sums as in the shader.
  for (const [name, make] of Object.entries(shapes)) for (const p of make()) {
    const how = Math.floor(p[19] + 0.5), start = (p[19] - how) * 20, stay = p[15], far = Math.hypot(p[16], p[17], p[18]), sized = how === ways.cut || how === ways.grow, go = sized ? 0.5 : 0.3 + 0.7 * far;
    const end = how === ways.visit || (sized && far) ? start + 2 * go + stay : how === ways.held ? start + go + 0.3 : how === ways.waver ? start + 4.1 : how === ways.turn ? start + 1.3 * far : start && how === ways.pass ? start + go : 0;
    assert.ok(end < 6, `${name}: a piece moves until second ${end.toFixed(2)}`);
    // What is held first goes back to its row, which takes 0.7 seconds.
    if (how === ways.held) assert.ok(start > 0.69, `${name}: a piece leaves its row at second ${start.toFixed(2)}, before it is back in it`);
  }
});

test('every picture can come down far enough to stand on its block', () => {
  // global.css has classes for 0 to 14%.
  for (const name of Object.keys(shapes) as ShapeName[]) { const down = Math.round(foot(name) * 100); assert.ok(down >= 0 && down <= 14, `${name} would have to come down by ${down}%`); }
});

test('every picture has a still for the dark and for the light page, and none stands in a box', async () => {
  const read = (file: string) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
  const page = read('styles/global.css').match(/--bg: #(\w{6});/)![1].match(/../g)!.map((part) => parseInt(part, 16));
  const ground = read('lib/scene.ts').match(/vec4 backdrop\(\) {[^}]*?return mix\(vec4\(mix\(vec3\((.*?)\)/)![1].split(',').map((part) => Math.round(Number(part) * 255));
  assert.deepEqual(ground, page, 'the ground in the shaders and the dark page');
  for (const name of Object.keys(shapes)) for (const light of [false, true]) {
    const file = `${name}${light ? '-light' : ''}.webp`, { data, info } = await sharp(fileURLToPath(new URL(`../src/assets/forms/${file}`, import.meta.url))).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const corner of [0, info.width - 1, data.length / 3 - info.width, data.length / 3 - 1]) {
      // Still.astro multiplies the light one into the page, so its ground has to be pure white.
      const colour = [...data.subarray(corner * 3, corner * 3 + 3)], wanted = light ? [255, 255, 255] : page;
      assert.ok(colour.every((value, i) => Math.abs(value - wanted[i]) < (light ? 1 : 4)), `${file} ends in ${colour} instead of ${wanted}`);
    }
  }
});
