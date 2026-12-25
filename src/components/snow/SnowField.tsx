import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { setSnowRoute, startSnow, useSnow } from "@/lib/snow/store";

/** The falling snow: one fixed canvas above the page and below the header.
 * It never takes a click and is invisible to screen readers. */
export function SnowField() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const engine = useSnow((s) => s.engine);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => setSnowRoute(pathname), [pathname]);
  useEffect(() => startSnow(), []);
  useEffect(() => {
    if (!engine || !ref.current) return;
    return engine.fall(ref.current);
  }, [engine]);

  if (!engine) return null;
  return <canvas ref={ref} aria-hidden="true" className="snow-field" />;
}
