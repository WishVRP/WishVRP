import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/ui/section";
import { FAQ } from "@/content/faq";
import { compact, faqSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Häufige Fragen (FAQ) | KLARTEXT",
  description: "Antworten zu KLARTEXT: Kosten, kostenlose Vorschau, Datenschutz, KI-Verarbeitung, Gastkauf, Analysepakete und was die Analysen leisten können – und was nicht.",
  path: "/faq/",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={compact([faqSchema(FAQ)])} />
      <PageHero crumbs={[{ name: "FAQ", path: "/faq/" }]} eyebrow="FAQ" title="Häufige Fragen" text="Alles Wichtige zu Preisen, Datenschutz und dazu, was eine KI-Analyse leisten kann." />
      <div className="container-x max-w-3xl space-y-3">
        {FAQ.map((f) => (
          <details key={f.q} className="glass group p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
              {f.q}
              <span className="text-violet-soft transition group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="mt-4 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
        <p className="pt-6 text-muted">
          Noch Fragen? Schau dir an, <Link href="/so-funktioniert-es/" className="text-violet-soft underline">wie KLARTEXT funktioniert</Link>, lies die{" "}
          <Link href="/ki-hinweise/" className="text-violet-soft underline">Hinweise zur KI</Link> oder alle{" "}
          <Link href="/fakten/" className="text-violet-soft underline">Fakten auf einen Blick</Link>. Direkt loslegen:{" "}
          <Link href="/analysen/" className="text-violet-soft underline">alle Analysen</Link>.
        </p>
      </div>
    </>
  );
}
