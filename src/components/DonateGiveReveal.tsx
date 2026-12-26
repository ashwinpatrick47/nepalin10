"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// Same opaque shutter wipe as the homepage's Why Nepal section
// (.why-nepal-shutter in globals.css): a full-bleed panel sits over the
// content and slides once, fully off to the left, the first time this
// section scrolls into view — revealing what's underneath rather than
// fading or sliding the content itself.
//
// The background photo itself gets the same continuous scroll-linked y
// parallax as Why Nepal's own media (WhyNepalNote.tsx: useScroll against
// this section, offset ["start end","end start"] so the range stays
// well-behaved even when the section is close to one viewport tall) —
// the mountains drift as you scroll past rather than sitting dead still.
export default function DonateGiveReveal({
  children,
  className,
  id,
  mediaSrc,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  mediaSrc: string;
}) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? ["0%", "0%"] : ["-8%", "8%"],
  );

  return (
    <div className={className} id={id} ref={sectionRef}>
      <div className="donate-give-media" aria-hidden="true">
        <motion.div className="donate-give-media-inner" style={{ y: imageY }}>
          <Image src={mediaSrc} alt="" fill sizes="100vw" />
        </motion.div>
      </div>
      <div className="donate-give-scrim" aria-hidden="true" />
      {children}
      <motion.div
        className="donate-give-shutter"
        aria-hidden="true"
        initial={reduceMotion ? false : { x: "0%" }}
        whileInView={{ x: "-100%" }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
      />
    </div>
  );
}
