import { ReportDetails, ReportSummary } from "@/components/check/report-view";
import { Breadcrumbs, coreMeta } from "@/lib/seo";
import { demoReport } from "@/lib/check/demo";
export const metadata = coreMeta("/seo-check/beispielbericht/");
export default function Page() {
  const r = demoReport();
  return <><section className="seitenkopf dunkel"><div className="w stapel"><Breadcrumbs items={[{ name: "SEO-Check", path: "/seo-check/" }, { name: "Beispielbericht", path: "/seo-check/beispielbericht/" }]} /><p className="demo-marke">Demo mit erfundener Website. Betrieb und Domain gibt es nicht.</p><ReportSummary report={r} as="h1" /></div></section><ReportDetails report={r} /></>;
}
