"use client";

import { useEffect, useRef, useState } from "react";
import { TRACKER_URL, TRACKING_LIVE } from "@/components/trackerUrl";

const DONATE_URL = "https://whydonate.com/fundraising/nepal-in-10-run-for-hearts?v=1mqv650";

// Native rebuild matching the real component's own spec, read straight out
// of its compiled source (framerusercontent.com/modules/.../
// DynamicIslandNav.js — addPropertyControls, its compaction/dwell
// timings) rather than guessed from a screenshot:
// framer.com/m/DynamicIslandNav-hskTZL.js@JNLZqXIl0RTTxa5xCcC3 only
// re-exports that module, which itself only runs inside Framer's own
// runtime (imports addPropertyControls/ControlType from the `framer`
// package), so there's no way to load it here directly.
const ICONS: Record<string, string> = {
  top: "M4 11.5 12 4l8 7.5 M6 10v9h12v-9",
  "why-nepal": "M3 19h18 M3 19 9 8l3 4 2-3 5 10",
  foundation:
    "M12 20s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 5c-2.5 4.5-9.5 9-9.5 9z",
  // Foundation already owns the heart glyph (Nepal Heart Foundation), so
  // this one's a plus-in-circle — "contribute" rather than a second heart.
  donate: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 8v8 M8 12h8",
  partners: "M3 8h18v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  documentary: "M7 5l12 7-12 7V5z",
  track: "M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z M12 9m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0",
};

