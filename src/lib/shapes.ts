/*
  The 3D pictures on the site, each built from solid pieces. One kind of piece makes everything: depending on its size,
  its corner radius and its bevel it is a box, a ball, a card, a drum or a rod. Maroon marks the point where a person decides.
  The space is about three units wide. The floor lies at -0.95, x runs to the right, y up and z towards the reader.
*/
const { PI, abs, acos, cos, exp, floor: whole, hypot, max, min, round, sin } = Math;
const TAU = PI * 2;
export const ground = -0.95;

type Vec = [x: number, y: number, z: number];
type Turn = [x: number, y: number, z: number, w: number];
type Look = {
  /** Corner radius seen from above, and bevel. */
  R?: number; b?: number; q?: Turn;
  /** From 0 (graphite) to 1 (white). */
  shade?: number; person?: boolean; rough?: number;
  /** How much a loose piece floats about. */
  drift?: number;
  /** A stretch the piece travels again and again. "pass" grows and fades, "belt" hands over to the next piece, "join" and "leave" are the two ends of a belt. "tumble" turns over on the way and arrives upright. "rock" goes there and back. "cut" is a gem that turns in the light. */
  move?: Vec; how?: keyof typeof ways;
  /** Passing pieces start at random. Those that belong together get the same start, from 0 to 1. On a belt it is the angle to the next piece. */
  start?: number;
};
const ways = { pass: 0, belt: 1, join: 2, leave: 3, beat: 4, waver: 5, cut: 6, tumble: 7, rock: 8 };
/** The numbers of a piece: place, corner radius | half its size, bevel | rotation | brightness, person, roughness, drift | travel, way of travelling. */
export type Piece = number[];
type Shape = () => Piece[];

const piece = ([x, y, z]: Vec, [w, h, d]: Vec, { R = 0.02, b = 0.012, q = [0, 0, 0, 1], shade = 0.8, person = false, rough = 0.36, drift = 0, move = [0, 0, 0], how = 'pass', start = 0 }: Look = {}): Piece =>
  [x, y, z, R, w, h, d, b, ...q, shade, Number(person), rough, drift, ...move, ways[how] + start * 0.4];
const cube = (at: Vec, half: number, look?: Look) => piece(at, [half, half, half], { R: half * 0.2, b: half * 0.2, ...look });
const ball = (at: Vec, r: number, look?: Look) => piece(at, [r, r, r], { R: r, b: r, rough: 0.28, ...look });
const drum = (at: Vec, r: number, half: number, look?: Look) => piece(at, [r, half, r], { R: r, b: min(0.016, half), ...look });
/** A flat card. Lying down unless it is turned. */
const card = (at: Vec, [w, d]: [number, number], look?: Look) => piece(at, [w, 0.011, d], { R: 0.022, b: 0.008, ...look });

const times = (a: Turn, b: Turn): Turn => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const about = (axis: number, angle: number) => [0, 1, 2].map((i) => (i === axis ? sin(angle / 2) : 0)).concat(cos(angle / 2)) as Turn;
/** A rotation about x, then z, then y. */
const turned = (x = 0, y = 0, z = 0) => times(about(1, y), times(about(2, z), about(0, x)));
export const rotate = ([a, b, c, w]: number[], [x, y, z]: number[]): Vec => {
  const [i, j, k] = [2 * (b * z - c * y), 2 * (c * x - a * z), 2 * (a * y - b * x)];
  return [x + w * i + b * k - c * j, y + w * j + c * i - a * k, z + w * k + a * j - b * i];
};
/** A rod from one point to another. */
const rod = (from: Vec, to: Vec, r: number, look?: Look) => {
  const [x, y, z] = [0, 1, 2].map((i) => to[i] - from[i]), long = hypot(x, y, z), side = hypot(x, z) || 1;
  const half = acos(y / long) / 2;
  return piece([0, 1, 2].map((i) => (from[i] + to[i]) / 2) as Vec, [r, long / 2, r], { R: r, b: r, q: [(z / side) * sin(half), 0, (-x / side) * sin(half), cos(half)], ...look });
};
/** Seeded dice, so a picture looks the same on every visit. */
const dice = (seed: number) => {
  const roll = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(roll, { around: (width: number) => (roll() * 2 - 1) * width });
};
const count = <T,>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));
const circle = (n: number, r: number, make: (x: number, z: number, angle: number, i: number) => Piece) => count(n, (i) => make(cos((i / n) * TAU) * r, sin((i / n) * TAU) * r, (i / n) * TAU, i));

/* The story on the home page. */

/** Scattered pieces go in on one side. They come out in order on the other, and lead to one decision. */
const gate: Shape = () => {
  const r = dice(17), made: Piece[] = [], frame: Look = { shade: 0.13, rough: 0.16 }, x0 = -0.18;
  for (const z of [-0.6, 0.6]) made.push(piece([x0, -0.12, z], [0.09, 0.83, 0.06], { R: 0.03, b: 0.02, ...frame }));
  made.push(piece([x0, 0.77, 0], [0.09, 0.06, 0.66], { R: 0.03, b: 0.02, ...frame }));
  made.push(...count(46, () => { const from: Vec = [-1.5 + r() * 0.5, r.around(0.74), r.around(0.74)]; return cube(from, 0.045 + r() * 0.055, { shade: 0.4 + r() * 0.5, how: 'tumble', move: [x0 - 0.05 - from[0], -0.28 + r.around(0.36) - from[1], r.around(0.4) - from[2]] }); }));
  made.push(...count(36, () => cube([-1.5 + r() * 0.95, r.around(0.76), r.around(0.76)], 0.035 + r() * 0.07, { q: turned(r.around(3), r.around(3)), shade: 0.25 + r() * 0.45, drift: 1 })));
  const lanes = [-1, 0, 1], p = 0.2;
  for (const y of lanes) for (const z of lanes) {
    const at = (x: number): Vec => [x, ground + 0.3 + y * p, z * p];
    made.push(...count(3, (i) => cube(at(-0.04 + i * p), 0.078, { shade: 0.86, rough: 0.28, how: i ? (i === 2 ? 'leave' : 'belt') : 'join', move: [p, 0, 0] })));
    made.push(...count(5, (i) => cube(at(0.66 + i * p), 0.094, { shade: 0.94, rough: 0.28 })));
  }
  return [...made, cube([1.06, ground + 0.76, 0], 0.165, { person: true, q: turned(0, 0.35), rough: 0.18 })];
};

