/*
  The 3D forms on the site. Each function places one particle at [x, y, z, heat], in a space about two units wide.
  Heat runs from 0 (dim) to 1 (bright). A heat of 2 is the "a person decides here" white.
  Perspective brings the nearest edge lower, so wide forms seen from above are raised to stay inside the frame.
*/
type Point = [number, number, number, number];
type Shape = (i: number, n: number) => Point;

const { PI, abs, cos, exp, floor, sign, sin, sqrt } = Math;
const TAU = PI * 2;

/** A seeded generator, so each form looks the same on every visit. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rnd = seeded(7);
const spread = (width: number) => (rnd() + rnd() + rnd() - 1.5) * width;
const pick = (n: number) => floor(rnd() * n);
const ball = (radius: number, heat: number, [x, y, z]: number[] = [0, 0, 0]): Point => {
  const up = rnd() * 2 - 1;
  const turn = rnd() * TAU;
  const flat = sqrt(1 - up * up);
  const r = radius * rnd() ** 1.6;
  return [x + r * flat * cos(turn), y + r * up, z + r * flat * sin(turn), heat];
};

// Records joined to their three nearest neighbours. The layout borrows from the cosmic web: threads, and bright knots where they cross.
const halos: number[][] = [];
while (halos.length < 34) {
  const [x, y, z] = ball(1.25, 0).map((v, i) => (i < 3 ? v * 1.1 : v));
  if (halos.every((h) => (h[0] - x) ** 2 + (h[1] - y) ** 2 + (h[2] - z) ** 2 > 0.075)) halos.push([x, y, z]);
}
const threads = halos.flatMap((a, i) =>
  halos
    .map((b, j) => ({ j, d: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 }))
    .sort((p, q) => p.d - q.d)
    .slice(1, 4)
    .filter(({ j }) => j > i || rnd() < 0.3)
    .map(({ j }) => [a, halos[j]]),
);
const web: Shape = () => {
  const kind = rnd();
  if (kind < 0.09) return ball(1.3, 0.05);
  if (kind < 0.38) {
    const which = pick(halos.length);
    return ball(0.07 + (which % 5) * 0.022, which === 3 ? 2 : 1, halos[which]);
  }
  const [a, b] = threads[pick(threads.length)];
  const t = rnd();
  const loose = 0.018 + 0.05 * sin(PI * t);
  return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t + spread(loose)).concat(0.3 + 0.55 * abs(2 * t - 1)) as Point;
};

/** Four sheets of nodes with weighted links between them. */
const planes = [9, 16, 16, 4].map((n, i) =>
  Array.from({ length: n }, (_, k) => {
    const side = sqrt(n);
    const gap = 1.5 / side;
    return [i * 0.68 - 1.02, ((k % side) - (side - 1) / 2) * gap, (floor(k / side) - (side - 1) / 2) * gap];
  }),
);
const network: Shape = () => {
  const i = pick(4);
  if (rnd() < 0.42) {
    const k = pick(planes[i].length);
    return ball(0.06, i === 3 && k === 2 ? 2 : 0.45 + i * 0.18, planes[i][k]);
  }
  const from = planes[i % 3];
  const to = planes[(i % 3) + 1];
  const k = pick(from.length);
  const a = from[k];
  const b = to[(k * 5 + pick(3) * 7) % to.length];
  const t = rnd();
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 0.08 + 0.25 * t];
};

/** Nine streams drawn in to one point: many inputs, one decision. */
const decision: Shape = () => {
  if (rnd() < 0.09) return ball(0.15, 2, [0, 0.15, 0]);
  const which = pick(9);
  const t = rnd() ** 0.8;
  const turn = (which / 9) * TAU + (1 - t) * 2.6;
  const r = 0.14 + 0.97 * t;
  const loose = 0.02 + 0.07 * t;
  return [r * cos(turn) + spread(loose), sin(which * 2.1) * 0.54 * t + 0.15 + spread(loose), r * sin(turn) + spread(loose), 1 - t * 0.95];
};

