import type { Metadata } from "next";
import Link from "next/link";
import DraftCopy from "@/components/DraftCopy";
import FloatingNav from "@/components/FloatingNav";
import Footer from "@/components/Footer";
import PageHero, { HeroActions } from "@/components/PageHero";
import { DONATE_PAGE } from "@/lib/run";
import "./donate/donate.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

// A broken or mistyped link (often from social media) lands on the same
// Himalayan opening scene as the homepage rather than on Next's bare
// default page: one line, a way home, the Donate pill, and the nav.
export default function NotFound() {
  return (
    <main className="not-found-page">
      <FloatingNav subpage active="" />
      <PageHero
        kicker="404"
        title="OFF ROUTE"
        actions={<HeroActions donateHref={DONATE_PAGE} />}
        intro={
          <DraftCopy note="error page message">
            This page doesn&rsquo;t exist, but the run does.
          </DraftCopy>
        }
        cta={
          <Link className="foundation-cta" href="/">
            <span className="foundation-cta-fill" aria-hidden="true" />
            <span className="foundation-cta-label">Back to the homepage</span>
            <span className="foundation-cta-circle" aria-hidden="true">
              <span className="foundation-cta-arrow">&#8594;</span>
            </span>
          </Link>
        }
      />
      <Footer />
    </main>
  );
}
