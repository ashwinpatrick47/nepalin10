import type { ReactNode } from "react";

// Marks wording that still needs the client's confirmation. Only visible
// when NEXT_PUBLIC_SHOW_DRAFT_MARKERS=1 (the private review preview); in
// every other build it renders the text alone, with no wrapper at all.
export const SHOW_DRAFT_MARKERS =
  process.env.NEXT_PUBLIC_SHOW_DRAFT_MARKERS === "1";

export default function DraftCopy({
  children,
  note,
}: {
  children: ReactNode;
  note?: string;
}) {
  if (!SHOW_DRAFT_MARKERS) return <>{children}</>;
  return (
    <mark className="draft-copy" title={note ? `To confirm: ${note}` : "To confirm"}>
      {children}
    </mark>
  );
}

// A placeholder for a block that stays off the page until its content is
// confirmed (for example the tax note). Renders nothing outside the preview.
export function DraftPlaceholder({ label, children }: { label: string; children: ReactNode }) {
  if (!SHOW_DRAFT_MARKERS) return null;
  return (
    <div className="draft-placeholder" role="note">
      <span className="draft-placeholder-label">{label}</span>
      <p>{children}</p>
    </div>
  );
}

export function DraftBanner() {
  if (!SHOW_DRAFT_MARKERS) return null;
  return (
    <div className="draft-banner" role="note">
      Draft preview. <mark className="draft-copy">Highlighted text</mark> is waiting for confirmation.
    </div>
  );
}
