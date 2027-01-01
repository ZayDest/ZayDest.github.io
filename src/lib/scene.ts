import { eye, ground, pose, project, reach, room, rotate, shapes, type Piece, type ShapeName } from './shapes.ts';

/*
  Draws the pictures from shapes.ts: solid pieces under studio light, with soft shadows and a polished floor.
  When a picture changes, its surfaces turn to dust from left to right, and the dust flies on and becomes the next picture.
*/
type Vec = number[];
const unit = (v: Vec) => v.map((x) => x / Math.hypot(...v));
const cross = (a: Vec, b: Vec) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vec = (v: Vec) => `vec3(${v.map((x) => x.toFixed(4)).join()})`;
/** A direction together with the two directions at right angles to it. */
const frame = (v: Vec) => { const n = unit(v), u = unit(cross([0, 1, 0], n)); return [n, u, cross(n, u)].map(vec); };
const [lamp, lampU, lampV] = frame([-0.5, 0.82, 0.52]);

const camera = `
uniform vec2 turn, scale;
uniform float lift;
vec3 yaw(vec3 p) { return vec3(cos(turn.x) * p.x - sin(turn.x) * p.z, p.y, sin(turn.x) * p.x + cos(turn.x) * p.z); }
vec4 project(vec3 p) {
  float y = cos(turn.y) * p.y - sin(turn.y) * p.z, far = ${eye.toFixed(2)} - (sin(turn.y) * p.y + cos(turn.y) * p.z);
  return vec4((vec2(p.x, y) + vec2(0.0, lift * far / ${eye.toFixed(2)})) * scale, (far * 1.30769 - 2.76923) / ${eye.toFixed(2)}, far / ${eye.toFixed(2)});
}`;
/** Where a point lies in the two shadow maps: one seen from the lamp, one from straight above. */
const maps = `
vec3 fromLamp(vec3 p) { return vec3(dot(p, ${lampU}), dot(p, ${lampV}), -dot(p, ${lamp})) / 2.5 * 0.5 + 0.5; }
vec3 fromAbove(vec3 p) { return vec3(p.x, -p.z, -p.y) / 2.5 * 0.5 + 0.5; }`;

const pieces = `
layout(location = 0) in vec4 corner;
layout(location = 1) in vec4 profile;
layout(location = 2) in vec4 spot;
layout(location = 3) in vec4 size;
layout(location = 4) in vec4 spin;
layout(location = 5) in vec4 look;
layout(location = 6) in vec4 travel;
layout(location = 7) in float seed;
uniform float time, spread;
uniform vec2 line;
vec3 place, facing, grain;
float near, cut;
vec3 rotate(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void build() {
  vec3 half3 = size.xyz, at = spot.xyz;
  float R = spot.w, b = size.w, s = seed * 6.2832, whole = 1.0;
  // The ways of moving, in the order they have in shapes.ts.
  int how = int(travel.w + 0.5);
  vec4 roll = vec4(0.0, 0.0, 0.0, 1.0);
  cut = how == 6 ? 1.0 : 0.0;
  if (how == 8) at += travel.xyz * sin(time * 1.5);
  else if (how == 6) { R = half3.x; b = half3.y; float a = time * 0.28 + s; roll = vec4(0.0, sin(a), 0.0, cos(a)); }
  else if (how == 7) { float way = fract(time * 0.11 + seed * 7.0), a = (1.0 - way) * 3.0; at += travel.xyz * way; whole = min(1.0, 6.0 * way) * min(1.0, 7.0 * (1.0 - way)); roll = vec4(normalize(vec3(sin(s), cos(s * 1.7), sin(s * 2.9))) * sin(a), cos(a)); }
  else if (how == 5) { float w = 0.5 + 0.5 * sin(time * 1.1); R = mix(half3.x * 0.2, half3.x, w); b = R; }
  else if (how == 4) half3.y = max(R, half3.y * (1.0 + travel.x * sin(time * 1.7 + travel.y)));
  // A piece on a belt also turns on its way, or it would jump to the angle of the next one.
  else if (how > 0) { float way = fract(time * 0.3), a = way * (travel.w - float(how)) * 1.25; roll = vec4(0.0, -sin(a), 0.0, cos(a)); at += travel.xyz * way; whole = how == 1 ? 1.0 : how == 2 ? way : 1.0 - way; }
  else if (dot(travel.xyz, travel.xyz) > 0.0) { float way = fract(time * 0.16 + (travel.w > 0.0 ? travel.w * 2.5 : seed * 7.0)); at += travel.xyz * (way - 0.5); whole = min(1.0, 2.5 * sin(way * 3.1416)); }
  // Loose pieces float about. Pieces in order rest.
  vec4 sway = normalize(vec4(look.w * 0.3 * vec3(sin(time * 0.31 + s), sin(time * 0.27 + s * 1.7), sin(time * 0.23 + s * 2.3)), 1.0));
  at += look.w * 0.045 * vec3(sin(time * 0.4 + s * 3.1), sin(time * 0.5 + s * 1.3), sin(time * 0.35 + s * 2.9));
  at.x *= spread;
  at = yaw(at);
  // During a change, pieces settle as they form and rise a little as they go.
  near = line.y == 0.0 ? 1.0 : clamp(line.y * (line.x - at.x / 3.4 - 0.5) * 4.0, 0.0, 1.0);
  // Large ones stay where they are, because others stand on them. At the very start and end of a change all of them
  // lie still, or loose pieces at the edge would hop.
  at.y += 0.24 * (1.0 - near) * (1.0 - near) * (0.4 + seed) * (1.0 - smoothstep(0.2, 0.5, max(half3.x, half3.z))) * smoothstep(0.0, 0.12, line.y < 0.0 ? line.x + 0.12 : 1.12 - line.x);
  vec2 rim = corner.xy * (half3.xz - R) + corner.zw * (R - b + b * profile.x);
  grain = vec3(rim.x * profile.w, profile.z * (half3.y - b) + b * profile.y, rim.y * profile.w);
  // A cut gem: eight sides, a flat top, widest just above the middle, and a point below.
  if (cut > 0.0) {
    float a = floor(atan(corner.w, corner.z) / 0.7854 + 0.5) * 0.7854, top = step(0.0, profile.z), edge = top > 0.0 ? step(0.5, profile.x) : step(0.5, 1.0 + profile.y);
    grain = vec3(cos(a), 0.0, sin(a)) * half3.x * profile.w * (top > 0.0 ? mix(0.58, 1.0, edge) : edge) + vec3(0.0, half3.y * (top > 0.0 ? mix(0.62, 0.22, edge) : mix(-1.0, 0.22, edge)), 0.0);
  }
  place = yaw(rotate(roll, rotate(sway, rotate(spin, grain)))) * whole + at;
  facing = yaw(rotate(roll, rotate(sway, rotate(spin, vec3(corner.z * profile.x, profile.y, corner.w * profile.x)))));
}`;