/** Three systems that each keep their data in a shape of their own, and one figure that can't be agreed on. */
const dust: Shape = () => {
  const r = dice(11), made: Piece[] = [], lean = turned(0.35, 0.5, 0.2), spots: Vec[] = [];
  for (const x of [-1.5, -0.5, 0.5, 1.5]) for (const y of [-1.5, -0.5, 0.5, 1.5]) for (const z of [-1, 0, 1]) {
    if (r() < 0.12) continue;
    const [i, j, k] = rotate(lean, [x * 0.19, y * 0.19, z * 0.19]);
    made.push(cube([-1.06 + i + r.around(0.035), 0.3 + j + r.around(0.035), k - 0.1 + r.around(0.035)], 0.066, { q: times(turned(r.around(0.35), r.around(0.35), r.around(0.35)), lean), shade: 0.5 + r() * 0.5, drift: 0.55 }));
  }
  for (let tries = 0; spots.length < 42 && tries < 9000; tries++) {
    const s: Vec = [r.around(0.46), r.around(0.46), r.around(0.4)];
    if (hypot(...s) < 0.46 && spots.every((o) => hypot(o[0] - s[0], o[1] - s[1], o[2] - s[2]) > 0.157)) spots.push(s);
  }
  made.push(...spots.map(([x, y, z]) => ball([1.08 + x, 0.34 + y, z - 0.12], 0.07, { shade: 0.25 + r() * 0.5, drift: 0.55 })));
  made.push(...count(20, (i) => card([0.03 + r.around(0.07), ground + 0.05 + i * 0.031, 0.18 + r.around(0.06)], [0.21, 0.15], { q: turned(r.around(0.05), 0.2 + r.around(0.45), r.around(0.05)), shade: 0.72 + r() * 0.28, rough: 0.6 })));
  made.push(...count(14, () => { const a = r() * TAU, far = 0.55 + r() * 0.7; return (r() < 0.5 ? cube : ball)([cos(a) * far * 1.1, -0.05 + r.around(0.75), sin(a) * far * 0.8 - 0.2], 0.016 + r() * 0.02, { q: turned(r.around(3), r.around(3)), shade: 0.35 + r() * 0.5, drift: 1 }); }));
  made.push(cube([0.03, 0.08, 0.2], 0.115, { person: true, q: turned(0.5, 0.6, 0.15), drift: 0.5, rough: 0.26 }));
  return made;
};

/** Three platforms: records as they came in, the same records cleaned, and one finished surface. One record waits outside. */
const layers: Shape = () => {
  const r = dice(4), floors = [-0.74, -0.1, 0.5];
  const made = floors.map((y, level) => piece([0, y - 0.095, 0], [0.86, 0.012, 0.86], { R: 0.05, b: 0.01, shade: 0.12 + level * 0.1 }));
  for (const x of [-3, -2, -1, 0, 1, 2, 3]) for (const z of [-3, -2, -1, 0, 1, 2, 3]) {
    const [i, k] = [x * 0.235, z * 0.235], [i0, k0] = [i + r.around(0.05), k + r.around(0.05)], kind = r(), shade = 0.22 + r() * 0.45, q = turned(0, r.around(0.9));
    made.push(kind < 0.36 ? cube([i0, floors[0] - 0.023, k0], 0.06, { q, shade }) : kind < 0.7 ? ball([i0, floors[0] - 0.018, k0], 0.065, { shade }) : card([i0, floors[0] - 0.07, k0], [0.1, 0.072], { q, shade }));
    made.push(cube([i, floors[1] - 0.005, k], 0.078, { shade: 0.62 }), piece([i, floors[2] - 0.035, k], [0.1165, 0.045, 0.1165], { R: 0.01, b: 0.008, shade: 0.96, rough: 0.24 }));
  }
  // A few records on their way up.
  made.push(...count(8, (i) => cube([(i % 4) * 0.47 - 0.705, floors[i >> 2] + 0.25, ((i * 3) % 4) * 0.47 - 0.705], 0.045, { shade: i < 4 ? 0.6 : 0.95, move: [0, 0.3, 0] })));
  return [...made, cube([1.14, 0, -0.81], 0.105, { person: true, q: turned(0, 0.3), rough: 0.26 })];
};

