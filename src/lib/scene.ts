import { shapes, views, type ShapeName } from './shapes.ts';

const vertex = `#version 300 es
in vec4 from;
in vec4 to;
in float seed;
uniform float morph, time, size;
uniform vec2 turn, scale;
out float heat, near;
void main() {
  // Each particle leaves at its own moment, so a change of form reads as a flow.
  float k = smoothstep(0.0, 1.0, clamp(morph * 1.8 - seed * 0.8, 0.0, 1.0));
  vec3 p = mix(from.xyz, to.xyz, k);
  p += sin(k * 3.1416) * 0.2 * sin(p.yzx * 4.0 + seed * 40.0);
  p += 0.006 * sin(time * 0.8 + seed * 60.0 + p.zxy * 3.0);
  p.xz = mat2(cos(turn.x), sin(turn.x), -sin(turn.x), cos(turn.x)) * p.xz;
  p.yz = mat2(cos(turn.y), sin(turn.y), -sin(turn.y), cos(turn.y)) * p.yz;
  float zoom = 3.8 / (3.8 - p.z);
  heat = k < 0.5 ? from.w : to.w;
  near = mix(0.16, 1.0, smoothstep(-1.1, 1.1, p.z));
  gl_Position = vec4(p.xy * scale * zoom, 0.0, 1.0);
  gl_PointSize = size * (0.7 + seed * seed * 1.4) * zoom * (heat > 1.5 ? 1.6 : 1.0);
}`;

const fragment = `#version 300 es
precision mediump float;
in float heat, near;
out vec4 color;
void main() {
  float alpha = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)) * near * 0.62;
  float grey = heat > 1.5 ? 1.0 : mix(0.34, 0.93, heat);
  color = vec4(vec3(grey, grey * 1.006, grey * 1.018) * alpha, alpha);
}`;

/** Lets the buttons choose a view, with or without the 3D. */
export function connectViews(viewer: HTMLElement) {
  const caption = viewer.querySelector('[data-caption]');
  const buttons = viewer.querySelectorAll<HTMLButtonElement>('button[data-shape]');
  const stills = viewer.querySelectorAll<HTMLElement>('.still');
  buttons.forEach((button, chosen) => button.addEventListener('click', () => {
    viewer.dataset.viewer = button.dataset.shape;
    for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
    if (caption) caption.textContent = button.dataset.text ?? '';
    // The 3D covers the still pictures, so once it runs there is no point in downloading them.
    if (viewer.dataset.live === undefined) stills.forEach((still, i) => { still.hidden = i !== chosen; });
  }));
}

/** Brings a viewer to life. Without hardware graphics the still picture underneath simply stays. */
export async function startScene(viewer: HTMLElement) {
  const canvas = viewer.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return;

  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => (root.dataset.motion ? root.dataset.motion === 'off' : calm.matches);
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
  gl.blendFunc(gl.ONE, gl.ONE);

  const at = Object.fromEntries(['morph', 'time', 'size', 'turn', 'scale'].map((name) => [name, gl.getUniformLocation(program, name)]));
  const attribute = (name: string, width: number, buffer: WebGLBuffer) => {
    const slot = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, width, gl.FLOAT, false, 0, 0);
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
      const data = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) data.set(shapes[name](i, count), i * 4);
      made.set(name, upload(data));
    }
    return made.get(name)!;
  };
  attribute('seed', 1, upload(Float32Array.from({ length: count }, Math.random)));

  let shape = viewer.dataset.viewer as ShapeName;
  let morph = 1;
  let yaw = views[shape]?.still ?? 0.5;
  let pitch = views[shape]?.pitch ?? 0.2;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let onScreen = false;
  const drag = { x: 0, y: 0, held: false };

  const draw = (now: number) => {
    frame = 0;
    const step = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const moving = !still();
    const ease = moving ? Math.min(1, step * 3) : 1;
    const { pitch: lean = 0.2, still: facing } = views[shape] ?? {};
    if (moving) clock += step;
    morph = moving ? Math.min(1, morph + step / 1.5) : 1;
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
    const reach = (0.68 * Math.min(width, height * 1.1)) / height;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(at.morph, morph);
    gl.uniform1f(at.time, clock);
    gl.uniform1f(at.size, Math.max(1.7, height * 0.0062));
    gl.uniform2f(at.turn, yaw + drag.x, pitch + drag.y);
    gl.uniform2f(at.scale, (reach * height) / width, reach);
    gl.drawArrays(gl.POINTS, 0, count);
    if (onScreen && (moving || drag.held)) queue();
  };
  const queue = () => { frame ||= requestAnimationFrame(draw); };

  new MutationObserver(() => {
    const name = viewer.dataset.viewer as ShapeName;
    if (name === shape) return;
    attribute('from', 4, form(shape));
    attribute('to', 4, form(name));
    shape = name;
    morph = 0;
    queue();
  }).observe(viewer, { attributeFilter: ['data-viewer'] });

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
  new MutationObserver(queue).observe(root, { attributeFilter: ['data-motion'] });
  calm.addEventListener('change', queue);

  attribute('from', 4, form(shape));
  attribute('to', 4, form(shape));
  viewer.dataset.live = '';
}
