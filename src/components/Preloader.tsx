"use client";

import SiteImage from "@/components/SiteImage";
import { useEffect, useState } from "react";
import { useAnimate, useReducedMotion } from "framer-motion";

// The loading screen waits for the hero images the page itself is already
// loading (the eager, non-lazy <img>s next/image renders for the hero), so
// its time is spent on that fetch rather than a fixed duration.
//
// It used to preload its own list of the same images by plain URL. Without
// Cloudinary configured, those URLs were the full-size originals in
// /public (a 6000px sky photo, ~5 MB in all), fetched alongside the
// optimized copies the page actually shows: every visitor downloaded the
// hero twice. Waiting on the page's own <img> elements removes that.
//
// A connection too slow to finish these in MAX_WAIT_MS shouldn't strand the
// user on the loading screen indefinitely: better to reveal with a couple
// of images still finishing than to never reveal at all.
const MAX_WAIT_MS = 6000;

function imageSettled(img: HTMLImageElement): Promise<void> {
  if (img.complete) return Promise.resolve();
  return new Promise((resolve) => {
    img.addEventListener("load", () => resolve(), { once: true });
    img.addEventListener("error", () => resolve(), { once: true }); // a failed asset shouldn't hold up the reveal either
  });
}

function waitForCriticalImages(): Promise<void> {
  const heroImages = Array.from(
    document.querySelectorAll<HTMLImageElement>("img:not([loading='lazy'])"),
  ).filter((img) => !img.closest(".preloader-root"));
  const loaded = Promise.all(heroImages.map(imageSettled)).then(() => undefined);
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS));
  return Promise.race([loaded, timeout]);
}

// Ported from the Framer marketplace component at framer.com/m/Preloader-1
// — same sequence: overlay in front of everything, centre content fades in
// (blur→sharp), holds, fades back out (sharp→blur), then the whole overlay
// blurs/fades away. Their version takes a text string + a cycling image
// card; this one only needs the Rara Runs Nepal mark in the centre, no
// image card.
//
// Takes over the intro contract SmoothScroll (smoothScroll.tsx) expects:
// dispatch a "hima:intro-complete" window event once the sequence finishes,
// same as the old fog-loader used to on its own CSS animation's end. Every
// hero element gated behind html.hima-intro already carries its own
// opacity/transform transition (see globals.css ~line 20-90), so removing
// hima-intro at that point is enough for the hero to settle in smoothly —
// no separate "start revealing under the overlay" step needed the way the
// old fog loader had one, since this overlay stays fully opaque the whole
// time instead of dispersing gradually.
const SPEED = 1; // 1 = normal; matches the Framer component's "animationSpeed" control

// Every internal link on this site is a plain <a> (not Next's <Link>), so
// every navigation — Footer's Quick Links, "Track me", /shop, /privacy —
// is a full page load, and this component remounts fresh each time. Without
// this, that meant replaying the whole fog/logo sequence (and the scroll
// lock it drives via hima-intro — see smoothScroll.tsx) on every single
// page, not just the first. sessionStorage rather than localStorage: a new
// tab/visit sees the intro again, but hopping between pages within the same
// visit doesn't re-trigger it.
const INTRO_PLAYED_KEY = "hima-intro-played";

function hasIntroPlayed(): boolean {
  try {
    return sessionStorage.getItem(INTRO_PLAYED_KEY) === "1";
  } catch {
    return false; // storage unavailable (private mode, etc.) — just play it every time
  }
}

function markIntroPlayed() {
  try {
    sessionStorage.setItem(INTRO_PLAYED_KEY, "1");
  } catch {
    // ignore — worst case it replays, same as storage being unavailable above
  }
}

