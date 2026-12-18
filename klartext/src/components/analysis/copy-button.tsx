"use client";

import { useState } from "react";
import { Icon } from "../icons";

export function CopyButton({ text, label = "Kopieren" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn-ghost btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {}
      }}
    >
      <Icon name={done ? "check" : "copy"} className="h-4 w-4" /> {done ? "Kopiert" : label}
    </button>
  );
}
