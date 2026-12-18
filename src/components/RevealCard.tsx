"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

// A card that rises and fades in once, as it scrolls into view: the same
// entrance as the Foundation section's stacked photo cards (34px rise,
// 1.1s, [.22, 1, .36, 1]), staggered by `index` when several sit together.
export default function RevealCard({
  children,
  className,
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  index?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
