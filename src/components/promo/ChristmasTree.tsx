import { useEffect, useRef, type KeyboardEvent } from "react";
import { PROMO } from "@/lib/promo";
import { TreeSnow } from "@/components/snow/TreeSnow";
import spiderweb from "@/assets/spiderweb.svg";

/**
 * The band's visual: the offer, hung on a tree.
 *
 * The tree is drawn, not clipart, and it is drawn as a tree rather than a
 * diagram of one. The first pass here was a wireframe cone - strands fanning
 * from a hub, garlands tying them - and it read as a radar sweep with
 * baubles pinned to it. Three things fixed that:
 *
 *   form     five overlapping boughs with scalloped, drooping undersides,
 *            each lit from the upper left and darker than the one above it,
 *            so the tree has layers and a light source instead of an outline
 *   glass    the baubles are shaded spheres with a specular hit, a core
 *            shadow and a cast shadow, not filled circles
 *   light    a swag of warm bulbs across every bough, and a faceted star
 *            whose triangles alternate light and dark so it reads as metal
 *
 * The services are not a list beside a picture of a tree, they ARE the
 * ornaments, so the decoration carries the message instead of decorating it.
 *
 * Why the ornaments are HTML buttons over an aria-hidden SVG: real buttons
 * get the browser's own focus ring, tab order, Enter/Space and a thumb-sized
 * touch target for free. They are positioned in percentages of the artwork
 * box, so they track the drawing at every size with no measuring and no
 * resize listener. Arrow keys walk between them, the way a toolbar does.
 *
 * Motion: see TWINKLE below.
 */

/** The only looping motion in this section: a slow, uneven shimmer across
 * the bulbs and the star's halo. Opacity only, so it stays on the compositor;
 * paused whenever the tree is off screen; off entirely under reduced motion.
 * A Christmas tree that does not catch light reads as a drawing of one, which
 * is the whole reason this is here - but it is one constant, so set it false
 * for a dead-still tree and nothing else changes. */
const TWINKLE = true;

/* ── Geometry ─────────────────────────────────────────────────────────────
   One source of truth for the drawing, so the baubles in the HTML layer and
   the boughs in the SVG cannot drift apart. */
const BOX = { w: 440, h: 548 };
const CX = 220;

interface Tier {
  /** Crown of the bough. */
  top: number;
  /** Underside at the centre. */
  base: number;
  /** Half-width at the tips. */
  hw: number;
  /** Scallops along the underside. */
  n: number;
  /** How far each scallop sags below its chord. */
  droop: number;
  /** How far the tips hang below the centre. */
  dip: number;
  /** Where down the bough the string of lights crosses it. */
  swag: number;
}

/** Five boughs, each overlapping the crown of the one below. Widths grow
 * faster than heights, which is what keeps it a fir rather than a cone. */
const TIERS: Tier[] = [
  { top: 60, base: 158, hw: 48, n: 3, droop: 11, dip: 9, swag: 0.58 },
  { top: 120, base: 240, hw: 78, n: 4, droop: 13, dip: 11, swag: 0.6 },
  { top: 196, base: 320, hw: 106, n: 5, droop: 15, dip: 13, swag: 0.6 },
  { top: 274, base: 400, hw: 134, n: 6, droop: 17, dip: 15, swag: 0.6 },
  { top: 352, base: 480, hw: 164, n: 7, droop: 19, dip: 17, swag: 0.55 },
];

/** Lit face and shadowed underside per bough. Lower boughs sit further from
 * the light, so both ends of the ramp darken as the tree widens. */
const TIER_TONES = [
  ["#55bd8c", "#16553d"],
  ["#4bb081", "#134d37"],
  ["#41a276", "#114631"],
  ["#38946b", "#0e3e2b"],
  ["#2f8660", "#0b3626"],
];

/** Underside height across a bough: level at the centre, drooping toward the
 * tips the way a laden branch does. p runs 0 (left tip) to 1 (right tip). */
