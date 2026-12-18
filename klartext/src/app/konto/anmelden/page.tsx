import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ui/action-form";
import { getCurrentUser } from "@/lib/auth";
import { pageMeta } from "@/lib/seo";
import { loginAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Anmelden | KLARTEXT", description: "Melde dich bei KLARTEXT an, um deine Analysen, Käufe und PDF-Berichte jederzeit wiederzufinden.", path: "/konto/anmelden/", noindex: true });

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ weiter?: string; hinweis?: string }> }) {
  const { weiter, hinweis } = await searchParams;
  if (await getCurrentUser()) redirect(weiter?.startsWith("/") ? weiter : "/konto/");
  return (
    <div className="container-x max-w-md pt-36">
      <h1 className="text-4xl font-semibold">Anmelden</h1>
      <p className="mt-2 text-muted">Ein Konto ist freiwillig – Analysen kannst du auch als Gast kaufen.</p>
      {hinweis === "passwort-geaendert" && <p className="mt-6 rounded-2xl border border-ok/30 bg-ok/10 p-3 text-sm text-ok">Passwort geändert. Bitte melde dich neu an.</p>}
      <div className="glass mt-8 p-7">
        <ActionForm action={loginAction} submitLabel="Anmelden" pendingLabel="Anmelden …">
          <input type="hidden" name="next" value={weiter ?? "/konto/"} />
          <div>
            <label htmlFor="email" className="label">E-Mail</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="input" />
          </div>
          <div>
            <label htmlFor="password" className="label">Passwort</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
          </div>
        </ActionForm>
        <div className="mt-6 flex justify-between text-sm">
          <Link href="/konto/passwort-vergessen/" className="text-muted hover:text-fg">Passwort vergessen?</Link>
          <Link href={`/konto/registrieren/${weiter ? `?weiter=${encodeURIComponent(weiter)}` : ""}`} className="text-violet-soft">Konto erstellen</Link>
        </div>
      </div>
    </div>
  );
}
