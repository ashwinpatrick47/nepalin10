"use client";

import { motion, useReducedMotion } from "framer-motion";

// A thin pink line that fills to the share of the target raised, once,
// when it scrolls into view. Same 1px-track-and-pink-fill language as the
// testimonials progress bar, with the reveal easing the cards and stats
// use ([.16, 1, .3, 1]).
export default function DonateProgressLine({ percent }: { percent: number }) {
  const reduceMotion = useReducedMotion();
  const width = `${Math.max(percent, 1)}%`;
  return (
    <div
      className="donate-progress-track"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={`${percent}% of the target raised`}
    >
      <motion.span
        className="donate-progress-fill"
        initial={reduceMotion ? false : { width: "0%" }}
        whileInView={{ width }}
        style={reduceMotion ? { width } : undefined}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 2.25, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}
