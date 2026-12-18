"use client";

import { useEffect, useRef, useState } from "react";
import SiteImage from "@/components/SiteImage";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import TextStagger from "@/components/TextStagger";
import DraftCopy from "@/components/DraftCopy";
import { RUN } from "@/lib/run";

// Two-column layout — copy on the left, the photo pile on the right — with
// the pile ported from project-run-1's ProjectGrid/ProjectCard: each card is
// `position: sticky` at its own small top offset (so it catches and holds
// while the next card scrolls up from below and buries it, growing the pile
// as you scroll), one image per card, and a whileInView clip-path/fade
// entrance. Each buried card also shrinks toward its own resting scale
// (Math.min(1, 0.76 + index*0.08), the reference's exact formula) as the
// shared scroll progress advances, so earlier photos visibly recede/shrink
// back behind the current front card instead of staying edge-to-edge with
// it — that recession is the point, not a misalignment bug. The copy
// column is sticky too (see .foundation-copy), so the heading/body/CTA
// hold in place for the whole time the pile is still building beside them,
// rather than scrolling off before it finishes.
// Only 3 of these are unique to this stack (mountains/monastery/valley);
// clouds and the flag are reused from elsewhere on the site (WhyNepal) —
// there wasn't enough distinct photography to fill 5 cards otherwise, and
// the user opted to reuse rather than trim the pile back down to 3.
const STACK_IMAGES: readonly { src: string; alt: string; caption: string }[] = [
  {
    src: "/images/found-1.jpg",
    alt: "",
    caption: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  },
  {
    src: "/images/found-2.jpg",
    alt: "",
    caption: "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  },
  {
    src: "/images/found-3.jpg",
    alt: "",
    caption: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
  },
  {
    src: "/images/found-4.jpg",
    alt: "",
    caption: "Duis aute irure dolor in reprehenderit in voluptate velit esse.",
  },
  {
    src: "/images/found-5.jpg",
    alt: "",
    caption: "Excepteur sint occaecat cupidatat non proident, sunt in culpa.",
  },
];

function FoundationStackCard({
  image,
  index,
  progress,
  isMobile,
}: {
  image: (typeof STACK_IMAGES)[number];
  index: number;
  progress: MotionValue<number>;
  isMobile: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const restingScale = Math.min(1, 0.76 + index * 0.08);
  const visualScale = useTransform(progress, [0, 1], reduceMotion || isMobile ? [1, 1] : [1, restingScale]);

  // On mobile the pile collapses to plain stacked cards (no sticky pinning,
  // no scale-recede — see isMobile above), so each card gets its own small
  // scroll-linked y-parallax instead, matching the image movement WhyNepal
  // and Testimonials already have elsewhere on the site. Scoped to this
  // card's own scroll range (not the shared pile progress) since each card
  // now scrolls through the viewport independently in normal flow.
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: cardProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(
    cardProgress,
    [0, 1],
    reduceMotion || !isMobile ? ["0%", "0%"] : ["-8%", "8%"],
  );

  return (
    <div
      className="foundation-stack-card-shell"
      style={{ top: `${8 + index * 5}vh`, zIndex: index + 1 }}
    >
      <motion.div
        ref={cardRef}
        className="foundation-stack-card"
        initial={reduceMotion ? false : { opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        style={{ scale: visualScale }}
      >
        <div className="foundation-stack-image-frame">
          <motion.div className="foundation-stack-image-inner" style={{ y: imageY }}>
            <SiteImage
              className="foundation-stack-image"
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 700px) 90vw, 45vw"
            />
          </motion.div>
        </div>
        {/* Caption feature — turned off for now per request, not deleted.
            A solid-background panel below the photo, not text overlaid on
            it, but still inside this same overflow:hidden card rather than
            sitting below it in ordinary page flow: with cards piling via
            position:sticky, anything outside a card's own clipped box can
            peek out from behind the next card covering it. Keeping image +
            caption as one clipped unit means the whole card gets covered as
            a piece — never just the photo. Uncomment to bring it back. */}
        {/* <p className="foundation-stack-caption">{image.caption}</p> */}
      </motion.div>
    </div>
  );
}

function FoundationStack() {
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start start", "end start"],
  });

  // Below 700px the pile collapses to plain stacked photos (see
  // .foundation-stack-card-shell in the mobile media query) — no sticky
  // pinning, so the scale-recede effect has nothing to recede behind and
  // is turned off here rather than left to run disconnected from any pile.
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div ref={listRef} className="foundation-stack-list">
      {STACK_IMAGES.map((image, index) => (
        <FoundationStackCard
          key={`${image.src}-${index}`}
          image={image}
          index={index}
          progress={scrollYProgress}
          isMobile={isMobile}
        />
      ))}
    </div>
  );
}

export default function FoundationCharity() {
  const reduceMotion = useReducedMotion();

  // CinematicTextReveal's whileInView threshold (amount:0.35) is a fraction
  // of ITS OWN element's height — unreachable once that element is taller
  // than roughly 3 viewports, which the pile now is (6 stacked cards with
  // scroll-room between them). So it wraps only the short sticky copy block
  // here rather than the whole section; each stacked card already has its
  // own working whileInView entrance sized to the card itself.
  //
  // The CTA sits outside that reveal, in its own plain opacity fade — the
  // reveal's clip-path wipes in from the bottom, and since the button was
  // the last (bottom-most) thing in that block, the clip sliced straight
  // through its pill shape mid-animation instead of fading it in cleanly.
  return (
    <div className="foundation-charity" id="foundation">
      <div className="foundation-copy">
      <div className="foundation-copy-range">
        <div className="foundation-copy-sticky">
          <div className="foundation-copy-text">
            <TextStagger as="span" className="narrative-kicker" text="Foundation & Charity" />
            <TextStagger
              as="h2"
              className="foundation-heading"
              startDelay={0.15}
              lines={["Running toward", "something", <em key="em">bigger.</em>]}
            />
            <CinematicTextReveal className="foundation-body" delay={0.3}>
              <p>
                <DraftCopy note="new wording: the flood-relief paragraph rewritten around RHD screening">
                  Every step carries a purpose. This journey funds Nepal Heart Foundation&rsquo;s {RUN.cause}, with a goal of screening {RUN.screeningGoal} people across Nepal. By running together, we hope to turn every kilometre into a heart checked in time.
                </DraftCopy>
              </p>
            </CinematicTextReveal>
          </div>
          <motion.a
            className="foundation-cta"
            href="https://nepalheart.org.np/"
            target="_blank"
            rel="noopener noreferrer"
            initial={reduceMotion ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          >
            <span className="foundation-cta-fill" aria-hidden="true" />
            <span className="foundation-cta-label">Learn about the foundation</span>
            <span className="foundation-cta-circle" aria-hidden="true">
              <span className="foundation-cta-arrow">&#8594;</span>
            </span>
          </motion.a>
        </div>
      </div>
      </div>

      <FoundationStack />
    </div>
  );
}
