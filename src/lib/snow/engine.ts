/** The holiday snow itself: falling flakes, drifts that settle on buttons and
 * cards, and the snowball you can roll along them. Plain canvas, one shared
 * animation loop, no React. Loaded on demand by lib/snow/store.ts. */

/** 60 frames a second, or 30 where a frame proves expensive to draw. */
const FRAME_MS = 1000 / 60;
const EASY_FRAME_MS = 1000 / 30;
const STEP = 2; // px between drift columns
const REST_FILL = 0.75; // depth of snow that is only lying there, with nothing falling
const FILL_S = 18; // roughly how long flakes take to cover a bare edge
const BUILD_S = 55; // time constant of the thickening where snow already lies
const SETTLE_S = 9; // how fast a bump sinks back into the drift
const MELT_AFTER_S = 3;
const BALL_MIN = 3;
const GRAVITY = 1500;

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const isLight = () => document.documentElement.classList.contains("light");
const pixelRatio = () => Math.min(2, window.devicePixelRatio || 1);

/** Smooth 1-D noise, 0 to 1. */
function noise(x: number, seed: number) {
  const hash = (n: number) => {
    const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
}

/* ── Snowball drawing, shared by the drifts and the falling layer ───────── */

interface Ball {
  x: number;
  y: number;
  r: number;
  angle: number;
  seed: number;
}

/** Slightly lumpy outline and dimples turn with the ball; the light does not. */
function drawBall(ctx: CanvasRenderingContext2D, b: Ball, alpha = 1) {
  const { r } = b;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(b.x, b.y);
  ctx.beginPath();
  const points = 28;
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const local = a - b.angle;
    const lump = 1 + 0.028 * Math.sin(local * 3 + b.seed) + 0.018 * Math.sin(local * 5 - b.seed);
    ctx.lineTo(Math.cos(a) * r * lump, Math.sin(a) * r * lump);
  }
  ctx.closePath();
  const body = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.08);
  body.addColorStop(0, "#ffffff");
  body.addColorStop(0.55, "#f3f7fc");
  body.addColorStop(0.85, "#d3deeb");
  body.addColorStop(1, "#b2c2d6");
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = "rgba(104,126,156,0.55)";
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.clip();
  ctx.rotate(b.angle);
  // Dimples: a cool hollow with a bright lip.
  const dimples = [
    [0.48, 0.12, 0.34],
    [-0.42, 0.46, 0.26],
    [-0.3, -0.5, 0.3],
  ];
  for (const [dx, dy, dr] of dimples) {
    ctx.beginPath();
    ctx.arc(dx * r, dy * r, dr * r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(126,150,184,0.2)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(dx * r + r * 0.05, dy * r + r * 0.06, dr * r * 0.92, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(248,251,255,0.42)";
    ctx.fill();
  }
  ctx.restore();
}

/* ── Building up ────────────────────────────────────────────────────────── */

/** Seconds of snowfall on this page load. */
let snowed = 0;

/** What a surface tells a flake that is on its way to it. */
interface Aim {
  spot: number;
  amount: number;
  spread: number;
}

/** How a run of snow grows: from bare, one landing at a time. */
class Growth {
  /** Snow that has landed but is still easing into the drift. */
  readonly soft: Float32Array;
  easing = false;
  private due = Math.random();

  constructor(
    private readonly run: Run,
    private readonly full: Float32Array,
    private readonly seed: number,
  ) {
    this.soft = new Float32Array(full.length);
  }

  fill() {
    let sum = 0;
    let full = 0;
    for (let i = this.run.a; i <= this.run.b; i++) {
      sum += Math.min(this.run.h[i], this.full[i]);
      full += this.full[i];
    }
    return full > 0 ? sum / full : 1;
  }

  /** Where the next flake should land, once one is due. */
  next(dt: number): Aim | null {
    const { a, b, h } = this.run;
    const fill = this.fill();
    if (b - a < 3 || fill > 0.9) return null;
    const rate = clamp(((b - a) * STEP) / 85, 0.6, 7);
    this.due += dt * rate * (1 - fill * 0.6);
    if (this.due < 1) return null;
    this.due = Math.random() * 0.5;
    // Wherever is barest of a few tries, so it covers evenly but not in order.
    let spot = a;
    let barest = Infinity;
    let area = 0;
    for (let k = 0; k < 3; k++) {
      const i = Math.round(rand(a + 1, b - 1));
      const cover = (h[i] + this.soft[i]) / (this.full[i] || 1);
      if (cover < barest) [spot, barest] = [i, cover];
    }
    for (let i = a; i <= b; i++) area += this.full[i] * STEP;
    const each = (area / (rate * FILL_S)) * 0.75 * rand(0.7, 1.4);
    const spread = clamp(Math.sqrt(each) * 1.4, 4, 20);
    return { spot, spread, amount: each / (spread * 2.5) };
  }

  add(x: number, amount: number, spread: number) {
    const { a, b, h } = this.run;
    const to = Math.min(b, Math.ceil((x + spread * 3) / STEP));
    for (let i = Math.max(a, Math.floor((x - spread * 3) / STEP)); i <= to; i++) {
      const d = (i * STEP - x) / spread;
      const room = this.full[i] * 1.35 - h[i] - this.soft[i];
      if (room > 0) this.soft[i] += Math.min(room, amount * Math.exp((-d * d) / 2));
    }
    this.easing = true;
  }

  /** Snow falls out of sight too: a thin, patchy cover for later. */
  unseen() {
    const level = 0.3 * (1 - Math.exp(-snowed / 25));
    this.atLeast((i) => level * 1.8 * noise((i * STEP) / 26, this.seed + 53));
  }

  atLeast(level: (i: number) => number) {
    const { a, b, h } = this.run;
    for (let i = a; i <= b; i++) h[i] = Math.max(h[i], this.full[i] * level(i));
  }

  step(dt: number) {
    const { a, b, h } = this.run;
    const { full, soft } = this;
    const build = 1 - Math.exp(-dt / BUILD_S);
    const settle = 1 - Math.exp(-dt / SETTLE_S);
    const ease = 1 - Math.exp(-dt * 5);
    let left = 0;
    let previous = h[a];
    for (let i = a; i <= b; i++) {
      const now = h[i];
      const gap = full[i] - now;
      // Thickens only where snow already lies; bare edge waits for a flake.
      const grow = gap > 0 ? gap * build * clamp((now / (full[i] || 1)) * 3, 0, 1) : gap * settle;
      // Loose snow slumps: soften anything steeper than its neighbours.
      const slump = i > a && i < b ? (previous + h[i + 1] - 2 * now) * Math.min(0.2, dt * 0.9) : 0;
      previous = now;
      const landed = soft[i] * ease;
      soft[i] -= landed;
      left = Math.max(left, soft[i]);
      h[i] = Math.max(0, now + grow + slump + landed);
    }
    this.easing = left > 0.02;
  }
}

/* ── Painting a drift, shared by cards, buttons and the Christmas tree ──── */

interface Run {
  /** First and last snow-bearing columns. */
  a: number;
  b: number;
  /** y of the surface the snow lies on, how far it hangs over, and its depth. */
  edge: Float32Array;
  lip: Float32Array;
  h: Float32Array;
}

/** Paints every stretch that has snow on it, leaving bare edge bare. */
function paintDrift(ctx: CanvasRenderingContext2D, run: Run, depth: number, light: boolean) {
  const { a, b, h } = run;
  for (let i = a; i <= b; i++) {
    if (h[i] < 0.12) continue;
    let j = i;
    while (j < b && h[j + 1] >= 0.12) j++;
    if (j - i >= 2) paintStretch(ctx, { ...run, a: i, b: j }, depth, light);
    i = j;
  }
}

function paintStretch(ctx: CanvasRenderingContext2D, run: Run, depth: number, light: boolean) {
  const { a, b, edge, lip, h } = run;
  const top = (i: number) => edge[i] - h[i];
  const hang = (i: number) => edge[i] + lip[i] * clamp((h[i] / depth) * 1.5, 0, 1);
  /** One smooth line through the columns. */
  const trace = (y: (i: number) => number, reverse = false) => {
    const count = b - a;
    const at = (k: number) => (reverse ? b - k : a + k);
    for (let k = 0; k < count; k++) {
      const i = at(k);
      const j = at(k + 1);
      ctx.quadraticCurveTo(i * STEP, y(i), ((i + j) / 2) * STEP, (y(i) + y(j)) / 2);
    }
    ctx.lineTo(at(count) * STEP, y(at(count)));
  };
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(a * STEP, hang(a));
    trace(top);
    ctx.lineTo(b * STEP, hang(b));
    trace(hang, true);
    ctx.closePath();
  };

  // Soft shadow on the face below.
  ctx.save();
  ctx.translate(0, 2.6);
  body();
  ctx.fillStyle = "rgba(24,36,58,0.12)";
  ctx.fill();
  ctx.translate(0, -1.3);
  body();
  ctx.fillStyle = "rgba(24,36,58,0.22)";
  ctx.fill();
  ctx.restore();

  // Snow, with a cool underside that follows the edge it lies on.
  ctx.save();
  body();
  ctx.fillStyle = "#fbfdff";
  ctx.fill();
  ctx.clip();
  ctx.lineJoin = "round";
  const shade = light ? "122,148,184" : "140,164,198";
  for (const [width, alpha] of [
    [6, 0.1],
    [3.4, 0.2],
    [1.5, 0.34],
  ]) {
    ctx.beginPath();
    ctx.moveTo(b * STEP, hang(b));
    trace(hang, true);
    ctx.strokeStyle = `rgba(${shade},${alpha})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.restore();

  // Thin blue-grey line along the top, so white snow still reads on white.
  ctx.beginPath();
  ctx.moveTo(a * STEP, hang(a));
  trace(top);
  ctx.strokeStyle = light ? "rgba(112,136,168,0.62)" : "rgba(150,172,202,0.4)";
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

/* ── Drifts ─────────────────────────────────────────────────────────────── */

export interface CapOptions {
  /** The drift belongs to the element just before it, not to its parent. Used
   * where the button or card clips its own contents. */
  outside?: boolean;
  /** Full depth of the drift in px. */
  depth?: number;
  /** Largest snowball radius; lower where there is little room above. */
  maxBall?: number;
  /** Pressing the element shakes its snow off. Cards keep theirs. */
  shake?: boolean;
  /** Px the visible edge sits outside the element's box (a ring, say). */
  outset?: number;
  /** The element itself, when the drift lives in the page-wide layer. */
  host?: HTMLElement;
  /** SVG path of the outline, for shapes that are not a rounded box. */
  path?: string;
}

interface CapBall extends Ball {
  area: number;
  v: number;
  idle: number;
  mode: "held" | "free" | "melt";
}

interface Clump {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

class Cap {
  readonly host: HTMLElement;
  readonly strip: HTMLElement;
  private readonly root: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly depth: number;
  private readonly maxBall: number;
  readonly shakes: boolean;
  private readonly outset: number;
  private readonly path?: string;
  private readonly seed = Math.random() * 100;
  private readonly padX: number;
  private readonly padTop: number;
  private readonly resize: ResizeObserver;

  private w = 0;
  private boxH = 0;
  private cw = 0;
  private ch = 0;
  /** First and last snow-bearing columns. */
  a = 0;
  b = -1;
  edge = new Float32Array(0); // y of the element's top edge
  private full = new Float32Array(0); // settled depth
  lip = new Float32Array(0); // how far the snow hangs over the edge
  h = new Float32Array(0); // current depth
  private growth = new Growth(this, this.full, 0);
  /** Whether it has been on screen; until then it is snowed on out of sight. */
  private met = false;

  private ball: CapBall | null = null;
  private clumps: Clump[] = [];
  private pointer: { x: number; startX: number } | null = null;
  private sinceDraw = 1;
  private shaken = 0;
  dirty = true;
  visible = false;

  /** Canvas origin on screen, and the element's current scale. */
  private rect = { left: 0, top: 0, scale: 1 };

  constructor(root: HTMLElement, o: CapOptions) {
    this.root = root;
    this.host = (o.host ??
      (o.outside ? root.previousElementSibling : root.parentElement) ??
      root) as HTMLElement;
    this.depth = o.depth ?? 11;
    this.maxBall = o.maxBall ?? 12;
    this.shakes = o.shake ?? true;
    this.outset = o.outset ?? 0;
    this.path = o.path;
    // Within the 16px page gutter of a phone, so nothing pokes past the screen.
    this.padX = Math.min(16, this.maxBall + 5);
    this.padTop = Math.ceil(this.depth + this.maxBall * 2 + 4);

    this.canvas = document.createElement("canvas");
    this.canvas.className = "snow-cap-canvas";
    this.ctx = this.canvas.getContext("2d")!;
    this.strip = document.createElement("span");
    this.strip.className = "snow-cap-strip";
    root.append(this.canvas, this.strip);
    if (!o.outside && !o.host) {
      // An absolute child is placed from inside the border; step back over it.
      const border = parseFloat(getComputedStyle(this.host).borderTopWidth) || 0;
      root.style.inset = `${-(border + this.outset)}px`;
    }
    this.layout();
    this.resize = new ResizeObserver(() => {
      const taller = root.offsetHeight !== this.boxH;
      if (root.offsetWidth === this.w && !taller) return;
      // A card that only grows downwards (an opening answer) keeps its snow.
      if (root.offsetWidth === this.w && !this.shakes && this.boxH > 40) {
        this.boxH = root.offsetHeight;
        return;
      }
      this.layout();
    });
    this.resize.observe(root);
  }

  destroy() {
    this.resize.disconnect();
    this.canvas.remove();
    this.strip.remove();
  }

  get busy() {
    return this.ball !== null || this.clumps.length > 0 || this.pointer !== null;
  }

  private cornerRadius() {
    const r = parseFloat(getComputedStyle(this.host).borderTopLeftRadius) || 0;
    return Math.min(r + this.outset, this.w / 2, this.boxH / 2);
  }

  private layout() {
    const oldFill = this.averageFill();
    this.w = this.root.offsetWidth;
    this.boxH = this.root.offsetHeight;
    const n = Math.max(2, Math.ceil(this.w / STEP) + 1);
    this.edge = this.path ? this.edgeFromPath(this.path, n) : this.edgeFromRadius(n);

    // Snow holds on the longest run that is not too steep.
    const flat = (i: number) =>
      Number.isFinite(this.edge[i]) &&
      Number.isFinite(this.edge[i + 1]) &&
      Math.abs(this.edge[i + 1] - this.edge[i]) / STEP < 1.45;
    this.a = 0;
    this.b = -1;
    for (let i = 0; i < n - 1; i++) {
      if (!flat(i)) continue;
      let j = i;
      while (j < n - 1 && flat(j)) j++;
      if (j - i > this.b - this.a) [this.a, this.b] = [i, j];
      i = j;
    }

    this.full = new Float32Array(n);
    this.lip = new Float32Array(n);
    this.h = new Float32Array(n);
    const run = (this.b - this.a) * STEP;
    const depth = Math.min(this.depth, run * 0.24);
    const round = Math.min(16, run * 0.32);
    for (let i = this.a; i <= this.b; i++) {
      const t = Math.min(1, (Math.min(i - this.a, this.b - i) * STEP) / round);
      const taper = Math.sqrt(t * (2 - t));
      const slope = Math.abs(this.edge[Math.min(i + 1, this.b)] - this.edge[i]) / STEP;
      const x = i * STEP;
      const wave = 0.74 + 0.46 * noise(x / 30, this.seed) + 0.12 * noise(x / 10, this.seed + 7);
      this.full[i] = depth * taper * wave * Math.pow(1 + slope * slope, -0.2);
      this.lip[i] =
        (depth / 11) * taper * (0.9 + 3.1 * Math.pow(noise(x / 17, this.seed + 19), 1.6));
      this.h[i] = this.full[i] * (oldFill ?? 0);
    }
    this.growth = new Growth(this, this.full, this.seed);

    // Buttons need room below for the snow that is shaken off; cards only
    // need their top edge.
    const lowest = Math.max(0, ...Array.from(this.edge.subarray(this.a, this.b + 1)));
    this.cw = this.w + this.padX * 2;
    this.ch = Math.ceil(this.padTop + (this.shakes ? this.boxH + 26 : lowest + 12));
    const c = this.canvas.style;
    c.left = `${-this.padX}px`;
    c.top = `${-this.padTop}px`;
    c.width = `${this.cw}px`;
    c.height = `${this.ch}px`;
    const s = this.strip.style;
    s.left = "0";
    s.top = `${-this.padTop}px`;
    s.width = `${this.w}px`;
    s.height = `${this.padTop + Math.ceil(lowest) + 6}px`;
    this.ball = null;
    this.clumps = [];
    this.outlineStrip();
    this.dirty = true;
    this.measure();
    // Drawn at once: waiting for the next frame would blink.
    this.draw();
  }

  private averageFill(): number | null {
    let sum = 0;
    let full = 0;
    for (let i = this.a; i <= this.b; i++) {
      sum += this.h[i];
      full += this.full[i];
    }
    return full > 0 ? clamp(sum / full, 0, 1) : null;
  }

  private edgeFromRadius(n: number) {
    const r = this.cornerRadius();
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = Math.min(i * STEP, this.w);
      const d = r - Math.min(x, this.w - x);
      out[i] = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
    }
    return out;
  }

  /** Highest point of the outline above every column. */
  private edgeFromPath(path: string, n: number) {
    const out = new Float32Array(n).fill(Infinity);
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    el.setAttribute("d", path);
    const length = el.getTotalLength();
    for (let at = 0; at <= length; at += 0.5) {
      const p = el.getPointAtLength(at);
      const i = Math.round(p.x / STEP);
      if (i >= 0 && i < n) out[i] = Math.min(out[i], p.y);
    }
    return out;
  }

  /** The strip that takes the pointer is cut to the shape of the snow, so the
   * element underneath keeps every pixel that is not snow. */
  private outlineStrip() {
    const reach = this.depth + (matchMedia("(pointer: coarse)").matches ? 9 : 3);
    const top: string[] = [];
    const bottom: string[] = [];
    const every = Math.max(1, Math.round((this.b - this.a) / 40));
    const ball = this.ball?.mode === "free" ? this.ball : null;
    for (let i = this.a; i <= this.b; i += every) {
      const x = i * STEP;
      const y = this.padTop + this.edge[i];
      const over = ball && Math.abs(x - ball.x) < ball.r + 3 ? ball.r * 2 + 4 : reach;
      top.push(`${x}px ${(y - over).toFixed(1)}px`);
      bottom.unshift(`${x}px ${(y + this.lip[i] * 0.8).toFixed(1)}px`);
    }
    this.strip.style.clipPath = top.length > 1 ? `polygon(${[...top, ...bottom].join(",")})` : "";
    this.strip.style.display = top.length > 1 ? "" : "none";
  }

  measure() {
    const r = this.canvas.getBoundingClientRect();
    this.rect.scale = r.width / this.cw || 1;
    this.rect.left = r.left + this.padX * this.rect.scale;
    this.rect.top = r.top + this.padTop * this.rect.scale;
  }

  private toLocalX(clientX: number) {
    return (clientX - this.rect.left) / this.rect.scale;
  }

  /** Whether a screen point is on this drift. */
  hits(clientX: number, clientY: number) {
    this.measure();
    const x = this.toLocalX(clientX);
    const i = Math.round(x / STEP);
    if (i < this.a || i > this.b) return false;
    const y = (clientY - this.rect.top) / this.rect.scale;
    return y > this.edge[i] - this.depth - 3 && y < this.edge[i] + this.lip[i] * 0.8;
  }

  /** Screen y of the snow surface at a screen x, or null beside the drift. */
  surfaceAt(clientX: number): number | null {
    const i = Math.round(this.toLocalX(clientX) / STEP);
    if (i < this.a || i > this.b) return null;
    return this.rect.top + (this.edge[i] - this.h[i]) * this.rect.scale;
  }

  /** Takes whatever crossed the surface between two heights. */
  catches(x: number, before: number, after: number, amount: number, spread: number) {
    const surface = this.surfaceAt(x);
    if (surface === null || before > surface + 1 || after < surface) return false;
    this.growth.add(this.toLocalX(x), amount, spread);
    return true;
  }

  private get onScreen() {
    const { left, top, scale } = this.rect;
    return (
      this.visible &&
      top > -10 &&
      top < innerHeight &&
      left < innerWidth &&
      left + this.w * scale > 0 &&
      this.root.style.opacity !== "0"
    );
  }

  aim(dt: number): Aim | null {
    return this.onScreen && !this.ball ? this.growth.next(dt) : null;
  }

  spotAt(i: number) {
    const { left, top, scale } = this.rect;
    const at = clamp(i, this.a, Math.max(this.a, this.b));
    return { x: left + at * STEP * scale, y: top + (this.edge[at] - this.h[at]) * scale };
  }

  take({ spot, amount, spread }: Aim) {
    this.growth.add(spot * STEP, amount, spread);
  }

  /** A gust lifts a little powder off the top; returns where it left from. */
  lift(): { x: number; y: number } | null {
    const i = Math.round(rand(this.a, this.b));
    if (this.b < this.a || this.h[i] < this.full[i] * 0.35) return null;
    this.pile(i * STEP, -0.5, 4);
    const { left, top, scale } = this.rect;
    return { x: left + i * STEP * scale, y: top + (this.edge[i] - this.h[i]) * scale };
  }

  private pile(x: number, amount: number, spread: number) {
    const from = Math.max(this.a, Math.floor((x - spread * 3) / STEP));
    const to = Math.min(this.b, Math.ceil((x + spread * 3) / STEP));
    for (let i = from; i <= to; i++) {
      const d = (i * STEP - x) / spread;
      const room = this.full[i] * 1.35;
      const add = amount * Math.exp((-d * d) / 2);
      this.h[i] =
        add < 0
          ? Math.max(0, this.h[i] + add)
          : Math.max(this.h[i], Math.min(room, this.h[i] + add));
    }
    this.dirty = true;
  }

  /* Snowball ------------------------------------------------------------ */

  grab(clientX: number) {
    this.measure();
    const x = this.toLocalX(clientX);
    this.pointer = { x, startX: x };
    if (this.ball && Math.abs(this.ball.x - x) < this.ball.r + 6) this.ball.mode = "held";
    else this.dropBall();
  }

  drag(clientX: number) {
    if (!this.pointer) return;
    this.pointer.x = this.toLocalX(clientX);
    if (!this.ball && Math.abs(this.pointer.x - this.pointer.startX) > 3) {
      const x = clamp(this.pointer.startX, this.a * STEP + 1, this.b * STEP - 1);
      this.ball = {
        x,
        y: this.edge[Math.round(x / STEP)] - BALL_MIN,
        r: BALL_MIN,
        area: 0,
        angle: 0,
        seed: Math.random() * 6,
        v: 0,
        idle: 0,
        mode: "held",
      };
    }
  }

  release() {
    this.pointer = null;
    if (this.ball?.mode === "held") {
      this.ball.mode = "free";
      this.ball.idle = 0;
      this.ball.v = clamp(this.ball.v, -1100, 1100);
    }
  }

  /** Put whatever is left of the ball back into the drift. */
  private dropBall() {
    if (!this.ball) return;
    this.pile(this.ball.x, this.ball.r * 0.4, this.ball.r * 1.3);
    this.ball = null;
    this.outlineStrip();
  }

  private stepBall(dt: number) {
    const ball = this.ball;
    if (!ball) return;
    const from = ball.x;

    if (ball.mode === "held" && this.pointer) {
      ball.x += (this.pointer.x - ball.x) * (1 - Math.exp(-dt * 26));
      const v = (ball.x - from) / dt;
      ball.v += (v - ball.v) * (1 - Math.exp(-dt * 18));
      ball.idle = 0;
    } else if (ball.mode === "free") {
      const i = clamp(Math.round(ball.x / STEP), this.a, this.b - 1);
      const slope = (this.edge[i + 1] - this.edge[i]) / STEP;
      if (Math.abs(slope) > 0.12) ball.v += (slope / Math.hypot(1, slope)) * GRAVITY * 0.6 * dt;
      ball.v *= Math.exp(-dt * 1.7);
      if (Math.abs(ball.v) < 5) ball.v = 0;
      ball.x += ball.v * dt;
      if (ball.v === 0) {
        if (ball.idle === 0) this.outlineStrip();
        ball.idle += dt;
        if (ball.idle > MELT_AFTER_S) ball.mode = "melt";
      } else ball.idle = 0;
    } else if (ball.mode === "melt") {
      const loss = Math.min(ball.r, dt * Math.max(4, ball.r * 0.9));
      ball.r -= loss;
      this.pile(ball.x, loss * 0.35, 5 + ball.r);
      if (ball.r < 1) {
        this.ball = null;
        this.outlineStrip();
        return;
      }
    }

    ball.angle += (ball.x - from) / ball.r;
    if (ball.mode !== "melt" && ball.x !== from) this.collect(ball, from, ball.x);

    if (ball.x < this.a * STEP || ball.x > this.b * STEP) {
      // Over the edge: hand it to the falling layer.
      const { left, top, scale } = this.rect;
      field.drop({
        ...ball,
        x: left + ball.x * scale,
        y: top + ball.y * scale,
        r: ball.r * scale,
        vx: clamp(ball.v, -420, 420) || (ball.x < 0 ? -40 : 40),
        vy: 0,
        from: this,
      });
      this.ball = null;
      this.pointer = null;
      this.outlineStrip();
      return;
    }
    const i = clamp(Math.round(ball.x / STEP), this.a, this.b);
    const rest = this.edge[i] - Math.min(this.h[i], this.full[i] * 0.3) - ball.r + 0.8;
    ball.y += (rest - ball.y) * (1 - Math.exp(-dt * 30));
  }

  /** Take up the snow the ball just rolled over and leave a trail. */
  private collect(ball: CapBall, x0: number, x1: number) {
    const reach = 2 + ball.r * 0.45;
    const from = Math.max(this.a, Math.floor((Math.min(x0, x1) - reach) / STEP));
    const to = Math.min(this.b, Math.ceil((Math.max(x0, x1) + reach) / STEP));
    for (let i = from; i <= to; i++) {
      const take = this.h[i] - this.full[i] * 0.24;
      if (take <= 0) continue;
      const beyond = Math.max(0, Math.min(x0, x1) - i * STEP, i * STEP - Math.max(x0, x1));
      const part = take * (1 - beyond / (reach + STEP));
      if (part <= 0) continue;
      this.h[i] -= part;
      ball.area += part * STEP;
    }
    ball.r = BALL_MIN + (this.maxBall - BALL_MIN) * (1 - Math.exp(-ball.area / 620));
  }

  /* Shaking ------------------------------------------------------------- */

  shake() {
    const now = performance.now();
    if (!this.shakes || now - this.shaken < 400) return;
    this.shaken = now;
    for (let i = this.a; i <= this.b; i += Math.round(rand(3, 6))) {
      const h = this.h[i];
      if (h < 1.2) continue;
      this.clumps.push({
        x: i * STEP + rand(-2, 2),
        y: this.edge[i] - h * 0.5,
        vx: rand(-34, 34),
        vy: rand(-70, -10),
        r: clamp(h * rand(0.22, 0.5), 0.8, 3.6),
      });
    }
    if (this.ball) {
      this.clumps.push({ ...this.ball, vx: this.ball.v * 0.3, vy: -60 });
      this.ball = null;
      this.pointer = null;
      this.outlineStrip();
    }
    for (let i = this.a; i <= this.b; i++) this.h[i] *= 0.07;
    this.growth.soft.fill(0);
    this.dirty = true;
  }

  /* Frame --------------------------------------------------------------- */

  /** Off screen the drift keeps building but holds no pixels. */
  setVisible(visible: boolean) {
    this.visible = visible;
    this.dirty = true;
    if (!visible) {
      this.canvas.width = 1;
      if (this.ball && !this.pointer) this.dropBall();
      this.clumps = [];
      return;
    }
    this.measure();
    this.draw();
  }

  step(dt: number) {
    this.sinceDraw += dt;
    this.stepBall(dt);
    for (const c of this.clumps) {
      c.vy += 760 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
    }
    if (this.clumps.length) {
      this.clumps = this.clumps.filter((c) => c.y < this.ch - this.padTop);
      this.dirty = true;
    }
    if (!field.mounted) this.growth.atLeast(() => REST_FILL);
    else if (this.onScreen) this.met = true;
    else if (!this.met) this.growth.unseen();
    this.growth.step(dt);
    // Landings ease in at 20 a second; the rest is too slow to need even that.
    const every = this.growth.easing ? 0.05 : 0.3;
    if (this.dirty || this.busy || this.sinceDraw > every) this.draw();
  }

  draw() {
    if (!this.visible || this.b - this.a < 3) return;
    const ratio = pixelRatio();
    const pw = Math.round(this.cw * ratio);
    const ph = Math.round(this.ch * ratio);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this.dirty = false;
    this.sinceDraw = 0;
    const { ctx } = this;
    const light = isLight();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, this.cw, this.ch);
    ctx.translate(this.padX, this.padTop);

    paintDrift(ctx, this, this.full[(this.a + this.b) >> 1] || 1, light);

    if (this.ball) {
      const { x, y, r } = this.ball;
      ctx.beginPath();
      ctx.ellipse(x, y + r - 0.4, r * 0.85, Math.max(1, r * 0.2), 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(60,84,120,0.22)";
      ctx.fill();
      drawBall(ctx, this.ball);
    }
    const floor = this.ch - this.padTop;
    for (const c of this.clumps) {
      ctx.globalAlpha = clamp((floor - c.y) / 26, 0, 1);
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fillStyle = "#fbfdff";
      ctx.fill();
      ctx.strokeStyle = "rgba(112,136,168,0.6)";
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

/* ── Falling snow ───────────────────────────────────────────────────────── */

/** What falls. Mostly fine powder; the detailed crystals are the few near ones. */
type Kind = "dust" | "speck" | "clump" | "crystal";

interface Flake {
  kind: Kind;
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  swayRate: number;
  phase: number;
  spin: number;
  angle: number;
  alpha: number;
  sprite: number;
  /** How readily the wind carries it: near and light things go furthest. */
  drift: number;
  /** Seconds until it starts to appear; only the first flakes wait. */
  wait: number;
  shown: number;
  /** Seconds left, for powder blown off a drift. */
  life: number;
  /** Where it was last drawn, to rub it out. */
  px: number;
}

/** Wind: a breeze that wanders from side to side, and now and then a gust
 * from the left or the right that swells and dies away. */
class Wind {
  /** px per second for something carried fully; negative blows left. */
  now = 0;
  /** 0 calm, 1 at the height of a gust. */
  gust = 0;
  private t = rand(0, 100);
  private next = 3;
  private at = 0;
  private length = 0;
  private push = 0;
  private side = Math.random() < 0.5 ? -1 : 1;

  step(dt: number) {
    this.t += dt;
    this.next -= dt;
    if (this.next <= 0) {
      this.length = rand(3.2, 5.5);
      this.at = 0;
      // Usually from the other side to last time.
      if (Math.random() < 0.7) this.side = -this.side;
      this.push = this.side * rand(110, 210);
      this.next = this.length + rand(5, 11);
    }
    let gust = 0;
    if (this.at < this.length) {
      this.at += dt;
      const p = clamp(this.at / this.length, 0, 1);
      // Comes up quickly, falls away slowly, never quite steady.
      gust = Math.sin(Math.PI * Math.pow(p, 0.7)) * (0.86 + 0.14 * Math.sin(this.t * 5));
    }
    this.gust = Math.max(0, gust);
    this.now = Math.sin(this.t * 0.21) * 14 + Math.sin(this.t * 0.083 + 1) * 10;
    this.now += this.push * this.gust;
  }
}

interface FallingBall extends Ball {
  vx: number;
  vy: number;
  from: Cap;
}

const SPRITE = 64;

function makeSprite(draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const ctx = c.getContext("2d")!;
  ctx.translate(SPRITE / 2, SPRITE / 2);
  draw(ctx);
  return c;
}

function makeSpeck(light: boolean) {
  return makeSprite((ctx) => {
    const r = SPRITE / 2;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, "rgba(255,255,255,1)");
    // On white the cool edge carries the flake. It melts out from the centre;
    // a crisp ring there would read as a bubble.
    g.addColorStop(0.3, light ? "rgba(226,235,246,0.95)" : "rgba(255,255,255,0.95)");
    g.addColorStop(0.6, light ? "rgba(166,187,214,0.75)" : "rgba(196,212,232,0.6)");
    g.addColorStop(1, "rgba(140,163,193,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, SPRITE, SPRITE);
  });
}

/** A few flakes stuck together: soft and uneven. */
function makeClump(light: boolean, kind: number) {
  const blobs = [
    [
      [-6, -3, 15],
      [8, 2, 13],
      [-1, 9, 10],
    ],
    [
      [-9, 5, 11],
      [3, -6, 15],
      [10, 7, 9],
    ],
  ][kind];
  return makeSprite((ctx) => {
    // Gradients rather than a blur filter, which Safari's canvas lacks.
    for (const [grow, rgb, alpha] of [
      [5, light ? "140,163,195" : "170,190,216", light ? 0.6 : 0.35],
      [1, "255,255,255", 0.96],
    ] as const) {
      for (const [x, y, r] of blobs) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r + grow);
        g.addColorStop(0, `rgba(${rgb},${alpha})`);
        g.addColorStop(0.72, `rgba(${rgb},${alpha})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r + grow, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

interface Crystal {
  /** Pairs of branches along each arm: how far out, and how long. */
  branches: number[][];
  /** Hexagon across the middle, as a share of the arm. */
  plate?: number;
  white: number;
}

/** Real snow crystals come in families, so these do too: ferny, broad, dense,
 * a plain six-pointed star, and a flat hexagonal plate. */
const CRYSTALS: Crystal[] = [
  {
    branches: [
      [0.42, 0.3],
      [0.68, 0.22],
    ],
    white: 3.4,
  },
  {
    branches: [
      [0.55, 0.34],
      [0.8, 0.14],
    ],
    white: 3.6,
  },
  {
    branches: [
      [0.34, 0.2],
      [0.56, 0.28],
      [0.78, 0.16],
    ],
    white: 3,
  },
  { branches: [], white: 4.6 },
  { branches: [[0.78, 0.2]], plate: 0.5, white: 3.4 },
];

function makeCrystal(light: boolean, { branches, plate, white }: Crystal) {
  return makeSprite((ctx) => {
    const arm = SPRITE / 2 - 5;
    const trace = () => {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const point = (d: number, side: number, out: number) =>
          [
            Math.cos(a) * d + Math.cos(a + (side * Math.PI) / 3) * out,
            Math.sin(a) * d + Math.sin(a + (side * Math.PI) / 3) * out,
          ] as const;
        ctx.moveTo(0, 0);
        ctx.lineTo(...point(arm, 0, 0));
        for (const [at, length] of branches) {
          ctx.moveTo(...point(arm * at, 1, arm * length));
          ctx.lineTo(...point(arm * at, 0, 0));
          ctx.lineTo(...point(arm * at, -1, arm * length));
        }
        if (plate) {
          const next = a + Math.PI / 3;
          ctx.moveTo(...point(arm * plate, 0, 0));
          ctx.lineTo(Math.cos(next) * arm * plate, Math.sin(next) * arm * plate);
        }
      }
    };
    ctx.lineCap = ctx.lineJoin = "round";
    trace();
    ctx.strokeStyle = light ? "rgba(104,131,168,0.9)" : "rgba(128,152,186,0.55)";
    ctx.lineWidth = white + 3.2;
    ctx.stroke();
    trace();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = white;
    ctx.stroke();
  });
}

const FIRST_CLUMP = 1;
const FIRST_CRYSTAL = 3;

/** Anything snow can settle on. */
interface Surface {
  catches(x: number, before: number, after: number, amount: number, spread: number): boolean;
  /** Asks for a flake when one is due, and says where it should land. */
  aim(dt: number): Aim | null;
  /** That place on screen now. */
  spotAt(spot: number): { x: number; y: number };
  take(aim: Aim): void;
}

/** A flake on its way to a bare spot. Its place is worked out backwards from
 * where it will land, so it always arrives, however the card moves. */
interface Builder {
  flake: Flake;
  on: Surface;
  aim: Aim;
  /** Seconds until it lands. */
  left: number;
  /** Sideways lean of its path, from the wind when it set out. */
  lean: number;
  /** Height of its landing place last frame. */
  at: number;
}

const LANDING: Record<Kind, [amount: number, spread: number]> = {
  dust: [0.28, 2.6],
  speck: [0.6, 3.4],
  clump: [1.1, 4.4],
  crystal: [1.5, 5],
};

class Field {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private resize: ResizeObserver | null = null;
  private w = 0;
  private h = 0;
  private ratio = 1;
  private flakes: Flake[] = [];
  private balls: FallingBall[] = [];
  /** Powder in the air from the last gust. */
  private powder: Flake[] = [];
  private builders: Builder[] = [];
  readonly wind = new Wind();
  private sprites: HTMLCanvasElement[] = [];
  private spritesLight: boolean | null = null;

  mount(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.fit();
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(canvas);
  }

  unmount(canvas: HTMLCanvasElement) {
    // The next page's canvas may already have taken over.
    if (this.canvas !== canvas) return;
    this.resize?.disconnect();
    this.canvas = this.ctx = null;
    this.balls = [];
    this.builders = [];
  }

  get mounted() {
    return this.canvas !== null;
  }

  get busy() {
    return this.balls.length > 0;
  }

  drop(ball: FallingBall) {
    if (this.canvas) this.balls.push(ball);
  }

  private fit() {
    if (!this.canvas) return;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.ratio = pixelRatio();
    const pw = Math.round(w * this.ratio);
    const ph = Math.round(h * this.ratio);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    if (this.flakes.length && this.w) for (const f of this.flakes) f.x *= w / this.w;
    this.w = w;
    this.h = h;
    // Mostly powder a pixel or two wide, so the count can be generous while
    // the page behind stays easy to read.
    const count = w < 640 ? 48 : clamp(Math.round((w * h) / 8200), 64, 165);
    const first = this.flakes.length === 0;
    while (this.flakes.length < count) this.flakes.push(this.makeFlake(first));
    this.flakes.length = count;
  }

  private makeFlake(first: boolean): Flake {
    const roll = Math.random();
    const kind: Kind =
      roll < 0.6 ? "dust" : roll < 0.82 ? "speck" : roll < 0.89 ? "clump" : "crystal";
    // Two sizes of crystal: mostly small, now and then one close by.
    const size = {
      dust: rand(1.7, 3.2),
      speck: rand(3.2, 5.6),
      clump: rand(4.5, 7.5),
      crystal: Math.random() < 0.65 ? rand(7, 10.5) : rand(11, 16),
    }[kind];
    const near = kind === "crystal" || kind === "clump";
    // With wind about, some arrive over the side of the screen it blows from.
    const blown = !first && Math.abs(this.wind.now) > 40 && Math.random() < 0.45;
    return {
      kind,
      x: blown ? (this.wind.now > 0 ? -16 : this.w + 16) : rand(0, this.w),
      y: first ? rand(0, this.h) : blown ? rand(0, this.h * 0.75) : rand(-60, -10),
      size,
      speed: near ? rand(30, 54) : 11 + size * rand(3, 5),
      sway: near ? rand(8, 22) : rand(4, 12),
      swayRate: rand(0.35, 0.95),
      phase: rand(0, Math.PI * 2),
      spin: near ? rand(-0.6, 0.6) : 0,
      angle: near ? rand(0, Math.PI) : 0,
      alpha: { dust: rand(0.5, 0.85), speck: rand(0.45, 0.8), clump: 0.8, crystal: rand(0.7, 0.9) }[
        kind
      ],
      sprite:
        kind === "crystal"
          ? FIRST_CRYSTAL + Math.floor(rand(0, CRYSTALS.length))
          : kind === "clump"
            ? FIRST_CLUMP + Math.floor(rand(0, 2))
            : 0,
      drift: { dust: rand(0.75, 1.15), speck: rand(0.5, 0.85), clump: 0.7, crystal: rand(0.6, 1) }[
        kind
      ],
      wait: first ? rand(0, 2.5) : 0,
      shown: first ? 0 : 1,
      life: Infinity,
      px: 0,
    };
  }

  /** Sends flakes to wherever snow is still building. */
  private build(dt: number, surfaces: Surface[]) {
    const most = this.w < 640 ? 30 : 80;
    for (const on of surfaces) {
      if (this.builders.length >= most) break;
      const aim = on.aim(dt);
      if (!aim) continue;
      const flake = this.makeFlake(false);
      flake.speed = rand(48, 84);
      flake.shown = 0;
      flake.sway = Math.min(flake.sway, 9);
      flake.size = Math.min(flake.size, 11);
      this.builders.push({
        flake,
        on,
        aim,
        left: rand(90, 210) / flake.speed,
        lean: clamp(this.wind.now * 0.5, -60, 60) + rand(-9, 9),
        at: on.spotAt(aim.spot).y,
      });
    }
    this.builders = this.builders.filter((b) => {
      const { flake: f } = b;
      const { x, y } = b.on.spotAt(b.aim.spot);
      b.left -= dt;
      f.phase += f.swayRate * dt;
      f.angle += f.spin * dt;
      f.shown = Math.min(1, f.shown + dt / 0.6);
      if (Math.abs(y - b.at) > 2.5) {
        // The page is scrolling: let it go rather than drag it along.
        this.powder.push({ ...f, x: this.flakeX(f), sway: 0, life: 0.8 });
        return false;
      }
      b.at = y;
      if (b.left <= 0) {
        b.on.take(b.aim);
        return false;
      }
      // The sway dies away as it comes in to land.
      f.x = x - b.lean * b.left - Math.sin(f.phase) * f.sway * (1 - Math.min(1, b.left));
      f.y = y - f.speed * b.left;
      return true;
    });
  }

  /** Fine powder lifted off a drift by a gust. */
  blow(x: number, y: number) {
    if (this.powder.length > 60) return;
    for (let k = 0; k < 3; k++) {
      this.powder.push({
        ...this.makeFlake(false),
        kind: "dust",
        sprite: 0,
        x: x + rand(-5, 5),
        y: y - rand(0, 3),
        size: rand(1.4, 2.8),
        speed: rand(-22, 8),
        sway: rand(1, 4),
        spin: 0,
        angle: 0,
        alpha: rand(0.5, 0.9),
        drift: rand(0.8, 1.3),
        life: rand(0.8, 1.7),
      });
    }
  }

  private paintSprites() {
    const light = isLight();
    if (light === this.spritesLight) return;
    this.spritesLight = light;
    this.sprites = [
      makeSpeck(light),
      makeClump(light, 0),
      makeClump(light, 1),
      ...CRYSTALS.map((c) => makeCrystal(light, c)),
    ];
  }

  private erase(x: number, y: number, r: number) {
    this.ctx?.clearRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4);
  }

  step(dt: number, surfaces: Surface[]) {
    const { ctx } = this;
    if (!ctx) return;
    this.paintSprites();
    this.wind.step(dt);
    const wind = this.wind.now;
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    // Clear only where something was drawn, not the whole screen.
    for (const f of this.flakes) this.erase(f.px, f.y, f.size);
    for (const f of this.powder) this.erase(f.px, f.y, f.size);
    for (const { flake: f } of this.builders) this.erase(f.px, f.y, f.size);
    for (const b of this.balls) this.erase(b.x, b.y, b.r * 1.1);
    this.build(dt, surfaces);

    const move = (f: Flake) => {
      f.y += f.speed * (1 + this.wind.gust * 0.35) * dt;
      f.x += wind * f.drift * dt;
      f.phase += f.swayRate * dt;
      f.angle += (f.spin + (f.spin && (wind / 90) * 0.8)) * dt;
    };

    for (let k = 0; k < this.flakes.length; k++) {
      const f = this.flakes[k];
      if (f.wait > 0) {
        f.wait -= dt;
        continue;
      }
      f.shown = Math.min(1, f.shown + dt / 1.4);
      const before = f.y;
      move(f);
      const x = this.flakeX(f);
      const blownOff = wind > 0 ? f.x > this.w + 24 : f.x < -24;
      const [amount, spread] = LANDING[f.kind];
      if (
        blownOff ||
        f.y > this.h + 12 ||
        surfaces.some((s) => s.catches(x, before, f.y, amount, spread))
      ) {
        this.flakes[k] = this.makeFlake(false);
      }
    }
    for (const f of this.powder) {
      move(f);
      f.life -= dt;
    }
    this.powder = this.powder.filter((f) => f.life > 0);

    this.balls = this.balls.filter((b) => {
      const before = b.y + b.r;
      b.vy += GRAVITY * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += (b.vx / b.r) * dt;
      if (
        surfaces.some(
          (s) => s !== b.from && s.catches(b.x, before, b.y + b.r, b.r * 0.6, b.r * 1.2),
        )
      ) {
        return false;
      }
      return b.y - b.r < this.h;
    });

    for (const f of this.flakes) if (f.wait <= 0) this.paint(ctx, f, f.alpha * f.shown);
    for (const f of this.powder) this.paint(ctx, f, f.alpha * Math.min(1, f.life / 0.5));
    for (const { flake: f } of this.builders) this.paint(ctx, f, f.alpha * f.shown);
    ctx.globalAlpha = 1;
    for (const b of this.balls) drawBall(ctx, b);
  }

  private paint(ctx: CanvasRenderingContext2D, f: Flake, alpha: number) {
    const x = (f.px = this.flakeX(f));
    const { size } = f;
    ctx.globalAlpha = alpha;
    if (f.angle) {
      ctx.save();
      ctx.translate(x, f.y);
      ctx.rotate(f.angle);
      ctx.drawImage(this.sprites[f.sprite], -size / 2, -size / 2, size, size);
      ctx.restore();
    } else {
      ctx.drawImage(this.sprites[f.sprite], x - size / 2, f.y - size / 2, size, size);
    }
  }

  private flakeX(f: Flake) {
    return f.x + Math.sin(f.phase) * f.sway;
  }
}

