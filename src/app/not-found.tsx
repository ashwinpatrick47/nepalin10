import type { Metadata } from "next";
import Link from "next/link";
import FloatingNav from "@/components/FloatingNav";
import Footer from "@/components/Footer";
import "./not-found.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

// A broken or mistyped link doesn't need the full Himalayan parallax hero
// every other page opens on — that's the homepage's scene, not a 404's.
// Instead: the run's own GPS trail, cut off mid-line, same as a live
// tracking signal dropping out.
export default function NotFound() {
  return (
    <main className="notfound-page">
      <FloatingNav subpage active="" />

      <section className="notfound-scene">
        <div className="notfound-coords">27.7172° N / 85.3240° E</div>

        <svg className="notfound-route" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 92 C 70 40, 140 112, 210 64 S 320 24, 380 50" />
          <circle className="notfound-pulse-ring" cx="380" cy="50" r="6" />
          <circle className="notfound-pulse-dot" cx="380" cy="50" r="5" />
        </svg>

        <p className="notfound-kicker">Signal lost at the last known position</p>
        <p className="notfound-number" aria-hidden="true">404</p>
        <h1 className="notfound-heading">Off route</h1>
        <p className="notfound-copy">This page doesn&rsquo;t exist, but the run does.</p>

        <Link className="foundation-cta notfound-cta" href="/">
          <span className="foundation-cta-fill" aria-hidden="true" />
          <span className="foundation-cta-label">Back to the homepage</span>
          <span className="foundation-cta-circle" aria-hidden="true">
            <span className="foundation-cta-arrow">&#8594;</span>
          </span>
        </Link>
      </section>

      <Footer />
    </main>
  );
}
