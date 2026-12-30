import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { beitrag } from "@/lib/artikel";
import { requireAdmin } from "@/lib/session";
export default async function Page({ params }: PageProps<"/intern/vorschau/[slug]">) {
  await requireAdmin();
  const [b, s] = (await params).slug.split("--");
  const d = b === "wissen" || b === "branchen" ? await beitrag(b, s ?? "") : undefined;
  if (!d) notFound();
  return <><p className="meldung">Vorschau. Status: {d.status}. Titel im Suchergebnis: „{d.title}“ · {d.description}</p><Article d={d} /></>;
}