/** Twelve months against one target. One of them falls short. */
const year = [0.74, 0.82, 0.77, 0.9, 0.95, 0.88, 1, 0.4, 0.92, 1.04, 1.1, 1.18];
const months: Shape = () => [
  ...year.flatMap((v, i) => count(round(v * 11.96), (k) => piece([(i - 5.5) * 0.232, ground + 0.06 + k * 0.112, 0], [0.083, 0.052, 0.083], { R: 0.018, b: 0.014, shade: 0.3 + k * 0.043, person: i === 7, rough: 0.32 }))),
  rod([-1.46, -0.02, 0.2], [1.46, -0.02, 0.2], 0.011, { shade: 1 }),
  // Every month is held against the target.
  ...[0, 1].map(() => ball([0, -0.02, 0.2], 0.045, { shade: 1, move: [2.9, 0, 0] })),
];

/** Two groups a model can tell apart, and one case that could be either. */
const split: Shape = () => {
  const packed: Vec[] = [], span = count(9, (i) => i - 4);
  for (const y of span) for (const x of span) for (const z of span) packed.push([(x + (y & 1) * 0.5 + (z & 1) * 0.5) * 0.172, y * 0.142, z * 0.15]);
  packed.sort((a, b) => hypot(...a) - hypot(...b));
  const row = [-2, -1, 0, 1, 2];
  return [
    ...packed.slice(0, 76).map(([x, y, z]) => ball([x - 0.82, y - 0.44, z], 0.083, { shade: 0.3 })),
    ...row.flatMap((x) => row.flatMap((y) => [-1, 0, 1].map((z) => cube([0.84 + x * 0.186, y * 0.186 - 0.49, z * 0.186], 0.084, { shade: 0.92, rough: 0.3 })))),
    cube([0, ground + 0.13, 0.34], 0.125, { person: true, q: turned(0, 0.4), rough: 0.22, how: 'waver' }),
  ];
};

/** What happened, where we stand, and a range that grows with every step ahead. The ball in each range is the likely figure. */
const cone: Shape = () => {
  const past = (x: number) => 0.16 * sin(x * 5.2) + 0.08 * sin(x * 11), now = -0.3;
  return [
    ...count(12, (i) => ball([-1.42 + i * 0.092, past(-1.42 + i * 0.092), 0], 0.055, { shade: 0.95 })),
    ...[1, 2, 3, 4, 5].flatMap((k) => {
      const at: Vec = [now + 0.06 + k * 0.3, past(now) + k * 0.05, 0];
      return [piece(at, [0.138, 0.05 + k * 0.135, 0.1], { R: 0.03, b: 0.02, shade: 0.42 - k * 0.04 }), ball([at[0], at[1], 0.12], 0.062, { shade: 1, how: 'rock', move: [0, 0.008 * k * k, 0] })];
    }),
    ball([now, past(now), 0], 0.13, { person: true, rough: 0.2 }),
  ];
};

/** A shelf where every product is known, except one. */
const shelf: Shape = () => {
  const made: Piece[] = [-0.92, -0.42, 0.08, 0.58].map((y) => piece([0, y, 0], [1.1, 0.014, 0.21], { R: 0.02, b: 0.008, shade: 0.2 }));
  // The scanner passes along the shelf.
  made.push(rod([0, -0.92, 0.32], [0, 0.86, 0.32], 0.014, { shade: 1, move: [2.2, 0, 0] }));
  made.push(...[-1.1, 1.1].map((x) => piece([x, -0.1, 0], [0.014, 0.84, 0.21], { R: 0.012, b: 0.008, shade: 0.2 })));
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
    const [x, y] = [(i - 2.5) * 0.345, -0.905 + row * 0.5];
    if (row === 2 && i === 4) { made.push(cube([x, y + 0.13, 0.05], 0.125, { person: true, q: turned(0, 0.5), rough: 0.22 })); continue; }
    made.push([
      () => piece([x, y + 0.17, 0], [0.11, 0.17, 0.12], { R: 0.014, b: 0.012, shade: 0.5 + (i % 3) * 0.14 }),
      () => drum([x, y + 0.13, 0], 0.115, 0.13, { shade: 0.95 - (i % 2) * 0.3, rough: 0.24 }),
      () => piece([x, y + 0.15, 0], [0.085, 0.15, 0.12], { R: 0.014, b: 0.012, shade: 0.34 + (i % 2) * 0.2 }),
      () => ball([x, y + 0.12, 0], 0.12, { shade: 0.9 - (i % 3) * 0.2 }),
    ][row]());
  }
  return made;
};

/** Many documents, the one passage that matters, and an answer that rests on it. */
const upright = about(0, PI / 2);
const answer: Shape = () => {
  const made: Piece[] = [], r = dice(6), desk = turned(0.95);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
    const angle = (i - 2) * 0.16, cited = row === 1 && i === 2, far = 2.4, q = times(about(1, -angle), upright);
    const at: Vec = [sin(angle) * far, 0.62 - row * 0.46, cited ? 0 : 1.6 - cos(angle) * far];
    made.push(card(at, [0.155, 0.19], { q, shade: cited ? 1 : 0.34 + row * 0.08, rough: 0.5 }));
    if (cited) made.push(...[0.1, 0, -0.1].map((y) => piece([at[0], at[1] + y, at[2] + 0.016], [0.11, 0.012, 0.022], { R: 0.02, b: 0.008, q: upright, shade: 0.35, person: !y })));
  }
  const on = (x: number, y: number): Vec => { const p = rotate(desk, [x, 0.02, -y]); return [p[0], p[1] - 0.72, p[2] + 0.62]; };
  made.push(piece([0, -0.72, 0.62], [0.52, 0.022, 0.26], { R: 0.05, b: 0.014, q: desk, shade: 0.95, rough: 0.3 }));
  made.push(...[[-0.06, 0.12], [-0.02, 0.01], [-0.18, -0.1]].map(([x, y], i) => piece(on(x, y), [0.36 - i * 0.1, 0.01, 0.024], { R: 0.022, b: 0.008, q: desk, shade: 0.3 })));
  made.push(...count(9, () => cube([r.around(0.07), -0.3, 0.34 + r.around(0.05)], 0.022, { shade: 0.9, move: [r.around(0.1), -0.5, 0.42] })));
  return made;
};

