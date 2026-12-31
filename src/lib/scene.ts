import { project, reach, shapes, views, type ShapeName } from './shapes.ts';

const vertex = `#version 300 es
in vec4 from, to;
in vec3 fromFlow, toFlow;
in float seed;
uniform float morph, time, size;
uniform vec2 turn, scale;
out float heat, near;
void main() {
  // Each particle leaves at its own moment, so a change of form reads as a flow.
  float k = smoothstep(0.0, 1.0, clamp(morph * 1.8 - seed * 0.8, 0.0, 1.0));
  // Some particles keep travelling along a short stretch, fading in at one end and out at the other.
  float way = fract(time * 0.3 + seed * 9.0);
  vec3 flow = mix(fromFlow, toFlow, k);
  vec3 p = mix(from.xyz, to.xyz, k) + flow * (way - 0.5);
  p += sin(k * 3.1416) * 0.2 * sin(p.yzx * 4.0 + seed * 40.0);
  p += 0.006 * sin(time * 0.8 + seed * 60.0 + p.zxy * 3.0);
  p.xz = mat2(cos(turn.x), sin(turn.x), -sin(turn.x), cos(turn.x)) * p.xz;
  p.yz = mat2(cos(turn.y), sin(turn.y), -sin(turn.y), cos(turn.y)) * p.yz;
  float zoom = 3.8 / (3.8 - p.z);
  heat = k < 0.5 ? from.w : to.w;
  near = mix(0.16, 1.0, smoothstep(-1.1, 1.1, p.z)) * mix(1.0, 1.55 * sin(way * 3.1416), smoothstep(0.0, 0.02, dot(flow, flow)));
  gl_Position = vec4(p.xy * scale * zoom, 0.0, 1.0);
  gl_PointSize = size * (0.7 + seed * seed * 1.4) * zoom * (heat > 1.5 ? 1.6 : 1.0);
}`;

const fragment = `#version 300 es
precision mediump float;
in float heat, near;
out vec4 color;
void main() {
  float alpha = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)) * near * 0.62;
  float grey = mix(0.34, 0.93, heat);
  // Light grey adds up to a glow. Maroon covers what is behind it, or a dense spot would turn pink.
  color = heat > 1.5 ? vec4(vec3(0.74, 0.12, 0.24) * alpha, alpha) : vec4(vec3(grey, grey * 0.985, grey * 0.985) * alpha, 0.0);
}`;

/** Puts the labels of the view on show where their particles are. */
export function pinTags(viewer: HTMLElement, yaw: number, pitch: number, unit: number) {
  const { clientWidth: width, clientHeight: height } = viewer.querySelector('canvas')!;
  const inside = (at: number, size: number, own: number) => Math.max(own / 2 + 8, Math.min(size - own / 2 - 8, at));
  const tags = [...viewer.querySelectorAll<HTMLElement>('[data-tags][data-on] > *')];
  // Every label is measured before any of them moves, so the browser lays the page out once per frame.
  const sizes = tags.map((tag) => [tag.offsetWidth, tag.offsetHeight]);
  tags.forEach((tag, i) => {
    const [x, y] = project(tag.dataset.at!.split(',').map(Number), yaw, pitch);
    const left = inside(width / 2 + x * unit, width, sizes[i][0]);
    const top = inside(height / 2 - y * unit, height, sizes[i][1]);
    tag.style.transform = `translate(-50%, -50%) translate(${left}px, ${top}px)`;
  });
}

