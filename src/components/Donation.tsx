"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import TextStagger from "@/components/TextStagger";
import DonateButton from "@/components/DonateButton";
import { RUN } from "@/lib/run";

// Full, round "neon sign" heart (symmetric, plump lobes — not the earlier
// hand-drawn asymmetric version) — drawn live as the section scrolls into
// view via framer-motion's pathLength, rather than a static icon. See
// TopographicMap.tsx for this site's other "line draws itself on scroll"
// pattern; this one uses framer-motion's built-in pathLength instead of
// that component's manual dasharray math, since there's no need here for a
// point-on-path marker to track along it. One clean line, not a sketchy
// multi-stroke drawing — the neon look (four stacked glow layers below) is
// where the richness lives.
const HEART_PATH =
  "M100,172 C55,138 18,104 11,66 C5,34 24,9 53,9 C73,9 90,22 100,42 C110,22 127,9 147,9 C176,9 195,34 189,66 C182,104 145,138 100,172 Z";

// Small embers drifting up past the heart once it's drawn — positions/
// timings are fixed (not Math.random()) so server and client render the
// same markup; the organic feel comes from each having its own offset and
// duration, not from true randomness.
const EMBERS = [
  { left: "14%", delay: 0, duration: 5.2, size: 4 },
  { left: "28%", delay: 1.4, duration: 6.4, size: 3 },
  { left: "46%", delay: 2.6, duration: 5.8, size: 5 },
  { left: "60%", delay: 0.7, duration: 6.9, size: 3 },
  { left: "76%", delay: 2.1, duration: 5.4, size: 4 },
  { left: "88%", delay: 3.4, duration: 7.2, size: 3 },
];

// Goes to /donate (total, trust notes, then the charity's fundraiser),
// like every other Donate button on the site — see DonateButton. Labelled
// "Learn more" rather than "Donate to ..." since this button itself only
// lands on our own /donate page, not the charity's actual fundraiser.
const DONATION_LABEL = "Learn more";

// Everything defaults to the homepage section. /donate passes its own
// kicker, heading lines, body, buttons and footnote, and gets the same
// staggered reveals, the same self-drawing neon heart and the same button
// entrance.
export default function Donation({
  id = "donate",
  kicker = "Give back",
  lines = ["Every step", <em key="em">draws a heartbeat.</em>],
  body,
  ctas,
  footnote,
}: {
  id?: string;
  kicker?: string;
  lines?: React.ReactNode[];
  body?: React.ReactNode;
  ctas?: React.ReactNode;
  footnote?: React.ReactNode;
} = {}) {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Finishes early in the section's scroll range so the heart is already
  // whole by the time the rest of the section (CTAs included) has scrolled
  // into view, rather than still being drawn once everything below it is
  // already visible.
  const pathLength = useTransform(scrollYProgress, [0.04, 0.26], [0, 1]);
  const heartOpacity = useTransform(scrollYProgress, [0.02, 0.08], [0, 1]);

  return (
    <div className="donation-section" ref={sectionRef} id={id}>
      <TextStagger as="span" className="narrative-kicker" text={kicker} />
      <TextStagger
        as="h2"
        className="donation-heading"
        startDelay={0.15}
        lines={lines}
      />
      <CinematicTextReveal className="donation-body" delay={0.3}>
        <p>
          {body ?? (
            <>
              This run doesn&rsquo;t end at the finish line. Every donation
              goes to {RUN.charity}, through the charity&rsquo;s own
              fundraiser for the run, to fund {RUN.cause}: the goal is to
              screen {RUN.screeningGoal} people across Nepal.
            </>
          )}
        </p>
      </CinematicTextReveal>

      <motion.div
        className="donation-heart-wrap"
        style={reduceMotion ? undefined : { opacity: heartOpacity }}
      >
        {!reduceMotion && (
          <div className="donation-embers" aria-hidden="true">
            {EMBERS.map((ember, i) => (
              <span
                key={i}
                className="donation-ember"
                style={
                  {
                    left: ember.left,
                    "--ember-size": `${ember.size}px`,
                    "--ember-delay": `${ember.delay}s`,
                    "--ember-duration": `${ember.duration}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}
        <svg
          className="donation-heart"
          viewBox="0 0 200 182"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <filter
              id="donationHeartGlowSoft"
              x="-80%"
              y="-80%"
              width="260%"
              height="260%"
            >
              <feGaussianBlur stdDeviation="9" />
            </filter>
            <filter
              id="donationHeartGlowMed"
              x="-80%"
              y="-80%"
              width="260%"
              height="260%"
            >
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
            <filter
              id="donationHeartGlowTight"
              x="-80%"
              y="-80%"
              width="260%"
              height="260%"
            >
              <feGaussianBlur stdDeviation="1.8" />
            </filter>
          </defs>
          {/* Four layers building one neon tube: wide soft bloom, medium
              bloom, a tight saturated glow, then a white-hot core on top —
              all sharing the same draw progress so it reads as a single
              line lighting up, not separate strokes. */}
          <motion.path
            d={HEART_PATH}
            className="donation-heart-glow donation-heart-glow-soft"
            style={
              reduceMotion
                ? undefined
                : { pathLength, filter: "url(#donationHeartGlowSoft)" }
            }
          />
          <motion.path
            d={HEART_PATH}
            className="donation-heart-glow donation-heart-glow-med"
            style={
              reduceMotion
                ? undefined
                : { pathLength, filter: "url(#donationHeartGlowMed)" }
            }
          />
          <motion.path
            d={HEART_PATH}
            className="donation-heart-glow donation-heart-glow-tight"
            style={
              reduceMotion
                ? undefined
                : { pathLength, filter: "url(#donationHeartGlowTight)" }
            }
          />
          <motion.path
            d={HEART_PATH}
            className="donation-heart-core"
            style={reduceMotion ? undefined : { pathLength }}
          />
        </svg>
      </motion.div>

      <motion.div
        className="donation-ctas"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
      >
        {ctas ?? <DonateButton label={DONATION_LABEL} />}
      </motion.div>
      {footnote ? (
        <motion.p
          className="donation-footnote"
          initial={reduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
        >
          {footnote}
        </motion.p>
      ) : null}
    </div>
  );
}
