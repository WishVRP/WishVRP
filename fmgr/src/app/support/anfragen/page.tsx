import Link from "next/link";
import { PageHead } from "@/components/sections";
import { SupportForm } from "@/components/support-form";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/support/anfragen/");
export default async function Page({ searchParams }: PageProps<"/support/anfragen">) {
  const s = (await getKatalog()).support, m = Number((await searchParams).monate), start = Number.isInteger(m) && m >= 1 && m <= s.maxMonate ? m : 0;
  return <><PageHead crumbs={[{ name: "Support", path: "/support/" }, { name: "Support anfragen", path: "/support/anfragen/" }]} title="Support anfragen" intro="Wählen Sie eine Laufzeit und schreiben Sie uns, worum es geht. Der Support beginnt erst nach der Übergabe Ihrer Website."><p>Sie haben schon einen Zugang? <Link href="/anmelden/">Im Kundenbereich</Link> geht es schneller.</p></PageHead><section className="sek hell"><div className="w"><SupportForm s={s} art="buchung" start={start} test={process.env.MAIL_TRANSPORT !== "smtp"} /></div></section></>;
}
