"use client";

import { CinematicTextReveal } from "@/components/CinematicImageScroll";
import TextStagger from "@/components/TextStagger";

// Continuously auto-scrolling logo marquee, pausing on hover — no cards,
// no name labels, just the logos themselves. Rendering is the flat
// silhouette via CSS mask-image (background: currentColor, masked by the
// logo's own alpha channel) — grey at rest, the site's pink on hover — so
// every source logo (SVG, PNG, the derived project-transcend.png/
// injinji.png alpha cutouts) reads the same regardless of its original
// colour. The list is rendered twice back-to-back so a CSS keyframe
// translating the track by exactly -50% loops seamlessly; the second copy
// is aria-hidden so screen readers only hear each logo once.
const SPONSORS: readonly { name: string; src: string }[] = [
  { name: "Plasmaide", src: "/images/logo/brands/plasmaide.svg" },
  { name: "Chasing Chai", src: "/images/logo/brands/chaisingchai.png" },
  { name: "Amacx", src: "/images/logo/brands/amacx.png" },
  { name: "Grens", src: "/images/logo/brands/grns.png" },
  { name: "Züüm", src: "/images/logo/brands/zuum.svg" },
  { name: "Green Street", src: "/images/logo/brands/greenstreet.webp" },
  { name: "Mount to Coast", src: "/images/logo/brands/mount-to-coast.png" },
  { name: "Project Transcend", src: "/images/logo/brands/project-transcend.png" },
  { name: "Injinji", src: "/images/logo/brands/injinji.png" },
];

// The masks load the logo files directly, and several are 1-2 MB
// originals (1500px+ PNGs) for a 150x56 slot. Raster logos go through
// Next's image optimizer instead: a 384px WebP that keeps the alpha
// channel the mask needs (384 is one of next/image's default sizes, so the
// optimizer accepts it). SVGs aren't optimizer inputs and pass through.
function maskSrc(src: string): string {
  if (src.endsWith(".svg")) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=384&q=75`;
}

function LogoItem({ sponsor, hidden }: { sponsor: { name: string; src: string }; hidden?: boolean }) {
  const url = maskSrc(sponsor.src);
  return (
    <div className="brands-logo-item" aria-label={sponsor.name} aria-hidden={hidden || undefined}>
      <span
        className="brands-logo-item-mask"
        style={{
          maskImage: `url("${url}")`,
          WebkitMaskImage: `url("${url}")`,
        }}
      />
    </div>
  );
}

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

      <div className="brands-carousel">
        <div className="brands-carousel-track">
          {SPONSORS.map((sponsor) => (
            <LogoItem key={sponsor.name} sponsor={sponsor} />
          ))}
          {SPONSORS.map((sponsor) => (
            <LogoItem key={`${sponsor.name}-repeat`} sponsor={sponsor} hidden />
          ))}
        </div>
      </div>
    </section>
  );
}
