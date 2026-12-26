import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      // Cloudinary-hosted images (uploaded via the /admin CMS media
      // library) — needed so next/image is allowed to optimize/serve them.
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  // Security headers the audit found missing on every page, and a week's
  // browser caching for /images (files there keep their names when edited,
  // so not "immutable": a changed file reaches visitors within a week, or
  // at once after a hard refresh).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), browsing-topics=()" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
  async rewrites() {
    return [
      // Next only serves public/ files at their exact path — it doesn't do
      // static hosts' usual "/admin" -> "/admin/index.html" directory
      // resolution, so visiting /admin directly would 404 without this.
      { source: "/admin", destination: "/admin/index.html" },
    ];
  },
};

export default nextConfig;