function edgeY(t: Tier, p: number) {
  return t.base + t.dip * Math.pow(Math.abs(2 * p - 1), 1.6);
}

const f = (n: number) => n.toFixed(1);

/** A bough: crown, a concave sweep to the left tip, a scalloped underside
 * across to the right tip, and back up to the crown. */
function tierPath(t: Tier) {
  const left = CX - t.hw;
  const span = t.hw * 2;
  const mid = t.top + (t.base - t.top) * 0.5;
  let d = `M${CX},${t.top} Q${f(CX - t.hw * 0.42)},${f(mid)} ${f(left)},${f(edgeY(t, 0))}`;
  for (let i = 0; i < t.n; i++) {
    const p0 = i / t.n;
    const p1 = (i + 1) / t.n;
    const x0 = left + span * p0;
    const x1 = left + span * p1;
    const y0 = edgeY(t, p0);
    const y1 = edgeY(t, p1);
    d += ` Q${f((x0 + x1) / 2)},${f((y0 + y1) / 2 + t.droop)} ${f(x1)},${f(y1)}`;
  }
  return `${d} Q${f(CX + t.hw * 0.42)},${f(mid)} ${CX},${t.top} Z`;
}

/** The lit upper-left edge, stroked brighter than the rest of the outline. */
function tierRim(t: Tier) {
  const mid = t.top + (t.base - t.top) * 0.5;
  return `M${CX},${t.top} Q${f(CX - t.hw * 0.42)},${f(mid)} ${f(CX - t.hw)},${f(edgeY(t, 0))}`;
}

/** Needle structure: a fan from the crown of the bough to each scallop
 * valley. Faint, and the one place the brand's radial web still shows
 * through in the drawing itself. */
function tierNeedles(t: Tier) {
  const left = CX - t.hw;
  const span = t.hw * 2;
  return Array.from({ length: t.n }, (_, i) => {
    const p = (i + 0.5) / t.n;
    return `M${CX},${f(t.top + 13)} L${f(left + span * p)},${f(edgeY(t, p) + t.droop * 0.6)}`;
  });
}

/** Where snow can lie: the part of each bough's upper edge that the bough
 * above does not cover, on both sides, and the ground at the foot. */
const SNOWY = [
  ...TIERS.flatMap((t, i) => {
    const above = TIERS[i - 1];
    const mid = t.top + (t.base - t.top) * 0.5;
    const open = Array.from({ length: 41 }, (_, k) => {
      const u = k / 40;
      return {
        out: 2 * u * (1 - u) * t.hw * 0.42 + u * u * t.hw,
        y: (1 - u) ** 2 * t.top + 2 * u * (1 - u) * mid + u * u * edgeY(t, 0),
      };
    }).filter(({ out, y }) => {
      if (!above) return out > 12;
      if (out >= above.hw) return true;
      return y > edgeY(above, 0.5 + out / (above.hw * 2)) + above.droop * 0.5;
    });
    const depth = 4.6 + i * 0.7;
    return [
      { depth, points: open.map((p) => ({ x: CX - p.out, y: p.y })).reverse() },
      { depth, points: open.map((p) => ({ x: CX + p.out, y: p.y })) },
    ];
  }),
  {
    depth: 10,
    bank: true,
    points: Array.from({ length: 25 }, (_, k) => {
      const u = k / 12 - 1;
      return { x: CX + u * 150, y: 518 + 5 * u * u };
    }),
  },
];

/* ── The string of lights ─────────────────────────────────────────────── */
const SWAGS = TIERS.map((t, i) => {
  const sx = t.hw * 0.86;
  const sy = t.top + (t.base - t.top) * t.swag;
  const sag = 10 + i * 3;
  return {
    sx,
    sy,
    sag,
    d: `M${f(CX - sx)},${f(sy)} Q${CX},${f(sy + 2 * sag)} ${f(CX + sx)},${f(sy)}`,
  };
});

