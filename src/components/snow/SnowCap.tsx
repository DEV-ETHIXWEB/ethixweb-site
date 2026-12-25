import { useEffect, useRef } from "react";
import type { CapOptions } from "@/lib/snow/engine";
import { useSnow } from "@/lib/snow/store";
import { cn } from "@/lib/utils";

/** A drift of snow along the top edge of a button or card, in season only.
 *
 * Put it last inside a `relative` button or link and it follows that
 * element's rounded corners. Where the element clips its contents
 * (`overflow-hidden`), put it straight after the element instead, inside a
 * shared `relative` wrapper, and pass `outside`. Renders nothing on the
 * server, out of season, or when the visitor has snow switched off, and never
 * takes any room in the layout. */
export function SnowCap({ className, ...options }: CapOptions & { className?: string }) {
  const engine = useSnow((s) => s.engine);
  const ref = useRef<HTMLSpanElement>(null);
  const { outside, depth, maxBall, shake, outset, path } = options;

  useEffect(() => {
    if (!engine || !ref.current) return;
    return engine.settle(ref.current, { outside, depth, maxBall, shake, outset, path });
  }, [engine, outside, depth, maxBall, shake, outset, path]);

  if (!engine) return null;
  return <span ref={ref} aria-hidden="true" className={cn("snow-cap", className)} />;
}
