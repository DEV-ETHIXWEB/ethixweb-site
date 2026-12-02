// Seasonal promotion band for the homepage (Christmas 2026).
//
// Driven by dates rather than a hand-flipped boolean, for one reason: the
// thing that makes a sale look cheap is finding it still on the site in
// February. This knows its own window and retires itself.
//
// Phases:
//   before  -> teaser, counting down to the open.
//   live    -> the offer is on, counting down to the close.
//   after   -> nothing renders. No edit, no deploy, no stale banner.
//
// Deliberately NO numbers anywhere in this file. Not a percentage, not an
// "up to", not a struck-through price. Every figure on a page is a promise
// someone can hold you to, and the discount is settled per client on the
// call. The copy commits to SCOPE, every service and every package, which is
// the part that is true for everyone and costs nothing to honour.

export type PromoPhase = "before" | "live" | "after";

export const PROMO = {
  /** Master switch. Set false to pull the band regardless of date. */
  enabled: true,

  /** When the teaser starts showing. */
  teaserFrom: Date.UTC(2026, 10, 24, 0, 0),
  /** Offer opens: 1 Dec 2026, 00:00 Pacific (08:00 UTC). */
  startsAt: Date.UTC(2026, 11, 1, 8, 0),
  /** Offer closes: 31 Dec 2026, 23:59 Pacific (07:59 UTC on 1 Jan). The
   * audience is US home service businesses, so a deadline that lapsed at
   * midnight GMT would expire mid-afternoon for a contractor in Seattle. */
  endsAt: Date.UTC(2027, 0, 1, 7, 59),

  startLabel: "1 December",
  windowLabel: "1 to 31 December",

  eyebrow: "Christmas 2026",

  /** Set at display size in the band. The accent word gets the lit gradient. */
  headline: "Merry",
  headlineAccent: "Christmas",

  /** The promise line under the headline, split so the accent half can carry
   * the drawn underline. */
  promise: "Every service, under one tree.",
  promiseAccent: "Once a year.",

  teaserBody:
    "On 1 December we open the only discount we run all year, and it covers everything we do. Every service, every package, nothing held back. Start the build in December and you launch before the January rush instead of during it.",

  liveBody:
    "Our only discount of the year is open, and it covers everything we do. Every service, every package, nothing held back. Start the build now and you launch before the January rush instead of during it.",

  /** The star on top of the tree, and the opening state. Scope, never an
   * amount. */
  star: {
    name: "The whole tree",
    detail: "Every service we offer",
    promise: "Take one, or take all four. The same discount applies either way.",
  },

  /** The four things the offer covers, in the order they hang on the tree.
   * `detail` and `promise` are about what the client gets, never an amount. */
  services: [
    {
      id: "websites",
      name: "Websites",
      detail: "Redesign, landing pages, maintenance",
      promise: "Built to be found and to book jobs. Fast on a phone, and yours to keep.",
    },
    {
      id: "ai",
      name: "AI automation",
      detail: "Receptionist, chatbot, human handoff",
      promise: "The calls you miss after six get answered, qualified and booked.",
    },
    {
      id: "seo",
      name: "SEO",
      detail: "Technical, content, local authority",
      promise: "A site search engines can read, and a map presence where you work.",
    },
    {
      id: "ads",
      name: "Google & Meta ads",
      detail: "Build, tracking, weekly optimisation",
      promise: "Campaigns built around booked jobs, with the tracking wired up right.",
    },
  ],

  /** Also in the offer, hung as candy canes rather than baubles: real
   * catalogue services (see lib/services-catalog.ts), just not the four the
   * band leads on. Secondary on purpose - a tree with nine equal ornaments
   * has no headline. Swap or extend freely; the tree places whatever is
   * here, up to four. */
  extras: [
    { id: "csr", name: "CSR cover", detail: "Calls answered after hours" },
    { id: "crm", name: "CRM integration", detail: "Leads land in your pipeline" },
    { id: "email", name: "Email marketing", detail: "Win back old customers" },
    { id: "reports", name: "Reporting", detail: "What every dollar did" },
  ],

  /** The line beside the CTA. Scope, not amount, and the same promise in
   * both phases, because the scope does not change when the clock starts. */
  scopeNote: "Every service we offer is included. No exceptions.",

  ctaTeaser: "Get on the early list",
  ctaLive: "Claim your offer",
} as const;

export type PromoService = (typeof PROMO.services)[number];
export type PromoExtra = (typeof PROMO.extras)[number];

export function promoPhase(now: number = Date.now()): PromoPhase {
  if (now < PROMO.startsAt) return "before";
  if (now <= PROMO.endsAt) return "live";
  return "after";
}

/** Whether the band should render at all. */
export function promoVisible(now: number = Date.now()): boolean {
  if (!PROMO.enabled) return false;
  if (now < PROMO.teaserFrom) return false;
  return promoPhase(now) !== "after";
}

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

/** Time left until the offer opens (before) or closes (live). */
export function promoRemaining(now: number = Date.now()): Remaining {
  const target = now < PROMO.startsAt ? PROMO.startsAt : PROMO.endsAt;
  const total = Math.max(0, target - now);
  return {
    days: Math.floor(total / 86_400_000),
    hours: Math.floor(total / 3_600_000) % 24,
    minutes: Math.floor(total / 60_000) % 60,
    seconds: Math.floor(total / 1000) % 60,
    total,
  };
}