const field = new Field();

/* ── The Christmas tree ─────────────────────────────────────────────────── */

export interface Bough {
  /** Points along the branch, left to right, in the artwork's own units. */
  points: { x: number; y: number }[];
  /** Depth of the snow in the same units. */
  depth: number;
  /** An even bank that thins out to both sides: the ground, not a branch. */
  bank?: boolean;
}

interface TreeRun extends Run {
  depth: number;
  growth: Growth;
}

/** A light covering along the open part of each bough. Flakes settle on it
 * and gusts dust it off, like the drifts, but there is nothing to grab: the
 * ornaments underneath are what the tree is for. */
class Tree implements Surface {
  private readonly canvas = document.createElement("canvas");
  private readonly ctx = this.canvas.getContext("2d")!;
  private readonly seed = Math.random() * 100;
  private readonly resize: ResizeObserver;
  private runs: TreeRun[] = [];
  private w = 0;
  private boxH = 0;
  private rect = { left: 0, top: 0 };
  private sinceDraw = 1;
  private visible = false;
  private turn = 0;
  /** Whether it has been on screen (see Cap). */
  private met = false;

  constructor(
    private readonly root: HTMLElement,
    private readonly boughs: Bough[],
    private readonly artWidth: number,
  ) {
    this.canvas.className = "snow-tree-canvas";
    root.append(this.canvas);
    this.layout();
    this.resize = new ResizeObserver(() => {
      if (root.offsetWidth !== this.w || root.offsetHeight !== this.boxH) this.layout();
    });
    this.resize.observe(root);
  }

