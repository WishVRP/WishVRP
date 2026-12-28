import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "FMGR", short_name: "FMGR", start_url: "/", display: "browser", background_color: "#090E18", theme_color: "#090E18", lang: "de", icons: [{ src: "/marke/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/marke/icon-512.png", sizes: "512x512", type: "image/png" }] };
}
