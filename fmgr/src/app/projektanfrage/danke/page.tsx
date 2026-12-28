import Link from "next/link";
import { PageHead } from "@/components/sections";
import { one } from "@/lib/db";
import { meta } from "@/lib/seo";
export const metadata = meta({ title: "Anfrage erhalten – FMGR", description: "Bestätigung Ihrer Projektanfrage.", path: "/projektanfrage/danke/", index: false });
export default async function Page({ searchParams }: PageProps<"/projektanfrage/danke">) {
  const nr = (await searchParams).nr;
  const r = typeof nr === "string" && /^FM-[A-Z0-9]{8}$/.test(nr) ? await one<{ mail_ok: boolean }>("select mail_ok from inquiries where ref=$1", [nr]) : undefined;
  if (!r) return <PageHead crumbs={[{ name: "Projektanfrage", path: "/projektanfrage/" }]} title="Diese Anfrage kennen wir nicht" intro="Vielleicht wurde der Link gekürzt. Ihre Anfrage können Sie neu starten."><p className="reihe"><Link className="knopf" href="/projektanfrage/">Zur Projektanfrage</Link></p></PageHead>;
  const live = process.env.MAIL_TRANSPORT === "smtp";
  return (
    <>
      <PageHead crumbs={[{ name: "Projektanfrage", path: "/projektanfrage/" }]} title="Ihre Anfrage ist gespeichert" intro={`Ihre Nummer: ${nr}. Bitte notieren Sie sie für Rückfragen.`} />
      <section className="sek hell"><div className="w schmal stapel" style={{ marginInline: "auto" }}>
        {!live ? <p className="hinweis">Diese Website läuft im Testbetrieb. Es wurde keine E-Mail verschickt. Die Nachricht liegt im internen Testpostfach.</p>
          : r.mail_ok ? <p className="hinweis">Eine Bestätigung ist an Ihre E-Mail-Adresse unterwegs. Bitte sehen Sie auch im Spam-Ordner nach.</p>
          : <p className="hinweis warnung">Die Bestätigung per E-Mail konnten wir nicht senden. Ihre Anfrage ist trotzdem gespeichert, Sie müssen nichts wiederholen.</p>}
        <h2>Ihr nächster Schritt</h2>
        <p>Notieren Sie die fünf Fragen, die Kunden Ihnen am häufigsten stellen. Damit beginnt jedes Projekt. Wir prüfen inzwischen Umfang und System und melden uns mit einem Angebot oder einer Rückfrage.</p>
        <p><Link className="pfeil-link" href="/arbeitsweise/">So arbeiten wir <span aria-hidden="true">→</span></Link></p>
      </div></section>
    </>
  );
}