  destroy() {
    this.resize.disconnect();
    this.canvas.remove();
  }

  get shown() {
    return this.visible;
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    if (!visible) {
      this.canvas.width = 1;
      return;
    }
    this.measure();
    this.draw();
  }

  private layout() {
    this.w = this.root.offsetWidth;
    this.boxH = this.root.offsetHeight;
    const had = this.runs.map((run) => run.growth.fill());
    const k = this.w / this.artWidth;
    const n = Math.ceil(this.w / STEP) + 1;
    this.runs = this.boughs.map(({ points, depth: artDepth, bank }, which) => {
      const depth = artDepth * k;
      const a = Math.ceil((points[0].x * k) / STEP);
      const b = Math.floor((points[points.length - 1].x * k) / STEP);
      const edge = new Float32Array(n);
      const full = new Float32Array(n);
      const lip = new Float32Array(n);
      let at = 0;
      for (let i = a; i <= b; i++) {
        const x = i * STEP;
        while (at < points.length - 2 && points[at + 1].x * k < x) at++;
        const p = points[at];
        const q = points[at + 1];
        const t = clamp((x / k - p.x) / (q.x - p.x || 1), 0, 1);
        edge[i] = (p.y + (q.y - p.y) * t) * k;
      }
      const round = bank ? ((b - a) * STEP) / 2 : Math.min(12, (b - a) * STEP * 0.4);
      for (let i = a; i <= b; i++) {
        const t = Math.min(1, (Math.min(i - a, b - i) * STEP) / round);
        const taper = Math.sqrt(t * (2 - t));
        const slope = Math.abs(edge[Math.min(i + 1, b)] - edge[i]) / STEP;
        const x = i * STEP;
        const wave = bank
          ? 0.85 + 0.3 * noise(x / 46, this.seed)
          : 0.55 + 0.75 * noise(x / 13, this.seed + which * 9);
        // Depth is measured across the branch, so a steep one needs more height.
        full[i] = depth * taper * wave * Math.min(1.7, Math.hypot(1, slope));
        lip[i] = bank
          ? depth * taper * 0.3
          : depth * taper * (0.15 + 0.55 * noise(x / 9, this.seed + 40 + which * 9));
      }
      const run = { a, b, edge, lip, h: new Float32Array(n) };
      return Object.assign(run, { depth, growth: new Growth(run, full, this.seed + which) });
    });
    this.runs.forEach(({ growth }, i) => growth.atLeast(() => had[i] ?? 0));
    this.measure();
    this.draw();
  }