function onSwag(s: (typeof SWAGS)[number], u: number) {
  return { x: CX + s.sx * (2 * u - 1), y: s.sy + 4 * u * (1 - u) * s.sag };
}

const BULB_TONES = ["#fff4da", "#f6d79e", "#ffe6bb", "#fffaf0"];

/** Bulbs along each swag. Radius, warmth, rhythm and phase are all derived
 * from the position rather than picked, so no two shimmer together and the
 * string never reads as a repeating pattern. */
const BULBS = SWAGS.flatMap((s, ti) => {
  const n = Math.max(2, TIERS[ti].n - 1);
  return Array.from({ length: n }, (_, k) => {
    const u = (k + 0.5) / n;
    const seed = ti * 7 + k * 5;
    return {
      ...onSwag(s, u),
      key: `${ti}-${k}`,
      r: 2.3 + ((seed * 13) % 12) / 10,
      tone: BULB_TONES[(ti + k) % BULB_TONES.length],
      dur: (3.4 + ((seed * 17) % 31) / 10).toFixed(2),
      delay: (((seed * 23) % 43) / 10).toFixed(2),
    };
  });
});

/* ── Where the services hang ──────────────────────────────────────────────
   Alternating sides and never the middle: four ornaments down one axis is a
   Christmas card, four scattered across the boughs is a tree. */
const HANGS = [
  { tier: 1, u: 0.71 },
  { tier: 2, u: 0.26 },
  { tier: 3, u: 0.745 },
  { tier: 4, u: 0.325 },
] as const;

const BAUBLE = 36;
const DROP = BAUBLE / 2 + 9;

const ORNAMENTS = PROMO.services.map((service, i) => {
  const anchor = onSwag(SWAGS[HANGS[i].tier], HANGS[i].u);
  return {
    id: service.id,
    index: i + 1,
    tier: HANGS[i].tier,
    anchor,
    centre: { x: anchor.x, y: anchor.y + DROP },
  };
});

/** Candy canes hook over the same strings, on the far side from the bauble
 * on that bough, so the tree never loads up on one side. They are drawn
 * smaller than the baubles because they are the secondary half of the offer
 * and should read that way at a glance. */
const CANE = { w: 26, h: 52 };

const CANDY = PROMO.extras.slice(0, 4).map((extra, i) => {
  const tier = i + 1;
  const bauble = ORNAMENTS[i];
  // Mirror the bauble's side, with a different offset so the two are never
  // at matching heights across the tree.
  const u = bauble.anchor.x >= CX ? 0.26 + i * 0.015 : 0.74 - i * 0.015;
  const a = onSwag(SWAGS[tier], u);
  return {
    id: extra.id,
    tier,
    anchor: a,
    /** The hook sits on the string; the cane hangs from it. */
    centre: { x: a.x, y: a.y + CANE.h / 2 - 9 },
    tilt: i % 2 === 0 ? -7 : 6,
  };
});

const TIER_OF: Record<string, number> = Object.fromEntries([
  ...ORNAMENTS.map((o) => [o.id, o.tier] as const),
  ...CANDY.map((c) => [c.id, c.tier] as const),
]);

/** Gap between an ornament's edge and the card that labels it. */
const LABEL_GAP = 13;

export interface LabelAnchor {
  id: string;
  /** Index shown on the card, or null for the star and the extras. */
  index: number | null;
  /** Extras get a narrower card and a quieter eyebrow: they are the second
   * half of the offer, not a fifth headline. */
  compact: boolean;
  eyebrow: string;
  name: string;
  promise: string;
  side: "left" | "right";
  /** Distance from the artwork's matching edge to the card, in percent. */
  inset: string;
  top: string;
  /** How far the card is pulled up off its anchor. The star sits near the top
   * of the artwork, so centring its card would push it out of the box. */
  ty: string;
}

