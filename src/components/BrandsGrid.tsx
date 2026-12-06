"use client";

import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import TextStagger from "@/components/TextStagger";

// Editorial credits-list layout, full-bleed — replaced the earlier
// norda.framer.website-style grid of bracket-framed logo tiles after it
// read as too plain. Logo rendering is back to the original flat
// silhouette via CSS mask-image (background: currentColor, masked by the
// logo's own alpha channel) — grey at rest, the site's pink on hover —
// rather than the real-colour chip that briefly replaced it, so Green
// Street's cream/white mark, zuum's black text and the Amacx/Chasing
// Chai/Grens glow-PNGs all read the same regardless of source colour.
const SPONSORS: readonly { name: string; src: string }[] = [
  { name: "Plasmaide", src: "/images/logo/brands/plasmaide.svg" },
  { name: "Chasing Chai", src: "/images/logo/brands/chaisingchai.png" },
  { name: "Amacx", src: "/images/logo/brands/amacx.png" },
  { name: "Grens", src: "/images/logo/brands/grns.png" },
  { name: "Zuum", src: "/images/logo/brands/zuum.svg" },
  { name: "Green Street", src: "/images/logo/brands/greenstreet.webp" },
  { name: "Mount to Coast", src: "/images/logo/brands/mount-to-coast.png" },
  // project-transcend.png is a silhouette PNG derived from the original
  // Project Transcend-black.jpg (which has no alpha channel — the mask
  // technique below needs one, a flat JPG would render as a solid block
  // instead of the logo's shape).
  { name: "Project Transcend", src: "/images/logo/brands/project-transcend.png" },
  // Same treatment as project-transcend.png above: derived from the
  // original Injinji.jpg (flat white background, no alpha) by making the
  // white transparent.
  { name: "Injinji", src: "/images/logo/brands/injinji.png" },
];

export default function BrandsGrid() {
  return (
    <section className="brands-section" id="partners">
      <div className="brands-intro">
        <TextStagger as="span" className="narrative-kicker" text="In partnership with" />
        <TextStagger as="h2" className="brands-heading" text="Our Partners" startDelay={0.15} />
        <CinematicTextReveal className="brands-body" delay={0.3}>
          <p>
            Gear, nutrition and logistics partners backing the crossing —
            each one signed on before a single kilometre was run.
          </p>
        </CinematicTextReveal>
      </div>

      <div>
        {SPONSORS.map((sponsor, i) => (
          <div key={sponsor.name} className="brands-row">
            <span className="brands-idx" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <p className="brands-name">{sponsor.name}</p>
            {/* Logo marks commented out per explicit request — name-only
                rows for now. sponsor.src is still there, unused, so this
                is a one-line uncomment away from coming back.
            <div className="brands-logo" aria-label={sponsor.name}>
              <span
                className="brands-logo-mask"
                style={{
                  // Quoted: an unquoted CSS url() breaks on literal spaces in
                  // the path (e.g. a logo file saved with spaces in its
                  // name), silently dropping the whole mask-image — quoting
                  // makes this safe regardless of the filename.
                  maskImage: `url("${sponsor.src}")`,
                  WebkitMaskImage: `url("${sponsor.src}")`,
                }}
              />
            </div>
            */}
          </div>
        ))}
      </div>
    </section>
  );
}