  measure() {
    const r = this.root.getBoundingClientRect();
    this.rect.left = r.left;
    this.rect.top = r.top;
  }

  catches(x: number, before: number, after: number, amount: number, spread: number) {
    const lx = x - this.rect.left;
    if (lx < 0 || lx > this.w) return false;
    const i = Math.round(lx / STEP);
    for (const run of this.runs) {
      if (i < run.a || i > run.b) continue;
      const y = this.rect.top + run.edge[i] - run.h[i];
      if (before > y + 1 || after < y) continue;
      run.growth.add(lx, amount * 0.8, spread);
      return true;
    }
    return false;
  }

  lift(): { x: number; y: number } | null {
    const run = this.runs[Math.floor(rand(0, this.runs.length))];
    if (!run || run.b <= run.a) return null;
    const i = Math.round(rand(run.a, run.b));
    if (run.h[i] < 1.5) return null;
    return { x: this.rect.left + i * STEP, y: this.rect.top + run.edge[i] - run.h[i] };
  }

  /** The boughs take turns; a spot is the bough and the column in one number. */
  aim(dt: number): Aim | null {
    if (!this.visible) return null;
    this.turn = (this.turn + 1) % this.runs.length;
    const { edge, a, growth } = this.runs[this.turn];
    const y = this.rect.top + edge[a];
    if (y < 0 || y > innerHeight) return null;
    const aim = growth.next(dt * this.runs.length);
    return aim && { ...aim, spot: this.turn * 10000 + aim.spot };
  }

