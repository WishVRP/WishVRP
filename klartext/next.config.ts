import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
  // Ratgeber-Artikel werden zur Laufzeit gelesen → beim Deployment mitliefern
  outputFileTracingIncludes: {
    "/ratgeber/**": ["./content/**"],
    "/en/**": ["./content/**"],
    "/og/**": ["./content/**"],
    "/sitemap.xml": ["./content/**"],
    "/[category]/[topic]": ["./content/**"],
  },
  serverExternalPackages: ["@electric-sql/pglite", "pdf-lib"],
  experimental: {
    serverActions: { bodySizeLimit: "1mb" },
    // Kritisches CSS direkt ins HTML → keine render-blockierende CSS-Anfrage (besserer LCP auf Mobilgeräten)
    inlineCss: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/ergebnis/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
    ];
  },
};

export default nextConfig;
