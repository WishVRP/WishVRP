"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/ergebnis/[token]/actions";

export function RedeemForm({ action, hasAccountCredit }: { action: (prev: ActionState, form: FormData) => Promise<ActionState>; hasAccountCredit: boolean }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="space-y-3">
      {hasAccountCredit ? (
        <p className="text-sm text-muted">Du hast Paket-Guthaben in deinem Konto.</p>
      ) : (
        <div>
          <label htmlFor="code" className="label">Paket-Code</label>
          <input id="code" name="code" className="input font-mono uppercase tracking-widest" placeholder="XXXX-XXXX-XXXX" autoComplete="off" required />
        </div>
      )}
      <button type="submit" className="btn-secondary w-full" disabled={pending}>
        {pending ? "Wird eingelöst …" : hasAccountCredit ? "Mit Paket-Guthaben freischalten" : "Code einlösen"}
      </button>
      {state?.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
    </form>
  );
}
