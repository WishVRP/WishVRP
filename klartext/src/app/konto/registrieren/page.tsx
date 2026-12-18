import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ui/action-form";
import { getCurrentUser } from "@/lib/auth";
import { pageMeta } from "@/lib/seo";
import { registerAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Konto erstellen | KLARTEXT", description: "Erstelle ein kostenloses KLARTEXT-Konto und finde deine Analysen, Käufe und PDF-Berichte jederzeit wieder. Ein Konto ist freiwillig.", path: "/konto/registrieren/", noindex: true });

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams;
  if (await getCurrentUser()) redirect("/konto/");
  return (
    <div className="container-x max-w-md pt-36">
      <h1 className="text-4xl font-semibold">Konto erstellen</h1>
      <p className="mt-2 text-muted">Damit findest du deine Analysen und Käufe jederzeit wieder. Kostenlos und jederzeit löschbar.</p>
      <div className="glass mt-8 p-7">
        <ActionForm action={registerAction} submitLabel="Konto erstellen" pendingLabel="Wird erstellt …">
          <input type="hidden" name="next" value={weiter ?? "/konto/"} />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <div>
            <label htmlFor="email" className="label">E-Mail</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="input" />
          </div>
          <div>
            <label htmlFor="password" className="label">Passwort</label>
            <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required className="input" />
            <p className="help">Mindestens 10 Zeichen.</p>
          </div>
          <label className="flex items-start gap-3 text-sm text-muted">
            <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 accent-violet" />
            <span>
              Ich akzeptiere die <Link href="/agb/" className="underline">AGB</Link> und habe die <Link href="/datenschutz/" className="underline">Datenschutzerklärung</Link> gelesen.
            </span>
          </label>
        </ActionForm>
        <p className="mt-6 text-sm text-muted">
          Schon registriert? <Link href="/konto/anmelden/" className="text-violet-soft">Anmelden</Link>
        </p>
      </div>
    </div>
  );
}
