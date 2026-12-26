import type { Metadata } from "next";
import Link from "next/link";
import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import RevealCard from "@/components/RevealCard";
import TextStagger from "@/components/TextStagger";
import Footer from "@/components/Footer";
import journalData from "@/content/journal.json";
import type { JournalEntry } from "@/content/journalTypes";
import "./journal.css";

export const metadata: Metadata = {
  title: "Journal",
  description: "A swipeable look at what other outlets are reporting about the run.",
  // Its own canonical, not the homepage's inherited from the root layout.
  alternates: { canonical: "https://www.nepalin10.com/journal" },
};

const PAGE_SIZE = 7;

export default async function JournalIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const entries = [...(journalData as { entries: JournalEntry[] }).entries].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? ""),
  );

  const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(pageParam) || 1), totalPages);
  const pageEntries = entries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="journal-page">
      <div className="journal-content">
        <Link href="/" aria-label="Nepal in 10 home" className="journal-home-mark">
          <span className="journal-home-mark-icon" aria-hidden="true" />
        </Link>

        <span className="narrative-kicker">In the press</span>
        <TextStagger as="h1" className="journal-heading" text="Journal" />
        <CinematicTextReveal className="journal-intro-reveal" delay={0.2}>
          <p className="journal-intro">
            A swipeable look at what other outlets are reporting about the run —
            every entry links straight to the original article.
          </p>
        </CinematicTextReveal>

        {entries.length === 0 ? (
          <p className="journal-empty">No entries yet &mdash; check back soon.</p>
        ) : (
          <>
            <div className="journal-list">
              {pageEntries.map((entry, index) => (
                <RevealCard key={entry.url} className="journal-row" index={index % 3}>
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="journal-row-link"
                  >
                    <div className="journal-row-media" aria-hidden="true">
                      {entry.image ? (
                        <img className="journal-row-img" src={entry.image} alt="" />
                      ) : (
                        <div className="journal-row-img journal-row-img-placeholder">Article photo</div>
                      )}
                    </div>
                    <div className="journal-row-body">
                      <div className="journal-row-meta">
                        <span className="journal-row-tag">
                          <span className="journal-row-tag-dot" aria-hidden="true" />
                          {entry.outlet}
                        </span>
                        <span className="journal-row-date">
                          {new Date(entry.date).toLocaleDateString("en-US", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <h2 className="journal-row-title">{entry.title}</h2>
                      <p className="journal-row-excerpt">{entry.excerpt}</p>
                      <span className="journal-row-cta">
                        Read the article <span aria-hidden="true">&#8594;</span>
                      </span>
                    </div>
                  </a>
                </RevealCard>
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="journal-pagination" aria-label="Journal pages">
                <Link
                  href={`/journal?page=${page - 1}`}
                  className={`journal-pagination-arrow${page <= 1 ? " is-disabled" : ""}`}
                  aria-disabled={page <= 1}
                  tabIndex={page <= 1 ? -1 : undefined}
                >
                  &#8592;
                </Link>
                <span className="journal-pagination-status">
                  Page {page} of {totalPages}
                </span>
                <Link
                  href={`/journal?page=${page + 1}`}
                  className={`journal-pagination-arrow${page >= totalPages ? " is-disabled" : ""}`}
                  aria-disabled={page >= totalPages}
                  tabIndex={page >= totalPages ? -1 : undefined}
                >
                  &#8594;
                </Link>
              </nav>
            )}
          </>
        )}
      </div>

      <div style={{ ["--scene-t" as string]: 1, ["--dusk-t" as string]: 1 }}>
        <Footer />
      </div>
    </main>
  );
}
