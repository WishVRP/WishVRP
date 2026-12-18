"use client";

import { startTransition, useActionState } from "react";

export type FormState = { error?: string; ok?: string } | null;

/** Formular-Hülle für Server-Actions mit Fehler-/Erfolgsanzeige und Ladezustand. */
export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Bitte warten …",
  className = "space-y-5",
  buttonClass = "btn-primary w-full",
  confirm,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  buttonClass?: string;
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(e) => {
        // Manuell absenden, damit React die Eingaben bei Fehlern nicht zurücksetzt
        e.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      {children}
      {state?.error && (
        <p className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger" role="alert">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-2xl border border-ok/30 bg-ok/10 p-3 text-sm text-ok" role="status">
          {state.ok}
        </p>
      )}
      <button type="submit" className={buttonClass} disabled={pending}>
        {pending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