const light = (taps: number) => `
uniform sampler2DShadow lampMap, skyMap;
uniform vec3 eyeAt, focus;
uniform vec2 canvas;
uniform float sweep;
float speckle() { return fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))); }
/** How much of a light reaches a point, averaged over a small disc so that shadows have soft edges. */
float seen(sampler2DShadow map, vec3 at, float radius) {
  float sum = 0.0, start = speckle() * 6.2832;
  for (int i = 0; i < ${taps}; i++) { float a = float(i) * 2.39996 + start; sum += texture(map, vec3(at.xy + vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / ${taps}.0) * radius, at.z)); }
  return sum / ${taps}.0;
}
float softbox(vec3 d, vec3 n, vec3 u, vec3 v, vec2 half2, float soft) {
  float t = dot(d, n);
  vec2 q = abs(vec2(dot(d, u), dot(d, v)) / max(t, 0.001)) - half2;
  return t <= 0.0 ? 0.0 : 1.0 - smoothstep(-soft, soft, max(q.x, q.y));
}
/** What a shiny surface mirrors: a lamp above, a maroon strip on the right and a thin white one on the left. */
vec3 studio(vec3 d, float rough) {
  float soft = 0.05 + rough * 1.15;
  d.xz = mat2(cos(sweep), sin(sweep), -sin(sweep), cos(sweep)) * d.xz;
  return mix(vec3(0.010, 0.006, 0.007), vec3(0.075, 0.062, 0.066), smoothstep(-0.25, 0.9, d.y))
    + vec3(2.50, 2.42, 2.36) * softbox(d, ${frame([-0.35, 0.86, 0.38])}, vec2(0.62, 0.36), soft)
    + vec3(1.50, 0.10, 0.22) * softbox(d, ${frame([0.95, 0.12, -0.05])}, vec2(0.20, 0.90), soft)
    + vec3(1.20, 1.15, 1.12) * softbox(d, ${frame([-0.9, 0.1, -0.35])}, vec2(0.10, 0.80), soft);
}
/** From light to screen, the way film does it: bright parts level off instead of burning out. */
vec3 film(vec3 c) { return pow(clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0), vec3(0.4545)); }
/** The picture has no frame: towards its edges everything fades into the black of the page. */
float border() { float d = min(1.0, length((gl_FragCoord.xy / canvas - 0.5) * 2.0)); return (1.0 - d * d) * (1.0 - d * d * d); }
vec3 backdrop() { return mix(vec3(0.0392, 0.0275, 0.0314), vec3(0.190, 0.056, 0.094), border()) + (speckle() - 0.5) / 255.0; }`;

