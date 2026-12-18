import { asc, desc, eq, type SQL } from "drizzle-orm";
import { IdeaForm } from "@/components/admin/idea-form";
import { CopyButton } from "@/components/analysis/copy-button";
import { getDb, schema } from "@/db";
import { dateDe } from "@/lib/format";
import { listProducts } from "@/lib/products";
import { deleteIdeaAction, saveIdeaAction } from "../actions";

const STATUS_LABEL: Record<string, string> = { idee: "Idee", geplant: "Geplant", produziert: "Produziert", veroeffentlicht: "Veröffentlicht" };

export default async function AdminContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const db = await getDb();
  const where: SQL | undefined = status && STATUS_LABEL[status] ? eq(schema.contentIdeas.status, status as "idee") : undefined;
  const [ideas, products] = await Promise.all([
    db.select().from(schema.contentIdeas).where(where).orderBy(asc(schema.contentIdeas.plannedFor), desc(schema.contentIdeas.updatedAt)),
    listProducts({ includeInactive: true }),
  ]);
  const productOpts = products.map((p) => ({ slug: p.slug, name: p.name }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Content-Planer</h1>
        <p className="mt-1 text-sm text-muted">TikTok- und Reels-Ideen, Hooks, Skripte, Captions und Hashtags – an einem Ort. Themen bitte an echten, öffentlich diskutierten Fragen ausrichten; keine erfundenen Zahlen.</p>
      </div>
      <nav className="flex flex-wrap gap-2">
        <a href="/admin/content/" className={`chip ${!status ? "border-violet/50 text-fg" : ""}`}>Alle ({ideas.length})</a>
        {Object.entries(STATUS_LABEL).map(([k, v]) => <a key={k} href={`/admin/content/?status=${k}`} className={`chip ${status === k ? "border-violet/50 text-fg" : ""}`}>{v}</a>)}
      </nav>
      <details className="glass p-6" open={ideas.length === 0}>
        <summary className="cursor-pointer font-semibold">+ Neue Idee</summary>
        <div className="mt-5"><IdeaForm products={productOpts} action={saveIdeaAction.bind(null, null)} /></div>
      </details>
      <div className="space-y-4">
        {ideas.map((i) => (
          <details key={i.id} className="glass p-6">
            <summary className="flex cursor-pointer flex-wrap items-center gap-3">
              <span className="chip">{i.platform}</span>
              <span className="chip">{i.format}</span>
              <span className="font-semibold">{i.title}</span>
              <span className="ml-auto text-xs text-subtle">{STATUS_LABEL[i.status]}{i.plannedFor ? ` · ${dateDe(i.plannedFor)}` : ""}</span>
            </summary>
            <div className="mt-4 flex flex-wrap gap-2">
              {i.hook && <CopyButton text={i.hook} label="Hook kopieren" />}
              {i.caption && <CopyButton text={`${i.caption}\n\n${i.hashtags}`} label="Caption + Hashtags kopieren" />}
              {i.script && <CopyButton text={i.script} label="Skript kopieren" />}
            </div>
            <div className="mt-5"><IdeaForm idea={i} products={productOpts} action={saveIdeaAction.bind(null, i.id)} /></div>
            <form action={deleteIdeaAction.bind(null, i.id)} className="mt-3"><button className="text-xs text-danger underline">Idee löschen</button></form>
          </details>
        ))}
      </div>
    </div>
  );
}
