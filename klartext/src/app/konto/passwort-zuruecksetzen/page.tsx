import { ActionForm } from "@/components/ui/action-form";
import { pageMeta } from "@/lib/seo";
import { resetAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Neues Passwort | KLARTEXT", description: "Lege ein neues Passwort für dein KLARTEXT-Konto fest.", path: "/konto/passwort-zuruecksetzen/", noindex: true });

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <div className="container-x max-w-md pt-36">
      <h1 className="text-4xl font-semibold">Neues Passwort</h1>
      <div className="glass mt-8 p-7">
        <ActionForm action={resetAction} submitLabel="Passwort speichern">
          <input type="hidden" name="token" value={token ?? ""} />
          <div>
            <label htmlFor="password" className="label">Neues Passwort</label>
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required className="input" />
            <p className="help">Mindestens 10 Zeichen. Alle bestehenden Anmeldungen werden beendet.</p>
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
