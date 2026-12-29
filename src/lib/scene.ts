import { shapes, views, type ShapeName } from './shapes.ts';

const vertex = `#version 300 es
in vec4 from;
in vec4 to;
in float seed;
uniform float morph, time, size;
uniform vec2 turn, shift, scale;
out float heat, near;
void main() {
  // Each particle leaves at its own moment, so a change of form reads as a flow.
  float k = smoothstep(0.0, 1.0, clamp(morph * 1.8 - seed * 0.8, 0.0, 1.0));
  vec3 p = mix(from.xyz, to.xyz, k);
  p += sin(k * 3.1416) * 0.2 * sin(p.yzx * 4.0 + seed * 40.0);
  p += 0.007 * sin(time * 0.8 + seed * 60.0 + p.zxy * 3.0);
  p.xz = mat2(cos(turn.x), sin(turn.x), -sin(turn.x), cos(turn.x)) * p.xz;
  p.yz = mat2(cos(turn.y), sin(turn.y), -sin(turn.y), cos(turn.y)) * p.yz;
  float zoom = 3.4 / (3.4 - p.z);
  heat = k < 0.5 ? from.w : to.w;
  near = mix(0.14, 1.0, smoothstep(-1.1, 1.1, p.z));
  gl_Position = vec4(p.xy * scale * zoom + shift, 0.0, 1.0);
  // On wide screens the text sits to the left of the form, so fade towards it.
  if (shift.x > 0.0) near *= smoothstep(shift.x - 0.78, shift.x - 0.38, gl_Position.x);
  gl_PointSize = size * (0.7 + seed * seed * 1.5) * zoom * (heat > 1.5 ? 1.7 : 1.0);
}`;

const fragment = `#version 300 es
precision mediump float;
in float heat, near;
uniform vec3 cold, warm, hot, person;
uniform float strength;
out vec4 color;
void main() {
  float alpha = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)) * near * strength;
  vec3 c = heat > 1.5 ? person : heat < 0.5 ? mix(cold, warm, heat * 2.0) : mix(warm, hot, heat * 2.0 - 1.0);
  color = vec4(c * alpha, alpha);
}`;

