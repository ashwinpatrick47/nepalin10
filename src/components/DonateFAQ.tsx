"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RUN } from "@/lib/run";

// Ported from Framer's FAQs component (framer.com/m/FAQs-2cVV): a rounded
// "pill group" accordion where only one row is open at a time, with the
// same spring (damping:60, stiffness:500, mass:1) driving the height
// change. Unlike the source component this stays a real button with
// aria-expanded/aria-controls rather than a details/summary pair, since
// opening it now needs JS either way for the height-spring animation.
const FAQS: readonly { q: string; a: ReactNode }[] = [
  {
    q: "When does the run start and finish?",
    a: <>It starts on 16 January 2027 and finishes on 26 January 2027.</>,
  },
  {
    q: "What route does Rahul take?",
    a: (
      <>
        He runs the {RUN.highway} from {RUN.startTown} in the far west to{" "}
        {RUN.finishTown} in the east: {RUN.distance} in {RUN.days} days,{" "}
        {RUN.dailyAverage} a day.
      </>
    ),
  },
  {
    q: "Which charity does the run support?",
    a: (
      <>
        {RUN.charity}. Donations go through the charity&rsquo;s own
        fundraiser for the run and fund {RUN.cause}, with a goal of
        screening {RUN.screeningGoal} people across Nepal.
      </>
    ),
  },
  {
    q: "How do I donate?",
    a: (
      <>
        Use any Donate button on this site. It takes you to our donate page,
        then to {RUN.charity}&rsquo;s fundraiser on WhyDonate, where payments
        are processed securely by Stripe.
      </>
    ),
  },
  {
    q: "How can I follow the run live?",
    a: (
      <>
        Live tracking switches on when the run starts on 16 January 2027.
        Use the Track me button at the top of this page.
      </>
    ),
  },
  {
    q: "How often is the total updated?",
    a: (
      <>
        Automatically. The total on our donate page is read from the
        fundraiser itself every 15 minutes, so it&rsquo;s always close to
        the figure on WhyDonate.
      </>
    ),
  },
];

const FAQ_SPRING = { type: "spring", damping: 60, stiffness: 500, mass: 1 } as const;

export default function DonateFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="donate-faq" id="faq" aria-labelledby="donate-faq-heading">
      <span className="narrative-kicker">Questions</span>
      <h2 className="donate-faq-heading" id="donate-faq-heading">
        Before you give
      </h2>
      <div className="donate-faq-list">
        {FAQS.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div className="donate-faq-item" data-open={isOpen} key={item.q}>
              <button
                type="button"
                className="donate-faq-trigger"
                aria-expanded={isOpen}
                aria-controls={`donate-faq-panel-${i}`}
                onClick={() => setOpenIndex(isOpen ? null : i)}
              >
                <h3>{item.q}</h3>
                <span className="donate-faq-icon-chip" aria-hidden="true">
                  <span className="donate-faq-icon" />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`donate-faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`donate-faq-panel-${i}`}
                    className="donate-faq-panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={FAQ_SPRING}
                    style={{ overflow: "hidden" }}
                  >
                    <p>{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
