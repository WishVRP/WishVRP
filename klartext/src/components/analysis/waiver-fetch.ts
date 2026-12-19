/** Startet einen Checkout über /api/checkout/ und leitet weiter. Gemeinsam für Analyse, Nachfrage und Geschenk. */
export async function startCheckoutRequest(payload: Record<string, unknown>): Promise<void> {
  const res = await fetch("/api/checkout/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? "Die Zahlung konnte nicht gestartet werden.");
  window.location.assign(data.url);
}
