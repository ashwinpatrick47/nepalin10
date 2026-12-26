import type { Metadata } from "next";
import Footer from "@/components/Footer";
import journalData from "@/content/journal.json";
import type { JournalEntry } from "@/content/journalTypes";
import "./journal.css";

export const metadata: Metadata = {
  title: "Journal",
  description: "A swipeable look at what other outlets are reporting about the run.",
};

export default function JournalIndexPage() {
  const entries = [...(journalData as { entries: JournalEntry[] }).entries].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? ""),
  );

  return (
    <main className="journal-page">
      <div className="journal-content">
        <h1>Journal</h1>
        <p className="journal-intro">
          A swipeable look at what other outlets are reporting about the run —
          every card links straight to the original article.
        </p>

        {entries.length === 0 ? (
          <p className="journal-empty">No entries yet &mdash; check back soon.</p>
        ) : (
          <div className="journal-grid">
            {entries.map((entry) => (
              <a
                key={entry.url}
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="journal-card"
              >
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
                      {new Date(entry.date).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      <div style={{ ["--scene-t" as string]: 1, ["--dusk-t" as string]: 1 }}>
        <Footer />
      </div>
    </main>
  );
}
