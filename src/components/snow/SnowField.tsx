import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { isFalling, setSnowRoute, startSnow, useSnow } from "@/lib/snow/store";

/** The falling snow, on one fixed canvas above the page and below the header,
 * and the layer that holds the drifts on the page's cards. Neither takes a
 * click of its own, and both are hidden from screen readers. */
export function SnowField() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const engine = useSnow((s) => s.engine);
  const falling = useSnow(isFalling);
  const ref = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => setSnowRoute(pathname), [pathname]);
  useEffect(() => startSnow(), []);
  useEffect(() => {
    if (!engine || !ref.current) return;
    return engine.fall(ref.current);
  }, [engine, falling]);
  useEffect(() => {
    const page = document.getElementById("main-content");
    if (!engine || !layer.current || !page) return;
    return engine.cover(layer.current, page);
  }, [engine]);

  if (!engine) return null;
  return (
    <>
      <div ref={layer} aria-hidden="true" className="snow-layer" />
      {falling && <canvas ref={ref} aria-hidden="true" className="snow-field" />}
    </>
  );
}
