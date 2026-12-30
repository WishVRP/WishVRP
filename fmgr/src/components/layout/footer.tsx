import Link from "next/link";
import { footerNav } from "@/config/nav";
import { telLink, waLink } from "@/config/kontakt";
import { site } from "@/config/site";
import { Logo } from "@/components/ui/logo";
import { getBetreiber } from "@/lib/inhalte";

export async function Footer() {
  const o = await getBetreiber();
  return (
    <footer className="fuss dunkel">
      <div className="w">
        <div className="fuss-gitter">
          <div>
            <Link href="/" className="logo" aria-label="Webdesign · SEO · GEO – FMGR, zur Startseite"><Logo claim /></Link>
            <p className="leise">{site.trustLine}</p>
            {o.email && <p><a href={`mailto:${o.email}`}>{o.email}</a></p>}
            {o.phone && <p><a href={telLink(o.phone)}>{o.phone}</a></p>}
            {waLink(o.whatsapp) && <p><a href={waLink(o.whatsapp)!} rel="noopener noreferrer">WhatsApp</a></p>}
          </div>
          {footerNav.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2>{g.title}</h2>
              <ul>{g.links.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="fuss-ende">
          <span>{o.legalName}, Inhaber: {o.represented}</span>
          <span>Für Geschäftskunden</span>
          <span>Keine Garantie für Rankings, Klicks oder Anfragen. Darüber entscheiden Suchsysteme und Menschen.</span>
        </div>
      </div>
    </footer>
  );
}