export default function Preloader() {
  const [scope, animate] = useAnimate();
  const reduceMotion = useReducedMotion();
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      window.dispatchEvent(new Event("hima:intro-complete"));
      return;
    }

    if (hasIntroPlayed()) {
      // The layout's own blocking inline script (see layout.tsx's <head>)
      // already stripped the hima-intro class before this ever painted, so
      // the hero loads in its normal end state directly — no hidden
      // state, nothing to fade in, same as any other page load. This
      // dispatch just satisfies smoothScroll.tsx's listener (starting
      // Lenis, replaying a pending #hash) rather than driving any visual
      // reveal itself.
      setSkip(true);
      window.dispatchEvent(new Event("hima:intro-complete"));
      return;
    }

    // Marked now, not at the end — a navigation away mid-animation
    // shouldn't make the next page replay it from scratch either.
    markIntroPlayed();

    let cancelled = false;
    const speed = 1 / SPEED;

    // Started immediately, in parallel with the logo fade-in below — not
    // awaited until the hold step, so the fetch and the animation overlap
    // instead of the fetch only starting once the animation's caught up.
    const criticalImagesReady = waitForCriticalImages();

    const playSequence = async () => {
      // The logo's hidden starting point is set declaratively in the JSX
      // style below, not via an imperative duration:0 animate() call here —
      // that fire-and-forget reset raced the very next awaited animate()
      // call on the same selector and reliably lost, so the logo rendered
      // fully visible from frame one instead of fading in.
      await animate(
        ".preloader-logo",
        { opacity: 1, filter: "brightness(0) blur(0px)" },
        { duration: 1.5 * speed, ease: "easeOut", delay: 0.2 * speed },
      );
      if (cancelled) return;

      // Holds for at least 800ms (same minimum as before, so a fast/cached
      // load still feels like a deliberate pause rather than a flash), but
      // extends — up to MAX_WAIT_MS — until the hero's own background
      // images have actually finished downloading. Without this, the
      // overlay was fading away on a fixed clock with no relationship to
      // whether there was anything ready underneath it yet; on a slow
      // connection the hero could reveal to images still popping in.
      await Promise.all([new Promise((resolve) => setTimeout(resolve, 800 * speed)), criticalImagesReady]);
      if (cancelled) return;

      await animate(
        ".preloader-logo",
        { opacity: 0, filter: "brightness(0) blur(10px)" },
        { duration: 0.5 * speed, ease: "easeIn" },
      );
      if (cancelled) return;

      // Dispatched here — right as this last fade starts, not after it
      // finishes. hima-intro's removal is what lets the hero's own
      // header/title/mark transitions begin (they're gated behind it in
      // globals.css); starting that at the same moment this overlay begins
      // dissolving means the mountains and the hero text arrive together
      // instead of the mountains showing through an already-fading overlay
      // for a beat before the text even starts moving.
      //
      // This is also exactly why the overlay's own exit used to animate
      // `filter:blur(20px)` alongside opacity: that's a full-viewport
      // blur filter animating at the SAME moment 8+ other hero elements
      // (title-mask spans, hero-intro, hero-project-mark, hero-rara-mark,
      // the parallax layer scale, ...) all start their own CSS transitions
      // at once, gated behind hima-intro's removal just above. Measured via
      // real frame timing: that convergence produced a ~700ms burst of
      // sub-30fps frames right as the loading screen dismissed — the worst
      // stutter on the whole page, and it's Safari-specific because WebKit
      // is markedly slower than Chromium at animating `filter:blur()` on a
      // large/full-viewport element. Opacity-only is a plain compositor
      // fade — visually still a clean dismiss, none of the cost.
      window.dispatchEvent(new Event("hima:intro-complete"));

      await animate(
        ".preloader-overlay",
        { opacity: 0 },
        { duration: 1 * speed, ease: "easeInOut" },
      );
      if (cancelled) return;

      animate(".preloader-overlay", { display: "none" }, { duration: 0 });
    };

    playSequence();

    return () => {
      cancelled = true;
    };
  }, [reduceMotion, animate]);

  if (reduceMotion || skip) return null;

  return (
    <div ref={scope} className="preloader-root" aria-hidden="true">
      <div className="preloader-overlay">
        {/* Same light fog gradient the old loader used — kept as a separate
            blurred layer so the blur doesn't also hit the logo above it. */}
        <div className="preloader-bg" />
        <div
          className="preloader-logo"
          style={{ opacity: 0, filter: "brightness(0) blur(10px)" }}
        >
          <SiteImage
            src="/images/logo/rara.png"
            alt=""
            fill
            priority
            sizes="180px"
          />
        </div>
      </div>
    </div>
  );
}
