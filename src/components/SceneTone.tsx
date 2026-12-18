"use client";

import { useEffect } from "react";

// Drives --scene-t and --dusk-t (0-1) on <html>, the two variables every
// themed section's color-mix() reads (see globals.css: .story-content and
// the section headings/bodies). --scene-t ramps the page from dark to light
// once `lightAfter` has scrolled up past the middle of the viewport;
// --dusk-t ramps it back from light to dark once `darkAfter` has. Moved
// here unchanged from himalayanParallax.tsx (its comment above the
// useSceneTone call explains the homepage's anchors) so /donate can run
// the exact same light/dark journey as the homepage, not an imitation.
//
// Read every frame rather than on the "scroll" event, because Lenis
// interpolates scrollY smoothly and a plain scroll listener misses most of
// that motion; setProperty only fires when the rounded value moves, so the
// style recalc it triggers is limited to the short ramps themselves.
export function useSceneTone(lightAfter: string | null, darkAfter: string | null) {
  useEffect(() => {
    const root = document.documentElement;
    const light = lightAfter ? document.querySelector(lightAfter) : null;
    const dark = darkAfter ? document.querySelector(darkAfter) : null;
    let rafId = 0;
    let lastSceneT = "";
    let lastDuskT = "";

    const rampAfter = (anchor: Element) => {
      const anchorBottom = anchor.getBoundingClientRect().bottom + window.scrollY;
      const entryStart = anchorBottom - window.innerHeight * 0.5;
      const span = Math.max(1, window.innerHeight * 0.28);
      return Math.min(1, Math.max(0, (window.scrollY - entryStart) / span)).toFixed(4);
    };

    const update = () => {
      if (light) {
        const next = rampAfter(light);
        if (next !== lastSceneT) {
          lastSceneT = next;
          root.style.setProperty("--scene-t", next);
        }
      }
      if (dark) {
        const next = rampAfter(dark);
        if (next !== lastDuskT) {
          lastDuskT = next;
          root.style.setProperty("--dusk-t", next);
        }
      }
      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(rafId);
      root.style.removeProperty("--scene-t");
      root.style.removeProperty("--dusk-t");
    };
  }, [lightAfter, darkAfter]);
}

// For server-rendered pages (like /donate) that can't call the hook
// themselves.
export default function SceneTone({
  lightAfter,
  darkAfter,
}: {
  lightAfter: string | null;
  darkAfter: string | null;
}) {
  useSceneTone(lightAfter, darkAfter);
  return null;
}
