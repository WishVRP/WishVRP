"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Fragt den Status ab, bis der Bericht fertig ist, und lädt die Seite dann neu. */
export function ReportPoller({ token, initial }: { token: string; initial: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(initial);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let stop = false;
    let n = 0;
    const tick = async () => {
      if (stop) return;
      n++;
      try {
        const res = await fetch(`/api/analyses/${token}/status/`, { cache: "no-store" });
        const data = (await res.json()) as { status: string };
        setStatus(data.status);
        if (data.status === "ready") {
          router.refresh();
          return;
        }
      } catch {}
      setElapsed(n * 4);
      setTimeout(tick, 4000);
    };
    const t = setTimeout(tick, 1500);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [token, router]);

  return (
    <div className="glass flex flex-col items-center gap-6 p-10 text-center" role="status" aria-live="polite">
      <div className="relative h-20 w-20">
        <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#548bff,#8657ff,#e76bce,#548bff)] animate-spin [animation-duration:2.4s]" />
        <span className="absolute inset-[3px] rounded-full bg-ink" />
        <span className="absolute inset-5 rounded-full bg-gradient-to-br from-blue via-violet to-pink blur-md animate-pulse-glow" />
      </div>
      <div>
        <p className="text-xl font-semibold">Zahlung bestätigt – deine vollständige Analyse entsteht.</p>
        <p className="mt-2 text-muted">
          {status === "failed"
            ? "Der erste Versuch hat nicht geklappt. Wir versuchen es automatisch erneut …"
            : "Das dauert meist ein bis zwei Minuten. Die Seite aktualisiert sich von selbst."}
        </p>
        {elapsed > 240 && (
          <p className="mt-3 text-sm text-subtle">
            Es dauert länger als üblich. Dein Kauf ist gesichert – du kannst diese Seite auch später über deinen Link wieder öffnen.
          </p>
        )}
      </div>
    </div>
  );
}
