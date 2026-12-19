import { LegalDraftNotice, Missing } from "@/components/ui/missing";
import { PageHero } from "@/components/ui/section";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Widerrufsbelehrung für digitale Inhalte | KLARTEXT", description: "Widerrufsbelehrung von KLARTEXT für digitale Inhalte: Hinweise zum Widerrufsrecht und zu seinem Erlöschen bei sofortiger Bereitstellung der Analyse.", path: "/widerruf/", noindex: true });

export default function WithdrawalPage() {
  return (
    <>
      <PageHero title="Widerrufsbelehrung" />
      <div className="container-x max-w-3xl prose-kt">
        <LegalDraftNotice />
        <p>
          Technischer Ablauf: Vor jedem Kauf bestätigt die Kundin bzw. der Kunde per Checkbox ausdrücklich, dass KLARTEXT vor Ablauf der Widerrufsfrist mit
          der Bereitstellung beginnen soll, und dass das Widerrufsrecht dadurch erlischt. Der Zeitpunkt dieser Zustimmung wird je Bestellung gespeichert
          und die Zahlungsbestätigung per E-Mail versendet.
        </p>
        <p><Missing>Rechtlich geprüfte Widerrufsbelehrung inkl. Muster-Widerrufsformular und Bestätigung auf dauerhaftem Datenträger</Missing></p>
      </div>
    </>
  );
}
