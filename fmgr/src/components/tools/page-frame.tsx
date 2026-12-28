import Link from "next/link";
import type { ReactNode } from "react";
import { core } from "@/config/pages";
import { abs } from "@/config/site";
import { linkInfo } from "@/lib/links";
import { Breadcrumbs, JsonLd } from "@/lib/seo";
/** Werkzeugseite: das Eingabefeld kommt zuerst, die Erklärung danach. */
export function ToolPage({ path, title, intro, tool, children, next }: { path: string; title: string; intro: string; tool: ReactNode; children: ReactNode; next: string[] }) {
  const c = core(path);
  return (
    <>
      <JsonLd data={{ "@type": "WebApplication", name: c.name, description: c.description, url: abs(path), applicationCategory: "BusinessApplication", operatingSystem: "Browser", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } }} />
      <section className="seitenkopf flach dunkel"><div className="w"><Breadcrumbs items={[{ name: "Werkzeuge", path: "/tools/" }, { name: c.name, path }]} /><h1>{title}</h1><p className="vor">{intro}</p></div></section>
      <section className="sek hell" style={{ paddingTop: "clamp(2rem,4vw,3.5rem)" }}><div className="w">{tool}</div></section>
      <section className="sek papier keindruck"><div className="w zweiteilig breit-links"><div className="prosa">{children}</div><aside className="stapel"><h2 style={{ fontSize: "1.4rem" }}>Passt dazu</h2><ul className="weiter-liste">{next.map((p) => { const l = linkInfo(p); return <li key={p}><Link href={p}>{l.name}</Link> <span className="leise klein">{l.art}</span></li>; })}</ul></aside></div></section>
    </>
  );
}