/** Draws one cloud of particles behind the page and gives it the form that the visible section asks for. */
export function startScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  // Without hardware graphics the page simply has no 3D. Everything else works the same.
  if (!gl) return;

  const root = document.documentElement;
  const wide = matchMedia('(width >= 68rem)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => root.dataset.motion === 'off' || (calm.matches && root.dataset.motion !== 'on');
  const count = wide.matches ? 24000 : 11000;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.BLEND);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    morph: uniform('morph'), time: uniform('time'), size: uniform('size'), strength: uniform('strength'),
    turn: uniform('turn'), shift: uniform('shift'), scale: uniform('scale'),
  };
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

  const paint = () => {
    const css = getComputedStyle(root);
    // The build shortens colours (#ffffff becomes #fff), so a 2D context turns any form back into #rrggbb.
    const ink = document.createElement('canvas').getContext('2d')!;
    const rgb = (name: string) => {
      ink.fillStyle = css.getPropertyValue(name).trim();
      const hex = parseInt((ink.fillStyle as string).slice(1), 16);
      return [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255] as const;
    };
    const light = root.dataset.theme === 'light';
    gl.clearColor(...rgb('--ground'), 1);
    // Light adds up on the dark theme. On the light theme the particles are ink, like a photographic negative.
    gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    gl.uniform1f(at.strength, light ? 0.8 : 0.62);
    for (const name of ['cold', 'warm', 'hot'] as const) gl.uniform3f(uniform(name), ...rgb(`--${name}`));
    gl.uniform3f(uniform('person'), ...rgb('--sign'));
  };

  let shape: ShapeName = 'empty';
  let morph = 1;
  let yaw = 0;
  let pitch = 0;
  let clock = 0;
  let last = 0;
  let frame = 0;
  const pointer = { x: 0, y: 0 };
  const drag = { x: 0, y: 0, held: false };
  let stage: Element | null = null;
  let jump = 0;

  // Where the form sits: in the box its section keeps for it, or mid-screen for the tall sections on wide screens.
  const place = () => {
    const high = innerHeight;
    const box = stage?.querySelector('.grab')?.getBoundingClientRect();
    if (!box || (wide.matches && !stage!.classList.contains('head'))) return { middle: 0.5, radius: 0.74 };
    const limit = wide.matches ? 0.74 : (0.62 * innerWidth) / high + 0.12;
    return { middle: (box.top + box.height / 2) / high, radius: Math.min(limit, box.height / high) };
  };

  const draw = (now: number) => {
    frame = 0;
    const step = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const moving = !still();
    const { pitch: lean = 0.2, still: facing } = views[shape] ?? {};
    const ease = moving ? Math.min(1, step * 3) : 1;
    if (moving) {
      clock += step;
      morph = Math.min(1, morph + step / 1.5);
    } else morph = 1;
    if (facing === undefined) yaw += moving ? step * 0.14 : 0;
    else {
      const target = facing + (moving ? Math.sin(clock * 0.4) * 0.16 : 0);
      yaw += (((target - yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * ease;
    }
    pitch += (lean - pitch) * ease;
    if (!drag.held) {
      drag.x *= 1 - ease * 0.35;
      drag.y *= 1 - ease * 0.35;
    }

    const { width, height } = canvas;
    const ratio = width / height;
    const { middle, radius } = place();
    jump *= 1 - ease;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(at.morph, morph);
    gl.uniform1f(at.time, clock);
    gl.uniform1f(at.size, Math.max(1.6, Math.min(width, height) * (wide.matches ? 0.0034 : 0.0052)));
    gl.uniform2f(at.turn, yaw + drag.x + pointer.x * 0.12, pitch + drag.y + pointer.y * 0.08);
    gl.uniform2f(at.scale, radius / ratio, radius);
    gl.uniform2f(at.shift, wide.matches ? 0.46 : 0, 1 - 2 * (middle + jump));
    gl.drawArrays(gl.POINTS, 0, count);
    if (seen.size && (moving || drag.held)) queue();
  };
  const queue = () => { frame ||= requestAnimationFrame(draw); };

  const show = (name: ShapeName) => {
    if (name === shape || !(name in shapes)) return;
    attribute('from', 4, form(shape));
    attribute('to', 4, form(name));
    shape = name;
    morph = 0;
    try { sessionStorage.setItem('shape', name); } catch {}
    queue();
  };

  // Sections with the class "window" let the scene through. Nothing is drawn while none is on screen.
  const seen = new Set<Element>();
  const visible = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => seen[isIntersecting ? 'add' : 'delete'](target));
    queue();
  });
  document.querySelectorAll('.window').forEach((section) => visible.observe(section));

  const enter = (target: HTMLElement) => {
    const section = target.closest('.window')!;
    if (section !== stage) {
      const before = place().middle;
      stage?.removeAttribute('data-active');
      stage = section;
      stage.setAttribute('data-active', '');
      jump = before - place().middle;
    }
    show(target.dataset.shape as ShapeName);
  };

  // The section across the middle of the screen takes the stage. On phones that happens lower down, because the form comes first.
  const line = new IntersectionObserver(
    (entries) => {
      const hit = entries.filter((entry) => entry.isIntersecting).pop();
      if (hit) enter(hit.target as HTMLElement);
    },
    { rootMargin: wide.matches ? '-50% 0px -50% 0px' : '-72% 0px -28% 0px' },
  );
  for (const target of document.querySelectorAll<HTMLElement>(wide.matches ? '[data-shape]' : '.window:not(.flat)')) {
    line.observe(target);
    if (!target.classList.contains('window')) {
      for (const event of ['pointerenter', 'focusin']) target.addEventListener(event, () => enter(target));
    }
  }

  addEventListener('pointermove', ({ clientX, clientY, movementX, movementY, pointerType }) => {
    if (drag.held) {
      drag.x += movementX * 0.006;
      drag.y = Math.max(-0.9, Math.min(0.9, drag.y + movementY * 0.004));
      queue();
    } else if (pointerType === 'mouse') {
      pointer.x = (clientX / innerWidth) * 2 - 1;
      pointer.y = (clientY / innerHeight) * 2 - 1;
    }
  });
  document.querySelectorAll('.grab').forEach((area) => area.addEventListener('pointerdown', () => { drag.held = true; }));
  for (const event of ['pointerup', 'pointercancel']) addEventListener(event, () => { drag.held = false; });

  new ResizeObserver(() => {
    const density = Math.min(devicePixelRatio, wide.matches ? 1.75 : 2);
    canvas.width = Math.round(canvas.clientWidth * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    queue();
  }).observe(canvas);
  new MutationObserver(() => { paint(); queue(); }).observe(root, { attributeFilter: ['data-theme', 'data-motion'] });
  calm.addEventListener('change', queue);
  addEventListener('scroll', () => { if (seen.size) queue(); }, { passive: true });

  // Arriving from another page, the cloud starts in the form it had there.
  try {
    const before = sessionStorage.getItem('shape') as ShapeName | null;
    shape = before && before in shapes ? before : 'empty';
  } catch {}
  attribute('from', 4, form(shape));
  attribute('to', 4, form(shape));
  paint();
  const first = document.querySelector<HTMLElement>('.window');
  if (first) enter(first);
  jump = 0;
  canvas.dataset.ready = '';
  queue();
}