  spotAt(spot: number) {
    const run = this.runs[Math.floor(spot / 10000)];
    const i = clamp(spot % 10000, run.a, run.b);
    return { x: this.rect.left + i * STEP, y: this.rect.top + run.edge[i] - run.h[i] };
  }

  take({ spot, amount, spread }: Aim) {
    this.runs[Math.floor(spot / 10000)].growth.add((spot % 10000) * STEP, amount, spread);
  }

  step(dt: number) {
    this.sinceDraw += dt;
    this.met ||= this.visible && this.rect.top < innerHeight && this.rect.top + this.boxH > 0;
    let easing = false;
    for (const { growth } of this.runs) {
      if (!field.mounted) growth.atLeast(() => REST_FILL);
      else if (!this.met) growth.unseen();
      growth.step(dt);
      easing ||= growth.easing;
    }
    // A large canvas gaining a fraction of a pixel at a time: 12 a second is
    // as smooth to the eye as 60, and far lighter on a phone.
    if (this.sinceDraw > (easing ? 0.08 : 0.3)) this.draw();
  }

  private draw() {
    if (!this.visible || this.w === 0) return;
    this.sinceDraw = 0;
    const { ctx } = this;
    const ratio = pixelRatio();
    const pw = Math.round(this.w * ratio);
    const ph = Math.round(this.boxH * ratio);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, this.w, this.boxH);
    // The band behind the tree is dark in both themes.
    for (const run of this.runs) if (run.b - run.a > 2) paintDrift(ctx, run, run.depth, false);
  }
}