function anchor(
  id: string,
  index: number | null,
  eyebrow: string,
  name: string,
  promise: string,
  x: number,
  y: number,
  half: number,
  ty: string,
  compact = false,
): LabelAnchor {
  const right = x >= CX;
  const edge = right ? x + half + LABEL_GAP : BOX.w - (x - half - LABEL_GAP);
  return {
    id,
    index,
    compact,
    eyebrow,
    name,
    promise,
    side: right ? "right" : "left",
    inset: `${((edge / BOX.w) * 100).toFixed(3)}%`,
    top: `${((y / BOX.h) * 100).toFixed(3)}%`,
    ty,
  };
}

/* ── The star ─────────────────────────────────────────────────────────────
   Ten facets, alternating light and dark, so it reads as folded metal rather
   than a gold polygon. Drawn in its own 96-unit box inside the button. */
const STAR = { r: 34, ri: 14, c: 48 };

function starPoint(i: number) {
  const r = i % 2 === 0 ? STAR.r : STAR.ri;
  const a = ((-90 + i * 36) * Math.PI) / 180;
  return { x: STAR.c + r * Math.cos(a), y: STAR.c + r * Math.sin(a) };
}

const STAR_FACETS = Array.from({ length: 10 }, (_, i) => {
  const a = starPoint(i);
  const b = starPoint((i + 1) % 10);
  return {
    d: `M${STAR.c},${STAR.c} L${f(a.x)},${f(a.y)} L${f(b.x)},${f(b.y)} Z`,
    lit: i % 2 === 0,
  };
});

/** Where the star sits on the artwork, and how wide its button is. */
const STAR_BOX = 96;
const STAR_AT = { x: CX, y: 38 };

/** One card per ornament, plus the star. All five render; only the lit one
 * is visible, so nothing is measured or laid out when the selection moves. */
const LABELS: LabelAnchor[] = [
  anchor(
    "star",
    null,
    "\u2605",
    PROMO.star.name,
    PROMO.star.promise,
    STAR_AT.x + 6,
    STAR_AT.y,
    STAR_BOX / 2,
    "-18%",
  ),
  ...ORNAMENTS.map((o) => {
    const service = PROMO.services[o.index - 1];
    return anchor(
      o.id,
      o.index,
      String(o.index).padStart(2, "0"),
      service.name,
      service.promise,
      o.centre.x,
      o.centre.y,
      BAUBLE / 2,
      "-50%",
    );
  }),
  ...CANDY.map((c, i) => {
    const extra = PROMO.extras[i];
    return anchor(
      c.id,
      null,
      "Also included",
      extra.name,
      extra.detail,
      c.centre.x,
      c.centre.y,
      CANE.w / 2,
      "-50%",
      true,
    );
  }),
];

/** Out-of-focus lights behind the tree. Still, and well clear of the
 * silhouette, so they read as depth rather than clutter. */
const BOKEH = [
  { x: 60, y: 120, r: 15, o: 0.1, tone: "#f0cf8c" },
  { x: 374, y: 88, r: 11, o: 0.09, tone: "#e0555a" },
  { x: 402, y: 180, r: 17, o: 0.08, tone: "#f0cf8c" },
  { x: 44, y: 216, r: 12, o: 0.07, tone: "#7fd8ab" },
  { x: 408, y: 304, r: 14, o: 0.09, tone: "#f0cf8c" },
  { x: 30, y: 336, r: 10, o: 0.08, tone: "#e0555a" },
  { x: 398, y: 418, r: 16, o: 0.07, tone: "#7fd8ab" },
  { x: 38, y: 444, r: 13, o: 0.08, tone: "#f0cf8c" },
  { x: 120, y: 64, r: 9, o: 0.07, tone: "#fff4da" },
  { x: 332, y: 500, r: 12, o: 0.07, tone: "#f0cf8c" },
];

