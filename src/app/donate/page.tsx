import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteImage from "@/components/SiteImage";
import AnimatedStats from "@/components/AnimatedStats";
import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import DonateButton from "@/components/DonateButton";
import DonateFAQ from "@/components/DonateFAQ";
import DonateGiveReveal from "@/components/DonateGiveReveal";
import DonateProgressLine from "@/components/DonateProgressLine";
import FloatingAnimation from "@/components/FloatingAnimation";
import Footer from "@/components/Footer";
import { HeroActions } from "@/components/PageHero";
import RevealCard from "@/components/RevealCard";
import TextStagger from "@/components/TextStagger";
import { DONATE_URL, RUN, SITE_URL } from "@/lib/run";
import { getDonateTotal, REFRESH_SECONDS } from "@/lib/donateTotal";
import "./donate.css";

const PAGE_URL = `${SITE_URL}/donate`;
const TITLE = "Donate to Nepal in 10 | Rahul Sharma for Nepal Heart Foundation";
const DESCRIPTION =
  "Back Rahul Sharma's 1,027 km run across Nepal, 16 to 26 January 2027. Your gift goes to Nepal Heart Foundation. See the total and give.";

// The root layout's canonical points at the homepage; this page must name
// itself, or Google is told to drop it. openGraph is replaced as a whole in
// child metadata, so the share image is repeated here.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Donate to Nepal in 10",
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: "Nepal in 10",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "A monastery and prayer flags against the Himalayas",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Donate to Nepal in 10",
    description: DESCRIPTION,
    images: ["/images/og-image.jpg"],
  },
};

// The page is rebuilt with the fundraiser's latest figures at most every
// REFRESH_SECONDS (src/lib/donateTotal.ts), with no deploy.
export const revalidate = 900;

