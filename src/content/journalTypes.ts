// Shape of each entry in journal.json (the "Journal" collection in Decap —
// see public/admin/config.yml). Every card links straight to `url`, the
// original article; there's no first-party write-up or slug per entry.
export type JournalEntry = {
  title: string;
  date: string; // ISO date, e.g. "2027-01-18"
  outlet: string; // e.g. "The Kathmandu Post"
  url: string;
  excerpt: string;
  image?: string; // path under /public or /uploads; omit for a placeholder
};