const head = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';
const quad = 'vec2(gl_VertexID & 1, gl_VertexID >> 1)';
const sources = (taps: number) => ({
  solid: [`${head}${camera}${pieces}
uniform float mirror;
out vec3 at, up, skin;
out vec4 kind;
flat out float facets;
void main() {
  build();
  facets = cut;
  at = place; up = facing; skin = grain; kind = look;
  gl_Position = project(mirror > 0.0 ? vec3(place.x, ${(2 * ground).toFixed(2)} - place.y, place.z) : place);
}`, `${head}${maps}${light(taps)}
in vec3 at, up, skin;
in vec4 kind;
flat in float facets;
uniform float mirror;
uniform vec2 line;
out vec4 color;
float hash(vec3 p) { p = fract(p * 0.31831 + 0.1) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main() {
  // The surface crumbles along a line that runs across the picture.
  float left = line.y == 0.0 ? 1.0 : line.y * (line.x - at.x / 3.4 - 0.5) + (hash(floor(skin * 62.0)) - 0.5) * 0.13;
  if (left < 0.0) discard;
  vec3 n = normalize(up), v = normalize(eyeAt - at);
  if (facets > 0.0) { n = normalize(cross(dFdx(at), dFdy(at))); n *= sign(dot(n, v)); }
  float lit = seen(lampMap, fromLamp(at + n * 0.022), 0.010), open = seen(skyMap, fromAbove(at + n * 0.05), 0.055);
  float person = kind.y, rough = kind.z;
  vec3 tone = mix(mix(vec3(0.022, 0.018, 0.019), vec3(0.80, 0.76, 0.735), kind.x * kind.x), vec3(0.124, 0.0088, 0.0225), person);
  vec3 falls = max(dot(n, ${lamp}), 0.0) * lit * vec3(2.15, 2.06, 2.0)
    + (0.5 + 0.5 * n.y) * mix(0.30, 1.0, open) * vec3(0.32, 0.30, 0.315)
    + max(dot(n, ${vec(unit([0.95, 0.15, 0.1]))}), 0.0) * mix(0.3, 1.0, open) * vec3(0.32, 0.030, 0.062);
  // The maroon piece lights what is near it.
  vec3 to = focus - at;
  falls += (1.0 - person) * max(dot(n, to) / sqrt(dot(to, to) + 0.0001) * 0.75 + 0.25, 0.0) * vec3(0.62, 0.035, 0.115) * mix(open, 1.0, 0.35) / (1.0 + dot(to, to) * 9.0);
  float shine = mix(0.055, 1.0, pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0) * (1.0 - rough * 0.75));
  vec3 c = tone * falls + studio(reflect(-v, n), rough) * shine * (1.5 - 1.05 * person) * mix(0.3, 1.0, open) + person * vec3(0.022, 0.0008, 0.0034);
  c *= mix(0.45, 1.0, smoothstep(-1.6, 0.3, at.z));
  color = vec4(mirror > 0.0 ? mix(backdrop(), film(c), 0.26 * border() * (1.0 - smoothstep(0.0, 0.9, at.y - ${ground.toFixed(2)}))) : film(c), 1.0);
}`],
  shadow: [`${head}${camera}${pieces}${maps}
uniform float above;
void main() { build(); gl_Position = vec4((above > 0.0 ? fromAbove(place) : fromLamp(place)) * 2.0 - 1.0, near < 0.5 ? 0.0 : 1.0); }`, `${head}void main() {}`],
  backdrop: [`${head}void main() { gl_Position = vec4(${quad} * 4.0 - 1.0, 0.0, 1.0); }`, `${head}${light(1)}
out vec4 color;
void main() { color = vec4(backdrop(), 1.0); }`],
  floor: [`${head}${camera}
out vec3 at;
void main() { vec2 q = ${quad} * 9.0 - 4.5; at = vec3(q.x, ${ground.toFixed(2)}, q.y); gl_Position = project(at); }`, `${head}${maps}${light(taps)}
in vec3 at;
out vec4 color;
void main() {
  float there = exp(-dot(at.xz, at.xz) * 0.55) * 0.8 * border();
  if (there < 0.004) discard;
  vec2 to = at.xz - focus.xz;
  float lit = seen(lampMap, fromLamp(at + vec3(0.0, 0.012, 0.0)), 0.024), open = seen(skyMap, fromAbove(at + vec3(0.0, 0.03, 0.0)), 0.075);
  vec3 c = vec3(0.030, 0.0145, 0.0170) * (lit * 1.5 + mix(0.1, 1.0, open) * 0.5)
    + vec3(0.085, 0.0025, 0.0095) * exp(-dot(to, to) * 7.0) * (1.0 - smoothstep(0.0, 1.3, focus.y - at.y)) * mix(0.3, 1.0, open);
  color = vec4(film(c), there);
}`],
  glow: [`${head}${camera}
uniform vec3 focus;
uniform float radius;
out vec2 at;
void main() { at = ${quad} * 2.0 - 1.0; vec4 c = project(focus); gl_Position = vec4(c.xy + at * radius * scale, c.zw); }`, `${head}
in vec2 at;
out vec4 color;
void main() { float r = max(0.0, 1.0 - length(at)); color = vec4(vec3(0.235, 0.019, 0.052) * r * r * r, 1.0); }`],
  dust: [`${head}${camera}
layout(location = 0) in vec4 from;
layout(location = 1) in vec4 to;
layout(location = 2) in float seed;
uniform float morph, dot2;
uniform vec2 spreads;
out float bright, warm;
void main() {
  vec3 a = yaw(from.xyz * vec3(spreads.x, 1.0, 1.0)), b = yaw(to.xyz * vec3(spreads.y, 1.0, 1.0));
  // A grain leaves when the surface under it crumbles, and lands when the next surface forms there.
  float off = 0.55 * (a.x / 3.4 + 0.5 + 0.12) / 1.24, on = 0.45 + 0.55 * (b.x / 3.4 + 0.5 + 0.12) / 1.24;
  float k = clamp((morph - off) / (on - off), 0.0, 1.0), s = seed * 6.2832;
  k = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
  float air = sin(k * 3.1416);
  vec3 p = mix(a, b, k) + air * vec3(0.06 * sin(s * 3.0), 0.10 + 0.07 * sin(s * 5.0), 0.18 + 0.08 * cos(s * 4.0));
  gl_Position = project(p);
  float shade = mix(from.w, to.w, k);
  warm = smoothstep(1.2, 1.8, shade);
  bright = smoothstep(-0.02, 0.03, morph - off) * (1.0 - smoothstep(-0.03, 0.02, morph - on)) * (0.35 + 0.65 * min(1.0, shade));
  gl_PointSize = dot2 * (0.7 + seed * 0.6) / gl_Position.w;
}`, `${head}
in float bright, warm;
out vec4 color;
void main() { color = vec4(mix(vec3(0.93, 0.90, 0.89), vec3(0.58, 0.05, 0.14), warm) * (1.0 - smoothstep(0.2, 0.5, length(gl_PointCoord - 0.5))) * bright, 1.0); }`],
});

