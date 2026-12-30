import type { NextConfig } from "next";
import { weiterleitungen } from "./src/config/nav";

const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  devIndicators: false,
  output: "standalone",
  outputFileTracingRoot: import.meta.dirname,
  outputFileTracingIncludes: { "/*": ["./content/**/*", "./src/fonts/*.woff", "./src/fonts/*.woff2"] },
  serverExternalPackages: ["pg", "pdfkit"],
  turbopack: { root: import.meta.dirname },
  images: { formats: ["image/avif", "image/webp"], qualities: [72, 80], deviceSizes: [390, 640, 828, 1080, 1440, 1920] },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  async redirects() { return weiterleitungen.map(([source, destination]) => ({ source: source.replace(/\/$/, ""), destination, permanent: true })); },
  async headers() {
    return [
      { source: "/lupe/:path*", headers: immutable },
      { source: "/entwuerfe/:path*", headers: immutable },
      { source: "/marke/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
    ];
  },
};

export default nextConfig;