/** An agent works its way round. It can read, look up and draft by itself, and stops at the gate. */
const relay: Shape = () => {
  const n = 30, step = TAU / n, r = 1.02, y = ground + 0.1, across = 0.7, base = (x: number, z: number) => drum([x, y - 0.06, z], 0.26, 0.03, { shade: 0.16 });
  return [
    ...circle(n, r, (x, z, angle) => cube([x, y, z], 0.05, { q: about(1, -angle), shade: 0.85, how: 'belt', start: step, move: [cos(angle + step) * r - x, 0, sin(angle + step) * r - z] })),
    base(-r, 0), base(r, 0), base(0, -r),
    ...count(6, (i) => card([-r, y + 0.19 + i * 0.05, 0], [0.16, 0.12], { q: turned(0, 0.3 + (i % 3) * 0.16), shade: 0.75 + (i % 2) * 0.2 })),
    ...[0, 1, 2].map((i) => drum([0, y + 0.22 + i * 0.13, -r], 0.17, 0.055, { shade: 0.5 + i * 0.16 })),
    card([r, y + 0.42, 0], [0.19, 0.25], { q: times(about(1, -0.5), upright), shade: 0.95 }),
    // It stands across the ring, so everything has to go through it.
    ...[-0.34, 0.34].map((u) => piece([u * cos(across), y + 0.17, r - u * sin(across)], [0.05, 0.25, 0.05], { R: 0.014, b: 0.012, q: turned(0, across), person: true, rough: 0.24 })),
    piece([0, y + 0.475, r], [0.43, 0.055, 0.065], { R: 0.014, b: 0.012, q: turned(0, across), person: true, rough: 0.24 }),
  ];
};

/** Results run along a track. One has left it, and somebody is told. */
const band: Shape = () => {
  const y = ground + 0.34, gap = 0.3, n = 10, out: Vec = [0.72, ground + 0.15, 0.78];
  return [
    ...[-0.15, 0.15].map((z) => piece([0, y, z], [1.5, 0.045, 0.035], { R: 0.03, b: 0.02, shade: 0.6, rough: 0.24 })),
    ...count(11, (i) => piece([-1.4 + i * 0.28, y - 0.075, 0], [0.05, 0.03, 0.27], { R: 0.014, b: 0.012, shade: 0.2 })),
    ...[-1.12, 0, 1.12].map((x) => drum([x, ground + 0.11, 0], 0.13, 0.11, { shade: 0.16 })),
    ...count(n, (i) => ball([-1.5 + i * gap, y + 0.135, 0], 0.135, { shade: 0.94, how: i ? (i === n - 1 ? 'leave' : 'belt') : 'join', move: [gap, 0, 0] })),
    ball(out, 0.15, { person: true, rough: 0.18 }),
  ];
};

/** The three shapes from the picture of dust, now in order, lead to one place where a person decides. */
const decision: Shape = () => {
  const n = 17, wind = 1.7, at = (arm: number, t: number): Vec => { const a = (arm / 3) * TAU + (1 - t) * wind + 0.5, r = 0.34 + 0.96 * t; return [cos(a) * r, -0.1 - 0.72 * t ** 0.7, sin(a) * r]; };
  return [
    ...[0, 1, 2].flatMap((arm) => count(n, (i) => {
      const from = at(arm, 1 - i / n), to = at(arm, 1 - (i + 1) / n), look: Look = { shade: [0.74, 0.42, 0.95][arm], start: wind / n, how: i ? (i === n - 1 ? 'leave' : 'belt') : 'join', move: [to[0] - from[0], to[1] - from[1], to[2] - from[2]], q: about(1, -Math.atan2(from[2], from[0])) };
      return arm === 0 ? cube(from, 0.064, look) : arm === 1 ? ball(from, 0.07, look) : card(from, [0.105, 0.075], look);
    })),
    ...[0, 1, 2].map((i) => drum([0, ground + 0.16 + i * 0.26, 0], 0.3 - i * 0.05, 0.12, { shade: 0.14 + i * 0.1 })),
    cube([0, 0.08, 0], 0.17, { person: true, q: turned(0, 0.4), rough: 0.2 }),
  ];
};

/* The use cases. */

/** Five systems flow into one store. What sits on top is agreed by people. */
const store: Shape = () => {
  const tops: Vec[] = [-2, -1, 0, 1, 2].map((i) => [i * 0.56, 0.5 - abs(i) * 0.12, -0.55 + abs(i) * 0.18]);
  return [
    ...tops.flatMap(([x, y, z], i) => [0, 1, 2].map((k) => drum([x, y + k * 0.105, z], 0.18, 0.045, { shade: 0.42 + ((i + k) % 3) * 0.16 }))),
    ...[0, 1, 2].map((k) => drum([0, ground + 0.1 + k * 0.2, 0.3], 0.52, 0.09, { shade: 0.9 - k * 0.04, rough: 0.28 })),
    drum([0, ground + 0.67, 0.3], 0.52, 0.055, { person: true, rough: 0.22 }),
    ...tops.flatMap(([x, y, z]) => count(4, () => ball([x * 0.55, (y - 0.3) / 2, (z + 0.3) / 2], 0.03, { shade: 0.9, move: [-x * 0.8, -(y + 0.1), 0.25 - z] }))),
  ];
};

