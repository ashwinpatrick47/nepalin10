"use client";

import { useEffect, useRef, useState } from "react";
import SiteImage from "@/components/SiteImage";
import { useScroll } from "framer-motion";
import ManifestoReveal from "@/components/terrain/ManifestoReveal";
import FoundationCharity from "@/components/FoundationCharity";
import Donation from "@/components/Donation";
import RunnerChapter from "@/components/RunnerChapter";
import WhyNepalNote from "@/components/WhyNepalNote";
import BrandsGrid from "@/components/BrandsGrid";
import JournalTeaser from "@/components/JournalTeaser";
import FloatingNav from "@/components/FloatingNav";
// import Testimonials from "@/components/Testimonials"; // WIP — commented out until real quotes/photos exist
import Socials from "@/components/Socials";
import VideoReveal from "@/components/VideoReveal";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";
import { HeroActions, HeroLayers } from "@/components/PageHero";
import { useSceneTone } from "@/components/SceneTone";
import DonateFAQ from "@/components/DonateFAQ";
import { DONATE_PAGE, RUN } from "@/lib/run";


export default function HimalayanParallax() {
  const sceneRef = useRef<HTMLElement>(null);
  const introRevealTimer = useRef<number | null>(null);
  // Only one of these two should ever be playing at a time — pressing the
  // Socials phone's "YouTube" link (which scrolls down to the documentary)
  // pauses the phone video so it doesn't keep playing off-screen, and
  // resuming the phone video (tapping it again) stops the documentary back
  // to its poster frame, and vice versa either direction.
  const [activePlayer, setActivePlayer] = useState<"phone" | "youtube">("phone");

  useEffect(() => {
    let cancelled = false;
    const root = document.documentElement;
    const heroImages = Array.from(
      sceneRef.current?.querySelectorAll("img") ?? [],
    );

    const waitForImage = (image: HTMLImageElement) =>
      new Promise<void>((resolve) => {
        const finish = () => {
          image.removeEventListener("load", finish);
          image.removeEventListener("error", finish);
          resolve();
        };

        if (image.complete) {
          image.decode?.().catch(() => undefined).finally(finish);
          return;
        }

        image.addEventListener("load", finish, { once: true });
        image.addEventListener("error", finish, { once: true });
      });

    Promise.all(heroImages.map(waitForImage)).then(() => {
      if (!cancelled) root.classList.add("hima-assets-ready");
    });

    return () => {
      cancelled = true;
      if (introRevealTimer.current !== null) {
        window.clearTimeout(introRevealTimer.current);
      }
      root.classList.remove("hima-assets-ready", "hima-reveal");
    };
  }, []);

  // Drives --scene-t (0-1): the page background + light text fade from the
  // dark map/ticker/RunnerChapter run to a light theme once RunnerChapter
  // itself has scrolled fully past, then hold at 1 (white) the rest of the
  // way down. Not the same timing as DiagonalReveal's own wipe on the
  // ticker (that one's driven separately, by its own scrollYProgress, so
  // the ticker's text always matches its own panel exactly — see
  // DiagonalReveal.tsx). This used to trigger right after the ticker text
  // disappeared, but RunnerChapter sits immediately after the ticker and is
  // itself a dark full-bleed section with its own hardcoded dark
  // background — the page bg was creeping white while still inside that
  // chapter, showing up as a visible seam between RunnerChapter's fixed
  // #111 and .story-content's lightening background around it. Anchoring
  // to RunnerChapter's own bottom keeps the whole dark run — map, ticker,
  // RunnerChapter — one consistent black until it's actually done. Read
  // every frame rather than on the "scroll" event — Lenis interpolates
  // scrollY smoothly, and a plain scroll listener misses most of that
  // motion. Two things kept this from being free before: re-querying the
  // DOM on every single frame, and calling setProperty on the root element
  // every frame even while t was unchanged (pinned at 0 or 1 for nearly the
  // entire page) — the latter forces a style recalc across every element
  // reading the variable, for the whole scroll session, not just the brief
  // window it's actually animating. Both fixed here: the element is looked
  // up once, and setProperty only fires when the rounded value actually
  // moves.
  // --dusk-t (0-1) is the same idea run a second time, in reverse: once
  // Our Partners has scrolled past, the shared background (and the text
  // colour mixed against it) ramps back from light to dark for the
  // Testimonials chapter onward, rather than Testimonials painting its own
  // separate dark rectangle that leaves a strip of the still-white shared
  // background showing around it. Anchored to .brands-section's bottom
  // edge the same way --scene-t is anchored to RunnerChapter's.
  // The ramp itself now lives in SceneTone.tsx, shared with /donate.
  useSceneTone(".runner-chapter", ".brands-section");

  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });


  return (
    <main>
      <FloatingNav />

      <section
        id="top"
        ref={sceneRef}
        className="parallax-header"
      >
        <header className="site-header">
          <div className="site-header-center">
            <span>27.7172° N / 85.3240° E</span>
          </div>
        </header>

        <HeroActions donateHref={DONATE_PAGE} />

        <div className="hero-rara-mark" aria-hidden="true">
          <SiteImage src="/images/logo/rara.png" alt="" fill priority sizes="88px" />
        </div>

        <div
          className="hero-project-mark"
          aria-label="An ebb and flow project"
        >
          <span>AN</span>

          <span
            className="hero-project-wordmark"
            aria-hidden="true"
          >
            <SiteImage
              src="/images/logo/title.png"
              alt=""
              fill
              priority
              sizes="72px"
            />
          </span>

          <span>PROJECT</span>
        </div>

        <div className="hero-copy">
          {/* Kicker above the big wordmark, same two-weight treatment as
              before — just swapped which name is large (the actual site
              name, "Nepal in 10") and which is the small eyebrow ("Rara
              Runs", the project's own internal nickname). */}
          <p>Rara Runs</p>
          <h1>
            {/* One line, one mask — splitting "10" onto its own line kept
                landing badly (buried behind the mountain peak, or shrunk
                into an afterthought). Whole phrase together reads as one
                clean statement instead. */}
            <span className="title-mask">
              <span className="title-outline">NEPAL IN 10</span>
            </span>
          </h1>
          <span className="hero-nepali-word">नेपाल</span>
        </div>

        {/* Not nested in .hero-copy — positioned independently near the
            bottom of the hero, around the same height as "AN EBB&FLO
            PROJECT", rather than stacking directly under the title. */}
        <p className="hero-intro">
          A 1027km run across Nepal in 10 days, attempting a world record.
          {/* Dates, route and charity as real text: until now the dates only
              existed in the JSON-LD, so neither visitors nor search engines
              could read when the run happens. */}
          <span className="hero-intro-facts">
            <span>{RUN.dates}</span>
            <span className="hero-intro-facts-sep" aria-hidden="true"> · </span>
            <span>For {RUN.charity}</span>
          </span>
        </p>

        <HeroLayers progress={scrollYProgress} />

        {/* Old fog/ripple loading screen — replaced by <Preloader /> (mounted
        in layout.tsx, mirrors the Framer "Preloader-1" component: solid
        overlay, centered logo fades in/holds/fades out, then dispatches
        hima:intro-complete same as this used to). Left here commented out
        rather than deleted in case it's wanted back.
        <div
          className="fog-layer"
          aria-hidden="true"
          onAnimationStart={() => {
            introRevealTimer.current = window.setTimeout(() => {
              document.documentElement.classList.add("hima-reveal");
            }, 2850);
          }}
          onAnimationEnd={() => {
            if (introRevealTimer.current !== null) {
              window.clearTimeout(introRevealTimer.current);
              introRevealTimer.current = null;
            }
            window.dispatchEvent(
              new Event("hima:intro-complete"),
            );
          }}
        >
          <div className="fog-light" />
        </div>

        <div
          className="fog-loader-content"
          role="status"
          aria-label="Loading"
        >
          <div
            className="fog-loader-ripples"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>

          <div className="fog-logo" aria-hidden="true">
            <SiteImage
              src="/images/logo/rara.png"
              alt=""
              fill
              priority
              sizes="128px"
            />
          </div>

          <div
            className="fog-loading-message"
            aria-hidden="true"
          >
            {"Loading".split("").map(
              (character, index) => (
                <span
                  key={`${character}-${index}`}
                  style={{
                    animationDelay: `${index * 16}ms`,
                  }}
                >
                  {character}
                </span>
              ),
            )}
          </div>
        </div>
        */}
      </section>

      <section
        className="story-content"
      >
        <ManifestoReveal />

        <RunnerChapter />

        <WhyNepalNote />

        <Newsletter />

        <FoundationCharity />

        <Donation />

        <DonateFAQ />

        <BrandsGrid />

        {/* <Testimonials /> — WIP until real quotes/photos exist, see import above */}

        <JournalTeaser />

        <Socials
          paused={activePlayer === "youtube"}
          onPhonePlay={() => setActivePlayer("phone")}
          onYoutubeLinkClick={() => setActivePlayer("youtube")}
        />

        <VideoReveal
          stopped={activePlayer === "phone"}
          onPlay={() => setActivePlayer("youtube")}
        />

        <div className="why-nepal-brand-strip">
          <div className="why-nepal-brand-strip-red" aria-hidden="true" />
      </div>
      </section>

      <Footer />
    </main>
  );
}
