import DraftCopy from "@/components/DraftCopy";
import { RUN } from "@/lib/run";
import type { ReactNode } from "react";

// Plain <details>/<summary>: every answer is in the prerendered HTML (so
// search engines and AI assistants can read it), opens without JavaScript,
// and works with the keyboard out of the box. Each answer leads with one
// sentence that stands on its own, since that is the part that gets quoted.
const FAQS: readonly { q: string; a: ReactNode }[] = [
  {
    q: "When does the run start and finish?",
    a: <>It starts on 16 January 2027 and finishes on 26 January 2027.</>,
  },
  {
    q: "What route does Rahul take?",
    a: (
      <DraftCopy note="start and finish town names">
        He runs the {RUN.highway} from {RUN.startTown} in the far west to{" "}
        {RUN.finishTown} in the east: {RUN.distance} in {RUN.days} days,{" "}
        {RUN.dailyAverage} a day.
      </DraftCopy>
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
      <DraftCopy note="who updates the total, and how often">
        The total on our donate page is updated every week until the run
        starts, then daily during the run.
      </DraftCopy>
    ),
  },
];

export default function DonateFAQ() {
  return (
    <section className="donate-faq" id="faq" aria-labelledby="donate-faq-heading">
      <span className="narrative-kicker">Questions</span>
      <h2 className="donate-faq-heading" id="donate-faq-heading">
        Before you give
      </h2>
      <div className="donate-faq-list">
        {FAQS.map((item) => (
          <details className="donate-faq-item" key={item.q}>
            <summary>
              <h3>{item.q}</h3>
              <span className="donate-faq-icon" aria-hidden="true" />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