/** A question in plain words, and the chart that answers it. */
const ask: Shape = () => {
  const back = turned(-0.1), on = ([x, y, z]: Vec): Vec => { const p = rotate(back, [x, y, z]); return [p[0], p[1] + 0.22, p[2] - 0.1]; };
  return [
    piece([0, 0.22, -0.1], [1.12, 0.03, 0.62], { R: 0.07, b: 0.018, q: times(back, upright), shade: 0.2, rough: 0.3 }),
    ...[0.5, 0.58, 0.2, 0.62, 0.7, 0.78, 0.9].map((v, i) => piece(on([(i - 3) * 0.28, v / 2 - 0.47, 0.11]), [0.085, v / 2, 0.06], { R: 0.02, b: 0.016, q: back, shade: i === 2 ? 1 : 0.5 })),
    // The question, as a speech bubble.
    piece([0, ground + 0.22, 0.62], [0.42, 0.05, 0.15], { R: 0.1, b: 0.03, q: upright, person: true, rough: 0.24 }),
    piece([-0.24, ground + 0.08, 0.62], [0.06, 0.06, 0.05], { R: 0.02, b: 0.02, q: turned(0, 0, PI / 4), person: true, rough: 0.24 }),
    ...[-0.15, 0, 0.15].map((x) => ball([x, ground + 0.22, 0.67], 0.034, { shade: 1 })),
    ...count(5, (i) => ball([-0.14 - i * 0.03, -0.35, 0.35], 0.026, { shade: 0.95, move: [-0.42, 0.45, -0.42] })),
  ];
};

/** A team on three levels. At the top a chair is empty, and someone one level below could take it. */
const person = ([x, y, z]: Vec, look?: Look) => [ball([x, y + 0.37, z], 0.078, look), piece([x, y + 0.14, z], [0.1, 0.14, 0.072], { R: 0.07, b: 0.065, rough: 0.34, ...look })];
const chair = ([x, y, z]: Vec, look: Look = { person: true, rough: 0.24, R: 0.012, b: 0.01 }) => [
  piece([x, y + 0.17, z], [0.105, 0.016, 0.1], look),
  piece([x, y + 0.3, z - 0.088], [0.105, 0.12, 0.014], look),
  ...[-1, 1].flatMap((i) => [-1, 1].map((k) => piece([x + i * 0.088, y + 0.078, z + k * 0.084], [0.016, 0.078, 0.016], look))),
];
const crew: Shape = () => [
  ...[5, 4, 3].flatMap((n, row) => {
    const y = ground + 0.09 + row * 0.56, z = 0.42 - row * 0.42;
    return [
      piece([0, y - 0.045, z], [n * 0.17 + 0.05, 0.03, 0.19], { R: 0.03, b: 0.012, shade: 0.16 }),
      ...count(n, (i): Piece[] => { const at: Vec = [(i - (n - 1) / 2) * 0.34, y, z]; return row === 2 && i === 1 ? chair(at) : person(at, { shade: 0.5 + row * 0.2 }); }).flat(),
    ];
  }),
  ...count(5, () => ball([0.085, ground + 1.18, -0.16], 0.024, { shade: 1, move: [-0.17, 0.3, -0.4] })),
];

/** Gems in stock for each month, and the ones to order now. */
const gems: Shape = () => [3, 2, 4, 3, 5, 3, 2].flatMap((n, i) => [
  drum([(i - 3) * 0.4, ground + 0.03, 0], 0.17, 0.02, { shade: 0.16 }),
  ...count(n, (k) => piece([(i - 3) * 0.4, ground + 0.24 + k * 0.34, 0], [0.165, 0.15, 0.165], { how: 'cut', q: turned(0, 0.3 + i * 0.4 + k), shade: i < 4 ? 0.9 : 0.3, person: i === 4, rough: 0.1 })),
]);

/** Three people on site. The system marks the one without a helmet. */
const helmets: Shape = () => [-0.8, 0, 0.8].flatMap((x, i) => [
  ball([x, 0.02, 0], 0.17, { shade: 0.5, rough: 0.4 }),
  piece([x, -0.54, 0], [0.25, 0.36, 0.17], { R: 0.165, b: 0.15, shade: 0.28, rough: 0.45 }),
  // A safety vest has bright bands.
  ...[-0.5, -0.66].map((y) => piece([x, y, 0], [0.258, 0.028, 0.178], { R: 0.172, b: 0.012, shade: 0.85 })),
  ...(i < 2
    ? [
        piece([x, 0.1, -0.01], [0.2, 0.188, 0.19], { R: 0.189, b: 0.187, shade: 1, rough: 0.22 }),
        piece([x, 0.085, 0.035], [0.222, 0.015, 0.24], { R: 0.221, b: 0.013, shade: 1, rough: 0.24 }),
        ...[-0.08, 0, 0.08].map((u) => drum([x + u, 0.15, -0.01], 0.165 - abs(u) * 0.2, 0.014, { q: turned(0, 0, PI / 2), shade: 0.82 })),
      ]
    : [-1, 1].flatMap((u) => [-1, 1].flatMap((v) => [
        rod([x + u * 0.34, 0.04 + v * 0.34, 0.3], [x + u * 0.18, 0.04 + v * 0.34, 0.3], 0.018, { person: true, rough: 0.24, how: 'rock', move: [u * 0.03, v * 0.03, 0] }),
        rod([x + u * 0.34, 0.04 + v * 0.34, 0.3], [x + u * 0.34, 0.04 + v * 0.18, 0.3], 0.018, { person: true, rough: 0.24, how: 'rock', move: [u * 0.03, v * 0.03, 0] }),
      ]))),
]);

