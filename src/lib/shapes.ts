/*
  The 3D forms on the site. Each function places one particle at [x, y, z, heat], in a space about two units wide.
  Three more numbers make the particle keep travelling along that stretch, which shows the way things move.
  Heat runs from 0 (dim) to 1 (bright). A heat of 2 marks the point where a person decides.
  Perspective brings the nearest edge lower, so wide forms seen from above are raised to stay inside the frame.
*/
type Spot = [x: number, y: number, z: number, heat: number];
type Point = Spot | [...Spot, dx: number, dy: number, dz: number];
type Shape = (i: number, n: number) => Point;

const { PI, abs, cos, exp, floor, max, min, round, sign, sin, sqrt } = Math;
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
const ball = (radius: number, heat: number, [x, y, z]: number[] = [0, 0, 0]): Spot => {
  const up = rnd() * 2 - 1;
  const turn = rnd() * TAU;
  const flat = sqrt(1 - up * up);
  const r = radius * rnd() ** 1.6;
  return [x + r * flat * cos(turn), y + r * up, z + r * flat * sin(turn), heat];
};
/** A point on an edge of a unit box, so that a cloud of them reads as an object. */
const edge = () => {
  const box = [rnd(), rnd(), rnd()];
  const free = pick(3);
  return box.map((v, k) => (k === free ? v : round(v)));
};
/** A point on the lines of a flat grid, from -1 to 1 both ways. */
const grid = (across: number, down: number) =>
  rnd() < 0.5 ? [(pick(across) / (across - 1)) * 2 - 1, rnd() * 2 - 1] : [rnd() * 2 - 1, (pick(down) / (down - 1)) * 2 - 1];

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
  const at = (t: number) => {
    const turn = (which / 9) * TAU + (1 - t) * 2.6;
    const r = 0.14 + 0.97 * t;
    return [r * cos(turn), sin(which * 2.1) * 0.54 * t + 0.15, r * sin(turn)];
  };
  const loose = 0.02 + 0.07 * t;
  const [x, y, z] = at(t);
  const [inX, inY, inZ] = at(t - 0.09);
  return [x + spread(loose), y + spread(loose), z + spread(loose), 1 - t * 0.95, (inX - x) * 2, (inY - y) * 2, (inZ - z) * 2];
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

// Eight forms for the designs.
const layers: Shape = () => {
  const level = pick(3);
  if (rnd() < 0.1) return [(pick(2) - 0.5) * 0.7, rnd() * 1.1 - 0.3, (pick(2) - 0.5) * 0.7, 0.7, 0, 0.3, 0];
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
  if (kind < 0.07) return ball(0.17, 2);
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
  const unsure = column === 4 && row === 2;
  const box = unsure ? [rnd(), rnd(), rnd()] : edge();
  const heat = unsure ? 2 : 0.35 + ((column * 7 + row * 3) % 4) * 0.21;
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
  if (kind < 0.08) return ball(0.17, 2);
  const which = pick(count);
  const r = 0.38 + (0.8 * which) / (count - 1);
  const lean = sin(which * 2.4) * 0.3;
  const turn = kind < 0.5 ? which * 2.2 : rnd() * TAU;
  const [x, y, z] = kind < 0.5 ? ball(0.055, 0) : [0, 0, 0];
  return [r * cos(turn) + x, r * sin(turn) * lean + y, r * sin(turn) + z, kind < 0.5 ? 1 : 0.18];
};
const empty: Shape = () => ball(1.6, rnd() * 0.5);

