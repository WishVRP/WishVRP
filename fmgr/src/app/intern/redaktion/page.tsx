import Link from "next/link";
import { Block } from "@/components/intern/ui";
import { corePages } from "@/config/pages";
import { allDocs, deDate, editorialWarnings } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
export default async function Page() {
  await requireAdmin();
  const docs = allDocs(), w = editorialWarnings(docs, undefined, corePages.map((p) => p.path));
  const st = { entwurf: "Entwurf", pruefung: "In Prüfung", freigegeben: "Freigegeben" };
  return <><h1>Redaktion</h1><p className="leise">Texte liegen als Dateien in content/. Freigeben: <code>npm run redaktion -- freigeben wissen/dateiname --von &quot;Name&quot;</code></p>
    <div style={{ marginTop: "2rem" }}><Block t={`Hinweise (${w.length})`}>{w.length ? <ul className="punkte">{w.map((x, i) => <li key={i}><span>{x.path}</span><span>{x.text}</span></li>)}</ul> : <p>Keine Auffälligkeiten bei Links, Doppelungen, Hauptbegriffen und Prüfterminen.</p>}</Block>
      <Block t={`Beiträge (${docs.length})`}><div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab"><thead><tr><th>Beitrag</th><th>Status</th><th>Stand</th><th>Nächste Prüfung</th></tr></thead><tbody>{docs.map((d) => <tr key={d.path}><td><Link href={`/intern/vorschau/${d.bereich}--${d.slug}/`}>{d.h1}</Link></td><td><span className={`marke-s${d.status === "freigegeben" ? " gut" : ""}`}>{st[d.status]}</span></td><td>{deDate(d.stand)}</td><td>{deDate(d.pruefen_bis)}</td></tr>)}</tbody></table></div></Block></div></>;
}
