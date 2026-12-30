import { ReportDetails, ReportSummary } from "@/components/check/report-view";
import { Breadcrumbs, coreMeta } from "@/lib/seo";
import { checkPreise } from "@/lib/inhalte";
import { demoReport } from "@/lib/check/demo";
export const generateMetadata = () => coreMeta("/seo-check/beispielbericht/");
export default async function Page() {
  const preise = await checkPreise();
  const r = demoReport();
  return <><section className="seitenkopf dunkel"><div className="w stapel"><Breadcrumbs items={[{ name: "Website-Check", path: "/seo-check/" }, { name: "Beispielbericht", path: "/seo-check/beispielbericht/" }]} /><p className="demo-marke">Demo mit erfundener Website. Betrieb und Domain gibt es nicht.</p><ReportSummary report={r} as="h1" /></div></section><ReportDetails report={r} preise={preise} /></>;
}
