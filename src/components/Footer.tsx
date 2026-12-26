"use client";

import Link from "next/link";
import SiteImage from "@/components/SiteImage";
import { usePathname } from "next/navigation";
import { TRACKER_URL, TRACKING_LIVE } from "@/components/trackerUrl";

// Ported from framer.com/m/Footer-Oversized-Wordmark: a brand block next
// to link columns, a copyright/credit row below with no divider between
// them, then a giant wordmark filling the width with its top edge faded
// into the background. The source's 4-column nav-link grid (Quick Link /
// Company / Others / Social) is trimmed to the two columns this
// single-page site actually has real links for — Quick Links (anchors
// into the sections below, matching the "Company"/"Others" columns'
// role of internal navigation) and Social — rather than padding it out
// with placeholder columns like the source's own "Blog"/"404"/"License"
// links, which don't correspond to anything on this site. Brand mark
// uses the site's own rara.png emblem (same mark as the preloader and
// RunnerChapter window) next to a bold event-name heading, echoing the
// source's bold "FUTER" wordmark instead of a small icon-and-label row.
const QUICK_LINKS: readonly { label: string; href: string }[] = [
  { label: "Home", href: "#top" },
  { label: "Foundation", href: "https://nepalheart.org.np/" },
  { label: "Donate", href: "/donate" },
  { label: "Journal", href: "/journal" },
  // Previously lived alone in the bottom credit row, where it read as an
  // orphaned, disconnected link rather than part of the site's navigation.
  { label: "Privacy Policy", href: "/privacy" },
];

const SOCIAL_LINKS: readonly { label: string; href: string }[] = [
  { label: "Strava", href: "https://strava.app.link/s3XOnzJsq6b" },
  { label: "Instagram", href: "https://www.instagram.com/rahuljsharma_/" },
  { label: "YouTube", href: "https://www.youtube.com/@ebbnflofilm" },
  { label: "Linktree", href: "https://linktr.ee/rahuljsharma" },
  { label: "Track me", href: TRACKER_URL },
];

// Already publicly disclosed on /privacy, so reusing it here isn't
// exposing anything new — just giving it the direct, front-door placement
// framer.com/marketplace's "Fuel Studio" footer reference showed (big
// line, giant email, small underlined link), in place of the old
// ContactUs.tsx form section — dropped per explicit request in favor of a
// plain mailto, rather than keeping the structured form.
const CONTACT_EMAIL = "ebbnfloadmin@gmail.com";

export default function Footer() {
  // The "#section" quick links only exist on the homepage. Anywhere else
  // (/donate, /privacy, the 404 page) they point at the homepage's sections
  // instead, and the browser navigates normally.
  const onHome = usePathname() === "/";
  return (
    <footer className="site-footer">
      <div className="site-footer-contact">
        <span className="site-footer-contact-kicker">Let&rsquo;s work together</span>
        <a className="site-footer-contact-email" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        <a className="site-footer-contact-link" href={`mailto:${CONTACT_EMAIL}`}>
          Contact now
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>

      <div className="site-footer-top">
        <div className="site-footer-brand">
          <div className="site-footer-brand-marks">
            <div
              className="site-footer-brand-mark"
              role="img"
              aria-label="Nepal in 10"
              style={{
                maskImage: "url(/images/logo/rara.png)",
                WebkitMaskImage: "url(/images/logo/rara.png)",
              }}
            />
            {/* Through next/image: the source is a 1024px, 1.5 MB PNG shown
                at 200px at most. */}
            <SiteImage
              className="site-footer-brand-logo"
              src="/images/logo/logo.png"
              alt="Ebb&Flo"
              width={1024}
              height={1024}
              sizes="200px"
            />
          </div>
          {/* <p>A crossing of Nepal, told in ten days on foot.</p> */}
        </div>

        <div className="site-footer-nav">
          <SiteImage
            className="site-footer-nav-title"
            src="/images/logo/title.png"
            alt="Ebb&Flo"
            width={2580}
            height={540}
            sizes="(max-width: 700px) 280px, 460px"
          />

          {/* Flag + "In cooperation with the Government of Nepal" — needs
              their consent before claiming this; commented out until that's
              sorted, not deleted. The divider line it used to carry stays. */}
          {/* <div className="site-footer-nav-badge">
            <img
              className="site-footer-nav-flag"
              src="/images/logo/flag.svg"
              alt="Flag of Nepal"
            />
            <span>In cooperation with the Government of Nepal</span>
          </div> */}
          <div className="site-footer-divider" aria-hidden="true" />

          <div className="site-footer-columns">
            <div className="site-footer-column">
              <span className="site-footer-column-title">Quick Links</span>
              {QUICK_LINKS.map((link) => {
                const href = !onHome && link.href.startsWith("#") ? `/${link.href}` : link.href;
                const onClick =
                  onHome && link.href.startsWith("#")
                    ? (event: React.MouseEvent) => {
                        // Lenis (smooth-scroll) already listens for anchor
                        // clicks on its own and animates the scroll — it
                        // never calls preventDefault itself, so the
                        // browser's native jump-and-append-#hash-to-the-
                        // URL behavior was firing right alongside it. This
                        // only stops that default navigation; Lenis's own
                        // listener still runs the actual smooth scroll.
                        event.preventDefault();
                      }
                    : undefined;
                if (href.startsWith("http")) {
                  return (
                    <a key={link.label} href={href} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  );
                }
                return (
                  <Link key={link.label} href={href} onClick={onClick}>
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <div className="site-footer-column">
              <span className="site-footer-column-title">Social</span>
              {SOCIAL_LINKS.map((social) => {
                const isTrackMe = social.label === "Track me";
                if (isTrackMe && !TRACKING_LIVE) {
                  return (
                    <span
                      key={social.label}
                      className="is-disabled"
                      aria-disabled="true"
                      title="Tracking starts once the run begins"
                    >
                      {social.label}
                    </span>
                  );
                }
                return (
                  <a key={social.label} href={social.href}>
                    {social.label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>&copy; 2026 Nepal in 10 · An Ebb&Flo project</span>
      </div>

      <div className="site-footer-wordmark" aria-hidden="true">
        <span>Nepal in 10</span>
      </div>
    </footer>
  );
}
