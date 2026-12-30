import { Planer } from "@/components/planer";
import { taxNote } from "@/config/site";
import { getKatalog, inhalt } from "@/lib/inhalte";
import { Breadcrumbs, coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/website-planen/");
export default async function Page() {
  return (
    <>
      <section className="seitenkopf flach dunkel"><div className="w"><Breadcrumbs items={[{ name: "Website planen", path: "/website-planen/" }]} /><h1 style={{ fontSize: "clamp(2rem,1.3rem + 2.4vw,3.6rem)" }}>Stellen Sie Ihr Projekt zusammen</h1><p className="vor">Sie klicken an, was Sie brauchen. Der Preis steht sofort daneben. Ohne Anmeldung, unverbindlich.</p></div></section>
      <Planer steuer={taxNote} k={await getKatalog()} aus={(await inhalt<string[]>("designs-aus")) ?? []} />
    </>
  );
}