/** Three spoken answers as speech bubbles. The one in front needs practice. */
const voice: Shape = () => [0, 1, 2].flatMap((which) => {
  const [x, z] = [(which - 1) * 0.84, (which - 1) * 0.34], look: Look = { q: upright, shade: 0.2, rough: 0.3 };
  return [
    piece([x, -0.06, z - 0.1], [0.37, 0.022, 0.62], { R: 0.09, b: 0.014, ...look }),
    piece([x - 0.17, -0.68, z - 0.1], [0.08, 0.021, 0.08], { R: 0.015, b: 0.012, ...look, q: times(about(2, PI / 4), upright) }),
    ...count(7, (i) => {
      const high = (0.11 + 0.38 * abs(sin(i * 1.9 + which * 1.3))) * (1 - abs(i - 3) * 0.12);
      return piece([x + (i - 3) * 0.09, -0.06, z], [0.033, high, 0.06], { R: 0.032, b: 0.031, shade: 0.7 + which * 0.25, person: which === 2, rough: 0.26, how: 'beat', move: [0.16, i * 0.9 + which, 0] });
    }),
  ];
});

/* The other pages and the designs. */

/** Records of different kinds, the links between them, and the decision in the middle. */
const web: Shape = () => {
  const r = dice(21), spots: Vec[] = [[0, 0, 0]];
  while (spots.length < 15) { const s: Vec = [r.around(1.25), r.around(0.82), r.around(0.9)]; if (hypot(s[0] / 1.25, s[1] / 0.85, s[2] / 0.95) < 1 && spots.every((o) => hypot(o[0] - s[0], o[1] - s[1], o[2] - s[2]) > 0.5)) spots.push(s); }
  const links = new Set(spots.flatMap((a, i) => spots.map((b, j) => ({ j, d: hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) })).sort((p, q) => p.d - q.d).slice(1, 4).map(({ j }) => [min(i, j), max(i, j)].join())));
  return [
    ...[...links].map((link) => { const [a, b] = link.split(',').map(Number); return rod(spots[a], spots[b], 0.014, { shade: 0.5 }); }),
    ...spots.map((s, i) => i === 0 ? ball(s, 0.17, { person: true, rough: 0.18 }) : [ball(s, 0.12, { shade: 0.9 }), cube(s, 0.1, { shade: 0.6, q: turned(0.3, i) }), drum(s, 0.11, 0.08, { shade: 0.35, q: turned(0.4, 0, 0.3) })][i % 3]),
  ];
};

/** Four fields meet at one decision. */
const orbits4: Shape = () => [
  ...[[-1, -1, 0], [1, -1, 1], [-1, 1, 2], [1, 1, 3]].flatMap(([x, z, i]) => count(16, (k) => {
    const high = 0.045 + 0.03 * ((k * 7 + i * 3) % 4);
    return piece([x * (0.27 + (k % 4) * 0.215), ground + high, z * (0.27 + whole(k / 4) * 0.215)], [0.1, high, 0.1], { R: 0.018, b: 0.014, shade: 0.26 + i * 0.24 });
  })),
  drum([0, ground + 0.24, 0], 0.13, 0.24, { shade: 0.16 }),
  ball([0, ground + 0.72, 0], 0.25, { person: true, rough: 0.18 }),
];
/** Eight services stand around one decision, and nothing hides it. */
const orbits8: Shape = () => [
  ...circle(8, 1.08, (x, z, angle, i) => piece([x, ground + 0.4, z], [0.045, 0.4, 0.21], { R: 0.03, b: 0.02, q: about(1, -angle), shade: 0.35 + (i % 4) * 0.2 })),
  ...[0, 1, 2].map((i) => drum([0, ground + 0.07 + i * 0.14, 0], 0.5 - i * 0.12, 0.066, { shade: 0.12 + i * 0.07 })),
  ball([0, ground + 0.7, 0], 0.28, { person: true, rough: 0.16 }),
];

/** An electron orbital. Each ball is one place a measurement could find it, and the brightness shows the sign of the wave. */
const orbital: Shape = () => {
  const r = dice(2), made: Piece[] = [];
  for (let tries = 0; made.length < 250 && tries < 90000; tries++) {
    const at: Vec = [r.around(0.85), r.around(1.25), r.around(0.85)], far = hypot(...at);
    const wave = far * far * exp(-far * 4.4) * (3 * (at[1] / far) ** 2 - 1);
    if (wave * wave > 0.0003 + r() * 0.0024 && made.every(([x, y, z]) => hypot(x - at[0], y - at[1], z - at[2]) > 0.125)) made.push(ball(at, 0.058, { shade: wave > 0 ? 0.95 : 0.25, drift: 0.1 }));
  }
  return made;
};

/** One column for every quarter since August 2021. Each step up is the start of a role, and the ball stands where I am now. */
const steps = [[6, 2, 0.4], [11, 4, 0.62], [5, 7, 0.95]];
const growth: Shape = () => [
  ...steps.flatMap(([n, high, shade], role) => count(n, (i) => steps.slice(0, role).reduce((sum, [before]) => sum + before, i)).flatMap((i) => [-1, 0, 1].flatMap((z) => count(high, (k) => piece([(i - 10.5) * 0.132, ground + 0.05 + k * 0.1, z * 0.132], [0.061, 0.046, 0.061], { R: 0.012, b: 0.01, shade }))))),
  ball([10 * 0.132 - 0.13, ground + 0.86, 0], 0.15, { person: true, rough: 0.18 }),
];