/* ── Every card on the page ─────────────────────────────────────────────── */

const CARD_SELECTOR = [
  ".premium-card",
  ".glass",
  ".glass-strong",
  '[class*="rounded-2xl"]',
  '[class*="rounded-3xl"]',
  '[class*="rounded-4xl"]',
  '[class*="rounded-[2rem]"]',
  '[class*="rounded-[1.75rem]"]',
].join(",");

/** Finds the cards in the page and lays a drift on each, in one layer above
 * the content. Cards clip their own contents, so the snow cannot live inside
 * them; and doing it here, rather than card by card in every page, means a
 * page added later has its snow without anyone remembering to add it. */
class Cover {
  private readonly cards = new Map<HTMLElement, { root: HTMLElement; cap: Cap; still: number }>();
  private readonly changes: MutationObserver;
  private readonly size: ResizeObserver;
  private timer = 0;

  constructor(
    private readonly layer: HTMLElement,
    private readonly page: HTMLElement,
  ) {
    this.scan();
    // Sections that load late, filters, opened answers.
    this.changes = new MutationObserver(() => this.soon());
    this.changes.observe(page, { childList: true, subtree: true });
    this.size = new ResizeObserver(() => {
      this.place(true);
      this.soon();
    });
    this.size.observe(page);
  }

