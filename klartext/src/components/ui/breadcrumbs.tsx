import Link from "next/link";
import { JsonLd } from "../json-ld";
import { breadcrumbSchema } from "@/lib/schema";

/** Sichtbare Breadcrumbs + passendes BreadcrumbList-Schema (sichtbarer Inhalt = strukturierte Daten). */
export function Breadcrumbs({ items, withSchema = true }: { items: { name: string; path: string }[]; withSchema?: boolean }) {
  const all = [{ name: "Startseite", path: "/" }, ...items];
  return (
    <>
      {withSchema && <JsonLd data={breadcrumbSchema(items)} />}
      <nav aria-label="Brotkrumen" className="mb-6 text-sm text-subtle">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {all.map((c, i) => (
            <li key={c.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {i === all.length - 1 ? (
                <span aria-current="page" className="text-muted">{c.name}</span>
              ) : (
                <Link href={c.path} className="hover:text-fg">{c.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
