import { abs, isIndexable } from "@/config/site";
export const dynamic = "force-static";
/** Suchbots dürfen lesen. Bots für das Training von KI-Modellen werden getrennt behandelt: KI_TRAINING=erlaubt hebt die Sperre auf. */
const training = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider", "Meta-ExternalAgent"];
export const GET = () => {
  const lines = !isIndexable ? ["# Kein Livebetrieb: Abruf ausgeschlossen", "User-agent: *", "Disallow: /"] : ["User-agent: *", "Disallow: /api/", "", ...(process.env.KI_TRAINING === "erlaubt" ? [] : [...training.map((b) => `User-agent: ${b}`), "Disallow: /", ""]), `Sitemap: ${abs("/sitemap.xml")}`];
  return new Response(lines.join("\n") + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
};
