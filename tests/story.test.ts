import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapters, first, opening } from '../src/data/story.ts';
import { opening as work, useCases } from '../src/data/useCases.ts';
import { pose, project, reach, room } from '../src/lib/shapes.ts';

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
