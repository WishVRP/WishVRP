import { LegalDraftNotice, Missing } from "@/components/ui/missing";
import { PageHero } from "@/components/ui/section";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Allgemeine Geschäftsbedingungen | KLARTEXT", description: "Allgemeine Geschäftsbedingungen von KLARTEXT für KI-gestützte Analysen, Einmalzahlungen und Analysepakete. Entwurf, wird vor dem Livegang rechtlich geprüft.", path: "/agb/", noindex: true });

export default function TermsPage() {
  return (
    <>
      <PageHero title="Allgemeine Geschäftsbedingungen" />
      <div className="container-x max-w-3xl prose-kt">
        <LegalDraftNotice />
        <p>Technische Eckpunkte, die in den AGB abgebildet werden müssen:</p>
        <ul>
          <li>Leistung: automatisierte, KI-generierte Einschätzungen zu persönlichen Fragen; keine Beratung, Therapie oder Diagnose.</li>
          <li>Kostenlose Ersteinschätzung ohne Vertragsbindung; vollständige Analyse als Einmalkauf zum vor dem Kauf angezeigten Endpreis.</li>
          <li>Analysepakete: Paket-Code mit festgelegter Anzahl Analysen, 12 Monate gültig, keine automatische Verlängerung.</li>
          <li>Kein Abonnement, keine wiederkehrenden Zahlungen.</li>
          <li>Bereitstellung digitaler Inhalte unmittelbar nach Zahlungseingang; Zustimmung zum sofortigen Beginn wird beim Kauf eingeholt.</li>
          <li>Speicherdauer der Ergebnisse gemäß Datenschutzerklärung.</li>
          <li>Altersgrenze: 18 Jahre.</li>
        </ul>
        <p><Missing>Vollständiger, rechtlich geprüfter AGB-Text</Missing></p>
      </div>
    </>
  );
}
