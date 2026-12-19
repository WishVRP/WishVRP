"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { Answers, Question } from "@/products/types";
import { Icon } from "../icons";

interface Props {
  /** Vorausgefüllte Antworten (z. B. Zusammenfassung aus einem vorherigen Bericht) – frei bearbeitbar */
  initialAnswers?: Answers;
  prefillNote?: string | null;
  productSlug: string;
  productName: string;
  questions: Question[];
  landing?: string | null;
}

/** Gruppiert Fragen in Schritte: nach Abschnitt, sonst höchstens drei Fragen je Schritt. */
function toSteps(questions: Question[]): { title?: string; questions: Question[] }[] {
  const steps: { title?: string; questions: Question[] }[] = [];
  for (const q of questions) {
    const last = steps[steps.length - 1];
    const sameSection = last && q.section && last.title === q.section;
    const fits = last && !q.section && !last.title && last.questions.length < 3 && q.type !== "longtext" && !last.questions.some((x) => x.type === "longtext");
    if (sameSection || fits) last.questions.push(q);
    else steps.push({ title: q.section, questions: [q] });
  }
  // Große Skalen-Abschnitte nicht überladen
  return steps.flatMap((s) =>
    s.questions.length > 5 ? Array.from({ length: Math.ceil(s.questions.length / 5) }, (_, i) => ({ title: s.title, questions: s.questions.slice(i * 5, i * 5 + 5) })) : [s],
  );
}

async function downscale(file: File): Promise<Blob> {
  // Verkleinert und entfernt dabei Metadaten (EXIF, z. B. GPS) – das Original verlässt das Gerät nicht
  const bitmap = await createImageBitmap(file);
  const max = 1568;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.86));
}

const LOADING_STEPS = ["Angaben werden sicher übertragen …", "Die KI liest deine Situation …", "Muster und Perspektiven werden geprüft …", "Deine erste Einschätzung wird formuliert …"];