const pct = (v: number, total: number) => `${((v / total) * 100).toFixed(3)}%`;

export function ChristmasTree({
  active,
  onPick,
}: {
  /** "star" or a service id. Never null, so the caption is never empty. */
  active: string;
  onPick: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  // Two jobs, one observer. First arrival on screen turns the lights on, once.
  // After that it keeps marking the block off screen so the shimmer parks
  // itself whenever nobody is looking at it.
  //
  // The lighting contract matches Reveal: the tree is complete in the server
  // HTML and is only dimmed after boot, unseen, if it is still below the
  // fold. Nothing anyone can already see is ever hidden, and with JavaScript
  // off, or reduced motion on, the tree is simply lit.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.88) el.setAttribute("data-unlit", "");
      else el.setAttribute("data-offscreen", "");
    }
    const obs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const on = entry.isIntersecting || entry.boundingClientRect.top < 0;
        if (on) el.removeAttribute("data-unlit");
        el.toggleAttribute("data-offscreen", !on);
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /** Arrow keys walk the ornaments, star first and then down the tree. Tab
   * still steps through them one at a time; this is the shortcut for anyone
   * who has landed on one and wants to read the rest. */
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!dir) return;
    const list = btns.current.filter(Boolean) as HTMLButtonElement[];
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    list[(i + dir + list.length) % list.length].focus();
  };

  const label = LABELS.find((l) => l.id === active) ?? LABELS[0];
  const service = PROMO.services.find((s) => s.id === active);
  // An extra's one line is its whole copy, so it belongs in the body and
  // nowhere else: carrying it in the eyebrow too printed it twice.
  const caption = {
    eyebrow: label.eyebrow,
    detail: service ? service.detail : active === "star" ? PROMO.star.detail : null,
    name: label.name,
    body: label.promise,
  };

  return (
    <div ref={ref} className="xmas-tree-block" data-twinkle={TWINKLE ? "" : undefined}>
      <div className="xmas-tree relative mx-auto w-full max-w-[26rem]">
        {/* The brand's own web behind the tree, masked to a pool: the tree
            should stand in our texture, not on a flat gradient. */}
        <img
          src={spiderweb}
          alt=""
          draggable={false}
          loading="lazy"
          decoding="async"
          className="xmas-web pointer-events-none absolute top-1/2 left-1/2 h-[130%] w-[130%] max-w-none"
        />

        <svg
          viewBox={`0 0 ${BOX.w} ${BOX.h}`}
          aria-hidden="true"
          className="xmas-svg relative block w-full"
        >
          <defs>
            {TIER_TONES.map(([lit, dark], i) => (
              <linearGradient key={i} id={`xmas-bough-${i}`} x1="0.18" y1="0" x2="0.82" y2="1">
                <stop offset="0%" stopColor={lit} />
                <stop offset="46%" stopColor={lit} stopOpacity="0.82" />
                <stop offset="100%" stopColor={dark} />
              </linearGradient>
            ))}
            <radialGradient id="xmas-halo">
              <stop offset="0%" stopColor="rgba(255,240,205,0.55)" />
              <stop offset="45%" stopColor="rgba(240,207,140,0.18)" />
              <stop offset="100%" stopColor="rgba(240,207,140,0)" />
            </radialGradient>
            <radialGradient id="xmas-stage">
              <stop offset="0%" stopColor="rgba(120,220,170,0.1)" />
              <stop offset="100%" stopColor="rgba(120,220,170,0)" />
            </radialGradient>
            <radialGradient id="xmas-floor">
              <stop offset="0%" stopColor="rgba(240,207,140,0.3)" />
              <stop offset="60%" stopColor="rgba(240,207,140,0.07)" />
              <stop offset="100%" stopColor="rgba(240,207,140,0)" />
            </radialGradient>
            <radialGradient id="xmas-drift">
              <stop offset="0%" stopColor="rgba(226,240,255,0.16)" />
              <stop offset="100%" stopColor="rgba(226,240,255,0)" />
            </radialGradient>
            {BOKEH.map((b, i) => (
              <radialGradient key={i} id={`xmas-bokeh-${i}`}>
                <stop offset="0%" stopColor={b.tone} stopOpacity={b.o * 1.9} />
                <stop offset="55%" stopColor={b.tone} stopOpacity={b.o} />
                <stop offset="100%" stopColor={b.tone} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>

          {/* Depth, back to front: out-of-focus lights, the pool of light the
              tree stands in, then the drift of snow at its foot. */}
          <g className="xmas-bokeh">
            {BOKEH.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={`url(#xmas-bokeh-${i})`} />
            ))}
          </g>
          <ellipse cx={CX} cy={300} rx={215} ry={250} fill="url(#xmas-stage)" />
          <ellipse cx={CX} cy={514} rx={178} ry={26} fill="url(#xmas-drift)" />
          <ellipse cx={CX} cy={522} rx={150} ry={19} fill="url(#xmas-floor)" />

          {/* Everything that casts a shadow, and only that. The drop-shadow
              used to sit on the whole SVG, which meant it also painted a
              black copy of the halo, the bokeh and the floor pool - the grey
              haze that was bleeding around the star. Soft light stays
              outside this group. */}
          <g className="xmas-solid">
            {/* Trunk first, so the lowest bough sits in front of it. */}
            <path
              className="xmas-trunk"
              d={`M${CX - 9},452 L${CX - 7},512 L${CX + 7},512 L${CX + 9},452 Z`}
              fill="rgba(48,32,21,0.95)"
              stroke="rgba(196,154,104,0.2)"
              strokeWidth="0.8"
            />

            {/* Boughs, bottom to top, so each crown overlaps the one below. */}
            {TIERS.map((t, i) => (
              <g
                key={t.top}
                className="xmas-bough"
                style={{ "--i": TIERS.length - 1 - i } as React.CSSProperties}
              >
                <path
                  d={tierPath(t)}
                  fill={`url(#xmas-bough-${i})`}
                  stroke="rgba(138,220,174,0.2)"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <g
                  className="xmas-needles"
                  stroke="rgba(196,248,220,0.12)"
                  strokeWidth="0.8"
                  fill="none"
                  strokeLinecap="round"
                >
                  {tierNeedles(t).map((d, k) => (
                    <path key={k} d={d} />
                  ))}
                </g>
                <path
                  d={tierRim(t)}
                  fill="none"
                  stroke="rgba(176,238,203,0.38)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>

          {/* The string: one swag per bough, brightening on the bough whose
              ornament is currently lit. */}
          <g className="xmas-strings" fill="none" strokeLinecap="round">
            {SWAGS.map((s, i) => (
              <path
                key={i}
                d={s.d}
                className="xmas-string"
                stroke="rgba(246,222,170,0.55)"
                strokeWidth={TIER_OF[active] === i ? 1.5 : 0.9}
                strokeOpacity={TIER_OF[active] === i ? 1 : 0.6}
                style={{ "--i": i } as React.CSSProperties}
              />
            ))}
          </g>

          <g className="xmas-bulbs">
            {BULBS.map((b) => (
              <circle
                key={b.key}
                className="xmas-bulb"
                cx={b.x}
                cy={b.y}
                r={b.r}
                fill={b.tone}
                style={{ "--dur": `${b.dur}s`, "--delay": `${b.delay}s` } as React.CSSProperties}
              />
            ))}
          </g>

          {/* Threads from the string down to each bauble. */}
          <g className="xmas-hangers" stroke="rgba(246,222,170,0.55)" strokeWidth="1">
            {ORNAMENTS.map((o) => (
              <line
                key={o.id}
                x1={o.anchor.x}
                y1={o.anchor.y}
                x2={o.centre.x}
                y2={o.centre.y - BAUBLE / 2 + 2}
              />
            ))}
          </g>

          {/* The star's halo, under the star itself. */}
          <circle
            className="xmas-halo"
            cx={STAR_AT.x}
            cy={STAR_AT.y}
            r={78}
            fill="url(#xmas-halo)"
          />
        </svg>

        <TreeSnow boughs={SNOWY} artWidth={BOX.w} />

        {/* ── The interactive layer ──────────────────────────────────────── */}
        <div className="absolute inset-0" onKeyDown={onKeyDown}>
          <button
            type="button"
            ref={(el) => {
              btns.current[0] = el;
            }}
            aria-pressed={active === "star"}
            data-on={active === "star" ? "" : undefined}
            onClick={() => onPick("star")}
            onPointerEnter={() => onPick("star")}
            onFocus={() => onPick("star")}
            title={PROMO.star.name}
            className="xmas-star-btn"
            style={{
              left: pct(STAR_AT.x, BOX.w),
              top: pct(STAR_AT.y, BOX.h),
              width: pct(STAR_BOX, BOX.w),
            }}
          >
            <span className="sr-only">
              {PROMO.star.name}: {PROMO.star.detail}
            </span>
            <svg
              viewBox={`0 0 ${STAR_BOX} ${STAR_BOX}`}
              aria-hidden="true"
              className="h-full w-full"
            >
              {STAR_FACETS.map((facet, i) => (
                <path key={i} d={facet.d} fill={facet.lit ? "#fbe9bd" : "#cf9f44"} />
              ))}
              <path
                d={`M${f(starPoint(0).x)},${f(starPoint(0).y)} ${STAR_FACETS.map((_, i) => `L${f(starPoint((i + 1) % 10).x)},${f(starPoint((i + 1) % 10).y)}`).join(" ")} Z`}
                fill="none"
                stroke="rgba(255,247,226,0.6)"
                strokeWidth="0.8"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {ORNAMENTS.map((o) => {
            const service = PROMO.services[o.index - 1];
            return (
              <button
                key={o.id}
                type="button"
                ref={(el) => {
                  btns.current[o.index] = el;
                }}
                aria-pressed={active === o.id}
                data-on={active === o.id ? "" : undefined}
                onClick={() => onPick(o.id)}
                onPointerEnter={() => onPick(o.id)}
                onFocus={() => onPick(o.id)}
                title={service.name}
                className="xmas-bauble"
                style={
                  {
                    left: pct(o.centre.x, BOX.w),
                    top: pct(o.centre.y, BOX.h),
                    width: pct(BAUBLE, BOX.w),
                    "--i": o.index,
                  } as React.CSSProperties
                }
              >
                <span className="sr-only">
                  {service.name}: {service.detail}
                </span>
                <span aria-hidden="true" className="xmas-bauble-cap" />
                <span aria-hidden="true" className="xmas-bauble-gloss" />
                <span aria-hidden="true" className="xmas-bauble-index font-display">
                  {String(o.index).padStart(2, "0")}
                </span>
              </button>
            );
          })}

          {CANDY.map((c, i) => {
            const extra = PROMO.extras[i];
            return (
              <button
                key={c.id}
                type="button"
                ref={(el) => {
                  btns.current[ORNAMENTS.length + 1 + i] = el;
                }}
                aria-pressed={active === c.id}
                data-on={active === c.id ? "" : undefined}
                onClick={() => onPick(c.id)}
                onPointerEnter={() => onPick(c.id)}
                onFocus={() => onPick(c.id)}
                title={extra.name}
                className="xmas-candy"
                style={
                  {
                    left: pct(c.centre.x, BOX.w),
                    top: pct(c.centre.y, BOX.h),
                    width: pct(CANE.w, BOX.w),
                    height: pct(CANE.h, BOX.h),
                    "--tilt": `${c.tilt}deg`,
                    "--i": ORNAMENTS.length + 1 + i,
                  } as React.CSSProperties
                }
              >
                <span className="sr-only">
                  {extra.name}: {extra.detail}
                </span>
                {/* Stripes without a clip path: a solid white stroke with a
                    dashed red one laid over it, both following the same
                    curve, so the bands bend round the hook the way real
                    ones do. */}
                <svg
                  viewBox={`0 0 ${CANE.w} ${CANE.h}`}
                  aria-hidden="true"
                  className="h-full w-full overflow-visible"
                >
                  <path
                    d="M17.5,48.5 L17.5,15 A6.5,6.5 0 0 0 4.5,15 L4.5,19.5"
                    fill="none"
                    stroke="#fdf6ec"
                    strokeWidth="6.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M17.5,48.5 L17.5,15 A6.5,6.5 0 0 0 4.5,15 L4.5,19.5"
                    fill="none"
                    stroke="#d8383f"
                    strokeWidth="6.2"
                    strokeDasharray="4.2 5"
                    strokeLinecap="butt"
                  />
                  <path
                    d="M17.5,48.5 L17.5,15 A6.5,6.5 0 0 0 4.5,15 L4.5,19.5"
                    fill="none"
                    stroke="rgba(0,0,0,0.18)"
                    strokeWidth="6.2"
                    strokeLinecap="round"
                    className="xmas-candy-shade"
                  />
                </svg>
              </button>
            );
          })}
        </div>

        {/* ── The labels ──────────────────────────────────────────────────
            What the lit ornament is offering, opening beside the ornament
            itself rather than in a block under the tree. Two reasons it is
            here and not down there: the answer arrives where the eye already
            is, and the block it replaces was 160px of height that pushed the
            band off the bottom of a laptop screen.

            Echoed, not announced: the live region below carries the change
            for a screen reader, and each ornament already names itself. */}
        {LABELS.map((l) => (
          <div
            key={l.id}
            aria-hidden="true"
            className="xmas-label"
            data-side={l.side}
            data-compact={l.compact ? "" : undefined}
            data-on={active === l.id ? "" : undefined}
            style={
              {
                [l.side === "right" ? "left" : "right"]: l.inset,
                top: l.top,
                "--ty": l.ty,
              } as React.CSSProperties
            }
          >
            <p className="xmas-label-eyebrow">
              <span>{l.eyebrow}</span>
              <span className="xmas-label-rule" />
            </p>
            <p className="font-display xmas-label-name">{l.name}</p>
            <p className="xmas-label-body">{l.promise}</p>
          </div>
        ))}
      </div>

      <p className="xmas-hint">
        <span className="xmas-hint-rule" aria-hidden="true" />
        <span className="xmas-hint-touch">Tap an ornament</span>
        <span className="xmas-hint-hover">Hover an ornament</span>
        <span className="xmas-hint-rule" aria-hidden="true" />
      </p>

      {/* ── Caption ────────────────────────────────────────────────────────
          The narrow-screen stand-in for the labels: beside a phone-width tree
          there is no room for a card, so the same copy sits under it. Fixed
          height, so picking a longer offer never nudges the page, and the
          star is the opening state, so it is never blank. */}
      <div className="xmas-caption xl:hidden" aria-hidden="true">
        <p className="xmas-caption-eyebrow">
          <span className="text-[#f0cf8c]">{caption.eyebrow}</span>
          {caption.detail && (
            <>
              <span className="text-white/25">/</span>
              {caption.detail}
            </>
          )}
        </p>
        <p className="font-display xmas-caption-name">{caption.name}</p>
        <p className="xmas-caption-body">{caption.body}</p>
      </div>

      {/* One live region for both presentations: the cards and the caption are
          the same change seen twice, and announcing it twice is worse than
          not announcing it at all. */}
      <p className="sr-only" aria-live="polite">
        {caption.name}: {caption.detail}
      </p>
    </div>
  );
}
