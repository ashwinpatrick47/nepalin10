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
  const externalProps = external
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
  return (
    <a
      className={`donation-cta donation-cta-primary donation-cta-bold ${className}`.trim()}
      href={external ? DONATE_URL : DONATE_PAGE}
      {...externalProps}
    >
      <span className="donation-cta-fill" aria-hidden="true" />
      <span className="donation-cta-label">{label}</span>
      <span className="donation-cta-circle" aria-hidden="true">
        <span className="donation-cta-arrow">&#8594;</span>
      </span>
    </a>
  );
}