function Icon({ d }: { d: string }) {
  return (
    <svg className="floating-nav-icon-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {d.split(" M").map((seg, i) => (
        <path key={i} d={i === 0 ? seg : `M${seg}`} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

const SECTIONS: readonly { label: string; href: string; id: string }[] = [
  { label: "Home", href: "#top", id: "top" },
  { label: "Why Nepal", href: "#why-nepal", id: "why-nepal" },
  { label: "Foundation", href: "#foundation", id: "foundation" },
  { label: "Donate", href: "#donate", id: "donate" },
  { label: "Partners", href: "#partners", id: "partners" },
  { label: "Documentary", href: "#documentary", id: "documentary" },
];

// Standalone, always-visible button (never folded into the scrolling
// carousel above) — same treatment as "Track me": a direct one-click
// action, not another section to scroll past. Goes straight to the real
// fundraiser rather than just scrolling to #donate, since that's the
// actual conversion step.

// scrollOffset default 120px — the pill only fully expands back out once
// scrolled above this, regardless of direction. Scrolling up does NOT
// re-expand it mid-page: it stays in the same compact carousel mode as
// scrolling down, just walking the active item backwards through the
// sections as the scroll-spy updates. SCROLL_DELTA adds a small band above
// the offset so the compact/expanded toggle doesn't flicker right at the
// boundary.
const SCROLL_OFFSET = 120;
const SCROLL_DELTA = 10;

// The real module's own hover-intent timings for the compact pill: a
// short dwell before it opens (so brushing past it doesn't pop it open),
// a longer grace before it closes (so moving the mouse toward an item
// doesn't close it first).
const HOVER_OPEN_DELAY = 180;
const HOVER_CLOSE_DELAY = 260;

export default function FloatingNav() {
  const [activeId, setActiveId] = useState<string>("top");
  const [compact, setCompact] = useState(false);
  const [pillHovered, setPillHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const hoverTimer = useRef(0);

  useEffect(() => {
    const targets = SECTIONS.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;
    let settleTimer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;
        const top = visible.reduce((a, b) => (b.intersectionRatio > a.intersectionRatio ? b : a));
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => setActiveId(top.target.id), 140);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    targets.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
    };
  }, []);

  useEffect(() => {
    // Purely level-based against absolute scroll position — no direction
    // or delta-since-last-tick tracking. Scrolling up should look exactly
    // like scrolling down (same compact carousel, active item just walks
    // backwards), so there's nothing direction-dependent left to compute;
    // the only state that still toggles is the full-expand right at the
    // top of the page. This also sidesteps Lenis's rAF smoothing dropping
    // some of the native `scroll` events it itself causes (see
    // ManifestoReveal's note on that) — a sparse, infrequent read of the
    // current position is enough when there's no accumulated delta to lose.
    const onScroll = () => {
      const y = window.scrollY;
      if (y < SCROLL_OFFSET) setCompact(false);
      else if (y > SCROLL_OFFSET + SCROLL_DELTA) setCompact(true);
    };
    const lenis = window.__lenis;
    if (lenis) {
      lenis.on("scroll", onScroll);
    } else {
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      if (lenis) lenis.off("scroll", onScroll);
      else window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const goTo = (id: string) => (ev: React.MouseEvent) => {
    ev.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };

  // Hovering the compact pill re-opens the full set of options rather than
  // only revealing a hovered item's own label — the only way to see every
  // link again once compact, since scrolling no longer does it. Not gated
  // on `compact` so that leaving-while-hovered still clears the timer
  // correctly.
  const onPillEnter = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setPillHovered(true), HOVER_OPEN_DELAY);
  };
  const onPillLeave = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setPillHovered(false), HOVER_CLOSE_DELAY);
  };

  const showFull = !compact || pillHovered;

  return (
    <nav className="floating-nav" aria-label="Main">
      <div
        className={`floating-nav-pill${compact ? " is-compact" : ""}`}
        onMouseEnter={onPillEnter}
        onMouseLeave={onPillLeave}
      >
        <span className="floating-nav-logo" aria-hidden="true">
          <img src="/images/logo/rara.png" alt="" className="floating-nav-logo-img" />
        </span>
        <div className="floating-nav-divider" aria-hidden="true" />

        <div className="floating-nav-row">
          {SECTIONS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={goTo(item.id)}
                className={`floating-nav-item${isActive ? " is-active label-visible" : ""}${!showFull && !isActive ? " is-folded" : ""}`}
              >
                <Icon d={ICONS[item.id]} />
                <span className="floating-nav-label">{item.label}</span>
              </a>
            );
          })}
        </div>

        <div className="floating-nav-divider" aria-hidden="true" />

        <a
          className="floating-nav-donate"
          href={DONATE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon d={ICONS.donate} />
          <span className="floating-nav-label">Donate</span>
        </a>

        {TRACKING_LIVE ? (
          <a className="floating-nav-track" href={TRACKER_URL}>
            <Icon d={ICONS.track} />
            <span className="floating-nav-label">Track me</span>
            <span className="floating-nav-track-dot" aria-hidden="true" />
          </a>
        ) : (
          <span className="floating-nav-track is-disabled" aria-disabled="true" title="Tracking starts once the run begins">
            <Icon d={ICONS.track} />
            <span className="floating-nav-label">Track me</span>
          </span>
        )}

        <button
          type="button"
          className="floating-nav-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="floating-nav-panel"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className={`floating-nav-menu-icon${menuOpen ? " is-open" : ""}`} aria-hidden="true" />
        </button>
      </div>

      {menuOpen ? (
        <div className="floating-nav-panel" id="floating-nav-panel">
          {SECTIONS.map((item) => (
            <a key={item.id} href={item.href} onClick={goTo(item.id)}>
              <Icon d={ICONS[item.id]} />
              {item.label}
            </a>
          ))}
          <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>
            <Icon d={ICONS.donate} />
            Donate
          </a>
          {TRACKING_LIVE ? (
            <a href={TRACKER_URL} onClick={() => setMenuOpen(false)}>
              <Icon d={ICONS.track} />
              Track me
            </a>
          ) : (
            <span className="is-disabled" aria-disabled="true">
              <Icon d={ICONS.track} />
              Track me
            </span>
          )}
        </div>
      ) : null}
    </nav>
  );
}