/** The one mesh behind every piece. Its corners and bevels are bent into shape by the shader, so they stay round at any size. */
const mesh = (round: number, bevel: number) => {
  const quarter = (i: number, n: number) => (i / n) * (Math.PI / 2), steps = Array.from({ length: bevel + 1 }, (_, i) => quarter(i, bevel));
  const rows = [[0, 1, 1, 0], ...steps.map((a) => [Math.sin(a), Math.cos(a), 1, 1]), ...steps.map((a) => [Math.cos(a), -Math.sin(a), -1, 1]), [0, -1, -1, 0]];
  const around = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap((sign, c) => Array.from({ length: round + 1 }, (_, i) => { const a = quarter(c * round + i, round); return [...sign, Math.cos(a), Math.sin(a)]; }));
  const n = around.length, index: number[] = [];
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n); index.push(a, b, a + n, b, b + n, a + n); }
  return { points: new Float32Array(rows.flatMap((row) => around.flatMap((a) => [...a, ...row]))), index: new Uint16Array(index) };
};

/* In every picture, grain j belongs the same share of the way across and up, so a change is a short flight. */
const across = (j: number) => (j * 0.7548776662) % 1;
const up = (j: number) => (j * 0.569840291) % 1;
const strip = (j: number) => Math.floor(across(j) * 48);
/** The numbers below n, in the order of their keys. Sorting plain numbers, with j in the low digits, is several times faster than comparing. */
const order = (n: number, key: (j: number) => number) =>
  Array.from(Float64Array.from({ length: n }, (_, j) => Math.round(key(j) * 2 ** 18) * 2 ** 16 + j).sort(), (packed) => packed % 2 ** 16);