/** A d-orbital. Each particle is one place a measurement could find the electron, and heat shows the sign of the wave. */
const orbital: Shape = () => {
  for (;;) {
    const [x, y, z] = [rnd() * 2.5 - 1.25, rnd() * 2.5 - 1.25, rnd() * 2.5 - 1.25];
    const r = sqrt(x * x + y * y + z * z);
    const wave = r * r * exp(-r * 4.4) * (3 * (y / r) ** 2 - 1);
    if (wave * wave > rnd() * 0.0031) return [x, y, z, wave > 0 ? 0.75 + 0.25 * rnd() : 0.1];
  }
};

// Eight forms for the case studies.
const layers: Shape = () => {
  const level = pick(3);
  if (rnd() < 0.1) return [(pick(2) - 0.5) * 0.7, rnd() * 1.1 - 0.3, (pick(2) - 0.5) * 0.7, 0.7];
  if (rnd() < 0.04) return ball(0.1, 2, [1.15, 0.3, 0]);
  const half = 0.95 - level * 0.17;
  const line = (pick(9) / 4 - 1) * half;
  const along = (rnd() * 2 - 1) * half;
  const [x, z] = rnd() < 0.5 ? [line, along] : [along, line];
  return [x, level * 0.55 - 0.3, z, 0.1 + level * 0.45];
};
const bars: Shape = () => {
  if (rnd() < 0.14) {
    const turn = rnd() * TAU;
    return [cos(turn) * 1.08, -0.6, sin(turn) * 1.08, 0.2];
  }
  const which = pick(24);
  const height = 0.3 + 0.95 * abs(sin(which * 1.7) * cos(which * 0.55));
  const turn = (which / 24) * TAU;
  const r = 0.78 + spread(0.16);
  const y = rnd() * height;
  return [cos(turn) * r + spread(0.05), y - 0.6, sin(turn) * r + spread(0.05), which === 5 ? 2 : y / 1.1];
};
const sheets: Shape = () => {
  const kind = rnd();
  if (kind < 0.12) return ball(0.2, kind < 0.02 ? 2 : 1);
  const turn = (pick(12) / 12) * TAU;
  const [c, s] = [cos(turn), sin(turn)];
  if (kind < 0.24) {
    const r = 0.2 + rnd() * 0.65;
    return [c * r, spread(0.02), s * r, 0.75];
  }
  const side = (rnd() - 0.5) * 0.36;
  const y = (pick(9) / 8 - 0.5) * 0.9;
  return [c * 0.95 - s * side, y, s * 0.95 + c * side, 0.15 + 0.4 * rnd()];
};
const gear: Shape = () => {
  const turn = rnd() * TAU;
  const rim = cos(turn * 10) > 0 ? 1.08 : 0.82;
  const kind = rnd();
  if (kind < 0.4) return [cos(turn) * rim, (rnd() - 0.5) * 0.2, sin(turn) * rim, 1];
  // The straight sides of the ten teeth.
  if (kind < 0.55) {
    const side = ((pick(20) + 0.5) / 20) * TAU;
    const r = 0.82 + 0.26 * rnd();
    return [cos(side) * r, (rnd() - 0.5) * 0.2, sin(side) * r, 0.9];
  }
  if (kind < 0.65) return [cos(turn) * 0.34, (rnd() - 0.5) * 0.2, sin(turn) * 0.34, 0.8];
  if (kind < 0.68) return ball(0.12, 2);
  const r = 0.34 + (rim - 0.34) * rnd();
  return [cos(turn) * r, sign(rnd() - 0.5) * 0.1, sin(turn) * r, 0.1 + 0.25 * r];
};
const funnel: Shape = () => {
  if (rnd() < 0.05) return ball(0.1, 2, [0, -1.05, 0]);
  const t = rnd() ** 0.7;
  const r = 0.06 + 1.02 * t ** 2.1;
  const turn = (pick(11) / 11) * TAU - t * 3.4 + spread(0.16);
  return [r * cos(turn), t * 1.75 - 0.95, r * sin(turn), 1 - t * 0.95];
};
const shelf: Shape = () => {
  if (rnd() < 0.22) return [(rnd() * 2 - 1) * 1.05, pick(4) * 0.5 - 0.88, sign(rnd() - 0.5) * 0.24, 0.1];
  const [column, row] = [pick(6), pick(4)];
  // Points sit on the edges of a box, so each pack reads as an object.
  const box = [rnd(), rnd(), rnd()];
  const free = pick(3);
  box.forEach((v, k) => { if (k !== free) box[k] = v < 0.5 ? 0 : 1; });
  const heat = column === 4 && row === 2 ? 2 : 0.35 + ((column * 7 + row * 3) % 4) * 0.21;
  return [column * 0.35 - 1 + box[0] * 0.24, row * 0.5 - 0.87 + box[1] * 0.34, box[2] * 0.34 - 0.17, heat];
};
const loop: Shape = () => {
  const u = rnd() * TAU;
  const r = 0.62 + 0.27 * cos(3 * u);
  const [x, y, z] = ball(0.1, 0);
  return [r * cos(2 * u) * 1.1 + x, 0.42 * sin(3 * u) + y, r * sin(2 * u) * 1.1 + z, u < 0.16 ? 2 : abs(u / PI - 1)];
};
const shells: Shape = () => {
  const which = pick(4);
  const r = 0.3 + which * 0.25;
  const y = rnd() * 2 - 1;
  // A wedge is left open so the older layers inside can be seen.
  const turn = 0.9 + rnd() * (TAU - 1.8);
  const flat = sqrt(1 - y * y);
  const flagged = which === 3 && abs(turn - 1.25) < 0.13 && abs(y) < 0.14;
  return [r * flat * cos(turn), r * y, r * flat * sin(turn), flagged ? 2 : 1 - which * 0.28];
};

