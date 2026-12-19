import Link from "next/link";
import type { Block, Inline } from "@/lib/blog";
import { Icon } from "./icons";

const isEn = (href: string) => href.startsWith("/en/");

export function InlineText({ parts, locale = "de" }: { parts: Inline[]; locale?: "de" | "en" }) {
  return (
    <>
      {parts.map((p, i) => {
        if (p.t === "strong") return <strong key={i} className="font-semibold text-fg">{p.v}</strong>;
        if (p.t === "link") {
          const external = /^https?:\/\//.test(p.href);
          const crossLocale = !external && isEn(p.href) !== (locale === "en");
          if (crossLocale)
            return (
              <a key={i} href={p.href} hrefLang={isEn(p.href) ? "en" : "de"} className="text-violet-soft underline underline-offset-4">{p.v}</a>
            );
          return external ? (
            <a key={i} href={p.href} target="_blank" rel="noopener noreferrer" className="text-violet-soft underline underline-offset-4">{p.v}</a>
          ) : (
            <Link key={i} href={p.href} className="text-violet-soft underline underline-offset-4">{p.v}</Link>
          );
        }
        return <span key={i}>{p.v}</span>;
      })}
    </>
  );
}

/** Rendert geparste Markdown-Blöcke als React-Elemente (kein dangerouslySetInnerHTML). */
export function Markdown({ blocks, locale = "de" }: { blocks: Block[]; locale?: "de" | "en" }) {
  return (
    <div className="space-y-5 text-lg leading-relaxed text-muted">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h2 key={i} id={b.id} className="scroll-mt-24 pt-6 text-2xl font-semibold text-fg sm:text-3xl">{b.text}</h2>;
          case "h3":
            return <h3 key={i} id={b.id} className="scroll-mt-24 pt-2 text-xl font-semibold text-fg">{b.text}</h3>;
          case "p":
            return <p key={i}><InlineText locale={locale} parts={b.inline} /></p>;
          case "ul":
            return (
              <ul key={i} className="space-y-2.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3">
                    {b.checklist ? (
                      <span className="mt-1.5 h-4 w-4 shrink-0 rounded border border-violet/60" aria-hidden />
                    ) : (
                      <Icon name="check" className="mt-1.5 h-4 w-4 shrink-0 text-violet-soft" />
                    )}
                    <span><InlineText locale={locale} parts={it} /></span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="space-y-3">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-4">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet to-pink text-xs font-bold text-white">{j + 1}</span>
                    <span className="pt-0.5"><InlineText locale={locale} parts={it} /></span>
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={i} className="rounded-2xl border-l-4 border-violet bg-violet/10 px-6 py-5 text-fg">
                <InlineText locale={locale} parts={b.inline} />
              </blockquote>
            );
          case "table":
            return (
              <div key={i} className="glass overflow-x-auto p-2">
                <table className="table-kt text-base">
                  <thead>
                    <tr>{b.head.map((h, j) => <th key={j}><InlineText locale={locale} parts={h} /></th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>{r.map((c, k) => <td key={k}><InlineText locale={locale} parts={c} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