/** Documents stand around the decision they support. */
const sheets: Shape = () => [
  ...circle(11, 1.02, (x, z, angle, i) => card([x, ground + 0.32, z], [0.2, 0.27], { q: times(about(1, PI / 2 - angle), times(turned(-0.16), upright)), shade: 0.5 + (i % 3) * 0.22, rough: 0.5 })),
  ...circle(11, 0.5, (x, z, angle) => ball([x, ground + 0.5, z], 0.026, { shade: 0.9, move: [-cos(angle) * 0.7, 0.3, -sin(angle) * 0.7] })),
  ...[0, 1, 2].map((i) => drum([0, ground + 0.1 + i * 0.16, 0], 0.3 - i * 0.05, 0.07, { shade: 0.14 + i * 0.08 })),
  ball([0, ground + 0.76, 0], 0.25, { person: true, rough: 0.18 }),
];

/** Work that goes round and comes back better. At the top a person decides whether it is good enough. */
const loop: Shape = () => {
  const n = 40, turns = 1.6, at = (i: number): Vec => { const u = (i / n) * TAU * turns + 2.6, r = 1.12 - 0.5 * (i / n); return [cos(u) * r, ground + 0.12 + 1.05 * (i / n), sin(u) * r]; };
  return [
    ...count(n, (i) => { const from = at(i), to = at(i + 1); return cube(from, 0.05 + 0.035 * (i / n), { q: about(1, (-i * TAU * turns) / n), shade: 0.3 + 0.65 * (i / n), how: i ? (i === n - 1 ? 'leave' : 'belt') : 'join', start: (TAU * turns) / n, move: [to[0] - from[0], to[1] - from[1], to[2] - from[2]] }); }),
    ...[0, 1, 2].map((i) => drum([0, ground + 0.07 + i * 0.14, 0], 0.42 - i * 0.1, 0.066, { shade: 0.12 + i * 0.07 })),
    drum([0, ground + 0.62, 0], 0.09, 0.3, { shade: 0.2 }),
    ball([0, ground + 1.2, 0], 0.24, { person: true, rough: 0.16 }),
  ];
};

/** One tile is missing, and it is the one you were looking for. */
const empty: Shape = () => [
  ...count(25, (i) => i).filter((i) => i !== 12).map((i) => piece([((i % 5) - 2) * 0.43, ground + 0.07, (whole(i / 5) - 2) * 0.43], [0.2, 0.06, 0.2], { R: 0.03, b: 0.02, shade: 0.3 + ((i * 7) % 5) * 0.12 })),
  piece([0, ground + 0.72, 0], [0.2, 0.06, 0.2], { R: 0.03, b: 0.02, person: true, q: turned(0.35, 0.5, 0.2), rough: 0.45, drift: 0.8 }),
];

/** Many enquiries at the top, fewer at every step, and the one that needs a person. */
const funnel: Shape = () => [
  ...[[1.14, 0.78, 26], [0.86, 0.43, 20], [0.62, 0.08, 15], [0.41, -0.27, 10]].flatMap(([r, y, n], k) => circle(n, r, (x, z, angle) => cube([x, y, z], 0.078, { q: about(1, -angle), shade: 0.34 + k * 0.2 }))),
  ...count(12, (i) => ball([cos(i * 2.4) * 0.34, 0.1, sin(i * 2.4) * 0.34], 0.032, { shade: 0.9, move: [-cos(i * 2.4) * 0.6, -1.2, -sin(i * 2.4) * 0.6] })),
  ball([0, ground + 0.21, 0], 0.2, { person: true, rough: 0.18 }),
];

/** Every version of a report is kept, like folders in a drawer. One older folder explains what changed. */
const shells: Shape = () => count(6, (i) => i).flatMap((i) => {
  const [y, z] = [ground + 0.42 + i * 0.13, 0.75 - i * 0.3], look: Look = { q: upright, shade: 0.96 - i * 0.15, rough: 0.42 };
  return [
    piece([0, y, z], [0.95, 0.018, 0.42], { R: 0.04, b: 0.012, ...look }),
    piece([-0.72 + i * 0.29, y + 0.47, z], [0.16, 0.018, 0.085], { R: 0.03, b: 0.012, ...look, person: i === 3, rough: 0.3 }),
  ];
});

/** The figures of a closed month, side by side. One of them needs an explanation. */
const bars: Shape = () => [
  ...circle(24, 0.92, (x, z, angle, i) => { const high = (0.26 + 0.86 * abs(sin(i * 1.7) * cos(i * 0.55))) / 2; return piece([x, ground + high, z], [0.085, high, 0.085], { R: 0.02, b: 0.016, q: about(1, -angle), shade: 0.35 + high, person: i === 5, rough: 0.28 }); }),
  drum([0, ground + 0.02, 0], 0.66, 0.02, { shade: 0.14 }),
];

