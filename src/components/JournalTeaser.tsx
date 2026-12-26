"use client";

import { useRef } from "react";
import Link from "next/link";
import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import TextStagger from "@/components/TextStagger";
import journalData from "@/content/journal.json";
import type { JournalEntry } from "@/content/journalTypes";

// Teaser shows a handful only — the full list lives at /journal (see
// src/app/journal), paginated there instead of growing this strip forever.
const TEASER_LIMIT = 5;

// Homepage teaser for the standalone /journal page (see src/app/journal) —
// a swipeable showcase of press coverage, not first-party blog posts: each
// card links straight out to the original article (no internal /journal/
// <slug> pages, no body copy to write) so non-technical people can keep
// adding entries from the CMS (src/content/journal.json, "Journal" in
// Decap) without anyone touching code. The hover behaviour (image zoom,
// bottom-gradient crossfade, tag pill lift) is a plain-CSS reimplementation
// of framer.com/m/Card-vKkHan.js@ciIygJIDXM2PRRmjk4k2's own hover variant.
export default function JournalTeaser() {
  const trackRef = useRef<HTMLDivElement>(null);

  const entries = [...(journalData as { entries: JournalEntry[] }).entries]
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, TEASER_LIMIT);

  const scrollByCard = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 344, behavior: "smooth" });
  };

  return (
    <section className="journal-teaser-section" id="journal">
      <div className="journal-teaser-intro">
        <div className="journal-teaser-intro-text">
          <TextStagger as="span" className="narrative-kicker" text="In the news" />
          <TextStagger as="h2" className="journal-teaser-heading" text="Journal" startDelay={0.15} />
          <CinematicTextReveal className="journal-teaser-body" delay={0.3}>
            <p>
              A swipeable look at what other outlets are reporting about the run,
              each card linking straight to the original article.
            </p>
          </CinematicTextReveal>
        </div>

        {entries.length > 0 ? (
          <div className="journal-carousel-nav-group">
            <button
              type="button"
              className="journal-carousel-nav journal-carousel-nav-prev"
              aria-label="Previous entries"
              onClick={() => scrollByCard(-1)}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 6 9 12l6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="journal-carousel-nav journal-carousel-nav-next"
              aria-label="Next entries"
              onClick={() => scrollByCard(1)}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>

      {entries.length > 0 ? (
        <div className="journal-carousel">
          <div className="journal-carousel-track" ref={trackRef}>
            {entries.map((entry) => (
              <a key={entry.url} href={entry.url} target="_blank" rel="noopener noreferrer" className="journal-card">
                <div className="journal-card-media" aria-hidden="true">
                  {entry.image ? (
                    <img className="journal-card-img" src={entry.image} alt="" />
                  ) : (
                    <div className="journal-card-img journal-card-img-placeholder">Article photo</div>
                  )}
                </div>
                <div className="journal-card-overlay">
                  <span className="journal-card-tag">
                    <span className="journal-card-tag-dot" aria-hidden="true" />
                    {entry.outlet}
                  </span>
                  <div className="journal-card-body">
                    <span className="journal-card-title">{entry.title}</span>
                    <span className="journal-card-excerpt">{entry.excerpt}</span>
                    <span className="journal-card-meta">
                      {new Date(entry.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <p className="journal-teaser-empty">First entries coming soon.</p>
      )}

      <Link href="/journal" className="donation-cta donation-cta-secondary journal-teaser-more">
        <span className="donation-cta-fill" aria-hidden="true" />
        <span className="donation-cta-label">Read more</span>
        <span className="donation-cta-circle" aria-hidden="true">
          <span className="donation-cta-arrow">&#8594;</span>
        </span>
      </Link>
    </section>
  );
}