/** Grains spread evenly over the surfaces of a picture. */
const grind = (made: Piece[], name: ShapeName, n: number) => {
  const area = ([, , , , x, y, z]: Piece) => x * y + y * z + x * z, all = made.reduce((sum, p) => sum + area(p), 0);
  const grains: number[][] = [];
  let due = 0;
  for (const p of made) for (due += (area(p) / all) * n; due >= 1; due--) {
    const half = p.slice(4, 7), [x, y, z] = half, sides = [y * z, x * z, x * y];
    let pick = Math.random() * area(p), axis = 0;
    while (axis < 2 && pick > sides[axis]) pick -= sides[axis++];
    let at = half.map((h, i) => (i === axis ? (Math.random() < 0.5 ? -h : h) : (Math.random() * 2 - 1) * h));
    if (p[19] === 6) { const v = Math.random() * 1.62 - 1, a = Math.random() * 7, r = x * (v < 0.22 ? (v + 1) / 1.22 : 1.23 - v); at = [Math.cos(a) * r, v * y, Math.sin(a) * r]; }
    else {
      // From the box around a piece onto its rounded surface.
      const [R, b] = [p[3], p[7]], core = [x - R, y - b, z - R].map((h, i) => Math.max(-h, Math.min(h, at[i])));
      const part = Math.min(1, (R - b) / (Math.hypot(at[0] - core[0], at[2] - core[2]) || 1));
      for (const i of [0, 2]) core[i] += (at[i] - core[i]) * part;
      const far = Math.hypot(...core.map((v, i) => at[i] - v));
      at = core.map((v, i) => v + ((at[i] - v) * b) / far);
    }
    const [i, j, k] = rotate(p.slice(8, 12), at);
    grains.push([p[0] + i, p[1] + j, p[2] + k, p[13] ? 2 : 0.25 + 0.75 * p[12]]);
  }
  while (grains.length < n) grains.push(grains[grains.length % 97]);
  const { still = 0.5, pitch } = pose(name), seen = grains.map((g) => project(g, still, pitch));
  const byWidth = order(n, (j) => seen[j][0] + 8), homes = order(n, (j) => strip(j) + up(j)), placed = new Float32Array(n * 4);
  for (let from = 0, to = 0; from < n; from = to) {
    while (to < n && strip(homes[to]) === strip(homes[from])) to++;
    const column = byWidth.slice(from, to);
    order(column.length, (k) => seen[column[k]][1] + 8).forEach((k, i) => placed.set(grains[column[k]], homes[from + i] * 4));
  }
  return placed;
};

/** One moment of a picture, in an area of this many pixels. The unit is the size of one step in space, also in pixels. */
export type Moment = { from: ShapeName; to: ShapeName; morph: number; time: number; turn: [number, number]; unit: number; lift: number; width: number; height: number };

