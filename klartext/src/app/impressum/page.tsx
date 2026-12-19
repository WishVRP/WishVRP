import { LegalDraftNotice, Missing } from "@/components/ui/missing";
import { PageHero } from "@/components/ui/section";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Impressum – Anbieterkennzeichnung | KLARTEXT", description: "Impressum von KLARTEXT: Angaben zum Anbieter gemäß § 5 DDG, Kontakt und Verantwortlichkeit für Inhalte. Die Angaben werden vom Betreiber ergänzt.", path: "/impressum/", noindex: true });

export default function ImprintPage() {
  return (
    <>
      <PageHero title="Impressum" />
      <div className="container-x max-w-3xl prose-kt">
        <LegalDraftNotice />
        <h2>Angaben gemäß § 5 DDG</h2>
        <p><Missing>Name / Firma und Rechtsform</Missing><br /><Missing>Anschrift</Missing></p>
        <h2>Kontakt</h2>
        <p>E-Mail: <Missing>E-Mail-Adresse</Missing><br />Telefon: <Missing>Telefonnummer (optional)</Missing></p>
        <h2>Registereintrag und Umsatzsteuer</h2>
        <p><Missing>Handelsregister, Registernummer, USt-IdNr. – falls vorhanden</Missing></p>
        <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
        <p><Missing>Name und Anschrift</Missing></p>
        <h2>Verbraucherstreitbeilegung</h2>
        <p><Missing>Angabe zur Teilnahme an Streitbeilegungsverfahren – rechtlich prüfen lassen</Missing></p>
      </div>
    </>
  );
}
