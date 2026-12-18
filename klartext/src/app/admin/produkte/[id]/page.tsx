import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getDb, schema } from "@/db";
import { listCategories } from "@/lib/products";
import { saveProductAction } from "../../actions";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ gespeichert?: string }> }) {
  const { id } = await params;
  const { gespeichert } = await searchParams;
  const db = await getDb();
  const [product] = await db.select().from(schema.products).where(eq(schema.products.id, Number(id) || 0));
  if (!product) notFound();
  const categories = await listCategories();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">{product.name}</h1>
        <Link href={`/analysen/${product.slug}/`} className="btn-secondary btn-sm" target="_blank">Ansehen</Link>
      </div>
      {gespeichert && <p className="rounded-2xl border border-ok/30 bg-ok/10 p-3 text-sm text-ok">Gespeichert.</p>}
      <ProductForm product={product} categories={categories} action={saveProductAction.bind(null, product.id)} />
    </div>
  );
}
