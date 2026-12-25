/** The holiday snow itself: falling flakes, drifts that settle on buttons and
 * cards, and the snowball you can roll along them. Plain canvas, one shared
 * animation loop, no React. Loaded on demand by lib/snow/store.ts. */

const FRAME_MS = 1000 / 30;
const STEP = 2; // px between drift columns
const START_FILL = 0.45;
const BUILD_S = 55; // time constant of the slow build-up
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
  private a = 0;
  private b = -1;
  private edge = new Float32Array(0); // y of the element's top edge
  private full = new Float32Array(0); // settled depth
  private lip = new Float32Array(0); // how far the snow hangs over the edge
  private h = new Float32Array(0); // current depth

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
    this.host = ((o.outside ? root.previousElementSibling : root.parentElement) ??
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
    if (!o.outside) {
      // An absolute child is placed from inside the border; step back over it.
      const border = parseFloat(getComputedStyle(this.host).borderTopWidth) || 0;
      root.style.inset = `${-(border + this.outset)}px`;
    }
    this.layout();
    this.resize = new ResizeObserver(() => {
      if (root.offsetWidth !== this.w || root.offsetHeight !== this.boxH) this.layout();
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
      this.h[i] = this.full[i] * (oldFill ?? START_FILL);
    }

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
    if (this.canvas.width > 1) this.canvas.width = 1;
    this.dirty = true;
    this.measure();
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

  /** Snow arriving from above. */
  land(clientX: number, amount: number, spread: number) {
    this.pile(this.toLocalX(clientX), amount, spread);
  }

  private pile(x: number, amount: number, spread: number) {
    const from = Math.max(this.a, Math.floor((x - spread * 3) / STEP));
    const to = Math.min(this.b, Math.ceil((x + spread * 3) / STEP));
    for (let i = from; i <= to; i++) {
      const d = (i * STEP - x) / spread;
      const room = this.full[i] * 1.35;
      this.h[i] = Math.max(this.h[i], Math.min(room, this.h[i] + amount * Math.exp((-d * d) / 2)));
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
    } else this.measure();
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
    const build = 1 - Math.exp(-dt / BUILD_S);
    const settle = 1 - Math.exp(-dt / SETTLE_S);
    let previous = this.h[this.a];
    for (let i = this.a + 1; i < this.b; i++) {
      const h = this.h[i];
      const gap = this.full[i] - h;
      // Loose snow slumps: soften anything steeper than its neighbours.
      const slump = (previous + this.h[i + 1] - 2 * h) * Math.min(0.2, dt * 0.9);
      previous = h;
      this.h[i] = Math.max(0, h + gap * (gap > 0 ? build : settle) + slump);
    }
    // The build-up is far too slow to need redrawing every frame.
    if (this.dirty || this.busy || this.sinceDraw > 0.3) this.draw();
  }

  /** One smooth line through the columns. */
  private trace(y: (i: number) => number, reverse = false) {
    const { ctx } = this;
    const count = this.b - this.a;
    const at = (k: number) => (reverse ? this.b - k : this.a + k);
    for (let k = 0; k < count; k++) {
      const i = at(k);
      const j = at(k + 1);
      ctx.quadraticCurveTo(i * STEP, y(i), ((i + j) / 2) * STEP, (y(i) + y(j)) / 2);
    }
    ctx.lineTo(at(count) * STEP, y(at(count)));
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

    const depth = this.full[(this.a + this.b) >> 1] || 1;
    const top = (i: number) => this.edge[i] - this.h[i];
    const hang = (i: number) => this.edge[i] + this.lip[i] * clamp((this.h[i] / depth) * 1.5, 0, 1);
    const x0 = this.a * STEP;
    const x1 = this.b * STEP;
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(x0, hang(this.a));
      this.trace(top);
      ctx.lineTo(x1, hang(this.b));
      this.trace(hang, true);
      ctx.closePath();
    };

    // Soft shadow on the face of the button or card.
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
      ctx.moveTo(x1, hang(this.b));
      this.trace(hang, true);
      ctx.strokeStyle = `rgba(${shade},${alpha})`;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.restore();

    // Thin blue-grey line along the top, so white snow still reads on white.
    ctx.beginPath();
    ctx.moveTo(x0, hang(this.a));
    this.trace(top);
    ctx.strokeStyle = light ? "rgba(112,136,168,0.62)" : "rgba(150,172,202,0.4)";
    ctx.lineWidth = 0.8;
    ctx.stroke();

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

interface Flake {
  near: boolean;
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
  /** Seconds until it starts to appear; only the first flakes wait. */
  wait: number;
  shown: number;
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

/** Six arms, each with paired branches; `kind` changes their reach. */
function makeCrystal(light: boolean, kind: number) {
  const branches = [
    [
      [0.42, 0.3],
      [0.68, 0.22],
    ],
    [
      [0.55, 0.34],
      [0.8, 0.14],
    ],
    [
      [0.34, 0.2],
      [0.56, 0.28],
      [0.78, 0.16],
    ],
  ][kind];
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
      }
    };
    ctx.lineCap = ctx.lineJoin = "round";
    trace();
    ctx.strokeStyle = light ? "rgba(104,131,168,0.9)" : "rgba(128,152,186,0.55)";
    ctx.lineWidth = 6.6;
    ctx.stroke();
    trace();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.4;
    ctx.stroke();
  });
}

