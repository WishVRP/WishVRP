import type { Product } from "@/db/schema";
import { AVAILABLE_MODELS } from "@/lib/ai/pricing";
import { PRICE_TIERS } from "@/products/catalog";
import { ActionForm, type FormState } from "../ui/action-form";

const ICONS = ["heart", "message", "sparkle", "fingerprint", "compass", "flag", "stack", "spark"];

export function ProductForm({
  product,
  categories,
  action,
}: {
  product: Partial<Product> | null;
  categories: { id: number; name: string }[];
  action: (prev: FormState, form: FormData) => Promise<FormState>;
}) {
  const p = product ?? {};
  return (
    <ActionForm action={action} submitLabel="Speichern" className="space-y-8" buttonClass="btn-primary">
      <fieldset className="glass grid gap-5 p-6 md:grid-cols-2">
        <legend className="px-2 text-sm font-semibold">Grunddaten</legend>
        <Text name="name" label="Name" value={p.name} required />
        <Text name="germanName" label="Deutscher Name" value={p.germanName} />
        <Text name="slug" label="Slug (URL)" value={p.slug} required help="Kleinbuchstaben, ohne Umlaute, z. B. freundschafts-check" />
        <div>
          <label className="label" htmlFor="kind">Art</label>
          <select id="kind" name="kind" defaultValue={p.kind ?? "analysis"} className="input">
            <option value="analysis">Analyse</option>
            <option value="bundle">Paket</option>
            <option value="followup">Nachfrage zum Bericht</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="categoryId">Kategorie</label>
          <select id="categoryId" name="categoryId" defaultValue={p.categoryId ?? ""} className="input">
            <option value="">– keine –</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="icon">Icon</label>
          <select id="icon" name="icon" defaultValue={p.icon ?? "spark"} className="input">
            {ICONS.map((i) => <option key={i}>{i}</option>)}
          </select>
        </div>
        <Text name="tagline" label="Kurzbeschreibung" value={p.tagline} wide />
        <Area name="description" label="Beschreibung" value={p.description} rows={4} wide />
      </fieldset>

      <fieldset className="glass grid gap-5 p-6 md:grid-cols-3">
        <legend className="px-2 text-sm font-semibold">Preis & Status</legend>
        <Text name="price" label="Preis (€, brutto)" value={p.priceCents !== undefined ? (p.priceCents / 100).toFixed(2).replace(".", ",") : "2,99"} required />
        <div>
          <label className="label" htmlFor="priceTier">Preisstufe</label>
          <select id="priceTier" name="priceTier" defaultValue={p.priceTier ?? "standard"} className="input">
            {Object.entries(PRICE_TIERS).map(([k, v]) => (
              <option key={k} value={k}>{v.label} ({(v.cents / 100).toFixed(2).replace(".", ",")} €)</option>
            ))}
          </select>
        </div>
        <Text name="sort" label="Sortierung" value={String(p.sort ?? 0)} />
        <Check name="active" label="Aktiv (öffentlich sichtbar und kaufbar)" checked={p.active ?? false} />
      </fieldset>

      <fieldset className="glass grid gap-5 p-6 md:grid-cols-2">
        <legend className="px-2 text-sm font-semibold">Inhalte & Engine</legend>
        <Area name="entryQuestions" label="Einstiegsfragen (eine pro Zeile)" value={p.entryQuestions?.join("\n")} rows={4} />
        <Area name="benefits" label="Vorteile der Vollversion (eine pro Zeile)" value={p.benefits?.join("\n")} rows={4} />
        <Area name="reportSections" label="Berichtsabschnitte (eine pro Zeile, Reihenfolge = Bericht)" value={p.reportSections?.join("\n")} rows={6} />
        <Area name="systemPrompt" label="Produkt-Systemprompt" value={p.systemPrompt} rows={6} />
        <Area
          name="questions"
          label="Fragen (JSON)"
          value={JSON.stringify(p.questions ?? [], null, 2)}
          rows={16}
          wide
          mono
          help='Felder: id, type (text | longtext | single | multi | scale | image), label, help, placeholder, required, options[], scaleLabels["links","rechts"], maxLength, section'
        />
        <Check name="replySuggestions" label="Antwortvorschläge erzeugen" checked={p.replySuggestions ?? false} />
        <Check name="allowImage" label="Foto-Upload erlauben" checked={p.allowImage ?? false} />
        <Model name="modelPreview" label="Modell Vorschau (leer = Standard)" value={p.modelPreview} />
        <Model name="modelFull" label="Modell Vollanalyse (leer = Standard)" value={p.modelFull} />
        <Text name="maxTokensFull" label="Max. Ausgabe-Tokens Vollanalyse" value={String(p.maxTokensFull ?? 8000)} />
      </fieldset>

      <fieldset className="glass grid gap-5 p-6 md:grid-cols-2">
        <legend className="px-2 text-sm font-semibold">Nur für Pakete</legend>
        <Text name="bundleCredits" label="Anzahl Analysen" value={p.bundleCredits ? String(p.bundleCredits) : ""} />
        <Area name="bundleProductSlugs" label="Einlösbar für (Slugs, eine pro Zeile)" value={p.bundleProductSlugs?.join("\n")} rows={4} />
      </fieldset>
    </ActionForm>
  );
}

function Text({ name, label, value, required, help, wide }: { name: string; label: string; value?: string | null; required?: boolean; help?: string; wide?: boolean }) {
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} defaultValue={value ?? ""} required={required} className="input" />
      {help && <p className="help">{help}</p>}
    </div>
  );
}

function Area({ name, label, value, rows = 4, wide, mono, help }: { name: string; label: string; value?: string | null; rows?: number; wide?: boolean; mono?: boolean; help?: string }) {
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label className="label" htmlFor={name}>{label}</label>
      <textarea id={name} name={name} defaultValue={value ?? ""} rows={rows} className={`input ${mono ? "font-mono text-xs" : ""}`} />
      {help && <p className="help">{help}</p>}
    </div>
  );
}

function Check({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex items-center gap-3 self-end text-sm">
      <input type="checkbox" name={name} defaultChecked={checked} className="h-4 w-4 accent-violet" /> {label}
    </label>
  );
}

function Model({ name, label, value }: { name: string; label: string; value?: string | null }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={value ?? ""} className="input">
        <option value="">Standard aus KI-Einstellungen</option>
        {AVAILABLE_MODELS.map((m) => <option key={m}>{m}</option>)}
      </select>
    </div>
  );
}