/** Sets up a canvas and hands back a function that draws one moment. Without hardware graphics it hands back nothing. Only tools/stills.mjs asks to keep what was drawn. */
export async function darkroom(canvas: HTMLCanvasElement, { small = false, keep = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true, preserveDrawingBuffer: keep });
  if (!gl) return;
  const programs = Object.entries(sources(small ? 10 : 18)).map(([name, pair]) => {
    const program = gl.createProgram();
    pair.forEach((source, i) => {
      const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    return [name, program] as const;
  });
  // The browser prepares the programs in the background. Asking for a result too early would freeze the page until it is done.
  const background = gl.getExtension('KHR_parallel_shader_compile');
  for (const [, program] of programs) {
    while (background && gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR) === false) await new Promise(requestAnimationFrame);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  }
  const at = Object.fromEntries(programs) as Record<keyof ReturnType<typeof sources>, WebGLProgram>, known = new Map<string, WebGLUniformLocation | null>();
  const use = (name: keyof typeof at, values: Record<string, number | number[]>) => {
    gl.useProgram(at[name]);
    for (const [key, value] of Object.entries(values)) {
      const id = `${name} ${key}`;
      if (!known.has(id)) known.set(id, gl.getUniformLocation(at[name], key));
      const where = known.get(id)!;
      if (key.endsWith('Map')) gl.uniform1i(where, value as number);
      else if (typeof value === 'number') gl.uniform1f(where, value);
      else if (value.length === 2) gl.uniform2fv(where, value);
      else gl.uniform3fv(where, value);
    }
  };

  const store = (data: BufferSource, target: GLenum = gl.ARRAY_BUFFER) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return buffer;
  };
  const attribute = (slot: number, width: number, stride = 0, offset = 0, each = 0) => {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, width, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(slot, each);
  };
  const grains = small ? 7000 : 11000, seeds = store(Float32Array.from({ length: grains }, (_, i) => (i * 0.6180339887 + 0.37) % 1));
  // Large pieces show every corner, so they get a finer mesh than hundreds of small ones.
  const meshes = [[3, 2], [5, 4], [11, 8]].map(([round, bevel]) => ({ ...mesh(round, bevel), buffers: undefined as WebGLBuffer[] | undefined }));
  const made = new Map<ShapeName, { sorts: { array: WebGLVertexArrayObject; corners: number; count: number }[]; focus: number[]; radius: number; grains?: WebGLBuffer }>();
  const picture = (name: ShapeName) => {
    if (!made.has(name)) {
      const list = shapes[name](), usual = list.length > 300 ? 0 : list.length > 70 ? 1 : 2;
      const sorts = meshes.flatMap((fine, level) => {
        const some = list.filter((p) => (Math.max(...p.slice(4, 7)) > 0.12 ? 2 : usual) === level), array = gl.createVertexArray();
        if (!some.length) return [];
        gl.bindVertexArray(array);
        fine.buffers ??= [store(fine.points), store(fine.index, gl.ELEMENT_ARRAY_BUFFER)];
        gl.bindBuffer(gl.ARRAY_BUFFER, fine.buffers[0]);
        attribute(0, 4, 32);
        attribute(1, 4, 32, 16);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, fine.buffers[1]);
        store(new Float32Array(some.flat()));
        for (let i = 0; i < 5; i++) attribute(2 + i, 4, 80, i * 16, 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
        attribute(7, 1, 0, 0, 1);
        return { array, corners: fine.index.length, count: some.length };
      });
      // The maroon pieces share one glow, in their middle.
      const marked = list.filter((p) => p[13]), middle = [0, 1, 2].map((i) => marked.reduce((sum, p) => sum + p[i], 0) / (marked.length || 1));
      const radius = marked.length && 0.34 + Math.max(...marked.map((p) => Math.hypot(...middle.map((m, i) => p[i] - m)) * 0.8 + Math.max(...p.slice(4, 7))));
      made.set(name, { sorts, focus: middle, radius });
    }
    return made.get(name)!;
  };
  const dustOf = (name: ShapeName) => (picture(name).grains ??= store(grind(shapes[name](), name, grains)));
  const none = gl.createVertexArray(), cloud = gl.createVertexArray();

  const side = small ? 1024 : 1536;
  const shadows = ['lampMap', 'skyMap'].map(() => {
    const texture = gl.createTexture(), target = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, side, side);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
    gl.drawBuffers([gl.NONE]);
    return { texture, target };
  });

  const draw = ({ from, to, morph, time, turn, unit: pixels, lift, width, height }: Moment) => {
    const [yaw, pitch] = turn, k = morph * morph * (3 - 2 * morph);
    const mix = (a: number, b: number) => a + (b - a) * k, [old, next] = [picture(from), picture(to)], spreads = [room(from, width, height), room(to, width, height)];
    const middle = old.focus.map((v, i) => mix(v * (i ? 1 : spreads[0]), next.focus[i] * (i ? 1 : spreads[1])));
    const focus = [Math.cos(yaw) * middle[0] - Math.sin(yaw) * middle[2], middle[1], Math.sin(yaw) * middle[0] + Math.cos(yaw) * middle[2]];
    const view = { turn, scale: [(2 * pixels) / width, (2 * pixels) / height], lift, time, eyeAt: [0, Math.sin(pitch) * eye, Math.cos(pitch) * eye], canvas: [width, height], lampMap: 0, skyMap: 1, focus, sweep: Math.sin(time * 0.22) * 0.5 };
    // Two lines run across the picture: one where the old surfaces crumble, one where the new ones form.
    const lines = [(morph / 0.55) * 1.24 - 0.12, ((morph - 0.45) / 0.55) * 1.24 - 0.12];
    const parts = morph < 1 ? [{ ...old, line: [lines[0], -1], spread: spreads[0] }, { ...next, line: [lines[1], 1], spread: spreads[1] }].filter(({ line }) => (line[1] < 0 ? line[0] < 1.12 : line[0] > -0.12)) : [{ ...next, line: [0, 0], spread: spreads[1] }];
    const solids = (name: 'solid' | 'shadow', more: Record<string, number>) => parts.forEach(({ sorts, line, spread }) => {
      use(name, { ...view, ...more, line, spread });
      for (const { array, corners, count } of sorts) {
        gl.bindVertexArray(array);
        gl.drawElementsInstanced(gl.TRIANGLES, corners, gl.UNSIGNED_SHORT, 0, count);
      }
    });

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.cullFace(gl.BACK);
    gl.viewport(0, 0, side, side);
    shadows.forEach(({ target }, above) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      solids('shadow', { above });
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    shadows.forEach(({ texture }, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texture); });
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // From back to front: the black of the page, the reflections, the floor over them, a glow, and the pieces themselves.
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(none);
    gl.disable(gl.CULL_FACE);
    use('backdrop', view);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.FRONT);
    solids('solid', { mirror: 1 });
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.cullFace(gl.BACK);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(none);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    use('floor', view);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.blendFunc(gl.ONE, gl.ONE);
    use('glow', { ...view, radius: mix(old.radius, next.radius) });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    solids('solid', { mirror: 0 });
    if (morph < 1) {
      gl.bindVertexArray(cloud);
      [[dustOf(from), 4], [dustOf(to), 4], [seeds, 1]].forEach(([buffer, size], slot) => { gl.bindBuffer(gl.ARRAY_BUFFER, buffer as WebGLBuffer); attribute(slot, size as number); });
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      use('dust', { ...view, morph, spreads, dot2: Math.max(2, height * 0.0052) });
      gl.drawArrays(gl.POINTS, 0, grains);
    }
  };
  return { gl, draw, prepare: (name: ShapeName) => { dustOf(name); } };
}