class Field {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private resize: ResizeObserver | null = null;
  private w = 0;
  private h = 0;
  private ratio = 1;
  private flakes: Flake[] = [];
  private balls: FallingBall[] = [];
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
    // About 26 on a phone, rising to 80 on a desktop.
    const count = w < 640 ? 26 : clamp(Math.round((w * h) / 15500), 32, 80);
    const first = this.flakes.length === 0;
    while (this.flakes.length < count) this.flakes.push(this.makeFlake(first));
    this.flakes.length = count;
  }

  private makeFlake(first: boolean): Flake {
    // A few near crystals among many far specks.
    const near = Math.random() < 0.2;
    const size = near ? rand(11, 17) : rand(3.4, 7);
    return {
      near,
      x: rand(0, this.w),
      y: first ? rand(0, this.h) : rand(-60, -10),
      size,
      speed: near ? rand(38, 60) : 11 + size * rand(2.6, 3.6),
      sway: near ? rand(10, 24) : rand(5, 13),
      swayRate: rand(0.35, 0.85),
      phase: rand(0, Math.PI * 2),
      spin: near ? rand(-0.5, 0.5) : 0,
      angle: rand(0, Math.PI),
      alpha: near ? rand(0.7, 0.9) : 0.38 + (size / 7) * 0.44,
      sprite: near ? 1 + Math.floor(rand(0, 3)) : 0,
      wait: first ? rand(0, 2.5) : 0,
      shown: first ? 0 : 1,
    };
  }

  private paintSprites() {
    const light = isLight();
    if (light === this.spritesLight) return;
    this.spritesLight = light;
    this.sprites = [makeSpeck(light), ...[0, 1, 2].map((k) => makeCrystal(light, k))];
  }

  private erase(x: number, y: number, r: number) {
    this.ctx?.clearRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4);
  }

  step(dt: number, caps: Cap[]) {
    const { ctx } = this;
    if (!ctx) return;
    this.paintSprites();
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    // Clear only where something was drawn, not the whole screen.
    for (const f of this.flakes) this.erase(this.flakeX(f), f.y, f.size);
    for (const b of this.balls) this.erase(b.x, b.y, b.r * 1.1);

    for (let k = 0; k < this.flakes.length; k++) {
      const f = this.flakes[k];
      if (f.wait > 0) {
        f.wait -= dt;
        continue;
      }
      f.shown = Math.min(1, f.shown + dt / 1.4);
      const before = f.y;
      f.y += f.speed * dt;
      f.phase += f.swayRate * dt;
      f.angle += f.spin * dt;
      const x = this.flakeX(f);
      let gone = f.y > this.h + 12;
      for (const cap of caps) {
        const surface = cap.surfaceAt(x);
        if (surface === null || before > surface + 1 || f.y < surface) continue;
        cap.land(x, f.near ? 1.6 : 0.7, f.near ? 5 : 3.4);
        gone = true;
        break;
      }
      if (gone) this.flakes[k] = this.makeFlake(false);
    }

    this.balls = this.balls.filter((b) => {
      const before = b.y + b.r;
      b.vy += GRAVITY * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += (b.vx / b.r) * dt;
      for (const cap of caps) {
        if (cap === b.from) continue;
        const surface = cap.surfaceAt(b.x);
        if (surface === null || before > surface + 1 || b.y + b.r < surface) continue;
        cap.land(b.x, b.r * 0.6, b.r * 1.2);
        return false;
      }
      return b.y - b.r < this.h;
    });

    for (const f of this.flakes) {
      if (f.wait > 0) continue;
      const x = this.flakeX(f);
      ctx.globalAlpha = f.alpha * f.shown;
      if (f.angle && f.near) {
        ctx.save();
        ctx.translate(x, f.y);
        ctx.rotate(f.angle);
        ctx.drawImage(this.sprites[f.sprite], -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      } else {
        ctx.drawImage(this.sprites[0], x - f.size / 2, f.y - f.size / 2, f.size, f.size);
      }
    }
    ctx.globalAlpha = 1;
    for (const b of this.balls) drawBall(ctx, b);
  }

  private flakeX(f: Flake) {
    return f.x + Math.sin(f.phase) * f.sway;
  }
}

const field = new Field();

/* ── The shared loop and pointer handling ───────────────────────────────── */

const caps = new Set<Cap>();
const capOf = new WeakMap<Element, Cap>();
let raf = 0;
let last = 0;
let tick = 0;
let scrolledAt = -1;

function frame(now: number) {
  raf = requestAnimationFrame(frame);
  const elapsed = now - last;
  let busy = field.busy;
  for (const cap of caps) if (cap.busy) busy = true;
  // 30 frames a second, except while a snowball or loose snow is moving.
  if (!busy && elapsed < FRAME_MS - 3) return;
  last = now;
  const dt = Math.min(0.05, elapsed / 1000);
  if (dt <= 0) return;
  tick++;
  const scrolled = window.scrollY !== scrolledAt;
  scrolledAt = window.scrollY;
  const visible: Cap[] = [];
  for (const cap of caps) if (cap.visible) visible.push(cap);
  // Read every position first, then draw.
  for (const cap of visible) if (scrolled || cap.busy || tick % 8 === 0) cap.measure();
  for (const cap of visible) cap.step(dt);
  field.step(dt, visible);
}

const seen = () =>
  new IntersectionObserver(
    (entries) => {
      for (const e of entries) capOf.get(e.target)?.setVisible(e.isIntersecting);
    },
    { rootMargin: "80px" },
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
  hostUnder(e)?.shake();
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
    wake();
    return () => {
      field.unmount(canvas);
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