  destroy() {
    clearTimeout(this.timer);
    this.changes.disconnect();
    this.size.disconnect();
    for (const host of [...this.cards.keys()]) this.remove(host);
  }

  private soon() {
    if (this.timer) return;
    this.timer = window.setTimeout(() => {
      this.timer = 0;
      this.scan();
    }, 200);
  }

  private isCard(el: HTMLElement) {
    if (el.offsetWidth < 130 || el.offsetHeight < 52) return false;
    if (el.closest("[data-no-snow], .promo-band, .snow-layer, button, label, pre, table")) {
      // A card that is itself one big button still counts.
      if (
        !el.matches("button, label") ||
        el.parentElement?.closest("[data-no-snow], .promo-band")
      ) {
        return false;
      }
    }
    if (el.matches("input, textarea, select, img, video, canvas, svg, iframe")) return false;
    // Already has its own.
    if (el.nextElementSibling?.classList.contains("snow-cap")) return false;
    for (const child of Array.from(el.children)) {
      if (child.classList.contains("snow-cap")) return false;
    }
    const style = getComputedStyle(el);
    if (style.position === "fixed" || style.position === "sticky") return false;
    // Glows behind the content, and photos hung at an angle, are not cards.
    if (!el.childElementCount && !el.textContent?.trim()) return false;
    if (style.pointerEvents === "none") return false;
    if (style.rotate !== "none" && style.rotate !== "0deg") return false;
    const filled =
      style.backgroundImage !== "none" ||
      !/^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor) ||
      parseFloat(style.borderTopWidth) > 0;
    return filled || !!el.querySelector(":scope > img, :scope > picture");
  }

  private scan() {
    const found = new Set<HTMLElement>();
    for (const el of Array.from(this.page.querySelectorAll<HTMLElement>(CARD_SELECTOR))) {
      // Outermost only: snow on a panel, not on every box within it.
      let inside = false;
      for (let up = el.parentElement; up && up !== this.page; up = up.parentElement) {
        if (found.has(up)) {
          inside = true;
          break;
        }
      }
      // A card already found stays one, whatever a hover or a reveal is doing to it.
      if (!inside && (this.cards.has(el) || this.isCard(el))) found.add(el);
    }
    for (const host of [...this.cards.keys()]) if (!found.has(host)) this.remove(host);
    for (const host of found) if (!this.cards.has(host)) this.add(host);
  }

  private add(host: HTMLElement) {
    const root = document.createElement("span");
    root.className = "snow-cap snow-cap-placed";
    this.layer.append(root);
    this.position(host, root);
    const cap = new Cap(root, { host, shake: false });
    caps.add(cap);
    capOf.set(root, cap);
    observer?.observe(root);
    this.cards.set(host, { root, cap, still: 0 });
  }

  private remove(host: HTMLElement) {
    const card = this.cards.get(host);
    if (!card) return;
    observer?.unobserve(card.root);
    caps.delete(card.cap);
    if (held?.cap === card.cap) held = null;
    card.cap.destroy();
    card.root.remove();
    this.cards.delete(host);
  }

  /** Lines a drift up with its card. Returns whether it had to move. */
  private position(host: HTMLElement, root: HTMLElement) {
    const at = host.getBoundingClientRect();
    const from = this.layer.getBoundingClientRect();
    const left = at.left - from.left;
    const top = at.top - from.top;
    const block = host.closest<HTMLElement>("[data-reveal]");
    const seen =
      at.width > 0 &&
      Number(getComputedStyle(host).opacity) > 0.85 &&
      (!block || Number(getComputedStyle(block).opacity) > 0.85);
    root.style.opacity = seen ? "1" : "0";
    const s = root.style;
    const moved =
      Math.abs((parseFloat(s.left) || 0) - left) > 0.2 ||
      Math.abs((parseFloat(s.top) || 0) - top) > 0.2;
    if (moved || !s.left) {
      s.left = `${left}px`;
      s.top = `${top}px`;
    }
    if (root.offsetWidth !== Math.round(at.width) || root.offsetHeight !== Math.round(at.height)) {
      s.width = `${Math.round(at.width)}px`;
      s.height = `${Math.round(at.height)}px`;
    }
    return moved || !seen;
  }

  /** Called every frame; cards at rest are only looked at now and then. */
  place(all: boolean) {
    for (const [host, card] of this.cards) {
      if (!host.isConnected) continue;
      if (!all && !(card.cap.visible && card.still < 12)) continue;
      if (this.position(host, card.root)) {
        card.still = 0;
        if (card.cap.visible) card.cap.measure();
      } else card.still++;
    }
  }
}

