import { eye, ground, pose, project, reach, room, rotate, shapes, views, ways, type Piece, type ShapeName } from './shapes.ts';

/*
  Draws the pictures from shapes.ts: solid pieces under studio light, with soft shadows and a polished floor.
  The room is as dark or as light as the page. In the dark a picture brings the black of the page along. On the light page it has only a rose
  haze that ends before its edge, because screens show a painted ground a shade off the page, and on a light page that looks like a box.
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
float near, cut, whole, person;
vec3 rotate(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void build() {
  vec3 half3 = size.xyz, at = spot.xyz;
  float R = spot.w, b = size.w, s = seed * 6.2832, far = length(travel.xyz);
  whole = 1.0;
  person = look.y;
  // The ways of moving, in the order they have in shapes.ts.
  int how = int(travel.w + 0.5);
  vec4 roll = vec4(0.0, 0.0, 0.0, 1.0);
  cut = how == 6 ? 1.0 : 0.0;
  // The last number of a look is how long an acting piece stays. For the others it is how much they float about.
  bool acts = how > 7 || (far > 0.0 && (how == 6 || (how == 0 && travel.w > 0.0)));
  float stay = acts ? look.w : 0.0, loose = look.w - stay;
  // Second 3 of a picture, the moment of its still, is second 6 of a round. "own" counts from the piece's own moment. A longer way takes longer.
  float rounds = time / 8.0 - 0.625, now = fract(rounds) * 8.0, moved = floor(rounds) + smoothstep(0.7, 2.7, now);
  float own = now - (travel.w - float(how)) * 20.0, go = how == 6 || how == 10 ? 0.5 : 0.3 + 0.7 * far;
  float there = smoothstep(0.0, go, own) * (1.0 - smoothstep(go + stay, 2.0 * go + stay, own));
  if (how == 6 || how == 10) {
    // On its foot, or around its middle. Without any height left it is gone.
    float tall = 1.0 + travel.y * there;
    whole = (1.0 + travel.x * there) * min(1.0, 20.0 * tall);
    at += (1.0 - travel.z) * rotate(spin, vec3(0.0, half3.y * (whole * tall - 1.0), 0.0));
    half3.y *= tall;
    b = min(b, half3.y);
    if (how == 6) { R = half3.x; b = half3.y; float a = time * 0.28 + s; roll = vec4(0.0, sin(a), 0.0, cos(a)); }
  }
  else if (how == 9) {
    float back = smoothstep(0.0, 0.7, now), fall = clamp(own / go, 0.0, 1.0), land = clamp((own - go) / 0.3, 0.0, 1.0), row = back * (1.0 - smoothstep(0.0, 1.0, fall));
    at += travel.xyz * row;
    at.x += stay * fract(moved * 3.0);
    // Out of a higher row it climbs over the edge, falls and bounces once.
    if (travel.y > 0.0) at.y += travel.y * (back * (1.0 - fall * fall) + 0.36 * land * (1.0 - land) - row) + length(travel.xz) * row * (1.0 - row);
    person *= 1.0 - row;
  }
  else if (how == 8) {
    // A way that is mainly upward goes up and over: first up, and on the way back first over again, or it would go through what stands between.
    float late = length(travel.xz) > 0.0 && travel.y > 1.2 * length(travel.xz) ? 0.35 * go : 0.0;
    at.y += travel.y * smoothstep(0.0, go - late, own) * (1.0 - smoothstep(go + stay + late, 2.0 * go + stay, own));
    at.xz += travel.xz * smoothstep(late, go, own) * (1.0 - smoothstep(go + stay, 2.0 * go + stay - late, own));
    // A maroon cube makes a quarter turn on the way and looks the same afterwards. Any other piece would stay turned.
    if (half3.x == half3.y && half3.x == half3.z) { float a = person * 0.7854 * smoothstep(0.0, 2.0 * go + stay, own); roll = vec4(0.0, sin(a), 0.0, cos(a)); }
  }
  else if (how == 7) { float way = fract(time * 0.06 + moved * 0.4 + seed * 7.0), a = (1.0 - way) * 3.0; at += travel.xyz * way; whole = min(1.0, 6.0 * way) * min(1.0, 7.0 * (1.0 - way)); roll = vec4(normalize(vec3(sin(s), cos(s * 1.7), sin(s * 2.9))) * sin(a), cos(a)); }
  else if (how == 5) {
    // One side, then the other, then back to the middle. With half-round corners it is square on the first side and a ball on the second.
    float w = 2.0 * smoothstep(1.3, 2.7, own) - smoothstep(0.0, 0.7, own) - smoothstep(3.3, 4.1, own);
    at += travel.xyz * w;
    if (R < half3.x) { R = mix(R, half3.x * (w > 0.0 ? 1.0 : 0.2), abs(w)); b = R; }
  }
  else if (how == 4) { float a = 0.5 * far * (floor(rounds) + smoothstep(0.0, 1.3 * far, own)); roll = vec4(travel.xyz / far * sin(a), cos(a)); at = rotate(roll, at); }
  // A piece on a belt also turns on its way, or it would jump to the angle of the next one.
  else if (how > 0) { float way = fract(moved * 3.0), a = way * (travel.w - float(how)) * 1.25; roll = vec4(0.0, -sin(a), 0.0, cos(a)); at += travel.xyz * way; whole = how == 1 ? 1.0 : how == 2 ? way : 1.0 - way; }
  else if (acts) {
    // Once in a round, in a low arc if it stays where it lands.
    float since = mod(own, 8.0), way = smoothstep(0.0, go, since);
    at += travel.xyz * way + vec3(0.0, min(stay, 0.1) * sin(way * 3.1416), 0.0);
    whole = smoothstep(0.0, 0.2, since) * (1.0 - smoothstep(go + stay - 0.15, go + stay + 0.05, since));
  }
  else if (far > 0.0) { float way = fract(time * 0.16 + seed * 7.0); at += travel.xyz * (way - 0.5); whole = min(1.0, 2.5 * sin(way * 3.1416)); }
  // Loose pieces float about. Pieces in order rest.
  vec4 sway = normalize(vec4(loose * 0.3 * vec3(sin(time * 0.31 + s), sin(time * 0.27 + s * 1.7), sin(time * 0.23 + s * 2.3)), 1.0));
  at += loose * 0.045 * vec3(sin(time * 0.4 + s * 3.1), sin(time * 0.5 + s * 1.3), sin(time * 0.35 + s * 2.9));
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
uniform float day;
/** One value for the dark page and one for the light page. */
float by(float night, float light) { return mix(night, light, day); }
vec3 by(vec3 night, vec3 light) { return mix(night, light, day); }
uniform sampler2DShadow lampMap, skyMap;
uniform vec3 eyeAt, focus;
uniform float glows;
uniform vec2 canvas;
uniform float sweep;
float speckle() { return fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))); }
/** How much of a light reaches a point, averaged over a small disc so that shadows have soft edges. */
float seen(sampler2DShadow map, vec3 at, float radius) {
  float sum = 0.0, start = speckle() * 6.2832;
  for (int i = 0; i < ${taps}; i++) { float a = float(i) * 2.39996 + start; sum += texture(map, vec3(at.xy + vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / ${taps}.0) * radius, at.z)); }
  // Grain that disappears in the dark shows on a light floor. There a pixel and its neighbours share their mean. With opposite signs
  // in front, the difference between two of them is that mean, also on drivers that give one difference for a block of four.
  if (day > 0.5) {
    vec2 side = mod(floor(gl_FragCoord.xy), 2.0) - 0.5;
    sum = abs(dFdx(side.x * sum));
    sum = abs(dFdy(side.y * sum));
  }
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
  return mix(by(vec3(0.010, 0.006, 0.007), vec3(0.08, 0.06, 0.065)), by(vec3(0.075, 0.062, 0.066), vec3(0.44, 0.415, 0.415)), smoothstep(by(-0.25, -0.1), 0.9, d.y))
    + vec3(2.50, 2.42, 2.36) * softbox(d, ${frame([-0.35, 0.86, 0.38])}, vec2(0.62, 0.36), soft)
    + by(vec3(1.50, 0.10, 0.22), vec3(1.70, 0.11, 0.25)) * softbox(d, ${frame([0.95, 0.12, -0.05])}, vec2(0.20, 0.90), soft)
    + vec3(1.20, 1.15, 1.12) * softbox(d, ${frame([-0.9, 0.1, -0.35])}, vec2(0.10, 0.80), soft);
}
/** From light to screen, the way film does it: bright parts level off instead of burning out. */
vec3 film(vec3 c) { return pow(clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0), vec3(0.4545)); }
/** The picture has no frame: towards its edges everything fades into the page. */
float border() { float d = min(1.0, length((gl_FragCoord.xy / canvas - 0.5) * 2.0)); return (1.0 - d * d) * (1.0 - d * d * d); }
/** What is behind it: a maroon glow on the dark page, and a haze over the light one, which shows through the canvas. */
vec4 backdrop() {
  float grain = (speckle() - 0.5) / 255.0, soft = length(gl_FragCoord.xy / canvas - 0.5) * 2.0;
  soft = max(0.0, 1.0 - soft * soft);
  return mix(vec4(mix(vec3(0.0392, 0.0275, 0.0314), vec3(0.190, 0.056, 0.094), border()) + grain, 1.0), vec4(vec3(0.66, 0.36, 0.43), 1.0) * max(0.0, 0.40 * soft * soft + grain * smoothstep(0.0, 0.08, soft)), day);
}
/** A colour that covers only part of what is behind it. The brightest white on the light page is the page itself, as in the still pictures. */
vec4 over(vec3 c, float cover) { return mix(backdrop(), vec4(c * mix(vec3(1.0), vec3(0.969, 0.957, 0.957), day), 1.0), cover); }`;

const head = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';
const quad = 'vec2(gl_VertexID & 1, gl_VertexID >> 1)';
const sources = (taps: number) => ({
  solid: [`${head}${camera}${pieces}
