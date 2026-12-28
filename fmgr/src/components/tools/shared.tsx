"use client";
import { useState } from "react";
export function CopyButton({ text, label = "Kopieren" }: { text: string; label?: string }) {
  const [s, setS] = useState("");
  return <button type="button" className="knopf zweit klein-k" disabled={!text} onClick={async () => { try { await navigator.clipboard.writeText(text); setS("Kopiert"); } catch { setS("Bitte von Hand markieren"); } setTimeout(() => setS(""), 2500); }}><span aria-live="polite">{s || label}</span></button>;
}
export function DownloadButton({ text, name, type = "text/plain", label }: { text: string; name: string; type?: string; label: string }) {
  return <button type="button" className="knopf zweit klein-k" disabled={!text} onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([(type === "text/csv" ? "\ufeff" : "") + text], { type: `${type};charset=utf-8` })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }}>{label}</button>;
}
export const Small = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => <button type="button" className="knopf zweit klein-k" onClick={onClick}>{children}</button>;
