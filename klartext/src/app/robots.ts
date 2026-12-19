import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

const PRIVATE = ["/admin/", "/api/", "/ergebnis/", "/kauf/", "/konto/"];

/**
 * Suchmaschinen und KI-Crawler dürfen alle öffentlichen Inhalte lesen (GEO: Auffindbarkeit in
 * ChatGPT, Claude, Perplexity, Gemini). Private Bereiche bleiben für alle gesperrt.
 * Wer KI-Training ausschließen möchte, kann einzelne Bots hier auf `disallow: "/"` setzen.
 */
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
