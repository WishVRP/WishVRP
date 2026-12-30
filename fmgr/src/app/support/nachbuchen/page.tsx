import Link from "next/link";
import { PageHead } from "@/components/sections";
import { SupportForm } from "@/components/support-form";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/support/nachbuchen/");
export default async function Page({ searchParams }: PageProps<"/support/nachbuchen">) {
  const s = (await getKatalog()).support, m = Number((await searchParams).monate), start = Number.isInteger(m) && m >= 1 && m <= s.maxMonate ? m : 0;
  return <><PageHead crumbs={[{ name: "Support", path: "/support/" }, { name: "Support nachbuchen", path: "/support/nachbuchen/" }]} title="Support nachbuchen" intro="Ihr Support ist beendet oder läuft bald aus? Wählen Sie eine neue Laufzeit. Er verlängert sich nie von selbst."><p>Sie haben schon einen Zugang? <Link href="/anmelden/">Im Kundenbereich</Link> geht es schneller.</p></PageHead><section className="sek hell"><div className="w"><SupportForm s={s} art="verlaengerung" start={start} test={process.env.MAIL_TRANSPORT !== "smtp"} /></div></section></>;
}
