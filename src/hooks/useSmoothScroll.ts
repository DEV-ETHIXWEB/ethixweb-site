import { useEffect } from "react";
import type Lenis from "lenis";

/** How fast the page catches up to where the wheel has asked it to go, as a
 * fraction of the remaining distance per frame. Lenis damps this
 * frame-rate-independently, so it reads as a time constant: the page covers
 * 99.5% of a step in roughly `ln(0.005) / ln(1 - lerp)` frames.
 *
 * Lenis defaults to 0.1, which the site used to run. That is ~880ms to settle a
 * single wheel notch, and because every notch of a fast scroll piles into the
 * same target, a hard flick ran about two seconds behind the input and kept
 * gliding well after the wheel stopped. It read as lag, not as smoothness.
 *
 * 0.2 settles a notch in ~400ms: still eased, but the page stays under the
 * finger. Raising it further starts to look like native stepping; lowering it
 * brings the drag back. */
const SMOOTHING = 0.2;

/** How long the rAF loop keeps running after Lenis reports nothing in flight,
 * so a momentary flag change cannot strand a glide half-finished. */
const GRACE_MS = 200;

/** Eased wheel and trackpad scrolling, the way premium sites feel.
 *
 * Native wheel scrolling moves the page in hard steps: one notch measured as a
 * 400px jump in a single frame. Lenis turns the same notch into a short glide.
 *
 * Three deliberate limits:
 * - Mouse and trackpad only. Phones already scroll with native momentum, and
 *   smoothing touch fights it, so on a device without a fine pointer Lenis is
 *   never even downloaded.
 * - Off for anyone who prefers reduced motion.
 * - Its animation loop runs only while a glide is in progress. Lenis expects
 *   to be ticked every frame for the life of the page; that would undo the
 *   idle-CPU work elsewhere on the site, so the loop wakes on a wheel or an
 *   anchor click and stops once the glide has settled and stayed settled for
 *   GRACE_MS.
 *
 * Mounted by SiteLayout, which every public page renders for itself, so the
 * instance is created and destroyed with each page: a glide in progress can
 * never carry over into the next page's scroll position. Inner scrollers
 * (the chat panel, the timezone list) opt out with data-lenis-prevent. */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let lenis: Lenis | null = null;
    let raf = 0;
    let disposed = false;
    let lastActive = 0;

    const tick = (time: number) => {
      raf = 0;
      if (!lenis) return;
      lenis.raf(time);
      if (lenis.isScrolling) lastActive = time;
      // Keep ticking through brief gaps where Lenis reports nothing in flight.
      // The loop used to stop the instant isScrolling !== "smooth", which froze
      // a glide mid-flight whenever a native scroll event landed in the same
      // frame and flipped the flag to "native": the page stopped where it was
      // and stayed there until the next wheel notch. The grace window costs a
      // few idle frames at the end of a scroll and removes that dead stop.
      if (lenis.isScrolling || time - lastActive < GRACE_MS) {
        raf = requestAnimationFrame(tick);
      }
    };

    // Lenis measures each step from its last tick. After the loop has been
    // asleep that gap is huge, and the first frame would jump straight to the
    // target instead of gliding; zero makes that first step a no-op instead.
    const wake = () => {
      if (!lenis || raf) return;
      lenis.time = 0;
      lastActive = performance.now();
      raf = requestAnimationFrame(tick);
    };

    import("lenis").then(({ default: LenisCtor }) => {
      if (disposed) return;
      lenis = new LenisCtor({ anchors: true, lerp: SMOOTHING });
      // Registered after Lenis's own listeners, so it has already set its
      // target by the time the loop wakes.
      window.addEventListener("wheel", wake, { passive: true });
      window.addEventListener("click", wake);
    });

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("wheel", wake);
      window.removeEventListener("click", wake);
      lenis?.destroy();
    };
  }, []);
}