uniform float mirror, day;
out vec3 at, up, skin;
out vec4 kind;
flat out float facets;
void main() {
  build();
  facets = cut;
  at = place; up = facing; skin = grain; kind = vec4(look.x, person, look.z, whole);
  // A thin rod or a tiny ball in white would fade on the light page, so it is darker there. The middle one of its sizes tells it from a sheet.
  // The target line among the months is the thinnest. It needs to stand out from the grey bars as well.
  float middle = size.x + size.y + size.z - max(size.x, max(size.y, size.z)) - min(size.x, min(size.y, size.z));
  kind.x *= 1.0 - day * (middle < 0.0125 ? 0.85 : 0.42) * (1.0 - smoothstep(0.035, 0.075, middle));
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
  // On the light page white is a little darker than the page, or white pieces would vanish in it.
  vec3 tone = mix(mix(vec3(0.022, 0.018, 0.019), by(vec3(0.80, 0.76, 0.735), vec3(0.82, 0.785, 0.765)), kind.x * kind.x), by(vec3(0.124, 0.0088, 0.0225), vec3(0.105, 0.0060, 0.0170)), person);
  vec3 falls = max(dot(n, ${lamp}), 0.0) * lit * by(vec3(2.15, 2.06, 2.0), vec3(1.98, 1.90, 1.85))
    + (0.5 + 0.5 * n.y) * mix(0.30, 1.0, open) * by(vec3(0.32, 0.30, 0.315), vec3(0.41, 0.385, 0.395))
    + max(dot(n, ${vec(unit([0.95, 0.15, 0.1]))}), 0.0) * mix(0.3, 1.0, open) * by(vec3(0.32, 0.030, 0.062), vec3(0.36, 0.034, 0.070));
  // The maroon piece lights what is near it.
  vec3 to = focus - at;
  falls += (1.0 - person) * glows * max(dot(n, to) / sqrt(dot(to, to) + 0.0001) * 0.75 + 0.25, 0.0) * by(vec3(0.62, 0.035, 0.115), vec3(0.66, 0.040, 0.122)) * mix(open, 1.0, 0.35) / (1.0 + dot(to, to) * 9.0);
  float shine = mix(0.055, 1.0, pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0) * (1.0 - rough * 0.75));
  vec3 c = tone * falls + studio(reflect(-v, n), rough) * shine * (1.5 - by(1.05, 1.28) * person) * mix(0.3, 1.0, open) + person * vec3(0.022, 0.0008, 0.0034);
  // What lies further back sinks into the dark, or into the haze of the light page. A piece that is only beginning to grow there
  // comes out of the haze too, or it would start as a dark speck.
  float close = smoothstep(-1.6, 0.3, at.z);
  c *= mix(by(0.45, 1.0), 1.0, close);
  color = over(film(c), mirror > 0.0 ? by(0.26, 0.17) * border() * (1.0 - smoothstep(0.0, 0.9, at.y - ${ground.toFixed(2)})) : mix(by(1.0, 0.93), 1.0, close) * by(1.0, smoothstep(0.0, 0.45, kind.w)));
}`],
  shadow: [`${head}${camera}${pieces}${maps}
