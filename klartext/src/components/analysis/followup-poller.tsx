"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Fragt den Status ab, solange Nachfragen beantwortet werden, und lädt die Seite danach neu. */
export function FollowupPoller({ token }: { token: string }) {
  const router = useRouter();
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      if (stop) return;
      try {
        const res = await fetch(`/api/analyses/${token}/status/`, { cache: "no-store" });
        const data = (await res.json()) as { followupsPending?: number };
        if (!data.followupsPending) {
          router.refresh();
          return;
        }
      } catch {}
      setTimeout(tick, 4000);
    };
    const t = setTimeout(tick, 1500);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [token, router]);
  return (
    <p className="flex items-center gap-3 text-sm text-muted" role="status" aria-live="polite">
      <span className="h-3 w-3 rounded-full bg-cta-gradient animate-pulse-glow" /> Deine Nachfrage wird beantwortet – das dauert meist unter einer Minute.
    </p>
  );
}
