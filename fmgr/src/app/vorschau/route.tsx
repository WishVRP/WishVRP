import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { MARK, WORD } from "@/components/ui/logo-paths";
import { ulbrich } from "@/config/case-ulbrich";
import { corePages } from "@/config/pages";
import { branchenSeite } from "@/config/branchen-seiten";
import { beitraege } from "@/lib/artikel";

const heads: Record<string, string> = { "/": "Professionelle Websites. Faire Festpreise.", [ulbrich.path]: `Von ${ulbrich.metrics.clicks[0]} auf ${ulbrich.metrics.clicks[1]} Google-Klicks` };
/** Vorschaubild für geteilte Links. Der Text stammt nur aus bekannten Seiten, nie aus der Adresse. */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams.get("p") ?? "/";
  const c = corePages.find((x) => x.path === p), d = c ? undefined : (await beitraege()).find((x) => x.path === p) ?? (branchenSeite(p.slice(10, -1)) ? { h1: branchenSeite(p.slice(10, -1))!.h1, art: "Branche" } : undefined);
  if (!c && !d) return new Response("Nicht gefunden", { status: 404 });
  const title = heads[p] ?? d?.h1 ?? c!.name, art = d?.art ?? (c!.group === "werkzeug" ? "Kostenloses Werkzeug" : p === ulbrich.path ? ulbrich.name : "Webdesign · SEO · GEO");
  const font = await fs.readFile(path.join(process.cwd(), "src/fonts/space-grotesk-latin-600-normal.woff"));
  const svg = (inner: string, w: number, h: number, box: string) => <img alt="" width={w} height={h} src={`data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`)}`} />;
  const fall = p === ulbrich.path;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: fall ? "#14110f" : "#090E18", color: "#F5F6F2", padding: 72, fontFamily: "SG" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>{svg(`<path fill="#D6FA53" fill-rule="evenodd" d="${MARK}"/><g transform="translate(1380 235)"><path fill="#F5F6F2" fill-rule="evenodd" d="${WORD}"/></g>`, 290, 80, "50 40 4400 1215")}<div style={{ display: "flex", fontSize: 28, color: "#b3bccb" }}>{art}</div></div>
      <div style={{ display: "flex", fontSize: title.length > 55 ? 68 : 88, lineHeight: 1.03, letterSpacing: "-0.035em", maxWidth: 1000 }}>{title}</div>
      <div style={{ display: "flex", height: 14, width: 260, background: fall ? "#f0b78d" : "#D6FA53" }} />
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "SG", data: font, weight: 600, style: "normal" }], headers: { "cache-control": "public, max-age=86400" } },
  );
}
