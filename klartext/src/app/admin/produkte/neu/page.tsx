import { eq } from "drizzle-orm";
import { ProductForm } from "@/components/admin/product-form";
import { getDb, schema } from "@/db";
import { listCategories } from "@/lib/products";
import { saveProductAction } from "../../actions";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ vorlage?: string }> }) {
  const { vorlage } = await searchParams;
  const db = await getDb();
  const [template] = vorlage ? await db.select().from(schema.products).where(eq(schema.products.id, Number(vorlage) || 0)) : [];
  const categories = await listCategories();
  const initial = template ? { ...template, id: undefined, slug: `${template.slug}-kopie`, name: `${template.name} (Kopie)`, active: false } : null;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Neue Analyse</h1>
      <p className="text-muted">
        Jede Analyse läuft über dieselbe Engine: Fragen, Berichtsabschnitte und Systemprompt genügen. Neue Produkte starten inaktiv – erst prüfen, dann aktivieren.
      </p>
      <ProductForm product={initial} categories={categories} action={saveProductAction.bind(null, null)} />
    </div>
  );
}
