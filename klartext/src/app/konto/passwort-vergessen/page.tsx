import { ActionForm } from "@/components/ui/action-form";
import { pageMeta } from "@/lib/seo";
import { forgotAction } from "../actions";

export const metadata = pageMeta({ title: "Passwort vergessen | KLARTEXT", description: "Setze dein KLARTEXT-Passwort zurück. Wir schicken dir einen Link, der eine Stunde gültig ist.", path: "/konto/passwort-vergessen/", noindex: true });

export default function ForgotPage() {
  return (
    <div className="container-x max-w-md pt-36">
      <h1 className="text-4xl font-semibold">Passwort vergessen</h1>
      <p className="mt-2 text-muted">Gib deine E-Mail-Adresse ein. Wir schicken dir einen Link, der eine Stunde gültig ist.</p>
      <div className="glass mt-8 p-7">
        <ActionForm action={forgotAction} submitLabel="Link anfordern" pendingLabel="Wird gesendet …">
          <div>
            <label htmlFor="email" className="label">E-Mail</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="input" />
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