// The story on the home page. Each form is a picture with labels, so it faces the reader.
/** Three systems that don't line up, and dust in between. */
const scraps = [[-0.86, 0.34, 0, 0.42, 0.5], [0.84, 0.42, -0.1, -0.35, -0.6], [0.1, -0.56, 0.1, 0.16, 0.25]];
const dust: Shape = () => {
  const kind = rnd();
  if (kind < 0.035) return ball(0.085, 2, [0.02, 0.1, 0.4]);
  const drift = [spread(0.25), spread(0.25), spread(0.25)] as const;
  if (kind < 0.42) return [spread(1.15), spread(0.8), spread(0.8), 0.05 + 0.4 * rnd(), ...drift];
  const [cx, cy, cz, lean, turn] = scraps[pick(3)];
  const [u, v] = grid(6, 5);
  // One row in six has come loose.
  const loose = rnd() < 0.16 ? 0.5 : 0.02;
  const [x, y] = [u * 0.36, v * 0.23];
  const flat = x * cos(lean) - y * sin(lean);
  return [cx + flat * cos(turn) + spread(loose), cy + x * sin(lean) + y * cos(lean) + spread(loose), cz + flat * sin(turn) + spread(loose), 0.75];
};
/** Twelve months against one target. One of them falls short. */
const year = [0.74, 0.82, 0.77, 0.9, 0.95, 0.88, 1, 0.4, 0.92, 1.04, 1.1, 1.18];
const months: Shape = () => {
  if (rnd() < 0.12) return [rnd() * 2.7 - 1.35, 0.02, 0.17, 0.85];
  const which = pick(12);
  const [x, y, z] = rnd() < 0.6 ? edge() : [rnd(), rnd(), 1];
  return [(which - 5.5) * 0.215 + (x - 0.5) * 0.14, y * year[which] - 0.6, (z - 0.5) * 0.26, which === 7 ? 2 : 0.12 + 0.6 * y];
};
/** Past cases on two sides of a line, and one case sitting on it. */
const border = (y: number, z: number) => 0.16 * sin(y * 2.6) + 0.06 * z;
const split: Shape = () => {
  const kind = rnd();
  if (kind < 0.04) return ball(0.09, 2, [border(0.26, 0), 0.26, 0]);
  if (kind < 0.32) {
    const [v, w] = grid(9, 7);
    return [border(v * 0.82, w * 0.7), v * 0.82, w * 0.7, 0.3];
  }
  const right = rnd() < 0.5;
  const [x, y, z] = ball(0.6, 0, right ? [0.8, 0, -0.42] : [-0.8, 0, 0.42]);
  return [x, y, z, right ? 0.95 : 0.3];
};
/** A past that is known, and a future that widens the further out you look. */
const known = (x: number) => 0.17 * sin(x * 6.2) + 0.08 * sin(x * 13 + 1);
const cone: Shape = () => {
  const kind = rnd();
  const now = -0.15;
  if (kind < 0.045) return ball(0.09, 2, [now, known(now), 0]);
  if (kind < 0.34) {
    const x = now - 1.2 * rnd();
    return [x, known(x) + spread(0.03), spread(0.05), 0.95];
  }
  // Rings mark a week, a month and a quarter.
  const ring = kind < 0.6;
  const t = ring ? [0.34, 0.67, 1][pick(3)] : rnd() ** 0.8;
  const out = ring ? 1 : rnd() ** 0.9;
  const r = (0.02 + 0.55 * t) * out;
  const turn = rnd() * TAU;
  const at: Spot = [now + 1.45 * t, known(now) + 0.1 * t + r * cos(turn), r * sin(turn), ring ? 0.55 : 0.85 - 0.75 * out];
  return ring ? at : [...at, 0.26, 0.1 * out * cos(turn), 0.1 * out * sin(turn)];
};
/** Pages on a curved wall. Three of them hold the answer, and one passage is quoted. */
const pages = Array.from({ length: 15 }, (_, i) => {
  const turn = ((i % 5) - 2) * 0.46;
  return [sin(turn) * 1.3, 0.78 - floor(i / 5) * 0.5, 0.75 - cos(turn) * 1.15, turn];
});
const found = [1, 7, 9];
const onPage = (which: number, across: number, line: number) => {
  const [x, y, z, turn] = pages[which];
  return [x + across * 0.15 * cos(turn), y + 0.15 - line * 0.05, z + across * 0.15 * sin(turn)];
};
const answer: Shape = () => {
  const kind = rnd();
  const across = rnd() * 2 - 1;
  if (kind < 0.045) {
    const [x, y, z] = onPage(7, across, 3);
    return [x, y + spread(0.016), z, 2];
  }
  if (kind < 0.2) return [across * 0.42, -0.62 - pick(4) * 0.075, 0.7, 0.95];
  if (kind < 0.4) {
    const [x, y, z] = onPage(found[pick(3)], spread(0.6), 3);
    const t = rnd();
    const [ex, ey, ez] = [spread(0.3) - x, -0.55 - y, 0.7 - z];
    return [x + ex * t, y + ey * t, z + ez * t, 0.5, ex * 0.3, ey * 0.3, ez * 0.3];
  }
  const which = pick(15);
  const [x, y, z] = onPage(which, across, pick(7));
  return [x, y, z, found.includes(which) ? 0.9 : 0.1];
};
/** An agent's round: read, look up, draft, then wait for a person. The small boxes are the tools it may use. */
const relay: Shape = () => {
  const kind = rnd();
  if (kind < 0.06) return ball(0.13, 2, [0, 0, 0.95]);
  if (kind < 0.24) {
    const turn = [2, 3, 4][pick(3)] * (PI / 2);
    return ball(0.11, 0.9, [cos(turn) * 0.95, 0, sin(turn) * 0.95]);
  }
  if (kind < 0.42) {
    const which = pick(3) - 1;
    const [x, y, z] = edge();
    if (rnd() < 0.7) return [which * 0.42 + (x - 0.5) * 0.17, 0.5 + (y - 0.5) * 0.17, -0.95 + (z - 0.5) * 0.17, 0.45];
    const t = rnd();
    return [which * 0.42 * t, 0.42 * t, -0.95, 0.3];
  }
  const turn = rnd() * TAU;
  return [cos(turn) * 0.95 + spread(0.03), spread(0.03), sin(turn) * 0.95 + spread(0.03), 0.6, -sin(turn) * 0.4, 0, cos(turn) * 0.4];
};
/** Live results inside the range they should keep to, until the day they aren't. */
const results = (x: number) => 0.09 * sin(x * 7.5) + 0.05 * sin(x * 17) - 0.12 + 0.82 * max(0, x - 0.2) ** 1.3;
const band: Shape = () => {
  const kind = rnd();
  if (kind < 0.045) return ball(0.09, 2, [0.93, results(0.93), 0.12]);
  const x = rnd() * 2.6 - 1.35;
  if (kind < 0.4) return [x, results(x) + spread(0.025), 0.12 + spread(0.03), 0.95, 0.24, 0, 0];
  const [u, w] = grid(19, 5);
  return [u * 1.35, sign(rnd() - 0.5) * 0.42, w * 0.42, 0.16];
};

