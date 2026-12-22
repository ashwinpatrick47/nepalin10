import type { Metadata } from "next";
import Image from "next/image";
import AnimatedStats from "@/components/AnimatedStats";
import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import DonateButton from "@/components/DonateButton";
import DonateFAQ from "@/components/DonateFAQ";
import DonateProgressLine from "@/components/DonateProgressLine";
import Donation from "@/components/Donation";
import DraftCopy, { DraftPlaceholder, SHOW_DRAFT_MARKERS } from "@/components/DraftCopy";
import FloatingNav from "@/components/FloatingNav";
import Footer from "@/components/Footer";
import PageHero, { HeroActions } from "@/components/PageHero";
import RevealCard from "@/components/RevealCard";
import SceneTone from "@/components/SceneTone";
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
      <FloatingNav subpage active="donate" />
      <SceneTone lightAfter=".donate-raised" darkAfter=".donate-faq" />

      <PageHero
        tall
        kicker="Give back"
        title="DONATE"
        nepali={<DraftCopy note="Nepali word under the title (दान, donation)">दान</DraftCopy>}
        actions={<HeroActions donateLabel="Give now" donateHref={DONATE_URL} external />}
        intro={
          <>
            {money(total.raised)} {total.currencyCode} raised so far for {RUN.charity}.
            <span className="hero-intro-facts">
              <span>{RUN.dates}</span>
              <span className="hero-intro-facts-sep" aria-hidden="true"> · </span>
              <span>
                {percent}% of the {money(total.target)} {total.currencyCode} target
              </span>
            </span>
          </>
        }
      />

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
          <TextStagger as="span" className="narrative-kicker" text="Raised so far" />
          <TextStagger
            as="h2"
            className="donation-heading"
            startDelay={0.15}
            lines={[
              <DraftCopy key="a" note="totals headline">Every kilometre</DraftCopy>,
              <em key="em"><DraftCopy note="totals headline">counts twice.</DraftCopy></em>,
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

          <DonateProgressLine percent={percent} />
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
          </CinematicTextReveal>
        </div>

        <Donation
          id="give"
          kicker="Give now"
          lines={[
            <DraftCopy key="a" note="donate page headline">Run {RUN.distance}</DraftCopy>,
            <em key="em"><DraftCopy note="donate page headline">with Rahul.</DraftCopy></em>,
          ]}
          body={
            <>
              {RUN.runner} runs the {RUN.highway} across Nepal, west to east,
              from {RUN.dates}. Every donation goes to {RUN.charity}{" "}
              through the charity&rsquo;s own fundraiser for the run, to fund{" "}
              {RUN.cause} for {RUN.screeningGoal} people.
            </>
          }
          ctas={
            <>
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
            </>
          }
          footnote={
            <>
              You&rsquo;ll complete your gift on {RUN.charity}&rsquo;s
              fundraiser page at WhyDonate, where payments are processed
              securely by Stripe.
            </>
          }
        />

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

          <div className="why-nepal-bio-rows donate-glass-rows">
            <RevealCard className="why-nepal-bio-row donate-glass" index={0}>
              <TextStagger as="span" className="why-nepal-bio-label" text="Cause" />
              <p className="donate-row-body">
                Every donation funds {RUN.charity}&rsquo;s {RUN.cause}. The
                goal is to screen {RUN.screeningGoal} people across Nepal.
              </p>
            </RevealCard>

            {SHOW_DRAFT_MARKERS ? (
              <RevealCard className="why-nepal-bio-row donate-glass" index={1}>
                <span className="why-nepal-bio-label">Your gift</span>
                <DraftPlaceholder label="What your gift does (optional)">
                  Three amounts, each tied to a real cost the charity confirms,
                  will go here once the charity provides them.
                </DraftPlaceholder>
              </RevealCard>
            ) : null}

            <RevealCard className="why-nepal-bio-row donate-glass" index={2}>
              <TextStagger as="span" className="why-nepal-bio-label" text="Companies" />
              <p className="donate-row-body">
                To match your team&rsquo;s gifts or give as a business, email{" "}
                <a className="donate-inline-link" href={`mailto:${RUN.contactEmail}`}>
                  {RUN.contactEmail}
                </a>
                .
              </p>
            </RevealCard>

            {SHOW_DRAFT_MARKERS ? (
              <RevealCard className="why-nepal-bio-row donate-glass" index={3}>
                <span className="why-nepal-bio-label">Tax</span>
                <DraftPlaceholder label="Tax note">
                  Whether gifts are tax deductible in Australia and Nepal. This
                  stays off the page until the charity confirms it in writing.
                </DraftPlaceholder>
              </RevealCard>
            ) : null}
          </div>
        </section>

        <DonateFAQ />

        <section className="socials-section donate-share">
          <TextStagger as="span" className="narrative-kicker" text="Spread the word" />
          <TextStagger as="h2" className="socials-heading" text="Share the run" startDelay={0.15} />
          <CinematicTextReveal className="donate-share-stage" delay={0.3}>
            <p className="donate-share-body">
              <DraftCopy note="share line">
                Every share brings the next donor a step closer.
              </DraftCopy>
            </p>
            <div className="socials-links-row">
              {SHARE_LINKS.map((link) => (
                <a
                  key={link.label}
                  className="socials-link"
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
