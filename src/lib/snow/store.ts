import { useSyncExternalStore } from "react";
import type { SnowEngine } from "@/lib/snow/engine";

/** Holiday snow: when it shows, who sees it, and loading its code.
 *
 * This small file is all an ordinary visit pays for. The engine that draws
 * the snow (lib/snow/engine.ts) is a separate chunk, fetched only in season,
 * only for visitors who have not switched it off, and only once the page has
 * finished loading.
 *
 * A device set to reduce motion (which battery savers also do on some phones)
 * gets the snow lying still on the page and nothing falling, unless its owner
 * turns the switch on. */

const PREF_KEY = "ethix-snow";

/** Proctored tests: nothing should move, distract or use the processor there. */
const QUIET_ROUTES = ["/careers/assessment", "/careers/screening", "/hackathon"];

export interface SnowState {
  /** December 1 to January 6 on the visitor's own clock. */
  season: boolean;
  /** The device asks for less motion. */
  calm: boolean;
  /** This page never has snow (see QUIET_ROUTES). */
  quiet: boolean;
  /** The visitor's own on/off choice, or null if they have not made one. */
  wanted: boolean | null;
  /** Set once the snow is on and its code has arrived. */
  engine: SnowEngine | null;
}

const OFF: SnowState = {
  season: false,
  calm: false,
  quiet: false,
  wanted: null,
  engine: null,
};

let state = OFF;
const listeners = new Set<() => void>();

function set(patch: Partial<SnowState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The server and the first client render both see OFF, so they always match. */
export function useSnow<T>(select: (s: SnowState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(OFF),
  );
}

/** Whether flakes fall, rather than the snow only lying there. */
export const isFalling = (s: SnowState) => s.wanted ?? !s.calm;

export function inSeason(date = new Date()): boolean {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

/** `?holiday=1` / `?holiday=0`, read once per page load so the choice survives
 * moving between pages, which drops the query string. */
let forced: boolean | null | undefined;
function forcedSeason(): boolean | null {
  if (forced === undefined) {
    const v = new URLSearchParams(window.location.search).get("holiday");
    forced = v === "1" ? true : v === "0" ? false : null;
  }
  return forced;
}

function readWanted(): boolean | null {
  try {
    const v = localStorage.getItem(PREF_KEY);
    return v === "on" ? true : v === "off" ? false : null;
  } catch {
    return null;
  }
}

export function setSnowWanted(wanted: boolean) {
  try {
    localStorage.setItem(PREF_KEY, wanted ? "on" : "off");
  } catch {
    // Nothing to persist to; the choice still applies for this visit.
  }
  set({ wanted });
  sync();
}

let reducedMotion: MediaQueryList | null = null;
let layouts = 0;

let loaded: SnowEngine | null = null;
let loading = false;

/** Resolves after the page has loaded and the browser has a spare moment, so
 * the snow never competes with the page itself. */
function pageSettled(): Promise<void> {
  return new Promise((resolve) => {
    const idle = () => {
      if ("requestIdleCallback" in window) requestIdleCallback(() => resolve(), { timeout: 2500 });
      else setTimeout(resolve, 600);
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });
}

const shouldSnow = () => layouts > 0 && !state.quiet && state.season && state.wanted !== false;

function sync() {
  if (!shouldSnow()) {
    if (state.engine) set({ engine: null });
    return;
  }
  if (loaded) {
    if (state.engine !== loaded) set({ engine: loaded });
    return;
  }
  if (loading) return;
  loading = true;
  pageSettled()
    .then(() => {
      // Switched off, or navigated to a quiet page, while waiting.
      if (!shouldSnow()) return null;
      return import("@/lib/snow/engine");
    })
    .then((m) => {
      loading = false;
      if (!m) return;
      loaded = m.snowEngine;
      sync();
    })
    .catch(() => {
      // Decoration: if the chunk cannot be fetched, the page is simply without.
      loading = false;
    });
}

function onDeviceChange() {
  set({ calm: !!reducedMotion?.matches });
}

/** Called by the page layout for as long as it is mounted. */
export function startSnow(): () => void {
  layouts++;
  if (layouts === 1) {
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.addEventListener("change", onDeviceChange);
  }
  set({
    season: forcedSeason() ?? inSeason(),
    calm: !!reducedMotion?.matches,
    wanted: readWanted(),
  });
  sync();
  return () => {
    layouts--;
    if (layouts === 0) reducedMotion?.removeEventListener("change", onDeviceChange);
  };
}

export function setSnowRoute(pathname: string) {
  set({ quiet: QUIET_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`)) });
  sync();
}
