import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { Reveal } from "@/components/shared/Reveal";
import { ChristmasTree } from "@/components/promo/ChristmasTree";
import { PROMO, promoPhase, promoRemaining, promoVisible } from "@/lib/promo";

/**
 * Seasonal promotion band for the homepage, sitting under the hero.
 *
 * Drawn as editorial layout rather than assembled from the usual landing
 * page parts. The first version of this used a dot-in-a-pill kicker, ticked
 * circles for the service list and four identical boxes for the clock,
 * three patterns that appear on every generated template, which is exactly
 * why they read as generated. They are gone:
 *
 *   kicker     a hairline and letterspaced caps, like a magazine standfirst
 *   services   an indexed list on hairline rules, numbers set in the accent
 *   clock      one baseline of tabular numerals, split by thin rules
 *
 * The two columns are one instrument, not a picture beside some copy: the
 * indexed list on the left and the ornaments on the tree share a single
 * selection, so pointing at either end lights up both. That is the whole
 * reason the tree earns its place. A decorative tree would just be a tree.
 *
 * Nothing here is centred for the sake of it and nothing is evenly spaced.
 * The weight sits left, the tree carries the right, and the two are tied
 * together by the rules that run across both.
 *
 * Renders nothing outside the campaign window. See lib/promo.ts.
 */
