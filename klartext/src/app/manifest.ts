import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KLARTEXT – Persönliche KI-Analysen",
    short_name: "KLARTEXT",
    description: "KI-gestützte Einschätzungen zu Beziehung, Nachrichten, Persönlichkeit, Stil und Lebenszielen.",
    lang: "de",
    start_url: "/",
    display: "standalone",
    background_color: "#080810",
    theme_color: "#080810",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
