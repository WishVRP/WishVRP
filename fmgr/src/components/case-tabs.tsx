"use client";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
/** Reiter nach dem ARIA-Muster. Ohne JavaScript sind alle Inhalte untereinander lesbar. */
export function Tabs({ label, items }: { label: string; items: { name: string; content: ReactNode }[] }) {
  const [i, setI] = useState(0), id = useId(), refs = useRef<(HTMLButtonElement | null)[]>([]);
  const key = (e: KeyboardEvent) => { const n = items.length, k = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); setI(k); refs.current[k]?.focus(); };
  return (
    <div className="reiter">
      <div className="umschalter" role="tablist" aria-label={label} onKeyDown={key}>{items.map((x, k) => <button key={x.name} ref={(r) => { refs.current[k] = r; }} type="button" role="tab" id={`${id}t${k}`} aria-controls={`${id}p${k}`} aria-selected={k === i} tabIndex={k === i ? 0 : -1} onClick={() => setI(k)}>{x.name}</button>)}</div>
      {items.map((x, k) => <div key={x.name} role="tabpanel" id={`${id}p${k}`} aria-labelledby={`${id}t${k}`} tabIndex={0} hidden={k !== i}>{x.content}</div>)}
    </div>
  );
}
