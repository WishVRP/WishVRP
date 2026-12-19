import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyButton } from "@/components/analysis/buy-button";
import { CopyButton } from "@/components/analysis/copy-button";
import { RedeemForm } from "@/components/analysis/redeem-form";
import { ReportPoller } from "@/components/analysis/report-poller";
import { Icon } from "@/components/icons";
import { ProductIcon } from "@/components/ui/product-card";
import type { Preview, Report } from "@/lib/ai/schemas";
import { findAnalysisByToken, readPreview, readReport } from "@/lib/analyses/service";
import { getCurrentUser } from "@/lib/auth";
import { dateDe, euro } from "@/lib/format";
import { userCredits } from "@/lib/payments/credits";
import { pageMeta } from "@/lib/seo";
import { FollowupForm } from "@/components/analysis/followup-form";
import { FollowupPoller } from "@/components/analysis/followup-poller";
import { listFollowups, type FollowupView } from "@/lib/followups";
import { getProduct } from "@/lib/products";
import { CROSS_SELL } from "@/products/cross-sell";
import type { Product } from "@/db/schema";
import { claimAction, deleteAction, redeemAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Deine Analyse | KLARTEXT", description: "Deine persönliche KLARTEXT-Analyse.", path: "/ergebnis/", noindex: true });

const STYLE_LABEL: Record<string, string> = { locker: "Locker", direkt: "Ehrlich & direkt", einfuehlsam: "Einfühlsam" };

export default async function ResultPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const row = await findAnalysisByToken(token);
  if (!row) notFound();
  const { analysis, product } = row;
  const preview = readPreview(analysis);
  const report = analysis.fullStatus === "ready" ? readReport(analysis) : null;
  const user = await getCurrentUser();
  const credits = user ? (await userCredits(user.id)).filter((c) => c.productSlugs.includes(product.slug)) : [];
  const locked = analysis.fullStatus === "locked";
  // Nach fertigem Bericht: Nachfragen und passende Zusatz-Analysen
  const followupProduct = report ? await getProduct("nachfrage") : null;
  const followups = report ? await listFollowups(analysis.id) : [];
  const crossSell = report
    ? (await Promise.all((CROSS_SELL[product.slug] ?? []).map(async (c) => ({ c, p: await getProduct(c.target) })))).filter((x): x is { c: (typeof x)["c"]; p: Product } => !!x.p)
    : [];

  return (
    <div className="container-x max-w-4xl pt-28 sm:pt-36">
      <div className="mb-10 flex items-center gap-4">
        <ProductIcon icon={product.icon} />
        <div>
          <p className="text-sm text-subtle">{product.name} · {dateDe(analysis.createdAt, true)}</p>
          <h1 className="text-3xl font-semibold sm:text-4xl">{report ? report.title : "Deine erste Einschätzung ist fertig."}</h1>
        </div>
      </div>

      {report ? (
        <>
          <ReportView report={report} token={token} />
          {(followupProduct || followups.length > 0) && (
            <Followups token={token} items={followups} product={followupProduct} askEmail={!user} defaultEmail={user?.email} />
          )}
          {crossSell.length > 0 && <CrossSellBox token={token} items={crossSell} />}
        </>
      ) : (
        <>
          {preview && <PreviewView preview={preview} />}
          {locked ? (
            <section className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]" aria-labelledby="upsell">
              <div className="glass relative overflow-hidden p-7 sm:p-9">
                <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-pink/20 blur-3xl" />
                <h2 id="upsell" className="text-2xl font-semibold sm:text-3xl">Möchtest du die Situation genauer verstehen?</h2>
                <p className="mt-3 text-muted">Die vollständige Analyse geht deutlich tiefer:</p>
                <ul className="mt-5 space-y-3">
                  {[
                    "Eine ausführlichere Auswertung in allen Bereichen",
                    "Alternative Interpretationen und Sichtweisen",
                    "Individuelle Handlungsempfehlungen",
                    "Konkrete nächste Schritte",
                    ...(product.replySuggestions ? ["Drei persönliche Antwortvorschläge"] : []),
                    "Download als PDF-Bericht",
                  ].map((b) => (
                    <li key={b} className="flex gap-3 text-sm">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" /> {b}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm text-subtle">Abschnitte: {product.reportSections.join(" · ")}</p>
              </div>
              <div className="glass space-y-5 p-7">
                <div>
                  <p className="text-sm text-muted">Vollständige Analyse</p>
                  <p className="font-display text-4xl font-semibold">{euro(product.priceCents)}</p>
                  <p className="mt-1 text-xs text-subtle">Endpreis · Einmalzahlung · kein Abo · sofort verfügbar</p>
                </div>
                <BuyButton label={`Vollständige Analyse freischalten – ${euro(product.priceCents)}`} token={token} askEmail={!user} defaultEmail={user?.email} />
                <p className="text-xs leading-relaxed text-subtle">
                  Sichere Zahlung über Stripe. Mit dem Kauf akzeptierst du die <Link href="/agb/" className="underline">AGB</Link>. Du stimmst zu, dass die Analyse sofort erstellt wird; dein{" "}
                  <Link href="/widerruf/" className="underline">Widerrufsrecht</Link> erlischt damit nach Erstellung.
                </p>
                <details className="rounded-2xl border border-line p-4">
                  <summary className="cursor-pointer text-sm font-medium">Paket-Code oder Guthaben verwenden</summary>
                  <div className="mt-4">
                    <RedeemForm action={redeemAction.bind(null, token)} hasAccountCredit={credits.length > 0} />
                  </div>
                </details>
              </div>
            </section>
          ) : (
            <div className="mt-10">
              <ReportPoller token={token} initial={analysis.fullStatus} />
            </div>
          )}
        </>
      )}

      <AccessBox token={token} paid={!locked} expiresAt={analysis.expiresAt} canClaim={!!user && !analysis.userId} loggedIn={!!user} />
    </div>
  );
}

function PreviewView({ preview }: { preview: Preview }) {
  return (
    <div className="space-y-5">
      {preview.safetyNote && <SafetyNote text={preview.safetyNote} />}
      <section className="glass p-7 sm:p-9">
        <p className="eyebrow mb-3">Erste Erkenntnis</p>
        <p className="text-xl leading-relaxed sm:text-2xl">{preview.firstInsight}</p>
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="glass p-7">
          <h2 className="mb-3 text-lg font-semibold">Kurze Zusammenfassung</h2>
          <p className="leading-relaxed text-muted">{preview.summary}</p>
        </section>
        <section className="glass p-7">
          <h2 className="mb-3 text-lg font-semibold">Bereits erkennbare Muster</h2>
          <ul className="space-y-3">
            {preview.patterns.map((p) => (
              <li key={p} className="flex gap-3 text-muted">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-soft" /> {p}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {preview.openQuestions.length > 0 && (
        <section className="rounded-[var(--radius-card)] border border-dashed border-white/15 p-7">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Icon name="lock" className="h-4 w-4 text-violet-soft" /> Das schaut sich die vollständige Analyse genauer an
          </h2>
          <ul className="space-y-2 text-muted">
            {preview.openQuestions.map((q) => (
              <li key={q}>– {q}</li>
            ))}
          </ul>
        </section>
      )}
      {preview.insufficientInput && (
        <p className="rounded-2xl border border-blue/30 bg-blue/10 p-4 text-sm">
          Deine Angaben waren recht knapp. Mit mehr Details wird eine Analyse deutlich genauer – du kannst jederzeit <Link href="/analysen/" className="underline">neu starten</Link>.
        </p>
      )}
    </div>
  );
}

function SafetyNote({ text }: { text: string }) {
  return (
    <div className="flex gap-3 rounded-[var(--radius-card)] border border-pink/40 bg-pink/10 p-5" role="note">
      <Icon name="shield" className="mt-0.5 h-5 w-5 shrink-0 text-pink" />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}

function ReportView({ report, token }: { report: Report; token: string }) {
  return (
    <article className="space-y-6">
      {report.safetyNote && <SafetyNote text={report.safetyNote} />}
      <section className="glass p-7 sm:p-9">
        <p className="eyebrow mb-3">Zusammenfassung</p>
        <p className="text-lg leading-relaxed">{report.summary}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`/ergebnis/${token}/pdf/`} className="btn-primary btn-sm" download>
            <Icon name="download" className="h-4 w-4" /> PDF-Bericht herunterladen
          </a>
        </div>
      </section>
      {report.sections.map((s, i) => (
        <section key={i} className="glass p-7 sm:p-9">
          <h2 className="text-2xl font-semibold">{s.heading}</h2>
          <div className="mt-4 space-y-4 leading-relaxed text-muted">
            {s.body.split(/\n{2,}/).map((para, j) => (
              <p key={j}>{para}</p>
            ))}
          </div>
          {s.bullets.length > 0 && (
            <ul className="mt-5 space-y-2">
              {s.bullets.map((b, j) => (
                <li key={j} className="flex gap-3">
                  <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-violet-soft" /> <span className="text-fg/90">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {report.perspectives.length > 0 && (
        <section className="glass p-7 sm:p-9">
          <h2 className="text-2xl font-semibold">Andere Perspektiven</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {report.perspectives.map((p, i) => (
              <div key={i} className="rounded-2xl border border-line bg-white/[0.02] p-5">
                <h3 className="font-semibold">{p.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="glass p-7 sm:p-9">
        <h2 className="text-2xl font-semibold">Deine nächsten Schritte</h2>
        <ol className="mt-5 space-y-3">
          {report.nextSteps.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cta-gradient text-xs font-bold">{i + 1}</span>
              <span className="pt-0.5 leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
      </section>
      {report.replySuggestions.length > 0 && (
        <section className="glass p-7 sm:p-9">
          <h2 className="text-2xl font-semibold">Antwortvorschläge</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {report.replySuggestions.map((r, i) => (
              <div key={i} className="flex flex-col rounded-2xl border border-line bg-white/[0.02] p-5">
                <p className="eyebrow">{STYLE_LABEL[r.style] ?? r.style}</p>
                <p className="mt-3 flex-1 leading-relaxed">„{r.text}“</p>
                <div className="mt-3">
                  <CopyButton text={r.text} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="rounded-[var(--radius-card)] border border-line p-7">
        <h2 className="text-lg font-semibold">Was diese Analyse nicht wissen kann</h2>
        <p className="mt-2 leading-relaxed text-muted">{report.uncertainty}</p>
        <p className="mt-4 text-xs text-subtle">
          Diese Auswertung wurde von einer KI erstellt. Sie ersetzt keine psychologische, medizinische, rechtliche oder finanzielle Beratung.
        </p>
      </section>
    </article>
  );
}

function AccessBox({ token, paid, expiresAt, canClaim, loggedIn }: { token: string; paid: boolean; expiresAt: Date; canClaim: boolean; loggedIn: boolean }) {
  return (
    <aside className="mt-12 grid gap-4 rounded-[var(--radius-card)] border border-line p-6 text-sm text-muted md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <p className="font-medium text-fg">Dein persönlicher Zugang</p>
        <p className="mt-1">
          Diese Seite ist nur über deinen privaten Link erreichbar. Speichere ihn, wenn du später zurückkommen möchtest. Gespeichert bis {dateDe(expiresAt, true)}
          {paid ? "" : " – danach werden Eingaben und Vorschau automatisch gelöscht"}.
        </p>
        {!loggedIn && (
          <p className="mt-1">
            Mit einem <Link href={`/konto/registrieren/?weiter=/ergebnis/${token}/`} className="text-violet-soft underline">Konto</Link> findest du deine Analysen jederzeit wieder.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {canClaim && (
          <form action={claimAction.bind(null, token)}>
            <button className="btn-secondary btn-sm">Im Konto speichern</button>
          </form>
        )}
        <form action={deleteAction.bind(null, token)}>
          <button className="btn-danger btn-sm">Analyse löschen</button>
        </form>
      </div>
    </aside>
  );
}

function Followups({ token, items, product, askEmail, defaultEmail }: { token: string; items: FollowupView[]; product: Product | null; askEmail: boolean; defaultEmail?: string | null }) {
  const pending = items.some((f) => f.status !== "ready");
  return (
    <section id="nachfragen" aria-labelledby="nachfragen-titel" className="mt-6 scroll-mt-24 space-y-5">
      {items.map((f) => (
        <article key={f.id} className="glass p-7 sm:p-9">
          <p className="eyebrow">Deine Nachfrage</p>
          <p className="mt-2 text-lg font-semibold">„{f.question}“</p>
          {f.answer ? (
            <div className="mt-5 space-y-4 leading-relaxed text-muted">
              {f.answer.safetyNote && <p className="rounded-2xl border border-pink/40 bg-pink/10 p-4 text-fg">{f.answer.safetyNote}</p>}
              {f.answer.answer.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
              {f.answer.nextSteps.length > 0 && (
                <ul className="space-y-2">
                  {f.answer.nextSteps.map((s, i) => (
                    <li key={i} className="flex gap-3"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-violet-soft" /><span className="text-fg/90">{s}</span></li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-subtle">{f.answer.limits}</p>
            </div>
          ) : (
            <div className="mt-4">{f.status === "failed" ? <p className="text-sm text-muted">Die Antwort wird erneut versucht …</p> : null}</div>
          )}
        </article>
      ))}
      {pending && <FollowupPoller token={token} />}
      {product && product.active && (
        <div className="glass p-7 sm:p-9">
          <h2 id="nachfragen-titel" className="text-2xl font-semibold">Noch eine Frage offen?</h2>
          <p className="mt-2 text-muted">
            Stell eine konkrete Frage zu deinem Bericht – etwa wie du etwas ansprichst oder was eine Reaktion bedeuten könnte. Einmalzahlung {euro(product.priceCents)}, kein Abo.
          </p>
          <div className="mt-5">
            <FollowupForm token={token} priceLabel={euro(product.priceCents)} askEmail={askEmail} defaultEmail={defaultEmail} />
          </div>
        </div>
      )}
    </section>
  );
}

function CrossSellBox({ token, items }: { token: string; items: { c: (typeof CROSS_SELL)[string][number]; p: Product }[] }) {
  return (
    <section aria-labelledby="passend-titel" className="mt-6">
      <h2 id="passend-titel" className="mb-4 text-xl font-semibold">Passt vielleicht auch zu deiner Situation</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(({ c, p }) => (
          <Link key={p.slug} href={`/analysen/${p.slug}/?von=${token}`} className="glass glass-hover flex h-full flex-col gap-3 p-6">
            <div className="flex items-center gap-3">
              <ProductIcon icon={p.icon} />
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="text-xs text-subtle">Vorschau kostenlos · vollständig {euro(p.priceCents)}</p>
              </div>
            </div>
            <p className="font-medium">{c.headline}</p>
            <p className="flex-1 text-sm text-muted">{c.text}</p>
            {c.field && <p className="text-xs text-violet-soft">Die Zusammenfassung deiner Situation ist schon vorausgefüllt.</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}