uniform float above;
void main() { build(); gl_Position = vec4((above > 0.0 ? fromAbove(place) : fromLamp(place)) * 2.0 - 1.0, near < 0.5 ? 0.0 : 1.0); }`, `${head}void main() {}`],
  backdrop: [`${head}void main() { gl_Position = vec4(${quad} * 4.0 - 1.0, 0.0, 1.0); }`, `${head}${light(1)}
out vec4 color;
void main() { color = backdrop(); }`],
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
  float red = glows * exp(-dot(to, to) * 7.0) * (1.0 - smoothstep(0.0, 1.3, focus.y - at.y));
  vec3 c = vec3(0.030, 0.0145, 0.0170) * (lit * 1.5 + mix(0.1, 1.0, open) * 0.5) + vec3(0.085, 0.0025, 0.0095) * red * mix(0.3, 1.0, open);
  // On the light page the floor is the page itself. Only the shadows on it show, and the red of the maroon piece.
  float shadow = 1.0 - lit * 0.62 - mix(0.1, 1.0, open) * 0.38;
  color = mix(vec4(film(c), there), vec4(mix(vec3(0.24, 0.10, 0.13), vec3(0.55, 0.07, 0.16), red * 0.7), min(1.0, there * 1.25) * max(shadow * exp(min(at.z, 0.0) * 1.2), red * 0.28)), day);
}`],
  glow: [`${head}${camera}
uniform vec3 focus;
uniform float radius;
out vec2 at;
void main() { at = ${quad} * 2.0 - 1.0; vec4 c = project(focus); gl_Position = vec4(c.xy + at * radius * scale, c.zw); }`, `${head}
in vec2 at;
uniform float day, glows;
uniform vec2 canvas;
out vec4 color;
void main() {
  // It fades out before the picture ends, or it would end in a line.
  vec2 away = min(gl_FragCoord.xy, canvas - gl_FragCoord.xy) / canvas.y;
  float r = max(0.0, 1.0 - length(at));
  color = mix(vec4(vec3(0.235, 0.019, 0.052) * r * smoothstep(0.0, 0.16, away.x) * smoothstep(0.0, 0.08, away.y), 0.0), vec4(0.72, 0.22, 0.34, 1.0) * 0.2 * smoothstep(0.0, 0.16, min(away.x, away.y)), day) * r * r * glows;
}`],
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
uniform float day;
out vec4 color;
void main() { color = mix(vec4(mix(vec3(0.93, 0.90, 0.89), vec3(0.58, 0.05, 0.14), warm), 0.0), vec4(mix(vec3(0.50, 0.44, 0.45), vec3(0.55, 0.06, 0.16), warm), 1.0), day) * (1.0 - smoothstep(0.2, 0.5, length(gl_PointCoord - 0.5))) * bright; }`],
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
  // Pieces that are only passing, or still to come, are not there when a picture forms.
  made = made.filter((p) => (p[19] === 0 || p[19] > 0.5) && Math.floor(p[19]) !== ways.join);
  const area = ([, , , , x, y, z]: Piece) => x * y + y * z + x * z, all = made.reduce((sum, p) => sum + area(p), 0);
  const grains: number[][] = [];
  let due = 0;
  for (const p of made) for (due += (area(p) / all) * n; due >= 1; due--) {
    const half = p.slice(4, 7), [x, y, z] = half, sides = [y * z, x * z, x * y];
    let pick = Math.random() * area(p), axis = 0;
    while (axis < 2 && pick > sides[axis]) pick -= sides[axis++];
    let at = half.map((h, i) => (i === axis ? (Math.random() < 0.5 ? -h : h) : (Math.random() * 2 - 1) * h));
    if (Math.floor(p[19]) === ways.cut) { const v = Math.random() * 1.62 - 1, a = Math.random() * 7, r = x * (v < 0.22 ? (v + 1) / 1.22 : 1.23 - v); at = [Math.cos(a) * r, v * y, Math.sin(a) * r]; }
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

/** How far a maroon piece is from its place, and how maroon it is, so that its glow and its label go with it. The same sums as in the shader, without the bounce. */
const state = (p: Piece, time: number) => {
  const [x, y, z] = p.slice(16, 19), how = Math.floor(p[19] + 0.5), stay = p[15], rounds = time / 8 - 0.625, now = (rounds - Math.floor(rounds)) * 8, own = now - (p[19] - how) * 20;
  const share = (v: number) => Math.max(0, Math.min(1, v)), soft = (from: number, to: number, v = own) => { const k = share((v - from) / (to - from)); return k * k * (3 - 2 * k); };
  const go = how === ways.cut || how === ways.grow ? 0.5 : 0.3 + 0.7 * Math.hypot(x, y, z), there = soft(0, go) * (1 - soft(go + stay, 2 * go + stay));
  if (how === ways.cut || how === ways.grow) return [0, 0, 0, (1 + Math.min(0, x) * there) * Math.min(1, 20 * (1 + y * there))];
  if (how === ways.held) {
    const back = soft(0, 0.7, now), fall = share(own / go), row = back * (1 - soft(0, 1, fall));
    return [x * row, y > 0 ? y * back * (1 - fall * fall) + Math.hypot(x, z) * row * (1 - row) : y * row, z * row, 1 - row];
  }
  const way = how === ways.visit ? there : how === ways.waver ? 2 * soft(1.3, 2.7) - soft(0, 0.7) - soft(3.3, 4.1) : 0;
  return [x * way, y * way, z * way, 1];
};

/** One moment of a picture, in an area of this many pixels. The unit is the size of one step in space, also in pixels. Each picture has a time of its own. */
export type Moment = { from: ShapeName; to: ShapeName; morph: number; time: number; before?: number; turn: [number, number]; unit: number; lift: number; width: number; height: number };

/** Sets up a canvas and hands back a function that draws one moment. Without hardware graphics it hands back nothing. Only tools/stills.mjs asks to keep what was drawn. */
export async function darkroom(canvas: HTMLCanvasElement, { small = false, keep = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true, preserveDrawingBuffer: keep });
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
  const made = new Map<ShapeName, { sorts: { array: WebGLVertexArrayObject; corners: number; count: number }[]; focus: number[]; radius: number; marked: Piece[]; grains?: WebGLBuffer }>();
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
      made.set(name, { sorts, focus: middle, radius, marked });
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

  const draw = ({ from, to, morph, time, before = time, turn, unit: pixels, lift, width, height }: Moment) => {
    const [yaw, pitch] = turn, k = morph * morph * (3 - 2 * morph);
    const mix = (a: number, b: number) => a + (b - a) * k, [old, next] = [picture(from), picture(to)], spreads = [room(from, width, height), room(to, width, height)];
    // The glow follows the maroon pieces.
    const [was, now] = [[old, before] as const, [next, time] as const].map(([{ marked, focus }, age]) => {
      const all = marked.map((p) => state(p, age)), mean = (i: number) => all.reduce((sum, one) => sum + one[i], 0) / (all.length || 1);
      // The label stands over the highest of them.
      const top = marked.reduce((best, p, i) => (p[1] > marked[best][1] ? i : best), 0);
      return { spot: focus.map((v, i) => v + mean(i)), lit: all.length ? mean(3) : 0, rise: all.length ? all[top][1] : 0 };
    });
    const middle = was.spot.map((v, i) => mix(v * (i ? 1 : spreads[0]), now.spot[i] * (i ? 1 : spreads[1])));
    const focus = [Math.cos(yaw) * middle[0] - Math.sin(yaw) * middle[2], middle[1], Math.sin(yaw) * middle[0] + Math.cos(yaw) * middle[2]];
    const view = { turn, scale: [(2 * pixels) / width, (2 * pixels) / height], lift, eyeAt: [0, Math.sin(pitch) * eye, Math.cos(pitch) * eye], canvas: [width, height], lampMap: 0, skyMap: 1, focus, glows: mix(was.lit, now.lit), day: Number(document.documentElement.dataset.theme === 'light') };
    // Two lines run across the picture: one where the old surfaces crumble, one where the new ones form.
    const lines = [(morph / 0.55) * 1.24 - 0.12, ((morph - 0.45) / 0.55) * 1.24 - 0.12];
    const parts = morph < 1 ? [{ ...old, line: [lines[0], -1], spread: spreads[0], time: before }, { ...next, line: [lines[1], 1], spread: spreads[1], time }].filter(({ line }) => (line[1] < 0 ? line[0] < 1.12 : line[0] > -0.12)) : [{ ...next, line: [0, 0], spread: spreads[1], time }];
    const solids = (name: 'solid' | 'shadow', more: Record<string, number>) => parts.forEach(({ sorts, line, spread, time }) => {
      use(name, { ...view, ...more, line, spread, time, sweep: Math.sin(time * 0.22) * 0.5 });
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
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    use('floor', view);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // Glow and dust add light to the dark page (their alpha is 0) and cover the light one.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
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
    // The label of the maroon piece rises with it, and is there as long as the piece is maroon.
    return { rise: now.rise, lit: now.lit };
  };
  return { gl, draw, prepare: (name: ShapeName) => { dustOf(name); } };
}

/** Puts the labels of the picture on show where their pieces are. */
function pinTags(viewer: HTMLElement, yaw: number, pitch: number, pixels: number, lift: number, { rise, lit } = { rise: 0, lit: 1 }) {
  const { clientWidth: width, clientHeight: height } = viewer.querySelector('canvas')!;
  const inside = (at: number, size: number, own: number) => Math.max(own / 2 + 8, Math.min(size - own / 2 - 8, at));
  const spread = room(viewer.dataset.viewer as ShapeName, width, height);
  const tags = [...viewer.querySelectorAll<HTMLElement>('[data-tags][data-on] > *')];
  // They stay inside their layer. It can be narrower than the picture, and begin above it, so that a label fits over a piece at the upper edge.
  const { clientWidth: across, clientHeight: up } = tags[0]?.parentElement ?? { clientWidth: width, clientHeight: height };
  // Every label is measured before any of them moves, so the browser lays the page out once per frame.
  const sizes = tags.map((tag) => [tag.offsetWidth, tag.offsetHeight]);
  tags.forEach((tag, i) => {
    if (tag.dataset.person !== undefined) tag.style.opacity = String(Math.max(0, lit * 2 - 1));
    const [x, y, z] = tag.dataset.at!.split(',').map(Number), [left, top] = project([x * spread, y + (tag.dataset.person === undefined ? 0 : rise), z], tag.dataset.front === undefined ? yaw : 0, pitch);
    tag.style.transform = `translate(-50%, -50%) translate(${inside(across / 2 + left * pixels, across, sizes[i][0])}px, ${inside(up - height / 2 - (top + lift) * pixels, up, sizes[i][1])}px)`;
  });
}

/** Until the 3D runs, and on devices without it, the labels sit on the still picture. */
export function settle(viewer: HTMLElement) {
  if (viewer.dataset.live !== undefined) return;
  const shape = viewer.dataset.viewer as ShapeName, { still = 0.5, pitch, lift } = pose(shape), { clientWidth, clientHeight } = viewer.querySelector('canvas')!;
  pinTags(viewer, still, pitch, reach(shape, clientWidth, clientHeight), lift);
  viewer.dataset.ready = '';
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
  // When the picture on show and the one before it began. Each starts a little before second 3, so its act begins once it has formed.
  let since = 0;
  let sinceBefore = 0;
  let last = 0;
  let born = 0;
  let waiting = 0;
  let onScreen = false;
  // How sharp the picture is, as a share of what the screen can show.
  let share = 1;
  let pace = 100;
  let gapBefore = 100;
  let slow = 0;
  let quick = 0;
  let raised = -Infinity;
  let settled = false;
  const drag = { x: 0, y: 0, held: false, left: 0, top: 0 };
  // On a computer the picture leans a little towards the pointer, wherever it is on the page.
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };
  addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
    if (pointerType === 'mouse' && !drag.held) [lean.toX, lean.toY] = [clientX / innerWidth - 0.5, clientY / innerHeight - 0.5];
  }, { passive: true });

  const show = (now: number) => {
    waiting = 0;
    if (!room3d) return;
    const gap = now - last, step = Math.min(0.05, gap / 1000 || 0), moving = !calm.matches;
    last = now;
    // A device that can't keep up gets a coarser picture, so that the movement stays smooth. Full sharpness returns once frames come
    // quickly again, for example after the page was in the background. If that proves too much, the coarser picture stays.
    // Slow is measured against the quickest pace seen here, because a phone that saves battery draws thirty times a second on purpose.
    // One early frame proves nothing, so it takes two in a row.
    // The first seconds only teach the pace: the page is still loading then.
    born ||= now;
    pace = Math.min(pace, Math.max(16, gap, gapBefore));
    gapBefore = gap;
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
      sinceBefore = since;
      since = clock - 1.7;
    }
    if (moving) clock += step;
    morph = moving ? Math.min(1, morph + step / (wanted === shape ? 1.3 : 0.7)) : 1;
    const { pitch: tilt, still } = pose(shape), { turn } = viewer.dataset;
    if (still === undefined) yaw += moving ? step * 0.1 : 0;
    else {
      // A picture with a front swings slowly by itself. In a story the reader's scrolling turns it further.
      // It eases into its turn from the pose of the still picture.
      const turnBy = Math.sin(clock * 0.25) * (turn === undefined ? 0.25 : 0.11) + Number(turn ?? 0) * 0.6;
      const target = still + (moving ? turnBy * Math.min(1, (now - born) / 3500) : 0);
      yaw += (((target - yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * ease;
    }
    pitch += (tilt + (moving ? Math.sin(clock * 0.19) * 0.02 : 0) - pitch) * ease;
    if (!drag.held) {
      const back = moving ? 1 - ease * 0.35 : 0;
      drag.x *= back;
      drag.y *= back;
    }
    lean.x += ((moving ? lean.toX : 0) - lean.x) * ease;
    lean.y += ((moving ? lean.toY : 0) - lean.y) * ease;
    // A new size empties the canvas, so it is set right before drawing.
    const { clientWidth: w, clientHeight: h } = canvas, [width, height] = [w, h].map((side) => Math.round(side * best * share));
    if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
    const k = morph * morph * (3 - 2 * morph), mix = (a: number, b: number) => a + (b - a) * k;
    const turned: [number, number] = [yaw + drag.x + lean.x * 0.2, Math.max(0.02, pitch + drag.y + lean.y * 0.1)];
    const pixels = mix(reach(before, w, h), reach(shape, w, h)), lift = mix(pose(before).lift, pose(shape).lift);
    // Without motion a picture stays at the moment of its still.
    const person = room3d.draw({ from: before, to: shape, morph, time: moving ? clock - since : 3, before: clock - sinceBefore, turn: turned, unit: (pixels * width) / w, lift, width, height });
    viewer.dataset.live ??= '';
    pinTags(viewer, ...turned, pixels, lift, person);
    viewer.toggleAttribute('data-ready', wanted === shape && morph > 0.9);
    if (onScreen && (moving || drag.held)) queue();
  };
  const queue = () => { if (room3d) waiting ||= requestAnimationFrame(show); };

  const open = async () => {
    room3d = await darkroom(canvas, { small });
    if (!room3d) return;
    // The first frame looks exactly like the still picture, or the handover would show double edges.
    shape = before = viewer.dataset.viewer as ShapeName;
    [morph, clock, since, sinceBefore, last, born, yaw, pitch] = [1, 3, 0, 0, 0, 0, pose(shape).still ?? 0.5, pose(shape).pitch];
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
    if (ahead.length > 1) idle(next);
  };
  // A device can take its graphics away, for example while the page is in the background. Until they return, the still pictures stand in.
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    room3d = undefined;
    delete viewer.dataset.live;
    viewer.dispatchEvent(new Event('still'));
  });
  canvas.addEventListener('webglcontextrestored', open);

  const changes = new MutationObserver(queue);
  changes.observe(viewer, { attributeFilter: ['data-viewer'] });
  changes.observe(document.documentElement, { attributeFilter: ['data-theme'] });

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
  // While a device takes its graphics away, the still pictures stand in. Afterwards the canvas needs a size again, or it stays empty.
  hidden.addEventListener('webglcontextlost', (event) => { event.preventDefault(); room3d = undefined; rest(); });
  hidden.addEventListener('webglcontextrestored', async () => { hidden.width = 1; room3d = await darkroom(hidden, { small: true }); });
  // Every card has an age of its own, and at 0 it looks like its still picture. It turns from then on, while its scene can wait for that of a neighbour.
  // The picture leans towards a mouse that is on its card.
  const states = new Map(cards.map((card) => [card, { age: 0, wait: -1, x: 0, y: 0, toX: 0, toY: 0 }])), seen = new Set<HTMLElement>();
  for (const [card, state] of states) {
    const whole = card.closest<HTMLElement>('a') ?? card;
    whole.addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
      if (pointerType !== 'mouse') return;
      const { left, top, width, height } = whole.getBoundingClientRect();
      [state.toX, state.toY] = [(clientX - left) / width - 0.5, (clientY - top) / height - 0.5];
    }, { passive: true });
    whole.addEventListener('pointerleave', () => { state.toX = state.toY = 0; });
  }
  let waiting = 0;
  let last = 0;
  // Eight of them can be in view at once. A device that can't keep up draws them coarser.
  let slow = 0;
  let share = 1;
  const show = (now: number) => {
    waiting = requestAnimationFrame(show);
    // Sixty times a second is enough for a card, also on faster screens.
    if (!room3d || calm.matches || now - last < 12) return;
    const gap = now - last, step = Math.min(0.05, gap / 1000), density = Math.min(devicePixelRatio, 2) * share;
    last = now;
    slow = gap > 45 && gap < 250 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && share > 0.5) [share, slow] = [share * 0.7, 0];
    for (const card of seen) {
      const canvas = card.querySelector('canvas')!, name = card.dataset.card as ShapeName, { still, pitch, lift } = pose(name), state = states.get(card)!;
      state.age += step;
      state.x += (state.toX - state.x) * Math.min(1, step * 4);
      state.y += (state.toY - state.y) * Math.min(1, step * 4);
      // It is drawn in the frame of its still picture, which stands in the middle of the lower edge.
      const [across, up] = views[name].span, [w, h] = [canvas.clientWidth, canvas.clientHeight].map((side) => Math.round(side * density)), width = Math.round(Math.min(w, (h * across) / up)), height = Math.round((width * up) / across);
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
      if (hidden.width < width) hidden.width = width;
      if (hidden.height < height) hidden.height = height;
      const yaw = still === undefined ? 0.5 + state.age * 0.1 : still + Math.sin(state.age * 0.25) * (cards.indexOf(card) % 2 ? -0.12 : 0.12);
      room3d.draw({ from: name, to: name, morph: 1, time: 3 + Math.max(0, state.age - state.wait), turn: [yaw + state.x * 0.16, pitch + state.y * 0.08], unit: reach(name, width, height), lift, width, height });
      const sheet = canvas.getContext('2d')!;
      // What was drawn before must not show through.
      sheet.globalCompositeOperation = 'copy';
      sheet.drawImage(hidden, 0, hidden.height - height, width, height, Math.round((w - width) / 2), h - height, width, height);
      card.dataset.live = '';
    }
  };
  // A card that isn't being drawn would go on showing the other theme, or stop in the middle of its scene. Its still picture stands in until it is, and it starts from there.
  const rest = () => { for (const card of cards) if (calm.matches || !room3d || !seen.has(card)) { delete card.dataset.live; states.get(card)!.age = 0; } };
  new MutationObserver(rest).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  calm.addEventListener('change', rest);
  const watch = new IntersectionObserver((entries) => {
    let row = 0;
    for (const { target, isIntersecting } of entries) {
      const card = target as HTMLElement, state = states.get(card)!;
      seen[isIntersecting ? 'add' : 'delete'](card);
      // Pictures that come into view together act one after the other, so the eye goes from one to the next.
      if (isIntersecting && state.wait < 0) state.wait = (row++ % 3) * 2.5;
    }
    if (!seen.size) { cancelAnimationFrame(waiting); waiting = 0; } else if (!waiting) { last = performance.now(); waiting = requestAnimationFrame(show); }
  });
  for (const card of cards) watch.observe(card);
}
