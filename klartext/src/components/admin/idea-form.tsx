import type { ContentIdea } from "@/db/schema";
import { ActionForm, type FormState } from "../ui/action-form";

export function IdeaForm({ idea, products, action }: { idea?: ContentIdea; products: { slug: string; name: string }[]; action: (p: FormState, f: FormData) => Promise<FormState> }) {
  const i = idea;
  const pre = i ? `i${i.id}-` : "new-";
  return (
    <ActionForm action={action} submitLabel={i ? "Speichern" : "Idee anlegen"} className="grid gap-4 md:grid-cols-2" buttonClass="btn-primary btn-sm md:col-span-2 justify-self-start">
      <div className="md:col-span-2">
        <label className="label" htmlFor={`${pre}title`}>Titel</label>
        <input id={`${pre}title`} name="title" defaultValue={i?.title} required className="input" />
      </div>
      <Sel id={`${pre}platform`} name="platform" label="Plattform" value={i?.platform ?? "beide"} options={[["tiktok", "TikTok"], ["instagram", "Instagram"], ["beide", "Beide"]]} />
      <Sel id={`${pre}format`} name="format" label="Format" value={i?.format ?? "idee"} options={[["idee", "Idee"], ["reel", "Reel"], ["hook", "Hook"], ["skript", "Video-Skript"], ["caption", "Caption"]]} />
      <Sel id={`${pre}status`} name="status" label="Status" value={i?.status ?? "idee"} options={[["idee", "Idee"], ["geplant", "Geplant"], ["produziert", "Produziert"], ["veroeffentlicht", "Veröffentlicht"]]} />
      <div>
        <label className="label" htmlFor={`${pre}plannedFor`}>Geplant für</label>
        <input id={`${pre}plannedFor`} name="plannedFor" type="date" defaultValue={i?.plannedFor ?? ""} className="input" />
      </div>
      <Sel id={`${pre}productSlug`} name="productSlug" label="Produkt" value={i?.productSlug ?? ""} options={[["", "–"], ...products.map((p) => [p.slug, p.name] as [string, string])]} />
      <Area id={`${pre}hook`} name="hook" label="Hook-Satz" value={i?.hook} rows={2} />
      <Area id={`${pre}script`} name="script" label="Video-Skript" value={i?.script} rows={5} wide />
      <Area id={`${pre}caption`} name="caption" label="Caption" value={i?.caption} rows={3} />
      <Area id={`${pre}hashtags`} name="hashtags" label="Hashtags" value={i?.hashtags} rows={3} />
      <Area id={`${pre}notes`} name="notes" label="Notizen" value={i?.notes} rows={2} wide />
    </ActionForm>
  );
}

function Sel({ id, name, label, value, options }: { id: string; name: string; label: string; value: string; options: [string, string][] }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <select id={id} name={name} defaultValue={value} className="input">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function Area({ id, name, label, value, rows, wide }: { id: string; name: string; label: string; value?: string; rows: number; wide?: boolean }) {
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label className="label" htmlFor={id}>{label}</label>
      <textarea id={id} name={name} defaultValue={value ?? ""} rows={rows} className="input" />
    </div>
  );
}
