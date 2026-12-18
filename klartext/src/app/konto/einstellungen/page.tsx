import { ActionForm } from "@/components/ui/action-form";
import { requireUser } from "@/lib/auth";
import { pageMeta } from "@/lib/seo";
import { changePasswordAction, deleteAccountAction, deleteDataAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Kontoeinstellungen | KLARTEXT", description: "Passwort ändern, gespeicherte Analysen löschen oder dein KLARTEXT-Konto vollständig löschen.", path: "/konto/einstellungen/", noindex: true });

export default async function SettingsPage() {
  const user = await requireUser("/konto/einstellungen/");
  return (
    <div className="container-x max-w-3xl space-y-8 pt-32 sm:pt-36">
      <div>
        <p className="eyebrow mb-2">Mein Konto</p>
        <h1 className="text-4xl font-semibold">Einstellungen</h1>
        <p className="mt-1 text-muted">{user.email}</p>
      </div>

      <section className="glass p-7">
        <h2 className="text-xl font-semibold">Passwort ändern</h2>
        <ActionForm action={changePasswordAction} submitLabel="Passwort ändern" className="mt-5 space-y-4" buttonClass="btn-secondary">
          <div>
            <label htmlFor="current" className="label">Aktuelles Passwort</label>
            <input id="current" name="current" type="password" autoComplete="current-password" required className="input" />
          </div>
          <div>
            <label htmlFor="password" className="label">Neues Passwort</label>
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required className="input" />
          </div>
        </ActionForm>
      </section>

      <section className="glass p-7">
        <h2 className="text-xl font-semibold">Meine Daten löschen</h2>
        <p className="mt-2 text-sm text-muted">Löscht alle gespeicherten Analysen mit Eingaben, Vorschauen und Berichten. Dein Konto und deine Käufe bleiben bestehen.</p>
        <ActionForm action={deleteDataAction} submitLabel="Alle Analysen löschen" className="mt-5 space-y-4" buttonClass="btn-danger" confirm="Wirklich alle Analysen unwiderruflich löschen?">
          <label className="flex items-center gap-3 text-sm text-muted">
            <input type="checkbox" name="confirm" required className="h-4 w-4 accent-violet" /> Ja, alle Analysen unwiderruflich löschen.
          </label>
        </ActionForm>
      </section>

      <section className="glass border-danger/30 p-7">
        <h2 className="text-xl font-semibold">Konto löschen</h2>
        <p className="mt-2 text-sm text-muted">
          Löscht dein Konto, alle Analysen und Sitzungen. Buchungsbelege bewahren wir ohne Bezug zu deiner Person auf, soweit wir gesetzlich dazu verpflichtet sind.
        </p>
        <ActionForm action={deleteAccountAction} submitLabel="Konto endgültig löschen" className="mt-5 space-y-4" buttonClass="btn-danger" confirm="Konto wirklich endgültig löschen?">
          <div>
            <label htmlFor="del-password" className="label">Passwort zur Bestätigung</label>
            <input id="del-password" name="password" type="password" autoComplete="current-password" required className="input" />
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