const SHARE_TEXT = `I'm backing Rahul Sharma's ${RUN.distance} run across Nepal for ${RUN.charity}. Join me:`;
const SHARE_LINKS = [
  { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${PAGE_URL}`)}` },
  { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(PAGE_URL)}` },
  { label: "X", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(PAGE_URL)}` },
  { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(PAGE_URL)}` },
];

// Built from the homepage's own pieces, in the homepage's order of
// effects: the Himalayan hero (same layers, marks and preloader hand-off),
// content sliding up over it on the dark background, the page turning
// light for the neon heart (as the homepage's donation section does), then
// dark again for the close, the red Rara mark, and the footer.
export default async function DonatePage() {
  const total = await getDonateTotal();
  const money = (n: number) =>
    `${total.currencySymbol}${new Intl.NumberFormat("en-US").format(n)}`;
  const percent = Math.min(100, Math.round((total.raised / total.target) * 100));
  const updatedLabel = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${total.updated}T00:00:00Z`));
  const refreshMinutes = Math.round(REFRESH_SECONDS / 60);

  return (
    <main className="donate-page">
      {/* This page's own title card — flat black, one word, in the brand
          pink. Deliberately NOT <PageHero>: that's the homepage's pinned
          Himalaya-photo scroll window (220svh track, three parallax
          layers), and reusing that scroll mechanism here, even re-skinned,
          was still "the mountain" under a coat of paint. This is a plain,
          un-pinned section — no parallax, no shared hero machinery.
          FloatingNav (the bottom pill) is deliberately not rendered here —
          the logo mark above already links home, and the pill was landing
          on top of whatever section happened to be in view underneath it. */}
      <section className="donate-title-card">
        <FloatingAnimation
          className="donate-title-card-glow"
          colorStops={["#ff2d78", "#8b2fff", "#ff2d78"]}
        />
        <Link href="/" aria-label="Nepal in 10 home" className="donate-title-card-mark">
          <SiteImage src="/images/logo/rara.png" alt="" width={88} height={88} />
        </Link>
        <HeroActions donateLabel="Give now" donateHref={DONATE_URL} external />
        <p className="donate-title-kicker">For {RUN.charity}</p>
        <h1>DONATE</h1>
        <p className="donate-title-sub">
          {RUN.distance} across Nepal — {RUN.screeningGoal} children, one goal: {RUN.cause}.
        </p>
      </section>

      <section className="story-content donate-story">
        <div className="donate-raised">
          <RevealCard className="donate-charity-logo">
            <a href={RUN.charityUrl} target="_blank" rel="noopener noreferrer" aria-label={`${RUN.charity} website`}>
              {/* Plain next/image, not SiteImage: this file is only in
                  /public, not on Cloudinary. Unoptimized so the browser gets
                  the sharp transparent WebP as-is (the optimizer re-encoded
                  it smaller and blurrier). */}
              <Image src="/images/logo/nhf-logo.webp" alt={`${RUN.charity} logo`} width={480} height={480} unoptimized />
            </a>
          </RevealCard>
          <TextStagger as="span" className="narrative-kicker" />
          <TextStagger
            as="h2"
            className="donation-heading"
            startDelay={0.15}
            lines={[
              "Every kilometre",
              <em key="em">counts twice.</em>,
            ]}
          />

          <AnimatedStats
            ariaLabel="Fundraising totals"
            stats={[
              { number: money(total.raised), label: `Raised (${total.currencyCode})` },
              { number: money(total.target), label: `Target (${total.currencyCode})` },
              { number: String(total.donors), label: "Donors" },
            ]}
          />

          {/* <DonateProgressLine percent={percent} />
          <CinematicTextReveal className="donate-progress-note" delay={0.2}>
            <p>
              {total.live ? (
                <>
                  {percent}% of the target. Live from the fundraiser, updated
                  every {refreshMinutes} minutes.
                </>
              ) : (
                <>{percent}% of the target, as of {updatedLabel}.</>
              )}
            </p>
          </CinematicTextReveal> */}
        </div>

        {/* This page's own "give" moment — a full-bleed photo behind
            centered white text, the same shape as the homepage's Why Nepal
            stage, not the homepage's self-drawing neon heart (that's
            Donation.tsx, kept for the homepage only; recycling its exact
            signature visual here was the main "looks recycled" complaint)
            and not the big distance figure this used to pair it with. */}
        <DonateGiveReveal className="donate-give" id="give" mediaSrc="/images/himalaya-mountains.jpg">
          <div className="donate-give-copy">
            <TextStagger as="span" className="narrative-kicker" text="Give now" />
            <TextStagger
              as="h2"
              className="donation-heading"
              startDelay={0.15}
              lines={[
                `Run ${RUN.distance}`,
                <em key="em">with Rahul.</em>,
              ]}
            />
            <CinematicTextReveal className="donation-body" delay={0.3}>
              <p>
                {RUN.runner} runs the {RUN.highway} across Nepal, west to east,
                from {RUN.dates}. Every donation goes to {RUN.charity}{" "}
                through the charity&rsquo;s own fundraiser for the run, to fund{" "}
                {RUN.cause} for {RUN.screeningGoal} people.
              </p>
            </CinematicTextReveal>
            <div className="donation-ctas">
              <DonateButton label="Give now" external />
              <a
                className="donation-cta donation-cta-secondary"
                href={RUN.charityUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="donation-cta-fill" aria-hidden="true" />
                <span className="donation-cta-label">About the foundation</span>
                <span className="donation-cta-circle" aria-hidden="true">
                  <span className="donation-cta-arrow">&#8594;</span>
                </span>
              </a>
            </div>
            <p className="donation-footnote">
              You&rsquo;ll complete your gift on {RUN.charity}&rsquo;s
              fundraiser page at WhyDonate, where payments are processed
              securely by Stripe.
            </p>
          </div>
        </DonateGiveReveal>

        <section className="donate-details" aria-labelledby="donate-details-heading">
          <div className="donate-details-copy">
            <TextStagger as="span" className="narrative-kicker" text="The details" />
            <TextStagger
              as="h2"
              id="donate-details-heading"
              className="foundation-heading"
              startDelay={0.15}
              lines={["Where your", <em key="em">gift goes.</em>]}
            />
          </div>

          <div className="donate-detail-list">
            <RevealCard className="donate-detail-row" index={0}>
              <span className="donate-detail-index" aria-hidden="true">01</span>
              <TextStagger as="span" className="why-nepal-bio-label donate-detail-label" text="Cause" />
              <p className="donate-row-body">
                Every donation funds {RUN.charity}&rsquo;s {RUN.cause}. The
                goal is to screen {RUN.screeningGoal} people across Nepal.
              </p>
            </RevealCard>

            <RevealCard className="donate-detail-row" index={1}>
              <span className="donate-detail-index" aria-hidden="true">02</span>
              <TextStagger as="span" className="why-nepal-bio-label donate-detail-label" text="Companies" />
              <p className="donate-row-body">
                To match your team&rsquo;s gifts or give as a business, email{" "}
                <a className="donate-inline-link" href={`mailto:${RUN.contactEmail}`}>
                  {RUN.contactEmail}
                </a>
                .
              </p>
            </RevealCard>
          </div>
        </section>

        {/* <DonateFAQ /> */}

        <section className="socials-section donate-share">
          <TextStagger as="span" className="narrative-kicker" text="Spread the word" />
          <TextStagger as="h2" className="socials-heading" text="Share the run" startDelay={0.15} />
          <CinematicTextReveal className="donate-share-stage" delay={0.3}>
            <p className="donate-share-body">
              Every share brings the next donor a step closer.
            </p>
            <div className="donate-share-links">
              {SHARE_LINKS.map((link) => (
                <a
                  key={link.label}
                  className="socials-link donate-share-link"
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </CinematicTextReveal>
        </section>

        <div className="why-nepal-brand-strip">
          <div className="why-nepal-brand-strip-red" aria-hidden="true" />
        </div>
      </section>

      <Footer />
    </main>
  );
}
