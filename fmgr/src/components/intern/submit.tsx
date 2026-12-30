"use client";
import { useFormStatus } from "react-dom";
export function SubmitKnopf({ t, laeuft }: { t: string; laeuft: string }) { const { pending } = useFormStatus(); return <button className="knopf" disabled={pending}>{pending ? laeuft : t}</button>; }