// The use cases on the work page. A heat of 2 marks the point where a person takes over.
/** A hollow drum, the usual sign for a database. */
const drum = ([x, y, z]: number[], r: number, h: number, heat: number): Spot => {
  const turn = rnd() * TAU;
  const level = rnd() < 0.8 ? pick(3) / 2 : rnd();
  return [x + r * cos(turn), y + (level - 0.5) * h, z + r * sin(turn), heat];
};
/** Five systems pour into one store. */
const systems = [-1.12, -0.58, 0, 0.58, 1.12].map((x) => [x, 0.8 - 0.16 * x * x, 0]);
const store: Shape = () => {
  const kind = rnd();
  if (kind < 0.05) {
    const [turn, r] = [rnd() * TAU, 0.36 * sqrt(rnd())];
    return [r * cos(turn), -0.28, r * sin(turn), 2];
  }
  if (kind < 0.36) return drum(systems[pick(5)], 0.19, 0.26, 0.7);
  if (kind < 0.68) {
    const [x, y] = systems[pick(5)];
    const at = (t: number) => [x * (1 - t) ** 1.6, y - 0.18 - (y + 0.1) * t ** 1.3];
    const t = rnd();
    const [px, py] = at(t);
    const [qx, qy] = at(min(1, t + 0.1));
    return [px + spread(0.07), py + spread(0.03), spread(0.07), 0.25 + 0.6 * t, (qx - px) * 2, (qy - py) * 2, 0];
  }
  return drum([0, -0.55, 0], 0.56, 0.54, 0.95);
};
/** A dashboard on a screen. A question goes in below, and one of its charts answers. */
const trend = (t: number) => 0.62 + 0.13 * sin(t * 5) - 0.42 * exp(-((t - 0.62) ** 2) * 90) + 0.12 * t;
const ask: Shape = () => {
  const kind = rnd();
  // The question a person types.
  if (kind < 0.05) return [-0.5 + pick(9) * 0.115 + spread(0.05), -0.86 + spread(0.03), 0.42, 2];
  if (kind < 0.13) {
    const [u, v] = rnd() < 0.8 ? [rnd() * 2 - 1, sign(rnd() - 0.5)] : [sign(rnd() - 0.5), rnd() * 2 - 1];
    return [u * 0.8, -0.86 + v * 0.12, 0.42, 0.6];
  }
  // The answer, on its way to the chart.
  if (kind < 0.2) {
    const t = rnd();
    return [0.6 * t + spread(0.05), -0.72 + 0.8 * t, 0.42 - 0.42 * t, 0.55, 0.1, 0.14, -0.07];
  }
  if (kind < 0.36) {
    const [u, v] = rnd() < 0.62 ? [rnd() * 2 - 1, sign(rnd() - 0.5)] : [sign(rnd() - 0.5), rnd() * 2 - 1];
    return [u * 1.3, 0.38 + v * 0.7, spread(0.03), 0.45];
  }
  if (kind < 0.68) {
    const t = rnd();
    return [-0.25 + t * 1.4, -0.12 + trend(t) + spread(0.022), 0, 1];
  }
  if (kind < 0.84) {
    const which = pick(5);
    const [x, y] = edge();
    return [-1.12 + which * 0.14 + x * 0.09, -0.2 + y * [0.3, 0.42, 0.36, 0.55, 0.48][which], 0, 0.4];
  }
  const turn = rnd() * TAU;
  return [-0.8 + cos(turn) * 0.19, 0.72 + sin(turn) * 0.19, 0, turn < 4.2 ? 0.7 : 0.15];
};
/** Three grades of staff. People join at the bottom, move up, and one place at the top is about to open. */
const person = ([x, y, z]: number[], heat: number): Spot => {
  const turn = rnd() * TAU;
  if (rnd() < 0.4) return [x + 0.085 * cos(turn), y + 0.2 + 0.095 * sin(turn), z + spread(0.05), heat];
  const half = rnd() * PI;
  return rnd() < 0.78 ? [x + 0.17 * cos(half), y - 0.12 + 0.19 * sin(half), z + spread(0.05), heat] : [x + (rnd() - 0.5) * 0.34, y - 0.12, z + spread(0.05), heat];
};
const staff = [[-0.63, -0.78], [-0.21, -0.78], [0.21, -0.78], [0.63, -0.78], [1.05, -0.78], [-0.63, -0.1], [-0.21, -0.1], [0.21, -0.1], [0.63, -0.1], [-0.21, 0.58]];
const crew: Shape = () => {
  const kind = rnd();
  if (kind < 0.06) return person([0.21, 0.58, 0], 2);
  if (kind < 0.16) {
    const t = rnd();
    return [0.63 - 0.3 * t + spread(0.04), 0.22 + 0.24 * t, spread(0.04), 0.7, -0.09, 0.08, 0];
  }
  if (kind < 0.24) {
    const [x, y, z] = person([0.7, 0.58, 0], 0.5);
    const away = rnd() ** 3;
    return [x + 0.38 * away, y + spread(0.36) * away, z, 0.5 - 0.4 * away, 0.12, 0.02, 0];
  }
  if (kind < 0.3) return [...person([-1.05, -0.78, 0], 0.5), 0.12, 0, 0];
  const [x, y] = staff[pick(staff.length)];
  return person([x, y, 0], 0.35 + (y + 0.78) * 0.4);
};
/** Diamonds stacked by month. The bright ones are sold, the marked ones are to be ordered, and the faint ones are the forecast. */
const sales = [3, 2, 4, 3, 5, 4, 3];
const gems: Shape = () => {
  const month = rnd() < 0.86 ? pick(5) : 5 + pick(2);
  const row = pick(sales[month]);
  const side = (pick(8) / 8) * TAU;
  const turn = rnd() * TAU;
  const kind = rnd();
  const t = rnd();
  const [r, y] = kind < 0.3 ? [0.155, 0] : kind < 0.45 ? [0.09, 0.075] : kind < 0.65 ? [0.155 - 0.065 * t, 0.075 * t] : [0.155 * t, -0.17 * (1 - t)];
  const around = kind < 0.45 ? turn : side;
  return [(month - 3) * 0.38 + r * cos(around), -0.72 + row * 0.33 + y, r * sin(around), month < 4 ? 0.85 : month === 4 ? 2 : 0.16];
};
/** Three people in front of a camera, turned a little to one side. Two wear a hard hat and one does not. */
const helmets: Shape = () => {
  const who = pick(3) - 1;
  const bare = who === 1;
  const kind = rnd();
  if (kind < 0.11) {
    // The corners of the detection frame.
    const [u, v] = [sign(rnd() - 0.5), sign(rnd() - 0.5)];
    const t = rnd() * 0.24;
    const [x, y] = rnd() < 0.5 ? [u * (0.38 - t), v * 0.46] : [u * 0.38, v * (0.46 - t)];
    return [who * 0.88 + x, 0.17 + y, 0.3, bare ? 2 : 0.8];
  }
  const body = (x: number, y: number, z: number, heat: number): Spot => [who * 0.88 + x * 0.72 + z * 0.69, y, z * 0.72 - x * 0.69, heat];
  const turn = rnd() * TAU;
  const up = rnd() * 2 - 1;
  const flat = sqrt(1 - up * up);
  const [nx, ny, nz] = [flat * cos(turn), up, flat * sin(turn)];
  const lit = (y: number) => max(0, 0.75 * y + 0.62 * nz - 0.2 * nx);
  if (kind < 0.3) return body(nx * 0.4, -0.78 + abs(ny) * 0.42, nz * 0.22, 0.08 + 0.45 * lit(abs(ny)));
  if (kind < 0.34) return body(cos(turn) * 0.09, -0.3 + spread(0.16), sin(turn) * 0.09, 0.2);
  // A hat hides the head from the brow up.
  if (bare || kind < 0.52) return body(nx * 0.18, 0.05 + (!bare && ny > 0.35 ? -ny : ny) * 0.27, nz * 0.21, 0.1 + 0.6 * lit(ny));
  if (kind < 0.74) return body(nx * 0.24, 0.15 + abs(ny) * 0.27, nz * 0.28, 0.2 + 0.7 * lit(abs(ny)));
  if (kind < 0.88) {
    // The brim, with a peak at the front.
    const front = max(0, sin(turn)) ** 2;
    const edge = rnd() < 0.6 ? 1 : 0.8 + 0.2 * rnd();
    return body(cos(turn) * 0.27 * edge, 0.15 - 0.04 * front, sin(turn) * (0.31 + 0.15 * front) * edge, 0.95);
  }
  const arc = PI * (0.08 + 0.84 * rnd());
  return body((pick(3) - 1) * 0.06, 0.16 + 0.3 * sin(arc), 0.3 * cos(arc), 1);
};
/** Three spoken answers, drawn as sound. The last one needs more practice. */
const voice: Shape = () => {
  const bar = pick(39);
  const answer = floor(bar / 13);
  const t = (bar % 13) / 12;
  const loud = 0.05 + sin(PI * (0.06 + 0.88 * t)) * (0.3 + 0.7 * abs(sin(bar * 1.9) * cos(bar * 0.7))) * [0.62, 0.8, 0.55][answer];
  const x = (bar - 19) * 0.064 + (answer - 1) * 0.07;
  const y = rnd() * 2 - 1;
  return [x + spread(0.016), y * loud, 0.3 - 0.3 * x * x + spread(0.05), answer === 2 ? 2 : 0.4 + 0.55 * (1 - abs(y))];
};

