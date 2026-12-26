"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

// A pinned hand-off (sticky, same mechanic as CinematicImageFrame's
// .story-image-sticky — not the homepage hero's own pin): the logo holds
// in place while it's read, then gives way to the heading stacked in the
// exact same spot.
//
// The swap is a boolean (`revealed`), not opacity/blur read directly off
// scrollYProgress every frame — real scroll input isn't perfectly
// monotonic (trackpad/wheel momentum settling can produce a tiny backward
// blip even while the user is, overall, still scrolling down), and a value
// bound straight to scroll position flickers right back across its own
// threshold when that happens — which read as "the logo coming back"
// while still scrolling forward. Two different thresholds with a wide gap
// between them (reveal at 0.65, un-reveal only below 0.25) absorb that kind
// of jitter, while a real, deliberate scroll back up toward the top of
// this section still crosses the lower one and correctly brings the logo
// back.
export default function DonateRaisedIntro({
  logo,
  children,
}: {
  logo: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setRevealed((prev) => {
      if (!prev && value >= 0.65) return true;
      if (prev && value <= 0.25) return false;
      return prev;
    });
  });

  const show = reduceMotion || revealed;

  return (
    <section ref={ref} className="donate-raised-intro">
      <div className="donate-raised-intro-sticky">
        <motion.div
          className="donate-raised-intro-mark"
          initial={false}
          animate={{ opacity: show ? 0 : 1, filter: show ? "blur(20px)" : "blur(0px)" }}
          transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden={show}
        >
          {logo}
        </motion.div>
        <motion.div
          className="donate-raised-intro-copy"
          initial={false}
          animate={{
            opacity: show ? 1 : 0,
            filter: show ? "blur(0px)" : "blur(12px)",
            y: show ? 0 : 16,
          }}
          transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}
