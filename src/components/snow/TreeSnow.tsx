import { useEffect, useRef } from "react";
import type { Bough } from "@/lib/snow/engine";
import { useSnow } from "@/lib/snow/store";

/** Snow on the boughs of the Christmas tree, in season only. Sits over the
 * drawing and under the ornaments, which stay the part you can press. */
export function TreeSnow({ boughs, artWidth }: { boughs: Bough[]; artWidth: number }) {
  const engine = useSnow((s) => s.engine);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!engine || !ref.current) return;
    return engine.frost(ref.current, boughs, artWidth);
  }, [engine, boughs, artWidth]);

  if (!engine) return null;
  return <div ref={ref} aria-hidden="true" className="snow-tree" />;
}
