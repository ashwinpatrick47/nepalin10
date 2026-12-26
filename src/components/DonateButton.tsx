import Link from "next/link";
import { DONATE_PAGE, DONATE_URL } from "@/lib/run";

// The site's existing pink pill button (.donation-cta-primary), as one
// shared component. By default it goes to /donate; `external` sends it
// straight to the charity's fundraiser instead (used only on /donate).
export default function DonateButton({
  label = "Donate",
  external = false,
  className = "",
}: {
  label?: string;
  external?: boolean;
  className?: string;
}) {
  const classes = `donation-cta donation-cta-primary donation-cta-bold ${className}`.trim();
  const content = (
    <>
      <span className="donation-cta-fill" aria-hidden="true" />
      <span className="donation-cta-label">{label}</span>
      <span className="donation-cta-circle" aria-hidden="true">
        <span className="donation-cta-arrow">&#8594;</span>
      </span>
    </>
  );
  if (external) {
    return (
      <a className={classes} href={DONATE_URL} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link className={classes} href={DONATE_PAGE}>
      {content}
    </Link>
  );
}
