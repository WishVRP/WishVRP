import Link from "next/link";
import { ActionForm } from "@/components/ui/action-form";
import { euro } from "@/lib/format";
import { listCategories, listProducts } from "@/lib/products";
import { deleteCategoryAction, saveCategoryAction, toggleProductAction } from "../actions";

export default async function AdminProducts() {
  const [products, categories] = await Promise.all([listProducts({ includeInactive: true }), listCategories()]);
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Produkte</h1>
        <Link href="/admin/produkte/neu/" className="btn-primary btn-sm">Neue Analyse</Link>
      </div>
      <div className="glass overflow-x-auto p-2">
        <table className="table-kt">
          <thead><tr><th>Name</th><th>Art</th><th>Kategorie</th><th>Preis</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><span className="font-medium text-fg">{p.name}</span><br /><span className="text-xs">/{p.slug}/</span></td>
                <td>{p.kind === "bundle" ? "Paket" : p.kind === "followup" ? "Nachfrage" : "Analyse"}</td>
                <td>{categories.find((c) => c.id === p.categoryId)?.name ?? "–"}</td>
                <td>{euro(p.priceCents)}</td>
                <td>
                  <form action={toggleProductAction.bind(null, p.id, !p.active)}>
                    <button className={`chip ${p.active ? "border-ok/40 text-ok" : ""}`}>{p.active ? "Aktiv – deaktivieren" : "Inaktiv – aktivieren"}</button>
                  </form>
                </td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/produkte/${p.id}/`} className="text-violet-soft underline">Bearbeiten</Link>{" · "}
                  <Link href={`/admin/produkte/neu/?vorlage=${p.id}`} className="text-muted underline">Duplizieren</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="glass overflow-x-auto p-2">
          <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Kategorien</h2>
          <table className="table-kt">
            <thead><tr><th>Name</th><th>Slug</th><th>Sort.</th><th></th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td><td>{c.slug}</td><td>{c.sort}</td>
                  <td>
                    <form action={deleteCategoryAction.bind(null, c.id)}><button className="text-xs text-danger underline">Löschen</button></form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="glass p-6">
          <h2 className="mb-4 text-lg font-semibold">Kategorie anlegen / ändern</h2>
          <ActionForm action={saveCategoryAction} submitLabel="Kategorie speichern" className="space-y-4" buttonClass="btn-secondary">
            <div><label className="label" htmlFor="c-slug">Slug (bestehender Slug = ändern)</label><input id="c-slug" name="slug" className="input" required /></div>
            <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" name="name" className="input" required /></div>
            <div><label className="label" htmlFor="c-desc">Beschreibung</label><input id="c-desc" name="description" className="input" /></div>
            <div><label className="label" htmlFor="c-sort">Sortierung</label><input id="c-sort" name="sort" type="number" defaultValue={0} className="input" /></div>
          </ActionForm>
        </div>
      </section>
    </div>
  );
}