export function Wizard({ productSlug, productName, questions, landing, initialAnswers, prefillNote }: Props) {
  const router = useRouter();
  const steps = useMemo(() => toSteps(questions), [questions]);
  const total = steps.length + 1; // + Abschluss-Schritt
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(initialAnswers ?? {});
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const set = (id: string, v: Answers[string]) => {
    setAnswers((a) => ({ ...a, [id]: v }));
    setErrors((e) => {
      const { [id]: _, ...rest } = e;
      return rest;
    });
  };

  const validateStep = (qs: Question[]) => {
    const errs: Record<string, string> = {};
    for (const q of qs) {
      const v = answers[q.id];
      const empty = v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
      if (q.required && empty) errs[q.id] = "Bitte beantworte diese Frage.";
      if (typeof v === "string" && q.maxLength && v.length > q.maxLength) errs[q.id] = `Bitte höchstens ${q.maxLength} Zeichen.`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const go = (n: number) => {
    setStep(n);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const next = () => {
    if (validateStep(steps[step].questions)) go(step + 1);
  };

  const submit = async () => {
    setFormError(null);
    if (!consent) {
      setFormError("Bitte bestätige die Hinweise zur KI-Verarbeitung.");
      return;
    }
    setBusy(true);
    setLoadingIdx(0);
    const timer = setInterval(() => setLoadingIdx((i) => Math.min(i + 1, LOADING_STEPS.length - 1)), 3500);
    try {
      const fd = new FormData();
      fd.set("product", productSlug);
      fd.set("answers", JSON.stringify(answers));
      fd.set("consent", "on");
      fd.set("website", honeypot.current?.value ?? "");
      if (landing) fd.set("lp", landing);
      if (image) fd.set("image", image.blob, "foto.jpg");
      const res = await fetch("/api/analyses/", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string; fields?: Record<string, string> };
      if (!res.ok || !data.token) {
        if (data.fields) {
          setErrors(data.fields);
          const idx = steps.findIndex((s) => s.questions.some((q) => data.fields![q.id]));
          if (idx >= 0) go(idx);
        }
        setFormError(data.error ?? "Da ist etwas schiefgelaufen. Bitte versuche es erneut.");
        setBusy(false);
        return;
      }
      router.push(`/ergebnis/${data.token}/`);
    } catch {
      setFormError("Keine Verbindung. Bitte prüfe deine Internetverbindung und versuche es erneut.");
      setBusy(false);
    } finally {
      clearInterval(timer);
    }
  };

  if (busy) {
    return (
      <div className="glass flex min-h-[22rem] flex-col items-center justify-center gap-8 p-10 text-center" role="status" aria-live="polite">
        <div className="relative h-24 w-24">
          <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#548bff,#8657ff,#e76bce,#548bff)] animate-spin [animation-duration:2.4s]" />
          <span className="absolute inset-[3px] rounded-full bg-ink" />
          <span className="absolute inset-6 rounded-full bg-gradient-to-br from-blue via-violet to-pink blur-md animate-pulse-glow" />
        </div>
        <div>
          <p className="text-lg font-semibold">{LOADING_STEPS[loadingIdx]}</p>
          <p className="mt-2 text-sm text-muted">Das dauert meist 10–40 Sekunden. Bitte lass diese Seite geöffnet.</p>
        </div>
      </div>
    );
  }

  const current = steps[step];
  const progress = Math.round(((step + 1) / total) * 100);

  return (
    <div ref={topRef} className="scroll-mt-24">
      {prefillNote && (
        <p className="mb-4 flex items-start gap-2 rounded-2xl border border-violet/30 bg-violet/10 p-4 text-sm" role="note">
          <Icon name="sparkle" className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft" /> {prefillNote}
        </p>
      )}
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs text-subtle">
          <span>
            Schritt {step + 1} von {total}
          </span>
          <span>{progress} %</span>
        </div>
        <progress className="kt-progress" value={progress} max={100} aria-label="Fortschritt" />
      </div>

      <form
        className="glass p-6 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (current) next();
          else void submit();
        }}
        noValidate
      >
        <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        {/* Schrittwechsel per CSS-Animation (kein JS-Animationspaket nötig); erster Schritt ohne Animation */}
        <div key={step} className={step > 0 ? "animate-step-in" : undefined}>
            {current ? (
              <div className="space-y-8">
                {current.title && <p className="eyebrow">{current.title}</p>}
                {current.questions.map((q) => (
                  <Field key={q.id} q={q} value={answers[q.id]} error={errors[q.id]} onChange={(v) => set(q.id, v)} image={image} setImage={setImage} />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold">Fast geschafft</h2>
                <p className="text-muted">
                  Deine Angaben werden verschlüsselt an unseren Server und zur Auswertung an unseren KI-Dienstleister übermittelt. Du erhältst
                  sofort eine kostenlose Ersteinschätzung zu „{productName}“. Ob du danach die vollständige Analyse kaufst, entscheidest du.
                </p>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-white/[0.02] p-4 text-sm text-muted">
                  <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-violet" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <span>
                    Ich habe die{" "}
                    <Link href="/ki-hinweise/" target="_blank" className="text-violet-soft underline underline-offset-4">
                      Hinweise zur KI-Verarbeitung
                    </Link>{" "}
                    und die{" "}
                    <Link href="/datenschutz/" target="_blank" className="text-violet-soft underline underline-offset-4">
                      Datenschutzerklärung
                    </Link>{" "}
                    gelesen. Mir ist klar, dass die Einschätzung von einer KI stammt und keine Beratung, Therapie oder Diagnose ersetzt.
                  </span>
                </label>
              </div>
            )}
        </div>

        {formError && (
          <p className="mt-6 flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger" role="alert">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" /> {formError}
          </p>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <button type="button" className="btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>
            Zurück
          </button>
          {current ? (
            <button type="submit" className="btn-primary">
              Weiter <Icon name="arrow" className="h-4 w-4" />
            </button>
          ) : (
            <button type="submit" className="btn-primary" disabled={!consent}>
              Kostenlose Einschätzung erhalten <Icon name="sparkle" className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function Field({
  q,
  value,
  error,
  onChange,
  image,
  setImage,
}: {
  q: Question;
  value: Answers[string] | undefined;
  error?: string;
  onChange: (v: Answers[string]) => void;
  image: { blob: Blob; url: string } | null;
  setImage: (i: { blob: Blob; url: string } | null) => void;
}) {
  const id = `q-${q.id}`;
  const describedBy = [q.help ? `${id}-help` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  const label = (
    <>
      {q.label}
      {!q.required && q.type !== "image" && <span className="ml-1.5 text-xs font-normal text-subtle">optional</span>}
    </>
  );
  const help = q.help && (
    <p id={`${id}-help`} className="help">
      {q.help}
    </p>
  );
  const err = error && (
    <p id={`${id}-err`} className="mt-2 text-sm text-danger" role="alert">
      {error}
    </p>
  );

  if (q.type === "text" || q.type === "longtext") {
    const v = typeof value === "string" ? value : "";
    const max = q.maxLength ?? 4000;
    return (
      <div>
        <label htmlFor={id} className="label">{label}</label>
        {q.type === "text" ? (
          <input id={id} className="input" value={v} maxLength={max} placeholder={q.placeholder} aria-invalid={!!error} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <textarea id={id} className="input min-h-36 resize-y" value={v} maxLength={max} placeholder={q.placeholder} aria-invalid={!!error} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
        )}
        <div className="flex items-start justify-between gap-4">
          {help || <span />}
          {q.type === "longtext" && <span className="mt-1.5 shrink-0 text-xs text-subtle">{v.length}/{max}</span>}
        </div>
        {err}
      </div>
    );
  }

  if (q.type === "single" || q.type === "multi") {
    const multi = q.type === "multi";
    const selected = multi ? (Array.isArray(value) ? value : []) : value;
    return (
      <fieldset aria-describedby={describedBy}>
        <legend className="label">{label}</legend>
        {help}
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(q.options ?? []).map((o) => {
            const active = multi ? (selected as string[]).includes(o) : selected === o;
            return (
              <label
                key={o}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${active ? "border-violet/60 bg-violet/10 text-fg" : "border-white/10 bg-white/[0.02] text-muted hover:border-white/20"}`}
              >
                <input
                  type={multi ? "checkbox" : "radio"}
                  name={id}
                  className="h-4 w-4 shrink-0 accent-violet"
                  checked={active}
                  onChange={() => {
                    if (!multi) onChange(o);
                    else {
                      const arr = selected as string[];
                      onChange(arr.includes(o) ? arr.filter((x) => x !== o) : [...arr, o]);
                    }
                  }}
                />
                {o}
              </label>
            );
          })}
        </div>
        {err}
      </fieldset>
    );
  }

  if (q.type === "scale") {
    const [l, r] = q.scaleLabels ?? ["", ""];
    return (
      <fieldset aria-describedby={describedBy}>
        <legend className="label">{label}</legend>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className={`grid h-12 cursor-pointer place-items-center rounded-2xl border text-sm font-semibold transition ${value === n ? "border-transparent bg-cta-gradient text-white shadow-[0_8px_24px_-8px_rgb(134_87_255/0.8)]" : "border-white/10 bg-white/[0.02] text-muted hover:border-white/25"}`}
            >
              <input type="radio" name={id} value={n} className="sr-only" checked={value === n} onChange={() => onChange(n)} aria-label={`${n} von 5`} />
              {n}
            </label>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-subtle">
          <span>{l}</span>
          <span>{r}</span>
        </div>
        {err}
      </fieldset>
    );
  }

  if (q.type === "image") {
    return (
      <div>
        <p className="label">{label}</p>
        {help}
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {image ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="Vorschau deines Fotos" className="h-28 w-28 rounded-2xl object-cover" />
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => {
                  URL.revokeObjectURL(image.url);
                  setImage(null);
                }}
              >
                Foto entfernen
              </button>
            </>
          ) : (
            <label className="btn-secondary cursor-pointer">
              <Icon name="image" className="h-4 w-4" /> Foto auswählen
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    const blob = await downscale(f);
                    setImage({ blob, url: URL.createObjectURL(blob) });
                  } catch {
                    alert("Dieses Bild konnte nicht gelesen werden. Bitte versuche ein JPG oder PNG.");
                  }
                }}
              />
            </label>
          )}
        </div>
        {err}
      </div>
    );
  }
  return null;
}
