"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import SiteImage from "@/components/SiteImage";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { TRACKER_URL, TRACKING_LIVE } from "@/components/trackerUrl";

// The homepage hero's three image layers (sky, mountains, monastery), each
// moving at its own rate against the hero's scroll progress. Moved here
// unchanged from himalayanParallax.tsx so the homepage and every other
// page that opens on the Himalayas share one implementation.
export function HeroLayers({
  progress,
  photo,
}: {
  progress: MotionValue<number>;
  // Swaps the Himalayan three-layer composite for a single full-bleed
  // photo (still riding the same scroll-driven drift as the mountain
  // layer) — for a page that needs its own hero image instead of the
  // homepage's sky/mountains/monastery, e.g. /donate.
  photo?: { src: string; alt: string };
}) {
  const skyY = useTransform(progress, [0, 1], ["14vh", "34vh"]);
  const mountainY = useTransform(progress, [0, 0.18, 1], ["6vh", "0vh", "-45vh"]);
  const monasteryY = useTransform(progress, [0, 1], ["-1vh", "-104vh"]);

  if (photo) {
    return (
      <div className="parallax-visuals">
        <div className="parallax-layers">
          <motion.div className="image-layer mountain-layer hero-photo-layer" style={{ y: mountainY }}>
            <SiteImage src={photo.src} alt={photo.alt} fill priority sizes="100vw" />
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="parallax-visuals">
      <div className="parallax-layers">
        <motion.div className="image-layer sky-layer" style={{ y: skyY }}>
          <SiteImage
            src="/images/himalaya-clouds.jpg"
            alt="Open blue sky over Nepal"
            fill
            priority
            sizes="100vw"
          />
        </motion.div>

        <motion.div className="image-layer mountain-layer" style={{ y: mountainY }}>
          <div className="mountain-entry">
            <SiteImage
              src="/images/mountains-foreground.png"
              alt="The snow-covered Himalayas in Nepal"
              fill
              priority
              sizes="100vw"
            />
          </div>
        </motion.div>

        <motion.div className="image-layer monastery-layer" style={{ y: monasteryY }}>
          <div className="monastery-entry">
            <SiteImage
              src="/images/monastery-foreground.png"
              alt="A Himalayan monastery with prayer flags"
              fill
              priority
              unoptimized
              sizes="118vw"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// "Track me" and the pink pill in the hero's top-right corner.
export function HeroActions({
  donateLabel = "Donate",
  donateHref,
  external = false,
}: {
  donateLabel?: string;
  donateHref: string;
  external?: boolean;
}) {
  const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <div className="hero-top-actions">
      {TRACKING_LIVE ? (
        <a className="hero-track-link" href={TRACKER_URL}>
          <span className="hero-track-dot" aria-hidden="true" />
          Track me
        </a>
      ) : (
        <span
          className="hero-track-link is-disabled"
          aria-disabled="true"
          title="Tracking starts once the run begins"
        >
          <span className="hero-track-dot is-disabled" aria-hidden="true" />
          Track me
        </span>
      )}

      {external ? (
        <a className="hero-donate-link" href={donateHref} {...externalProps}>
          <span className="hero-donate-fill" aria-hidden="true" />
          <span className="hero-donate-label">{donateLabel}</span>
          <span className="hero-donate-circle" aria-hidden="true">
            <span className="hero-donate-arrow">&#8594;</span>
          </span>
        </a>
      ) : (
        <Link className="hero-donate-link" href={donateHref}>
          <span className="hero-donate-fill" aria-hidden="true" />
          <span className="hero-donate-label">{donateLabel}</span>
          <span className="hero-donate-circle" aria-hidden="true">
            <span className="hero-donate-arrow">&#8594;</span>
          </span>
        </Link>
      )}
    </div>
  );
}

// The homepage's opening scene for other pages: same layers, same corner
// marks, same kicker / big title / Nepali word / intro line, all revealed by
// the same preloader hand-off (html.hima-intro in globals.css). `tall`
// gives the scene room to stay pinned while the page's .story-content
// slides up over it, exactly as on the homepage; without it the hero is a
// single screen.
export default function PageHero({
  kicker,
  title,
  nepali,
  intro,
  actions,
  tall = false,
  cta,
  children,
  heroClassName = "",
  heroPhoto,
}: {
  kicker: ReactNode;
  title: ReactNode;
  nepali?: ReactNode;
  intro?: ReactNode;
  actions: ReactNode;
  tall?: boolean;
  cta?: ReactNode;
  children?: ReactNode;
  // Extra class on the hero section itself, for a page that needs to
  // restyle or re-skin its own hero (e.g. "donate-hero") without touching
  // every other page that uses this component.
  heroClassName?: string;
  heroPhoto?: { src: string; alt: string };
}) {
  const sceneRef = useRef<HTMLElement>(null);
  // The tall hero tracks the same range as the homepage's (pinned until
  // its end reaches the bottom of the screen). A one-screen hero has no
  // such range (start and end coincide, which reads as already finished),
  // so it runs until the hero has scrolled fully out of view instead.
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: tall ? ["start start", "end end"] : ["start start", "end start"],
  });

  return (
    <section
      id="top"
      ref={sceneRef}
      className={`parallax-header page-hero${tall ? " page-hero-tall" : ""}${heroClassName ? ` ${heroClassName}` : ""}`}
    >
      <header className="site-header">
        <div className="site-header-center">
          <span>27.7172° N / 85.3240° E</span>
        </div>
      </header>

      {actions}

      <Link className="hero-rara-mark hero-rara-mark-link" href="/" aria-label="Nepal in 10 home">
        <SiteImage src="/images/logo/rara.png" alt="" fill priority sizes="88px" />
      </Link>

      <div className="hero-project-mark" aria-label="An ebb and flow project">
        <span>AN</span>
        <span className="hero-project-wordmark" aria-hidden="true">
          <SiteImage src="/images/logo/title.png" alt="" fill priority sizes="72px" />
        </span>
        <span>PROJECT</span>
      </div>

      <div className="hero-copy">
        <p>{kicker}</p>
        <h1>
          <span className="title-mask">
            <span className="title-outline">{title}</span>
          </span>
        </h1>
        {nepali ? <span className="hero-nepali-word">{nepali}</span> : null}
        {cta ? <div className="hero-copy-cta">{cta}</div> : null}
      </div>

      {intro ? <p className="hero-intro">{intro}</p> : null}
      {children}

      <HeroLayers progress={scrollYProgress} photo={heroPhoto} />
    </section>
  );
}