/** Puts the labels of the picture on show where their pieces are. */
export function pinTags(viewer: HTMLElement, yaw: number, pitch: number, pixels: number, lift: number) {
  const { clientWidth: width, clientHeight: height } = viewer.querySelector('canvas')!;
  const inside = (at: number, size: number, own: number) => Math.max(own / 2 + 8, Math.min(size - own / 2 - 8, at));
  const spread = room(viewer.dataset.viewer as ShapeName, width, height);
  const tags = [...viewer.querySelectorAll<HTMLElement>('[data-tags][data-on] > *')];
  // Every label is measured before any of them moves, so the browser lays the page out once per frame.
  const sizes = tags.map((tag) => [tag.offsetWidth, tag.offsetHeight]);
  tags.forEach((tag, i) => {
    const [x, y, z] = tag.dataset.at!.split(',').map(Number), [left, top] = project([x * spread, y, z], yaw, pitch);
    tag.style.transform = `translate(-50%, -50%) translate(${inside(width / 2 + left * pixels, width, sizes[i][0])}px, ${inside(height / 2 - (top + lift) * pixels, height, sizes[i][1])}px)`;
  });
}

/** Brings a viewer to life. Without hardware graphics the still picture underneath simply stays. */
export function startScene(viewer: HTMLElement) {
  const canvas = viewer.querySelector('canvas')!, small = matchMedia('(width < 48rem) and (pointer: coarse)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let room3d: Awaited<ReturnType<typeof darkroom>>;

  let shape = viewer.dataset.viewer as ShapeName;
  let before = shape;
  let morph = 1;
  let yaw = 0;
  let pitch = 0;
  let clock = 3;
  let last = 0;
  let born = 0;
  let waiting = 0;
  let onScreen = false;
  // How sharp the picture is, as a share of what the screen can show.
  let share = 1;
  let pace = 100;
  let slow = 0;
  let quick = 0;
  let raised = -Infinity;
  let settled = false;
  const drag = { x: 0, y: 0, held: false, left: 0, top: 0 };

  const show = (now: number) => {
    waiting = 0;
    if (!room3d) return;
    const gap = now - last, step = Math.min(0.05, gap / 1000 || 0), moving = !calm.matches;
    last = now;
    // A device that can't keep up gets a coarser picture, so that the movement stays smooth. Full sharpness returns once frames come
    // quickly again, for example after the page was in the background. If that proves too much, the coarser picture stays.
    // Slow is measured against the quickest pace seen here, because a phone that saves battery draws thirty times a second on purpose.
    // The first seconds only teach the pace: the page is still loading then.
    born ||= now;
    pace = Math.min(pace, Math.max(16, gap));
    slow = now - born > 3000 && gap > Math.min(pace * 1.6, 45) && gap < 250 ? slow + 1 : Math.max(0, slow - 0.5);
    quick = gap < 20 ? quick + 1 : 0;
    const best = Math.min(devicePixelRatio, 2), least = Math.min(1, best * 0.7) / best;
    if (slow > 24 && share > least) {
      settled ||= now - raised < 6000;
      share = Math.max(least, share * 0.75);
      slow = 0;
    } else if (quick > 150 && share < 1 && !settled) {
      raised = now;
      share = 1;
    }
    const ease = moving ? Math.min(1, step * 2.4) : 1;
    // A change runs to its end before the next one starts, only faster when one is waiting.
    const wanted = viewer.dataset.viewer as ShapeName;
    if (wanted !== shape && morph === 1) {
      before = shape;
      shape = wanted;
      morph = 0;
    }
    if (moving) clock += step;
    morph = moving ? Math.min(1, morph + step / (wanted === shape ? 1.3 : 0.7)) : 1;
    const { pitch: lean, still } = pose(shape), { turn } = viewer.dataset;
    if (still === undefined) yaw += moving ? step * 0.1 : 0;
    else {
      // A picture with a front swings slowly by itself. In a story the reader's scrolling turns it further.
      // It eases into its turn from the pose of the still picture.
      const turnBy = Math.sin(clock * 0.25) * (turn === undefined ? 0.25 : 0.11) + Number(turn ?? 0) * 0.6;
      const target = still + (moving ? turnBy * Math.min(1, (now - born) / 3500) : 0);
      yaw += (((target - yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * ease;
    }
    pitch += (lean + (moving ? Math.sin(clock * 0.19) * 0.02 : 0) - pitch) * ease;
    if (!drag.held) {
      const back = moving ? 1 - ease * 0.35 : 0;
      drag.x *= back;
      drag.y *= back;
    }
    // A new size empties the canvas, so it is set right before drawing.
    const { clientWidth: w, clientHeight: h } = canvas, [width, height] = [w, h].map((side) => Math.round(side * best * share));
    if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
    const k = morph * morph * (3 - 2 * morph), mix = (a: number, b: number) => a + (b - a) * k;
    const turned: [number, number] = [yaw + drag.x, Math.max(0.02, pitch + drag.y)];
    const pixels = mix(reach(before, w, h), reach(shape, w, h)), lift = mix(pose(before).lift, pose(shape).lift);
    room3d.draw({ from: before, to: shape, morph, time: clock, turn: turned, unit: (pixels * width) / w, lift, width, height });
    viewer.dataset.live ??= '';
    pinTags(viewer, ...turned, pixels, lift);
    viewer.toggleAttribute('data-ready', wanted === shape && morph > 0.9);
    if (onScreen && (moving || drag.held)) queue();
  };
  const queue = () => { if (room3d) waiting ||= requestAnimationFrame(show); };

  const open = async () => {
    room3d = await darkroom(canvas, { small });
    if (!room3d) return;
    // The first frame looks exactly like the still picture, or the handover would show double edges.
    shape = before = viewer.dataset.viewer as ShapeName;
    [morph, clock, last, born, yaw, pitch] = [1, 3, 0, 0, pose(shape).still ?? 0.5, pose(shape).pitch];
    queue();

    // The dust for the pictures of a story is prepared one at a time while the browser is idle, so a change never has to wait.
    const { prepare } = room3d, idle = window.requestIdleCallback ?? ((work: () => void) => setTimeout(work, 150));
    const ahead = [...viewer.querySelectorAll<HTMLElement>('[data-tags]')].map(({ dataset }) => dataset.tags as ShapeName);
    const next = () => {
      const name = ahead.shift();
      if (!name) return;
      prepare(name);
      idle(next);
    };
    idle(next);
  };
  // A device can take its graphics away, for example while the page is in the background. Until they return, the still pictures stand in.
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    room3d = undefined;
    delete viewer.dataset.live;
    viewer.dispatchEvent(new Event('still'));
  });
  canvas.addEventListener('webglcontextrestored', open);

  new MutationObserver(queue).observe(viewer, { attributeFilter: ['data-viewer'] });

  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return;
    drag.held = true;
    [drag.left, drag.top] = [event.clientX, event.clientY];
    canvas.setPointerCapture(event.pointerId);
    queue();
  });
  canvas.addEventListener('pointermove', ({ isPrimary, buttons, clientX, clientY }) => {
    if (!isPrimary) return;
    // Only the main button turns the picture. After a right-click some browsers never report the release.
    drag.held &&= buttons === 1;
    if (!drag.held) return;
    // Measured from the last position, because iPhones before iOS 17 don't report movementX.
    drag.x += (clientX - drag.left) * 0.007;
    drag.y = Math.max(-0.5, Math.min(0.9, drag.y + (clientY - drag.top) * 0.005));
    [drag.left, drag.top] = [clientX, clientY];
  });
  for (const event of ['pointerup', 'pointercancel']) canvas.addEventListener(event, () => { drag.held = false; queue(); });

  new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)!.isIntersecting;
    queue();
  }).observe(canvas);
  new ResizeObserver(queue).observe(canvas);
  calm.addEventListener('change', queue);
  return open();
}