/* ── The shared loop and pointer handling ───────────────────────────────── */

const caps = new Set<Cap>();
const capOf = new WeakMap<Element, Cap>();
let raf = 0;
let last = 0;
let tick = 0;
let scrolledAt = -1;
const trees = new Set<Tree>();
const treeOf = new WeakMap<Element, Tree>();
let cover: Cover | null = null;

/** Running average of what a frame takes to draw, in ms. */
let cost = 0;

function frame(now: number) {
  raf = requestAnimationFrame(frame);
  const elapsed = now - last;
  let busy = field.busy;
  for (const cap of caps) if (cap.busy) busy = true;
  if (!busy && elapsed < (cost > 5 ? EASY_FRAME_MS : FRAME_MS) - 3) return;
  const began = performance.now();
  last = now;
  const dt = Math.min(0.05, elapsed / 1000);
  if (dt <= 0) return;
  tick++;
  const scrolled = window.scrollY !== scrolledAt;
  scrolledAt = window.scrollY;
  // Cards at rest are checked a few times a second; moving ones every frame.
  if (field.mounted) snowed += dt;
  cover?.place(tick % 20 === 0);
  const visible: Cap[] = [];
  for (const cap of caps) if (cap.visible) visible.push(cap);
  const lit: Tree[] = [];
  for (const tree of trees) if (tree.shown) lit.push(tree);
  // Read every position first, then draw.
  for (const cap of visible) if (scrolled || cap.busy || tick % 16 === 0) cap.measure();
  for (const tree of lit) if (scrolled || tick % 16 === 0) tree.measure();
  for (const cap of visible) cap.step(dt);
  for (const tree of lit) tree.step(dt);
  // At the height of a gust, powder streams off whatever it crosses.
  const { gust } = field.wind;
  if (gust > 0.45 && Math.random() < gust * dt * 16) {
    const sources = [...visible, ...lit];
    const from = sources[Math.floor(rand(0, sources.length))]?.lift();
    if (from) field.blow(from.x, from.y);
  }
  field.step(dt, [...visible, ...lit]);
  cost += (performance.now() - began - cost) * 0.05;
}

const seen = () =>
  new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        capOf.get(e.target)?.setVisible(e.isIntersecting);
        treeOf.get(e.target)?.setVisible(e.isIntersecting);
      }
    },
    // Well ahead, so a fast scroll never arrives at bare cards.
    { rootMargin: "500px 0px" },
  );
let observer: IntersectionObserver | null = null;
let themes: MutationObserver | null = null;

let held: { cap: Cap; id: number } | null = null;
/** Set while a press that began on snow could still turn into a click. */
let swallowClick = false;

function snowUnder(e: PointerEvent): Cap | null {
  if (!(e.target instanceof Element)) return null;
  for (const cap of caps) {
    if (cap.strip === e.target) return cap;
    // Some browsers report presses inside a <button> as the button itself.
    if (cap.host === e.target && cap.host.tagName === "BUTTON" && cap.hits(e.clientX, e.clientY)) {
      return cap;
    }
  }
  return null;
}

function hostUnder(e: Event): Cap | null {
  if (!(e.target instanceof Element)) return null;
  for (const cap of caps) if (cap.shakes && cap.host.contains(e.target)) return cap;
  return null;
}

function onDown(e: PointerEvent) {
  swallowClick = false;
  // Snow at rest, for visitors who prefer less motion: nothing to play with.
  if (!field.mounted) return;
  const cap = e.button === 0 && e.isPrimary ? snowUnder(e) : null;
  if (!cap) {
    if (e.button === 0 && e.pointerType === "mouse") hostUnder(e)?.shake();
    return;
  }
  // Nothing under the snow should know it was pressed.
  e.preventDefault();
  e.stopImmediatePropagation();
  held?.cap.release();
  held = { cap, id: e.pointerId };
  swallowClick = true;
  cap.strip.setPointerCapture(e.pointerId);
  cap.host.setAttribute("data-snow-held", "");
  cap.grab(e.clientX);
  document.documentElement.classList.add("snow-rolling");
}

function onMove(e: PointerEvent) {
  if (held?.id === e.pointerId) held.cap.drag(e.clientX);
}

function onUp(e: PointerEvent) {
  if (held?.id !== e.pointerId) return;
  held.cap.release();
  held.cap.host.removeAttribute("data-snow-held");
  held = null;
  document.documentElement.classList.remove("snow-rolling");
  // The click, if there is one, follows straight away.
  setTimeout(() => (swallowClick = false), 60);
}

function onClick(e: MouseEvent) {
  // A keyboard press arrives as a click with no detail; never swallow that.
  if (swallowClick && e.detail > 0) {
    swallowClick = false;
    e.preventDefault();
    e.stopImmediatePropagation();
    return;
  }
  if (field.mounted) hostUnder(e)?.shake();
}

/** Mouse presses and native link dragging that start on the snow. */
function onNative(e: Event) {
  const onSnow = e.target instanceof Element && e.target.classList.contains("snow-cap-strip");
  if (!held && !onSnow) return;
  if (e.cancelable && e.type !== "touchstart") e.preventDefault();
  if (onSnow) e.stopImmediatePropagation();
}

const NATIVE = ["mousedown", "mouseup", "dragstart", "contextmenu", "touchstart"] as const;

function onVisibility() {
  if (document.hidden) stop();
  else start();
}

function start() {
  if (raf || document.hidden || (!field.mounted && caps.size === 0)) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
}

let users = 0;

/** Listeners live exactly as long as something snowy is on the page. */
function wake() {
  if (users++ === 0) {
    observer = seen();
    themes = new MutationObserver(() => caps.forEach((cap) => cap.draw()));
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("click", onClick, true);
    for (const type of NATIVE) {
      window.addEventListener(type, onNative, { capture: true, passive: type === "touchstart" });
    }
    document.addEventListener("visibilitychange", onVisibility);
  }
  start();
}

function rest() {
  if (--users > 0) return;
  stop();
  held = null;
  document.documentElement.classList.remove("snow-rolling");
  observer?.disconnect();
  themes?.disconnect();
  window.removeEventListener("pointerdown", onDown, true);
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("pointerup", onUp, true);
  window.removeEventListener("pointercancel", onUp, true);
  window.removeEventListener("click", onClick, true);
  for (const type of NATIVE) window.removeEventListener(type, onNative, true);
  document.removeEventListener("visibilitychange", onVisibility);
}

export const snowEngine = {
  /** Falling snow on the page's full-screen canvas. */
  fall(canvas: HTMLCanvasElement): () => void {
    field.mount(canvas);
    document.documentElement.classList.add("snow-moving");
    wake();
    return () => {
      field.unmount(canvas);
      document.documentElement.classList.remove("snow-moving");
      rest();
    };
  },
  /** Drifts on every card in the page, kept in one layer above it. */
  cover(layer: HTMLElement, page: HTMLElement): () => void {
    wake();
    const mine = new Cover(layer, page);
    cover = mine;
    return () => {
      mine.destroy();
      if (cover === mine) cover = null;
      rest();
    };
  },
  /** A light covering on the Christmas tree. */
  frost(root: HTMLElement, boughs: Bough[], artWidth: number): () => void {
    wake();
    const tree = new Tree(root, boughs, artWidth);
    trees.add(tree);
    treeOf.set(root, tree);
    observer?.observe(root);
    return () => {
      observer?.unobserve(root);
      trees.delete(tree);
      tree.destroy();
      rest();
    };
  },
  /** A drift along the top edge of a button or card. */
  settle(root: HTMLElement, options: CapOptions): () => void {
    wake();
    const cap = new Cap(root, options);
    caps.add(cap);
    capOf.set(root, cap);
    observer?.observe(root);
    return () => {
      observer?.unobserve(root);
      caps.delete(cap);
      if (held?.cap === cap) held = null;
      cap.destroy();
      rest();
    };
  },
};

export type SnowEngine = typeof snowEngine;
