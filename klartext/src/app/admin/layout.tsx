import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | KLARTEXT", robots: { index: false, follow: false } };

const NAV = [
  { href: "/admin/", label: "Dashboard" },
  { href: "/admin/produkte/", label: "Produkte" },
  { href: "/admin/bestellungen/", label: "Bestellungen" },
  { href: "/admin/ki/", label: "KI" },
  { href: "/admin/marketing/", label: "Marketing" },
  { href: "/admin/sichtbarkeit/", label: "KI-Sichtbarkeit" },
  { href: "/admin/content/", label: "Content-Planer" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="container-x pt-24">
      <div className="mb-8 flex flex-col gap-4 border-b border-line pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="eyebrow">Admin</p>
          <p className="text-xs text-subtle">{admin.email}</p>
        </div>
        <nav aria-label="Admin-Navigation" className="-mx-1 flex gap-1 overflow-x-auto">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm text-muted hover:bg-white/5 hover:text-fg">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  );
}