/** Brings the pictures on cards to life. They share one hidden canvas, because a browser allows only a few. */
export async function startCards(cards: HTMLElement[]) {
  const hidden = document.createElement('canvas'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let room3d = await darkroom(hidden, { small: true });
  if (!room3d) return;
  // While a device takes its graphics away, the cards keep what was drawn last.
  hidden.addEventListener('webglcontextlost', (event) => { event.preventDefault(); room3d = undefined; });
  hidden.addEventListener('webglcontextrestored', async () => { room3d = await darkroom(hidden, { small: true }); });
  // Every card has a clock of its own and starts like its still picture.
  const clocks = new Map(cards.map((card) => [card, 3])), seen = new Set<HTMLElement>();
  let waiting = 0;
  let last = 0;
  const show = (now: number) => {
    waiting = requestAnimationFrame(show);
    // Sixty times a second is enough for a card, also on faster screens.
    if (!room3d || calm.matches || now - last < 12) return;
    const step = Math.min(0.05, (now - last) / 1000), density = Math.min(devicePixelRatio, 2);
    last = now;
    for (const card of seen) {
      const canvas = card.querySelector('canvas')!, name = card.dataset.card as ShapeName, { still, pitch, lift } = pose(name);
      const width = Math.round(canvas.clientWidth * density), height = Math.round(canvas.clientHeight * density), time = clocks.get(card)! + step, ago = time - 3;
      clocks.set(card, time);
      if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
      if (hidden.width < width) hidden.width = width;
      if (hidden.height < height) hidden.height = height;
      const yaw = still === undefined ? 0.5 + ago * 0.1 : still + Math.sin(ago * 0.25) * (cards.indexOf(card) % 2 ? -0.25 : 0.25);
      room3d.draw({ from: name, to: name, morph: 1, time, turn: [yaw, pitch], unit: reach(name, width, height), lift, width, height });
      canvas.getContext('2d')!.drawImage(hidden, 0, hidden.height - height, width, height, 0, 0, width, height);
      card.dataset.live = '';
    }
  };
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) seen[isIntersecting ? 'add' : 'delete'](target as HTMLElement);
    if (!seen.size) { cancelAnimationFrame(waiting); waiting = 0; } else if (!waiting) { last = performance.now(); waiting = requestAnimationFrame(show); }
  });
  for (const card of cards) watch.observe(card);
}
