import Link from "next/link";
import { deDate } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import { seitenliste } from "@/lib/seitenliste";
export default async function Page() {
  await requireAdmin();
  const s = await seitenliste(), arten = [...new Set(s.map((x) => x.art))];
  return <><h1>Seiten</h1><p className="leise">{s.length} Adressen, davon {s.filter((x) => x.index).length} für Suchmaschinen vorgesehen. Privat und nie indexiert: Kundenbereich, interner Bereich, Anmeldung, Angebote und Prüfberichte.</p>
    {arten.map((a) => <section key={a}><h2>{a} ({s.filter((x) => x.art === a).length})</h2><div className="tab-rahmen" tabIndex={0} role="region" aria-label={a}><table className="tab"><thead><tr><th scope="col">Adresse</th><th scope="col">Thema</th><th scope="col">Suche</th><th scope="col">Stand</th><th scope="col">Bearbeitung</th></tr></thead><tbody>{s.filter((x) => x.art === a).map((x) => <tr key={x.path}><th scope="row"><Link href={x.path}>{x.path}</Link><br /><span className="leise klein">{x.name}</span></th><td>{x.thema}</td><td>{x.index ? "ja" : "nein"}</td><td>{deDate(x.stand)}</td><td>{x.status}</td></tr>)}</tbody></table></div></section>)}</>;
}