// Page forms.
/** A widening path. The rings sit at the dates each role on the journey page began, from August 2021 to now. */
const growth: Shape = () => {
  const radius = (t: number) => 0.06 + 0.5 * (1 - exp(-6 * t)) + 0.34 * t ** 3;
  const kind = rnd();
  if (kind < 0.24) {
    const t = [0.02, 0.3, 0.8][pick(3)];
    const turn = rnd() * TAU;
    return [t * 2.5 - 1.25, radius(t) * cos(turn), radius(t) * sin(turn), 1];
  }
  const t = rnd();
  if (kind < 0.36) {
    const [, y, z] = ball(radius(t) * 0.8, 0);
    return [t * 2.5 - 1.25, y, z, 0.8];
  }
  const turn = (pick(20) / 20) * TAU;
  return [t * 2.5 - 1.25, radius(t) * cos(turn), radius(t) * sin(turn), 0.55 - 0.5 * t];
};
const orbits = (count: number): Shape => () => {
  const kind = rnd();
  if (kind < 0.16) return ball(0.2, kind < 0.025 ? 2 : 1);
  const which = pick(count);
  const r = 0.38 + (0.8 * which) / (count - 1);
  const lean = sin(which * 2.4) * 0.3;
  const turn = kind < 0.5 ? which * 2.2 : rnd() * TAU;
  const [x, y, z] = kind < 0.5 ? ball(0.055, 0) : [0, 0, 0];
  return [r * cos(turn) + x, r * sin(turn) * lean + y, r * sin(turn) + z, kind < 0.5 ? 1 : 0.18];
};
const empty: Shape = () => ball(1.6, rnd() * 0.5);

export const shapes = {
  web, network, layers, decision, orbital, bars, sheets, gear, funnel, shelf, loop, shells, growth, empty,
  orbits4: orbits(4),
  orbits8: orbits(8),
};
export type ShapeName = keyof typeof shapes;

/** How each form is seen. Forms with a front hold still and sway. The others turn. */
export const views: Partial<Record<ShapeName, { pitch?: number; still?: number }>> = {
  network: { pitch: 0.28, still: 0.6 }, layers: { pitch: 0.45 }, decision: { pitch: 0.75 }, orbital: { pitch: 0.3 },
  bars: { pitch: 0.5 }, sheets: { pitch: 0.3 }, gear: { pitch: 0.95 }, funnel: { pitch: 0.32 }, shelf: { pitch: 0.16, still: -0.5 },
  loop: { pitch: 0.7 }, shells: { pitch: 0.25, still: -1.35 }, growth: { pitch: 0.12, still: 0.55 },
  orbits4: { pitch: 0.5 }, orbits8: { pitch: 0.5 },
};