export function ChristmasPromo() {
  // Whether the band shows, and in which phase, is decided at render time,
  // on the server too. Both only change at a couple of instants a year, so the
  // server and the browser agree. It used to render nothing until mounted and
  // then insert itself: on a phone that pushed the next section down after
  // first paint, a 0.10 layout shift on the homepage. Only the ticking clock
  // waits for the browser (its digits differ second to second between server
  // and client), and it holds its exact size until then.
  const [now, setNow] = useState<number | null>(null);

  // The star is the opening state, so the tree's caption is never empty and
  // the first thing anyone reads is the scope of the offer rather than one
  // service out of four.
  const [active, setActive] = useState<string>("star");

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const at = now ?? Date.now();
  if (!promoVisible(at)) return null;

  const live = promoPhase(at) === "live";
  const left = now === null ? null : promoRemaining(now);

  return (
    <section
      aria-labelledby="promo-heading"
      className="promo-band relative overflow-hidden py-16 sm:py-20"
    >
      <div className="promo-band-vignette pointer-events-none absolute inset-0" />
      <div className="promo-band-grain pointer-events-none absolute inset-0" />

      {/* Three blocks, not two columns, so the order can differ by width.
          On a desktop the copy stacks down the left (rows 1 and 2) with the
          tree beside it; on a phone the tree slots between the pitch and the
          list, because stacked in source order it landed below the CTA and
          most of the people it was built for would never scroll to it. */}
      <Container className="relative grid gap-y-10 lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-12 lg:gap-y-0">
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <Reveal>
            {/* Kicker: a rule and letterspaced caps. No pill, no dot. */}
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-bold tracking-[0.2em] text-[#e0555a] uppercase sm:tracking-[0.3em]">
              <span className="h-px w-10 shrink-0 bg-[#e0555a]/60" />
              {live ? "Live now" : "Coming"}
              <span className="text-white/25">/</span>
              <span className="text-white/55">{PROMO.windowLabel}</span>
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <h2
              id="promo-heading"
              className="font-display mt-6 text-[clamp(1.9rem,4.6vw,3rem)] leading-[0.92] font-extrabold tracking-[-0.035em] text-white"
            >
              {PROMO.headline} <span className="promo-christmas">{PROMO.headlineAccent}</span>
            </h2>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="font-display mt-6 text-[clamp(1.15rem,2.6vw,1.65rem)] leading-[1.25] font-bold tracking-tight text-balance text-white">
              {PROMO.promise}{" "}
              <span className="relative inline-block text-[#e0555a]">
                {PROMO.promiseAccent}
                {/* Hand-drawn underline rather than a border: it tapers and
                    sits slightly off the baseline, the way a drawn mark
                    would. */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 12"
                  preserveAspectRatio="none"
                  className="promo-underline absolute -bottom-2 left-0 h-3 w-full overflow-visible"
                >
                  {/* Tapered, so it reads as one pass of a brush rather than
                      a border: the stroke is drawn as a filled outline that
                      is thin at both ends and fullest two thirds along. */}
                  <path
                    d="M3 8.4 C 52 4.1, 132 2.9, 237 5.2 C 132 5.9, 52 7.1, 3 10.1 Z"
                    fill="#c0272d"
                  />
                </svg>
              </span>
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-7 max-w-lg text-[15px] leading-[1.75] text-white/65">
              {live ? PROMO.liveBody : PROMO.teaserBody}
            </p>
          </Reveal>
        </div>

        <Reveal
          delay={0.12}
          className="w-full min-w-0 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-center"
        >
          <ChristmasTree active={active} onPick={setActive} />
        </Reveal>

        <div className="min-w-0 lg:col-start-1 lg:row-start-3">
          <Reveal delay={0.14}>
            {/* Indexed list on rules, reading as a contents page rather than a
                feature grid with ticks, and wired to the tree: each row is the
                same control as its ornament. Pointing at a row lights the
                bauble; pointing at the bauble lights the row. */}
            <ul className="promo-list border-t border-white/10 lg:mt-10">
              {PROMO.services.map((s, i) => (
                <li key={s.id} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-pressed={active === s.id}
                    data-on={active === s.id ? "" : undefined}
                    onClick={() => setActive(s.id)}
                    onPointerEnter={() => setActive(s.id)}
                    onFocus={() => setActive(s.id)}
                    className="promo-list-row flex w-full items-baseline gap-5 py-3.5 text-left"
                  >
                    <span className="promo-list-index font-display w-6 shrink-0 text-xs font-bold tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display promo-list-name min-w-0 flex-1 text-[15px] font-bold tracking-tight">
                      {s.name}
                    </span>
                    <span className="promo-list-detail hidden text-right text-xs sm:block">
                      {s.detail}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.18}>
            <Countdown label={live ? "Closes in" : "Opens in"} left={left} />
          </Reveal>

          <Reveal delay={0.22}>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                to="/contact"
                className="promo-cta font-display group inline-flex items-center gap-2.5 text-[15px] font-bold text-white"
              >
                {live ? PROMO.ctaLive : PROMO.ctaTeaser}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <p className="text-xs text-white/45">{PROMO.scopeNote}</p>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/** One baseline of numerals split by hairlines, like a departure board.
 * Four identical bordered boxes is the single most templated way to show a
 * countdown, so this does not use them. */
function Countdown({
  label,
  left,
}: {
  label: string;
  /** null until mounted: placeholders of the same width keep the layout still. */
  left: { days: number; hours: number; minutes: number; seconds: number } | null;
}) {
  const cells = [
    { v: left?.days, l: "days" },
    { v: left?.hours, l: "hrs" },
    { v: left?.minutes, l: "min" },
    { v: left?.seconds, l: "sec" },
  ];
  return (
    <div className="mt-10">
      <p className="text-[10px] font-bold tracking-[0.3em] text-white/40 uppercase">{label}</p>
      {/* role=timer with aria-live off: a value that changes every second
          must not be announced every second. */}
      <div
        role="timer"
        aria-live="off"
        className="mt-3 grid grid-cols-4 gap-x-3 sm:flex sm:items-stretch sm:gap-x-0"
      >
        {cells.map((c, i) => (
          <div key={c.l} className="flex items-stretch">
            {i > 0 && <span className="mx-7 hidden w-px self-stretch bg-white/12 sm:block" />}
            <div className="flex items-baseline gap-1.5 sm:gap-2.5">
              <span className="font-display text-[2.1rem] leading-none font-extrabold tracking-[-0.03em] text-white tabular-nums sm:text-[2.6rem]">
                {c.v === undefined ? (
                  <span className="invisible">00</span>
                ) : (
                  String(c.v).padStart(2, "0")
                )}
              </span>
              <span className="text-[10px] font-bold tracking-[0.14em] text-white/35 uppercase">
                {c.l}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