/** Brings a viewer to life. Without hardware graphics the still picture underneath simply stays. */
export async function startScene(viewer: HTMLElement) {
  const canvas = viewer.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const count = matchMedia('(width < 48rem)').matches ? 11000 : 18000;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // The browser prepares the program in the background. Asking for the result too early would freeze the page until it is done.
  const background = gl.getExtension('KHR_parallel_shader_compile');
  while (background && !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR)) await new Promise(requestAnimationFrame);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const at = Object.fromEntries(['morph', 'time', 'size', 'turn', 'scale'].map((name) => [name, gl.getUniformLocation(program, name)]));
  const attribute = (name: string, width: number, buffer: WebGLBuffer, stride = 0, offset = 0) => {
    const slot = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, width, gl.FLOAT, false, stride, offset);
  };
  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const made = new Map<ShapeName, WebGLBuffer>();
  const form = (name: ShapeName) => {
    if (!made.has(name)) {
      const points = Array.from({ length: count }, (_, i) => shapes[name](i, count));
      const data = new Float32Array(count * 7);
      // The particles that mark a person come last, so they lie on top and the same ones travel from picture to picture.
      [...points.filter((p) => p[3] <= 1.5), ...points.filter((p) => p[3] > 1.5)].forEach((p, i) => data.set(p as number[], i * 7));
      made.set(name, upload(data));
    }
    return made.get(name)!;
  };
  const pose = (end: 'from' | 'to', name: ShapeName) => {
    attribute(end, 4, form(name), 28);
    attribute(`${end}Flow`, 3, form(name), 28, 16);
  };
  attribute('seed', 1, upload(Float32Array.from({ length: count }, Math.random)));

  let shape = viewer.dataset.viewer as ShapeName;
  let morph = 1;
  let yaw = views[shape]?.still ?? 0.5;
  let pitch = views[shape]?.pitch ?? 0.2;
  let unit = reach(shape, canvas.clientWidth, canvas.clientHeight);
  let clock = 0;
  let last = 0;
  let frame = 0;
  let onScreen = false;
  const drag = { x: 0, y: 0, held: false };

  const draw = (now: number) => {
    frame = 0;
    const step = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const moving = !calm.matches;
    const ease = moving ? Math.min(1, step * 3) : 1;
    // A change of form runs to its end before the next one starts, only faster when one is waiting.
    const wanted = viewer.dataset.viewer as ShapeName;
    if (wanted !== shape && morph === 1) {
      pose('from', shape);
      pose('to', wanted);
      shape = wanted;
      morph = 0;
    }
    if (moving) clock += step;
    morph = moving ? Math.min(1, morph + step / (wanted === shape ? 1.5 : 0.6)) : 1;
    const { pitch: lean = 0.2, still: facing = viewer.dataset.front === undefined ? undefined : 0.5 } = views[shape] ?? {};
    if (facing === undefined) yaw += moving ? step * 0.16 : 0;
    else {
      const target = facing + (moving ? Math.sin(clock * 0.45) * 0.2 : 0);
      yaw += (((target - yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * ease;
    }
    pitch += (lean - pitch) * ease;
    if (!drag.held) {
      drag.x *= 1 - ease * 0.35;
      drag.y *= 1 - ease * 0.35;
    }
    const { width, height } = canvas;
    unit += (reach(shape, canvas.clientWidth, canvas.clientHeight) - unit) * ease;
    const scale = (2 * unit) / canvas.clientHeight;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(at.morph, morph);
    gl.uniform1f(at.time, clock);
    gl.uniform1f(at.size, Math.max(1.7, height * 0.0062));
    gl.uniform2f(at.turn, yaw + drag.x, pitch + drag.y);
    gl.uniform2f(at.scale, (scale * height) / width, scale);
    gl.drawArrays(gl.POINTS, 0, count);
    pinTags(viewer, yaw + drag.x, pitch + drag.y, unit);
    viewer.toggleAttribute('data-ready', wanted === shape && morph > 0.7);
    if (onScreen && (moving || drag.held)) queue();
  };
  const queue = () => { frame ||= requestAnimationFrame(draw); };

  new MutationObserver(queue).observe(viewer, { attributeFilter: ['data-viewer'] });

  canvas.addEventListener('pointerdown', (event) => {
    drag.held = true;
    canvas.setPointerCapture(event.pointerId);
    queue();
  });
  canvas.addEventListener('pointermove', ({ movementX, movementY }) => {
    if (!drag.held) return;
    drag.x += movementX * 0.007;
    drag.y = Math.max(-0.9, Math.min(0.9, drag.y + movementY * 0.005));
  });
  for (const event of ['pointerup', 'pointercancel']) canvas.addEventListener(event, () => { drag.held = false; });

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    queue();
  }).observe(canvas);
  new ResizeObserver(() => {
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    queue();
  }).observe(canvas);
  calm.addEventListener('change', queue);

  pose('from', shape);
  pose('to', shape);
  viewer.dataset.live = '';
}
