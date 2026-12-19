import type { Product } from "@/db/schema";
import type { Answers } from "@/products/types";
import { formatAnswer } from "./prompts";
import type { FollowupAnswer, Preview, Report } from "./schemas";

/**
 * Testmodus-Anbieter: erzeugt KEINE echte Analyse, sondern spiegelt die Eingaben in der
 * richtigen Struktur zurück. Jede Ausgabe ist deutlich als Testmodus gekennzeichnet.
 * Nur aktiv mit AI_PROVIDER=mock (Entwicklung, automatisierte Tests).
 */
const TAG = "[Testmodus – keine echte KI-Analyse]";

function echo(product: Product, answers: Answers): string[] {
  return product.questions
    .filter((q) => q.type !== "image" && answers[q.id] !== undefined && answers[q.id] !== "")
    .slice(0, 3)
    .map((q) => `${q.label} → ${formatAnswer(q, answers[q.id]).slice(0, 120)}`);
}

export function mockPreview(product: Product, answers: Answers): Preview {
  const e = echo(product, answers);
  return {
    insufficientInput: false,
    firstInsight: `${TAG} Hier stünde die erste Erkenntnis zu deinen Angaben für „${product.name}“.`,
    summary: `${TAG} Deine Angaben wurden korrekt übermittelt (${Object.keys(answers).length} Antworten).`,
    patterns: e.length ? e : ["Keine Angaben"],
    openQuestions: product.reportSections.slice(0, 3),
    safetyNote: null,
  };
}

export function mockReport(product: Product, answers: Answers): Report {
  const e = echo(product, answers);
  return {
    title: `${TAG} ${product.name}`,
    summary: `${TAG} Dieser Bericht prüft nur den technischen Ablauf (Zahlung, Freischaltung, PDF).`,
    sections: product.reportSections.map((heading) => ({
      heading,
      body: `${TAG} Platz für den Abschnitt „${heading}“.`,
      bullets: e.slice(0, 2),
    })),
    perspectives: [
      { label: "Perspektive A", text: TAG },
      { label: "Perspektive B", text: TAG },
    ],
    nextSteps: ["Echten API-Schlüssel hinterlegen (ANTHROPIC_API_KEY)", "AI_PROVIDER=anthropic setzen"],
    replySuggestions: product.replySuggestions
      ? [
          { style: "locker", text: `${TAG} lockere Antwort` },
          { style: "direkt", text: `${TAG} direkte Antwort` },
          { style: "einfuehlsam", text: `${TAG} einfühlsame Antwort` },
        ]
      : [],
    uncertainty: TAG,
    safetyNote: null,
  };
}

export function mockFollowup(question: string): FollowupAnswer {
  return {
    answer: `${TAG} Hier stünde die Antwort auf deine Nachfrage („${question.slice(0, 80)}“).`,
    nextSteps: ["Echten API-Schlüssel hinterlegen, um echte Antworten zu erhalten"],
    limits: TAG,
    safetyNote: null,
  };
}