/** A machine part, as it is quoted: one body, twelve teeth, and a price that somebody signs. */
const gear: Shape = () => {
  const lean = turned(1.05, 0, 0.12), put = (made: Piece) => { const [x, y, z] = rotate(lean, made.slice(0, 3)); return [x, y - 0.02, z, ...made.slice(3, 8), ...times(lean, made.slice(8, 12) as Turn), ...made.slice(12)]; };
  return [
    drum([0, 0, 0], 0.74, 0.12, { shade: 0.5, rough: 0.28 }),
    ...circle(12, 0.84, (x, z, angle) => piece([x, 0, z], [0.13, 0.12, 0.1], { R: 0.02, b: 0.016, q: about(1, -angle), shade: 0.5, rough: 0.28 })),
    drum([0, 0.03, 0], 0.5, 0.12, { shade: 0.9, rough: 0.24 }),
    ...circle(6, 0.34, (x, z) => drum([x, 0.05, z], 0.07, 0.12, { shade: 0.2 })),
    drum([0, 0.08, 0], 0.17, 0.13, { person: true, rough: 0.34 }),
  ].map(put);
};

export const shapes = {
  gate, dust, layers, months, split, cone, shelf, answer, relay, band, decision, store, ask, crew, gems, helmets, voice,
  web, orbits4, orbits8, orbital, growth, sheets, loop, empty, funnel, shells, bars, gear,
};
export type ShapeName = keyof typeof shapes;

/**
  How each picture is seen. Pictures with a front hold still and swing, the others turn. The span is half the width and height a
  picture needs, and the lift moves it to the middle. Both come from tools that measure a picture while it turns.
*/
type View = { pitch?: number; still?: number; span: [number, number]; lift?: number; /** Its groups stand closer together in a narrow frame. */ loose?: true };
export const views: Record<ShapeName, View> = {
  gate: { pitch: 0.18, still: 0.42, span: [1.86, 1.28], lift: 0.3 }, dust: { pitch: 0.2, still: 0.08, span: [1.7, 1.06], lift: 0.07, loose: true }, layers: { pitch: 0.38, still: 0.62, span: [1.66, 1.2], lift: 0.33 },
  months: { pitch: 0.24, still: 0.34, span: [1.58, 1.07], lift: 0.33 }, split: { pitch: 0.26, still: 0.14, span: [1.4, 0.82], lift: 0.56 },
  cone: { pitch: 0.16, still: 0.42, span: [1.56, 1.14], lift: -0.08 }, shelf: { pitch: 0.16, still: -0.35, span: [1.24, 1.25], lift: 0.07 },
  answer: { pitch: 0.12, still: 0.16, span: [1.16, 1.14], lift: 0.16 }, relay: { pitch: 0.42, still: 0.1, span: [1.28, 1.01], lift: 0.73 },
  band: { pitch: 0.3, still: 0.32, span: [1.68, 0.88], lift: 0.72 }, decision: { pitch: 0.46, still: 0.5, span: [1.34, 1.18], lift: 0.55 },
  store: { pitch: 0.3, still: 0.1, span: [1.47, 1.28], lift: 0.12 }, ask: { pitch: 0.14, still: 0.14, span: [1.26, 1.22], lift: 0.02 },
  crew: { pitch: 0.18, still: 0.25, span: [1.12, 1.22], lift: 0.17 }, gems: { pitch: 0.2, still: 0.25, span: [1.5, 1.24], lift: 0.12 },
  helmets: { pitch: 0.12, still: 0.2, span: [1.3, 0.95], lift: 0.24 }, voice: { pitch: 0.16, still: 0.25, span: [1.34, 0.98], lift: 0.2 },
  web: { span: [1.3, 0.98], lift: 0.05 }, orbits4: { pitch: 0.44, span: [1.4, 0.98], lift: 0.84 }, orbits8: { pitch: 0.4, span: [1.18, 0.95], lift: 0.66 },
  orbital: { pitch: 0.3, span: [0.95, 1.16] }, growth: { pitch: 0.3, still: 0.5, span: [1.54, 0.8], lift: 0.76 },
  sheets: { pitch: 0.36, span: [1.12, 0.82], lift: 0.67 }, loop: { pitch: 0.42, span: [1.16, 1.1], lift: 0.5 }, empty: { pitch: 0.5, span: [1.45, 1.02], lift: 0.9 },
  funnel: { pitch: 0.34, span: [1.38, 0.99], lift: -0.06 }, shells: { pitch: 0.3, still: 0.45, span: [1.3, 1.18], lift: 0.41 },
  bars: { pitch: 0.42, span: [1.1, 0.98], lift: 0.49 }, gear: { pitch: 0.25, still: 0.4, span: [1.08, 1.0], lift: 0.05 },
};

/** How a picture is seen, with the usual values for what the list above leaves out. */
export const pose = (name: ShapeName) => ({ pitch: 0.2, lift: 0, ...views[name] });

/** How far the groups of a loose picture stand apart in a frame of this shape. */
export const room = (name: ShapeName, width: number, height: number) => (views[name].loose ? max(0.74, min(1.12, 0.45 + (0.37 * width) / height)) : 1);
/** Pixels per unit, so that a picture fits a frame of this size with a small margin. */
export const reach = (name: ShapeName, width: number, height: number) => {
  const [across, up] = views[name].span;
  return min(width / (across - 1.08 * (1 - room(name, width, height))), height / up) * 0.48;
};
/** How far away the viewer stands. Closer makes the depth stronger. */
export const eye = 4.3;
/** Where a point lands, measured from the middle of the picture. The shaders in scene.ts do the same sums. */
export const project = ([x, y, z]: number[], yaw: number, pitch: number) => {
  const across = x * cos(yaw) - z * sin(yaw), depth = x * sin(yaw) + z * cos(yaw);
  const zoom = eye / (eye - (y * sin(pitch) + depth * cos(pitch)));
  return [across * zoom, (y * cos(pitch) - depth * sin(pitch)) * zoom];
};