export const shapes = {
  web, network, layers, decision, orbital, bars, sheets, gear, funnel, shelf, loop, shells, growth, empty,
  dust, months, split, cone, answer, relay, band,
  store, ask, crew, gems, helmets, voice,
  orbits4: orbits(4),
  orbits8: orbits(8),
};
export type ShapeName = keyof typeof shapes;

/** How each form is seen. Forms with a front hold still and sway. The others turn. The span is half the width and height it needs. */
export const views: Partial<Record<ShapeName, { pitch?: number; still?: number; span?: [number, number] }>> = {
  dust: { pitch: 0.12, still: 0.12, span: [1.45, 1.12] }, months: { pitch: 0.2, still: 0.36, span: [1.6, 0.98] },
  split: { pitch: 0.2, still: 0.55, span: [1.6, 1.12] }, cone: { pitch: 0.14, still: 0.25, span: [1.6, 0.92] },
  answer: { pitch: 0.08, still: 0.16, span: [1.4, 1.25] }, relay: { pitch: 0.55, still: 0.1, span: [1.35, 1.12] },
  band: { pitch: 0.2, still: 0.3, span: [1.65, 1.02] },
  store: { pitch: 0.3, still: 0.2, span: [1.64, 1.22] }, ask: { pitch: 0.06, still: 0.3, span: [1.56, 1.42] },
  crew: { pitch: 0.08, still: 0.25, span: [1.52, 1.2] }, gems: { pitch: 0.18, still: 0.3, span: [1.54, 1.18] },
  helmets: { pitch: 0.16, still: 0.3, span: [1.66, 1.12] }, voice: { pitch: 0.1, still: 0.3, span: [1.64, 1.05] },
  network: { pitch: 0.28, still: 0.6 }, layers: { pitch: 0.45 }, decision: { pitch: 0.75 }, orbital: { pitch: 0.3 },
  bars: { pitch: 0.5 }, sheets: { pitch: 0.3 }, gear: { pitch: 0.95 }, funnel: { pitch: 0.32 }, shelf: { pitch: 0.16, still: -0.5 },
  loop: { pitch: 0.7 }, shells: { pitch: 0.25, still: -1.35 }, growth: { pitch: 0.12, still: 0.55 },
  orbits4: { pitch: 0.5 }, orbits8: { pitch: 0.5 },
};

/** Pixels per unit, so that a form fits a picture of this size. */
export const reach = (name: ShapeName, width: number, height: number) => {
  const [across, up] = views[name]?.span ?? [1.47, 1.337];
  return min(width / across, height / up) / 2;
};
/** Where a point lands, measured from the middle of the picture. The shader in scene.ts does the same sums. */
export const project = ([x, y, z]: number[], yaw: number, pitch: number) => {
  const depth = x * sin(yaw) + z * cos(yaw);
  const zoom = 3.8 / (3.8 - (y * sin(pitch) + depth * cos(pitch)));
  return [(x * cos(yaw) - z * sin(yaw)) * zoom, (y * cos(pitch) - depth * sin(pitch)) * zoom];
};
